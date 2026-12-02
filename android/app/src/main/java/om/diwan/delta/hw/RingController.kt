package om.diwan.delta.hw

import android.os.Handler

/**
 * Decides what the ring shows: the page's room state, an offline override, and short flashes
 * after a card read. Use from the main thread only.
 */
class RingController(private val ring: LightRing, private val handler: Handler) {
    private var pageState: RingState = RingState.OFFLINE
    private var offline = false
    private var flashing = false
    private var shown: RingLook? = null

    /** The state the ring is showing now (ignoring flashes). */
    val current: RingState
        get() = if (offline) RingState.OFFLINE else pageState

    /** Show the current state; call once after creating the controller. */
    fun start() {
        if (!flashing) apply()
    }

    fun setPageState(state: RingState) {
        pageState = state
        if (!flashing) apply()
    }

    fun setOffline(isOffline: Boolean) {
        if (offline == isOffline) return
        offline = isOffline
        if (!flashing) apply()
    }

    /** Card accepted: teal for 1.5 s, then back to the room state. */
    fun flashAccepted() = flash(listOf(RingColors.TEAL to 1500L))

    /** Card not known: red twice, then back to the room state. */
    fun flashRejected() = flash(
        listOf(
            RingColors.ALERT_RED to 250L, RingColors.OFF to 200L,
            RingColors.ALERT_RED to 250L, RingColors.OFF to 200L,
        ),
    )

    private fun flash(steps: List<Pair<Int, Long>>) {
        handler.removeCallbacksAndMessages(FLASH_TOKEN)
        flashing = true
        shown = null
        var at = 0L
        for ((rgb, duration) in steps) {
            handler.postDelayed({ if (rgb == RingColors.OFF) ring.off() else ring.steady(rgb) }, FLASH_TOKEN, at)
            at += duration
        }
        handler.postDelayed({
            flashing = false
            apply()
        }, FLASH_TOKEN, at)
    }

    private fun apply() {
        val look = RingColors.lookFor(current)
        if (look == shown) return
        shown = look
        when (look.effect) {
            RingEffect.STEADY -> ring.steady(look.rgb)
            RingEffect.PULSE -> ring.pulse(look.rgb, RingColors.OFFLINE_PULSE_MS)
            RingEffect.OFF -> ring.off()
        }
    }

    fun release() {
        handler.removeCallbacksAndMessages(FLASH_TOKEN)
        ring.release()
    }

    private companion object {
        val FLASH_TOKEN = Any()
    }
}
