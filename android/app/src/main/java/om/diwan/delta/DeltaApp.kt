package om.diwan.delta

import android.app.AlarmManager
import android.app.Application
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Process
import android.os.SystemClock
import android.util.Log
import kotlin.system.exitProcess

class DeltaApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // If the app crashes, bring the kiosk back in two seconds instead of leaving a blank screen.
        Thread.setDefaultUncaughtExceptionHandler { _, e ->
            Log.e(TAG, "crash, restarting", e)
            scheduleRestart(this, 2000L)
            Process.killProcess(Process.myPid())
            exitProcess(10)
        }
    }

    companion object {
        private const val TAG = "DeltaApp"

        fun scheduleRestart(context: Context, delayMs: Long) {
            val intent = Intent(context, KioskActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            val pending = PendingIntent.getActivity(
                context,
                1,
                intent,
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_CANCEL_CURRENT,
            )
            val alarms = context.getSystemService(AlarmManager::class.java)
            alarms?.set(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + delayMs, pending)
        }

        /** Restart the whole process, used when the WebView keeps failing. */
        fun restartProcess(context: Context) {
            scheduleRestart(context, 1500L)
            Process.killProcess(Process.myPid())
            exitProcess(0)
        }
    }
}
