package om.diwan.delta

import android.os.Handler
import android.webkit.JavascriptInterface
import om.diwan.delta.hw.RingState

/**
 * Exposed to the panel page as window.DiwanDevice. Only the configured server origin is ever loaded
 * in the WebView, so only the Diwan page can call it. Methods run on a WebView background thread.
 */
class PanelBridge(
    private val main: Handler,
    private val reporter: HealthReporter,
    private val onState: (RingState) -> Unit,
) {
    /** One of free, soon, checkin, busy, prep, closed, offline. Anything else is ignored. */
    @JavascriptInterface
    fun setState(state: String?) {
        val s = RingState.fromWire(state) ?: return
        main.post { onState(s) }
    }

    @JavascriptInterface
    fun version(): String = BuildConfig.VERSION_NAME

    /** Seconds since the app started. */
    @JavascriptInterface
    fun uptime(): Long = reporter.uptimeSeconds()

    /** JSON: version, build, uptime_s, last_ok_s, ring. */
    @JavascriptInterface
    fun health(): String = reporter.json()

    companion object {
        const val NAME = "DiwanDevice"
    }
}
