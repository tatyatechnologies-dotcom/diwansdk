package om.diwan.delta.hw

import android.content.Context
import android.util.Log

/**
 * Light ring driven by the vendor SDK. This is a stub so the app compiles before the SDK arrives.
 * It is selected when BuildConfig.USE_VENDOR_SDK is true (see vendor-sdk/README.md).
 *
 * To finish it:
 * 1. Put the vendor .aar in app/libs/.
 * 2. Replace each TODO below with the SDK call. Call the SDK directly, not through reflection.
 * 3. If the SDK only has a "set colour" call and no breathing mode, run the pulse from a Handler
 *    by stepping the brightness every 50 ms (RingColors.dim() does the scaling).
 */
class VendorLightRing(context: Context) : LightRing {
    private val appContext = context.applicationContext

    init {
        // TODO(vendor-sdk): open or bind the LED service here, using appContext if the SDK needs it.
        Log.w(TAG, "VendorLightRing is a stub until the vendor SDK is added (${appContext.packageName})")
    }

    override fun steady(rgb: Int) {
        // TODO(vendor-sdk): set all ring LEDs to red = (rgb shr 16) and 0xFF, green = (rgb shr 8) and 0xFF, blue = rgb and 0xFF.
        Log.i(TAG, "steady %06X (stub)".format(rgb and 0xFFFFFF))
    }

    override fun pulse(rgb: Int, periodMs: Long) {
        // TODO(vendor-sdk): start the SDK breathing effect with this colour and period.
        Log.i(TAG, "pulse %06X %d ms (stub)".format(rgb and 0xFFFFFF, periodMs))
    }

    override fun off() {
        // TODO(vendor-sdk): switch all ring LEDs off.
        Log.i(TAG, "off (stub)")
    }

    override fun release() {
        // TODO(vendor-sdk): close or unbind the LED service.
    }

    private companion object {
        const val TAG = "DeltaRing"
    }
}
