package om.diwan.delta

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.wifi.WifiManager
import android.os.Build
import android.os.UserManager
import android.util.Log
import java.io.ByteArrayInputStream
import java.security.cert.CertificateFactory

/**
 * Device-owner policies. Every call is skipped when the app is not device owner, so the app still
 * runs (without lock task) on a bench device.
 */
object KioskPolicy {
    private const val TAG = "DeltaPolicy"

    fun adminComponent(context: Context) = ComponentName(context, DeltaAdminReceiver::class.java)

    private fun manager(context: Context): DevicePolicyManager =
        context.getSystemService(DevicePolicyManager::class.java)

    fun isDeviceOwner(context: Context): Boolean = manager(context).isDeviceOwnerApp(context.packageName)

    /** Lock task, no status bar or lock screen, camera and microphone off, kiosk as home screen. */
    fun apply(context: Context, config: PanelConfig?) {
        if (!isDeviceOwner(context)) {
            Log.w(TAG, "not device owner: kiosk policies not applied")
            return
        }
        val dpm = manager(context)
        val admin = adminComponent(context)
        guard("lock task") {
            dpm.setLockTaskPackages(admin, arrayOf(context.packageName))
            // Android 9 and later can also hide the buttons inside lock task; older versions have no such switch
            if (Build.VERSION.SDK_INT >= 28) dpm.setLockTaskFeatures(admin, DevicePolicyManager.LOCK_TASK_FEATURE_NONE)
        }
        guard("status bar") { dpm.setStatusBarDisabled(admin, true) }
        guard("keyguard") { dpm.setKeyguardDisabled(admin, true) }
        guard("camera") { dpm.setCameraDisabled(admin, true) }
        guard("restrictions") {
            dpm.addUserRestriction(admin, UserManager.DISALLOW_UNMUTE_MICROPHONE)
            dpm.addUserRestriction(admin, UserManager.DISALLOW_SAFE_BOOT)
            dpm.addUserRestriction(admin, UserManager.DISALLOW_ADD_USER)
            dpm.addUserRestriction(admin, UserManager.DISALLOW_MOUNT_PHYSICAL_MEDIA)
            dpm.addUserRestriction(admin, UserManager.DISALLOW_CONFIG_CREDENTIALS)
        }
        guard("home") {
            val filter = IntentFilter(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_HOME)
                addCategory(Intent.CATEGORY_DEFAULT)
            }
            dpm.addPersistentPreferredActivity(admin, filter, ComponentName(context, KioskActivity::class.java))
        }
        if (config != null) {
            guard("bluetooth") {
                if (config.useBluetooth) {
                    dpm.clearUserRestriction(admin, UserManager.DISALLOW_BLUETOOTH)
                } else {
                    dpm.addUserRestriction(admin, UserManager.DISALLOW_BLUETOOTH)
                }
            }
            guard("wifi") {
                val wifi = context.applicationContext.getSystemService(WifiManager::class.java)
                if (wifi != null && wifi.isWifiEnabled != config.useWifi) setWifi(wifi, config.useWifi)
            }
        }
    }

    /** Installs the client's private CA (PEM or DER) into the device store. Device owner only. */
    fun installCa(context: Context, certText: String): Boolean {
        if (!isDeviceOwner(context)) return false
        return try {
            val cert = CertificateFactory.getInstance("X.509")
                .generateCertificate(ByteArrayInputStream(certText.trim().toByteArray(Charsets.US_ASCII)))
            val dpm = manager(context)
            val admin = adminComponent(context)
            // The credentials restriction stops people adding CAs; lift it for this one install.
            guard("credentials") { dpm.clearUserRestriction(admin, UserManager.DISALLOW_CONFIG_CREDENTIALS) }
            val ok = dpm.installCaCert(admin, cert.encoded)
            guard("credentials") { dpm.addUserRestriction(admin, UserManager.DISALLOW_CONFIG_CREDENTIALS) }
            ok
        } catch (e: Exception) {
            Log.w(TAG, "CA install failed: ${e.javaClass.simpleName}")
            false
        }
    }

    /** Leave lock task until the next start, for maintenance. Policies stay in place. */
    fun clearHome(context: Context) {
        if (!isDeviceOwner(context)) return
        guard("clear home") { manager(context).clearPackagePersistentPreferredActivities(adminComponent(context), context.packageName) }
    }

    /** Hand the device back: removes restrictions and gives up device owner. */
    fun releaseDeviceOwner(context: Context) {
        if (!isDeviceOwner(context)) return
        val dpm = manager(context)
        val admin = adminComponent(context)
        guard("release") {
            dpm.setLockTaskPackages(admin, arrayOf<String>())
            dpm.setStatusBarDisabled(admin, false)
            dpm.setKeyguardDisabled(admin, false)
            dpm.setCameraDisabled(admin, false)
            listOf(
                UserManager.DISALLOW_UNMUTE_MICROPHONE,
                UserManager.DISALLOW_SAFE_BOOT,
                UserManager.DISALLOW_ADD_USER,
                UserManager.DISALLOW_MOUNT_PHYSICAL_MEDIA,
                UserManager.DISALLOW_CONFIG_CREDENTIALS,
                UserManager.DISALLOW_BLUETOOTH,
            ).forEach { dpm.clearUserRestriction(admin, it) }
            dpm.clearPackagePersistentPreferredActivities(admin, context.packageName)
            clearOwner(dpm, context.packageName)
        }
    }

    // Device owners may still switch Wi-Fi on and off on Android 10 and later.
    @Suppress("DEPRECATION")
    private fun setWifi(wifi: WifiManager, on: Boolean) {
        wifi.setWifiEnabled(on)
    }

    @Suppress("DEPRECATION")
    private fun clearOwner(dpm: DevicePolicyManager, packageName: String) {
        dpm.clearDeviceOwnerApp(packageName)
    }

    private inline fun guard(what: String, block: () -> Unit) {
        try {
            block()
        } catch (e: SecurityException) {
            Log.w(TAG, "$what: ${e.message}")
        } catch (e: RuntimeException) {
            Log.w(TAG, "$what: ${e.javaClass.simpleName}")
        } catch (e: LinkageError) {
            // a policy call this Android version does not have
            Log.w(TAG, "$what: ${e.javaClass.simpleName}")
        }
    }
}
