package om.diwan.delta

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.KeyEvent
import android.view.ViewGroup
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import om.diwan.delta.net.OriginPolicy
import om.diwan.delta.net.PanelHttp
import om.diwan.delta.net.SpkiPin
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * First-run and admin setup: server URL, room id, panel token, setup PIN, optional certificate pin
 * and private CA, and the closed-network and radio options. Reached on first run, or from the kiosk
 * after five taps in the top-left corner and the setup PIN.
 */
class SetupActivity : Activity() {
    private val main = Handler(Looper.getMainLooper())
    private val io: ExecutorService = Executors.newSingleThreadExecutor()
    private lateinit var store: ConfigStore
    private var existing: PanelConfig? = null

    private lateinit var server: EditText
    private lateinit var room: EditText
    private lateinit var token: EditText
    private lateinit var pin: EditText
    private lateinit var pin2: EditText
    private lateinit var spki: EditText
    private lateinit var ca: EditText
    private lateinit var allowHttp: CheckBox
    private lateinit var useWifi: CheckBox
    private lateinit var useBluetooth: CheckBox
    private lateinit var showHost: CheckBox
    private lateinit var demoSwipe: CheckBox
    private lateinit var standalone: CheckBox
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = ConfigStore(this)
        existing = store.load()
        setContentView(buildUi())
    }

    override fun onDestroy() {
        io.shutdownNow()
        super.onDestroy()
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        // Back leaves setup only when the panel is already set up.
        if (event.keyCode == KeyEvent.KEYCODE_BACK && existing == null) return true
        return super.dispatchKeyEvent(event)
    }

    private fun buildUi(): ScrollView {
        val pad = dp(24)
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
        }
        val e = existing
        val owner = KioskPolicy.isDeviceOwner(this)

        col.addView(TextView(this).apply {
            text = "Diwan Delta setup"
            textSize = 28f
            setTypeface(typeface, Typeface.BOLD)
        })
        col.addView(note("Version ${BuildConfig.VERSION_NAME}. Device owner: ${if (owner) "yes" else "no (kiosk lock is off; see README)"}."))

        server = field("Server address, for example https://diwan.example.om", InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI)
        server.setText(e?.serverUrl ?: "https://")
        col.addView(label("Server")); col.addView(server)

        room = field("Room id (the number in /panel/<id>)", InputType.TYPE_CLASS_NUMBER)
        if (e != null) room.setText(e.roomId.toString())
        col.addView(label("Room")); col.addView(room)

        token = field(
            if (e == null) "Panel token (DIWAN_PANEL_TOKEN on the server)" else "Leave empty to keep the current token",
            InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD,
        )
        col.addView(label("Panel token")); col.addView(token)

        val hasPin = store.hasSetupPin()
        pin = field(if (hasPin) "New setup PIN (leave empty to keep it)" else "Setup PIN, 4 to 12 digits", InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD)
        pin2 = field("Setup PIN again", InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD)
        col.addView(label("Setup PIN")); col.addView(pin); col.addView(pin2)

        spki = field("Optional: SHA-256 pin of the server certificate key (base64)", InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS)
        spki.setText(e?.spkiPin ?: "")
        col.addView(label("Certificate pin")); col.addView(spki)

        ca = field("Optional: paste the private CA certificate (PEM) to install it", InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS)
        ca.minLines = 3
        ca.gravity = Gravity.TOP or Gravity.START
        col.addView(label("Private CA")); col.addView(ca)

        allowHttp = check("Allow http on a closed network (no encryption)", e?.allowHttp ?: false)
        useWifi = check("Use Wi-Fi (leave off when the panel is on PoE Ethernet)", e?.useWifi ?: false)
        useBluetooth = check("Use Bluetooth", e?.useBluetooth ?: false)
        showHost = check("Screen saver: show the host in place of the photographs", e?.showHost ?: false)
        col.addView(allowHttp); col.addView(useWifi); col.addView(useBluetooth); col.addView(showHost)
        demoSwipe = check("Demo: swipe left or right with two fingers to preview the room colours (leave off at a real door)", e?.demoSwipe ?: false)
        col.addView(demoSwipe)
        standalone = check("Standalone demo: no server and no Wi-Fi needed. Sample meetings, kept on this panel only", e?.standalone ?: false)
        col.addView(standalone)

        status = TextView(this).apply {
            textSize = 18f
            setPadding(0, dp(12), 0, dp(12))
        }
        col.addView(status)

        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        row.addView(button("Save") { save() })
        row.addView(button("Test connection") { test() })
        if (e != null) row.addView(button("Cancel") { finish() })
        col.addView(row)

        if (e != null && owner) {
            col.addView(label("Maintenance"))
            val row2 = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            row2.addView(button("Leave kiosk until restart") { leaveKiosk() })
            row2.addView(button("Hand back device") { confirmRelease() })
            col.addView(row2)
        }

        return ScrollView(this).apply {
            setBackgroundColor(Color.WHITE)
            addView(col, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        }
    }

    /** Reads the form. Returns null and shows the reason when something is wrong. */
    private fun readForm(requirePin: Boolean): PanelConfig? {
        if (standalone.isChecked) {
            // no server to describe: the address, room and token are fixed, and only the PIN rules apply
            if (requirePin && !pinOk()) return null
            return PanelConfig(
                serverUrl = PanelConfig.STANDALONE_URL,
                roomId = 1,
                token = "standalone",
                spkiPin = null,
                allowHttp = true,
                useWifi = useWifi.isChecked,
                useBluetooth = useBluetooth.isChecked,
                showHost = showHost.isChecked,
                demoSwipe = demoSwipe.isChecked,
                standalone = true,
            )
        }
        val http = allowHttp.isChecked
        val origin = OriginPolicy.parseServer(server.text.toString(), http)
        if (origin == null) {
            say(
                if (server.text.toString().trim().startsWith("http://", ignoreCase = true) && !http) {
                    "http is off. Use https, or tick the closed-network box."
                } else {
                    "Enter the server as https://name or https://name:port, with no path."
                },
            )
            return null
        }
        val roomId = room.text.toString().trim().toIntOrNull()
        if (roomId == null || roomId < 1) {
            say("Enter the room id as a number.")
            return null
        }
        val tok = token.text.toString().trim().ifEmpty { existing?.token ?: "" }
        if (tok.isEmpty()) {
            say("Enter the panel token.")
            return null
        }
        val pinText = spki.text.toString().trim()
        val spkiPin = if (pinText.isEmpty()) null else SpkiPin.normalize(pinText)
        if (pinText.isNotEmpty() && spkiPin == null) {
            say("The certificate pin must be base64 of a SHA-256 hash (44 characters).")
            return null
        }
        if (requirePin && !pinOk()) return null
        return PanelConfig(
            serverUrl = origin.toUrl(),
            roomId = roomId,
            token = tok,
            spkiPin = spkiPin,
            allowHttp = http,
            useWifi = useWifi.isChecked,
            useBluetooth = useBluetooth.isChecked,
            showHost = showHost.isChecked,
            demoSwipe = demoSwipe.isChecked,
        )
    }

    /** The setup PIN is needed the first time, and checked whenever a new one is typed. */
    private fun pinOk(): Boolean {
        val p1 = pin.text.toString()
        val p2 = pin2.text.toString()
        val needPin = !store.hasSetupPin()
        if (needPin || p1.isNotEmpty()) {
            if (p1.length !in 4..12 || !p1.all { it.isDigit() }) {
                say("The setup PIN must be 4 to 12 digits.")
                return false
            }
            if (p1 != p2) {
                say("The two PINs are not the same.")
                return false
            }
        }
        return true
    }

    private fun save() {
        val cfg = readForm(requirePin = true) ?: return
        val caText = ca.text.toString().trim()
        if (caText.isNotEmpty()) {
            if (!KioskPolicy.isDeviceOwner(this)) {
                say("Installing a CA from here needs device owner. Install it in Settings > Security > Encryption and credentials instead, or provision the panel first.")
                return
            }
            if (!KioskPolicy.installCa(this, caText)) {
                say("Could not install the CA. Paste one certificate in PEM form, from -----BEGIN CERTIFICATE----- to -----END CERTIFICATE-----.")
                return
            }
        }
        val p1 = pin.text.toString()
        if (p1.isNotEmpty()) store.setSetupPin(p1)
        store.save(cfg)
        KioskPolicy.apply(this, cfg)
        finish()
    }

    private fun test() {
        val cfg = readForm(requirePin = false) ?: return
        if (cfg.standalone) {
            say("Standalone demo: there is no server to test. Press Save.")
            return
        }
        say("Testing...")
        io.execute {
            val code = try {
                PanelHttp(cfg).get("/api/panel/${cfg.roomId}")
            } catch (e: RuntimeException) {
                -1
            }
            val msg = when {
                code in 200..299 -> "Connected. The server knows this room and accepted the token."
                code == 401 -> "The server is reachable but did not accept the token."
                code == 404 -> "The server is reachable but has no room ${cfg.roomId}."
                code > 0 -> "The server answered $code."
                else -> "Could not reach the server. Check the address, the network, the CA and the pin."
            }
            main.post { if (!isDestroyed) say(msg) }
        }
    }

    private fun leaveKiosk() {
        KioskActivity.maintenanceUntilRestart = true
        KioskPolicy.clearHome(this)
        try {
            stopLockTask()
        } catch (e: RuntimeException) {
            // Not in lock task.
        }
        startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }

    private fun confirmRelease() {
        AlertDialog.Builder(this)
            .setTitle("Hand back device")
            .setMessage("This removes the kiosk lock and gives up device owner. To lock the panel again it must be factory reset and provisioned again. Continue?")
            .setPositiveButton("Hand back") { _, _ ->
                KioskActivity.maintenanceUntilRestart = true
                try {
                    stopLockTask()
                } catch (e: RuntimeException) {
                    // Not in lock task.
                }
                KioskPolicy.releaseDeviceOwner(this)
                say("Device owner removed.")
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    // ------------------------------------------------------------------ small view helpers

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun say(text: String) {
        status.text = text
    }

    private fun label(text: String) = TextView(this).apply {
        this.text = text
        textSize = 18f
        setTypeface(typeface, Typeface.BOLD)
        setPadding(0, dp(16), 0, dp(4))
    }

    private fun note(text: String) = TextView(this).apply {
        this.text = text
        textSize = 16f
    }

    private fun field(hintText: String, type: Int) = EditText(this).apply {
        hint = hintText
        inputType = type
        textSize = 18f
    }

    private fun check(text: String, checked: Boolean) = CheckBox(this).apply {
        this.text = text
        textSize = 18f
        isChecked = checked
    }

    private fun button(text: String, onClick: () -> Unit) = Button(this).apply {
        this.text = text
        setOnClickListener { onClick() }
    }
}
