package om.diwan.delta

import android.content.Context
import android.os.SystemClock
import android.view.MotionEvent
import android.widget.FrameLayout

/**
 * Watches for five quick taps in the top-left corner (the admin gesture) without taking the
 * touches away from the page underneath.
 */
class CornerTapLayout(context: Context) : FrameLayout(context) {
    var onAdminGesture: (() -> Unit)? = null

    private val cornerPx = (96 * resources.displayMetrics.density).toInt()
    private var taps = 0
    private var firstTapAt = 0L

    override fun onInterceptTouchEvent(ev: MotionEvent): Boolean {
        if (ev.actionMasked == MotionEvent.ACTION_DOWN) {
            if (ev.x < cornerPx && ev.y < cornerPx) {
                val now = SystemClock.uptimeMillis()
                if (taps == 0 || now - firstTapAt > WINDOW_MS) {
                    taps = 0
                    firstTapAt = now
                }
                taps++
                if (taps >= TAPS) {
                    taps = 0
                    onAdminGesture?.invoke()
                }
            } else {
                taps = 0
            }
        }
        return false
    }

    private companion object {
        const val TAPS = 5
        const val WINDOW_MS = 3000L
    }
}
