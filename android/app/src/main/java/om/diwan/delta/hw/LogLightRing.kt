package om.diwan.delta.hw

import android.util.Log

/** Default ring: writes what it would show to the log. Used until the vendor SDK is added. */
class LogLightRing : LightRing {
    override fun steady(rgb: Int) {
        Log.i(TAG, "steady ${hex(rgb)}")
    }

    override fun pulse(rgb: Int, periodMs: Long) {
        Log.i(TAG, "pulse ${hex(rgb)} every $periodMs ms")
    }

    override fun off() {
        Log.i(TAG, "off")
    }

    private fun hex(rgb: Int): String = "#%06X".format(rgb and 0xFFFFFF)

    private companion object {
        const val TAG = "DeltaRing"
    }
}
