package om.diwan.delta

import android.os.SystemClock

/**
 * Keeps track of uptime and of the last time the server answered (a page load or the app's own
 * reachability check). The page itself polls GET /api/panel/<roomId>, which is how the server sees
 * the panel; this class only gives the page the app version and uptime through the bridge.
 */
class HealthReporter {
    private val startedAt = SystemClock.elapsedRealtime()

    @Volatile
    private var lastOkAt = 0L

    @Volatile
    var ringState: String = "offline"

    fun markOk() {
        lastOkAt = SystemClock.elapsedRealtime()
    }

    fun uptimeSeconds(): Long = (SystemClock.elapsedRealtime() - startedAt) / 1000

    /** Milliseconds since the server last answered; since start-up if it never has. */
    fun msSinceOk(): Long = SystemClock.elapsedRealtime() - (if (lastOkAt == 0L) startedAt else lastOkAt)

    fun json(): String {
        val sinceOk = if (lastOkAt == 0L) "null" else (msSinceOk() / 1000).toString()
        return "{\"version\":\"${BuildConfig.VERSION_NAME}\",\"build\":${BuildConfig.VERSION_CODE}," +
            "\"uptime_s\":${uptimeSeconds()},\"last_ok_s\":$sinceOk,\"ring\":\"$ringState\"}"
    }
}
