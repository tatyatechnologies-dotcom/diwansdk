package om.diwan.delta

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/** Opens the kiosk after boot and after an app update. As device owner the app may start an
 *  activity from the background; it is also the persistent home screen, so this is a second path. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        if (action != Intent.ACTION_BOOT_COMPLETED && action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        Log.i("DeltaBoot", "starting kiosk after $action")
        val start = Intent(context, KioskActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        try {
            context.startActivity(start)
        } catch (e: RuntimeException) {
            Log.w("DeltaBoot", "could not start kiosk: ${e.javaClass.simpleName}")
        }
    }
}
