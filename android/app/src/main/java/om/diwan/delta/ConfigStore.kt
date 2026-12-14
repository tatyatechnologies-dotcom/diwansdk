package om.diwan.delta

import android.content.Context
import android.content.SharedPreferences
import android.util.Log
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.security.KeyStore

/** Settings in EncryptedSharedPreferences, keyed by the Android Keystore. */
class ConfigStore(context: Context) {
    private val prefs: SharedPreferences = run {
        val app = context.applicationContext
        try {
            openPrefs(app)
        } catch (first: Exception) {
            try {
                // One more try, in case the keystore was only busy.
                openPrefs(app)
            } catch (e: Exception) {
                // The key or the file is damaged. Without this the app would crash on every start.
                // Start again with empty settings; the panel then shows the setup screen.
                Log.e(TAG, "settings cannot be read (${e.javaClass.simpleName}); clearing them")
                app.deleteSharedPreferences(FILE)
                try {
                    KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
                        .deleteEntry(MasterKey.DEFAULT_MASTER_KEY_ALIAS)
                } catch (ignored: Exception) {
                    // Nothing to remove.
                }
                openPrefs(app)
            }
        }
    }

    fun load(): PanelConfig? {
        val server = prefs.getString(K_SERVER, null) ?: return null
        val token = prefs.getString(K_TOKEN, null) ?: return null
        val room = prefs.getInt(K_ROOM, -1)
        if (room < 0) return null
        return PanelConfig(
            serverUrl = server,
            roomId = room,
            token = token,
            spkiPin = prefs.getString(K_PIN_SPKI, null),
            allowHttp = prefs.getBoolean(K_HTTP, false),
            useWifi = prefs.getBoolean(K_WIFI, false),
            useBluetooth = prefs.getBoolean(K_BT, false),
            showHost = prefs.getBoolean(K_HOST, false),
            demoSwipe = prefs.getBoolean(K_DEMO, false),
            standalone = prefs.getBoolean(K_STANDALONE, false),
        )
    }

    fun save(c: PanelConfig) {
        val edit = prefs.edit()
        if (c.spkiPin == null) edit.remove(K_PIN_SPKI) else edit.putString(K_PIN_SPKI, c.spkiPin)
        edit
            .putString(K_SERVER, c.serverUrl)
            .putInt(K_ROOM, c.roomId)
            .putString(K_TOKEN, c.token)
            .putBoolean(K_HTTP, c.allowHttp)
            .putBoolean(K_WIFI, c.useWifi)
            .putBoolean(K_BT, c.useBluetooth)
            .putBoolean(K_HOST, c.showHost)
            .putBoolean(K_DEMO, c.demoSwipe)
            .putBoolean(K_STANDALONE, c.standalone)
            .putLong(K_SAVED_AT, System.currentTimeMillis())
            .commit()
    }

    /** Changes each time the settings are saved, so the kiosk knows to reload. */
    fun savedAt(): Long = prefs.getLong(K_SAVED_AT, 0L)

    fun hasSetupPin(): Boolean = prefs.getString(K_SETUP_PIN, null) != null

    fun setSetupPin(pin: String) {
        prefs.edit().putString(K_SETUP_PIN, PinHasher.hash(pin)).putInt(K_FAILS, 0).putLong(K_LOCKED_UNTIL, 0L).commit()
    }

    /** Milliseconds until another PIN try is allowed, 0 if allowed now. */
    fun lockoutRemainingMs(): Long =
        (prefs.getLong(K_LOCKED_UNTIL, 0L) - System.currentTimeMillis()).coerceAtLeast(0L)

    /** Checks the setup PIN. After 5 wrong tries, each further wrong try locks for one more minute. */
    fun checkSetupPin(pin: String): Boolean {
        if (lockoutRemainingMs() > 0) return false
        val stored = prefs.getString(K_SETUP_PIN, null) ?: return false
        if (PinHasher.verify(pin, stored)) {
            prefs.edit().putInt(K_FAILS, 0).putLong(K_LOCKED_UNTIL, 0L).commit()
            return true
        }
        val fails = prefs.getInt(K_FAILS, 0) + 1
        val edit = prefs.edit().putInt(K_FAILS, fails)
        if (fails >= 5) edit.putLong(K_LOCKED_UNTIL, System.currentTimeMillis() + (fails - 4) * 60_000L)
        edit.commit()
        return false
    }

    private companion object {
        const val TAG = "DeltaConfig"
        const val FILE = "delta_secure"

        fun openPrefs(app: Context): SharedPreferences {
            val key = MasterKey.Builder(app)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()
            return EncryptedSharedPreferences.create(
                app,
                FILE,
                key,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
            )
        }
        const val K_SERVER = "server"
        const val K_ROOM = "room"
        const val K_TOKEN = "token"
        const val K_PIN_SPKI = "spki_pin"
        const val K_HTTP = "allow_http"
        const val K_WIFI = "use_wifi"
        const val K_BT = "use_bluetooth"
        const val K_HOST = "show_host"
        const val K_DEMO = "demo_swipe"
        const val K_STANDALONE = "standalone"
        const val K_SAVED_AT = "saved_at"
        const val K_SETUP_PIN = "setup_pin"
        const val K_FAILS = "pin_fails"
        const val K_LOCKED_UNTIL = "pin_locked_until"
    }
}
