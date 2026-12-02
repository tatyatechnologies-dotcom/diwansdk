package om.diwan.delta

import android.app.Activity
import android.app.ActivityManager
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.net.http.SslError
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.text.InputType
import android.util.Log
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import om.diwan.delta.hw.AndroidNfcReader
import om.diwan.delta.hw.CardListener
import om.diwan.delta.hw.CardTech
import om.diwan.delta.hw.KeyboardWedgeRfidReader
import om.diwan.delta.hw.LightRing
import om.diwan.delta.hw.LogLightRing
import om.diwan.delta.hw.RingController
import om.diwan.delta.hw.RingState
import om.diwan.delta.hw.VendorLightRing
import om.diwan.delta.net.OriginPolicy
import om.diwan.delta.net.PanelHttp
import om.diwan.delta.net.Pinning
import java.io.ByteArrayInputStream
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * The door panel: a full-screen, locked WebView showing <server>/panel/<roomId>, plus the light ring
 * and the card readers.
 */
class KioskActivity : Activity() {
    private val main = Handler(Looper.getMainLooper())
    private val io: ExecutorService = Executors.newSingleThreadExecutor()
    private val health = HealthReporter()
    private val rfid = KeyboardWedgeRfidReader()

    private lateinit var store: ConfigStore
    private lateinit var ring: RingController
    private lateinit var nfc: AndroidNfcReader
    private lateinit var root: CornerTapLayout
    private lateinit var overlay: TextView

    /** Read from WebView background threads in shouldInterceptRequest. */
    @Volatile
    private var config: PanelConfig? = null

    private var http: PanelHttp? = null
    private var checkin: CardCheckin? = null
    private var webView: WebView? = null
    private var loadedSavedAt = -1L

    private var pageLoaded = false
    private var mainFrameFailed = false
    private var loadInFlight = false
    private var lastLoadAttemptAt = 0L
    private var lastProbeAt = 0L
    private val renderCrashes = ArrayDeque<Long>()

    private val cardListener = CardListener { uid, tech -> onCard(uid, tech) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)

        store = ConfigStore(this)
        ring = RingController(createLightRing(), main)
        ring.start()
        nfc = AndroidNfcReader(this)

        root = CornerTapLayout(this).apply {
            keepScreenOn = true
            setBackgroundColor(Color.BLACK)
            onAdminGesture = { askPinThenSetup() }
        }
        overlay = TextView(this).apply {
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.BLACK)
            textSize = 24f
            gravity = Gravity.CENTER
            setPadding(64, 64, 64, 64)
            visibility = View.GONE
        }
        root.addView(overlay, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(root)
        hideSystemBars()
    }

    override fun onResume() {
        super.onResume()
        hideSystemBars()
        val cfg = store.load()
        if (cfg == null) {
            showOverlay("This panel is not set up yet.")
            startActivity(Intent(this, SetupActivity::class.java))
            return
        }
        KioskPolicy.apply(this, cfg)
        enterLockTask()
        val saved = store.savedAt()
        if (saved != loadedSavedAt || webView == null) {
            loadedSavedAt = saved
            configure(cfg)
        }
        nfc.start(cardListener)
        rfid.start(cardListener)
        main.removeCallbacks(tick)
        main.post(tick)
    }

    override fun onPause() {
        super.onPause()
        nfc.stop()
        rfid.stop()
        main.removeCallbacks(tick)
    }

    override fun onDestroy() {
        main.removeCallbacksAndMessages(null)
        destroyWebView()
        ring.release()
        io.shutdownNow()
        super.onDestroy()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.keyCode == KeyEvent.KEYCODE_BACK) return true
        if (rfid.onKeyEvent(event)) return true
        return super.dispatchKeyEvent(event)
    }

    // ------------------------------------------------------------------ set-up and loading

    private fun createLightRing(): LightRing =
        if (BuildConfig.USE_VENDOR_SDK) VendorLightRing(this) else LogLightRing()

    private fun configure(cfg: PanelConfig) {
        config = cfg
        val client = PanelHttp(cfg)
        http = client
        checkin = CardCheckin(cfg, client, io, main)
        destroyWebView()
        createWebView()
        loadPanel()
    }

    /** Checks the server with the app's own (pinned) client first, then loads the page. */
    private fun loadPanel() {
        val cfg = config ?: return
        val client = http ?: return
        if (loadInFlight) return
        loadInFlight = true
        lastLoadAttemptAt = SystemClock.elapsedRealtime()
        io.execute {
            val code = client.get("/api/panel/${cfg.roomId}")
            main.post {
                loadInFlight = false
                if (isFinishing || isDestroyed) return@post
                when {
                    code in 200..299 -> {
                        health.markOk()
                        pageLoaded = false
                        mainFrameFailed = false
                        webView?.loadUrl(cfg.panelUrl())
                    }
                    code == 401 -> showOverlay("The server did not accept this panel's token. Open setup and check it.")
                    code == 404 -> showOverlay("The server has no room ${cfg.roomId}. Open setup and check the room id.")
                    code > 0 -> showOverlay("The server answered with an error ($code). Trying again.")
                    else -> showOverlay("Waiting for the server at ${cfg.serverUrl}.\nTrying again every 15 seconds.")
                }
            }
        }
    }

    private fun createWebView() {
        val wv = WebView(this)
        with(wv.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true // the page keeps the panel token in localStorage
            allowFileAccess = false
            allowContentAccess = false
            setGeolocationEnabled(false)
            mediaPlaybackRequiresUserGesture = true
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            safeBrowsingEnabled = false
            textZoom = 100
            userAgentString = "$userAgentString DiwanDelta/${BuildConfig.VERSION_NAME}"
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(wv, false)
        wv.setBackgroundColor(Color.BLACK)
        wv.isVerticalScrollBarEnabled = false
        wv.isHorizontalScrollBarEnabled = false
        wv.overScrollMode = View.OVER_SCROLL_NEVER
        wv.addJavascriptInterface(PanelBridge(main, health) { s -> onPageState(s) }, PanelBridge.NAME)
        wv.webViewClient = PanelClient()
        wv.webChromeClient = PanelChrome()
        root.addView(wv, 0, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        webView = wv
    }

    private fun destroyWebView() {
        val wv = webView ?: return
        webView = null
        root.removeView(wv)
        wv.stopLoading()
        wv.removeJavascriptInterface(PanelBridge.NAME)
        wv.destroy()
    }

    // ------------------------------------------------------------------ periodic check

    /** Every 5 s: check the server every 15 s, show offline after 30 s without an answer, retry loading. */
    private val tick = object : Runnable {
        override fun run() {
            val now = SystemClock.elapsedRealtime()
            val cfg = config
            val client = http
            if (cfg != null && client != null && pageLoaded && now - lastProbeAt >= PROBE_MS) {
                lastProbeAt = now
                io.execute {
                    val code = client.get("/api/panel/${cfg.roomId}")
                    if (code in 200..299) main.post { health.markOk() }
                }
            }
            if (!pageLoaded && !loadInFlight && now - lastLoadAttemptAt >= RETRY_MS) loadPanel()
            ring.setOffline(health.msSinceOk() > OFFLINE_AFTER_MS)
            health.ringState = ring.current.wire
            main.postDelayed(this, TICK_MS)
        }
    }

    private fun onPageState(state: RingState) {
        ring.setPageState(state)
        health.ringState = ring.current.wire
    }

    // ------------------------------------------------------------------ cards

    private fun onCard(uid: String, tech: CardTech) {
        val c = checkin ?: return
        c.submit(uid, tech) { code ->
            if (code in 200..299) {
                health.markOk()
                ring.flashAccepted()
                webView?.evaluateJavascript("window.diwanRefresh && diwanRefresh()", null)
            } else {
                // 404 means the card is not known for this room; other failures are shown the same way.
                ring.flashRejected()
            }
        }
    }

    // ------------------------------------------------------------------ kiosk

    private fun hideSystemBars() {
        window.setDecorFitsSystemWindows(false)
        window.insetsController?.let {
            it.hide(WindowInsets.Type.systemBars())
            it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }

    private fun enterLockTask() {
        if (maintenanceUntilRestart) return
        if (!KioskPolicy.isDeviceOwner(this)) return
        val am = getSystemService(ActivityManager::class.java) ?: return
        if (am.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE) return
        try {
            startLockTask()
        } catch (e: RuntimeException) {
            Log.w(TAG, "startLockTask failed: ${e.javaClass.simpleName}")
        }
    }

    private fun askPinThenSetup() {
        if (!store.hasSetupPin()) {
            startActivity(Intent(this, SetupActivity::class.java))
            return
        }
        val wait = store.lockoutRemainingMs()
        if (wait > 0) {
            Toast.makeText(this, "Too many wrong PINs. Try again in ${wait / 1000 + 1} s.", Toast.LENGTH_LONG).show()
            return
        }
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
            hint = "Setup PIN"
        }
        AlertDialog.Builder(this)
            .setTitle("Panel setup")
            .setView(input)
            .setPositiveButton("Open") { _, _ ->
                if (store.checkSetupPin(input.text.toString())) {
                    startActivity(Intent(this, SetupActivity::class.java))
                } else {
                    Toast.makeText(this, "Wrong PIN", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun showOverlay(text: String) {
        overlay.animate().cancel()
        overlay.alpha = 1f
        overlay.text = text
        overlay.visibility = View.VISIBLE
        overlay.bringToFront()
    }

    /** The message fades away to show the panel underneath, instead of cutting to it. */
    private fun hideOverlay() {
        if (overlay.visibility != View.VISIBLE) return
        overlay.animate().alpha(0f).setDuration(350).withEndAction {
            overlay.visibility = View.GONE
            overlay.alpha = 1f
        }.start()
    }

    // ------------------------------------------------------------------ WebView callbacks

    private inner class PanelClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val origin = config?.origin ?: return true
            val allowed = OriginPolicy.isAllowed(request.url.toString(), origin)
            if (!allowed) Log.w(TAG, "blocked navigation to ${request.url.scheme}://${request.url.host}")
            return !allowed
        }

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val origin = config?.origin
            if (origin != null && OriginPolicy.isAllowedResource(request.url.toString(), origin)) return null
            Log.w(TAG, "blocked request to ${request.url.scheme}://${request.url.host}")
            return WebResourceResponse("text/plain", "utf-8", 403, "Blocked", emptyMap(), ByteArrayInputStream(ByteArray(0)))
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (!request.isForMainFrame || view !== webView) return
            mainFrameFailed = true
            pageLoaded = false
            showOverlay("Waiting for the server.\nTrying again every 15 seconds.")
        }

        override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
            if (!request.isForMainFrame || view !== webView) return
            mainFrameFailed = true
            pageLoaded = false
            showOverlay("The server answered with an error (${errorResponse.statusCode}). Trying again.")
        }

        override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
            // Never continue past a certificate error.
            handler.cancel()
            if (view !== webView) return
            mainFrameFailed = true
            pageLoaded = false
            showOverlay("The server certificate is not trusted on this panel. Check the private CA in setup.")
        }

        override fun onPageFinished(view: WebView, url: String?) {
            if (view !== webView || mainFrameFailed || url == null) return
            val cfg = config ?: return
            val origin = cfg.origin ?: return
            if (!OriginPolicy.isAllowed(url, origin)) return
            val pin = cfg.spkiPin
            if (pin != null && origin.scheme == "https" && !Pinning.leafMatches(view.certificate?.x509Certificate, pin)) {
                Log.w(TAG, "page certificate does not match the pin")
                destroyWebView()
                createWebView()
                pageLoaded = false
                showOverlay("The server certificate does not match the pin set on this panel.")
                return
            }
            pageLoaded = true
            health.markOk()
            hideOverlay()
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            Log.w(TAG, "WebView renderer gone (crash=${detail.didCrash()}), rebuilding")
            if (view === webView) {
                webView = null
                root.removeView(view)
            }
            view.destroy()
            pageLoaded = false
            val now = SystemClock.elapsedRealtime()
            renderCrashes.addLast(now)
            while (renderCrashes.isNotEmpty() && now - renderCrashes.first() > 60_000L) renderCrashes.removeFirst()
            if (renderCrashes.size >= 3) {
                DeltaApp.restartProcess(this@KioskActivity)
            } else {
                main.postDelayed({
                    if (!isFinishing && !isDestroyed && webView == null) {
                        createWebView()
                        loadPanel()
                    }
                }, 1000L)
            }
            return true
        }
    }

    private inner class PanelChrome : WebChromeClient() {
        override fun onPermissionRequest(request: PermissionRequest) {
            // No camera, microphone or other device access for the page.
            request.deny()
        }

        override fun onGeolocationPermissionsShowPrompt(origin: String?, callback: GeolocationPermissions.Callback?) {
            callback?.invoke(origin, false, false)
        }
    }

    companion object {
        private const val TAG = "DeltaKiosk"
        private const val TICK_MS = 5_000L
        private const val PROBE_MS = 15_000L
        private const val RETRY_MS = 15_000L
        private const val OFFLINE_AFTER_MS = 30_000L

        /** Set from the setup screen; lock task stays off until the app restarts. */
        @Volatile
        var maintenanceUntilRestart = false
    }
}
