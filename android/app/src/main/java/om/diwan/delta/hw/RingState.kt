package om.diwan.delta.hw

/** Room states the panel page sends through DiwanDevice.setState(). Wire names match the server. */
enum class RingState(val wire: String) {
    FREE("free"),
    SOON("soon"),
    CHECKIN("checkin"),
    BUSY("busy"),
    PREP("prep"),
    CLOSED("closed"),
    OFFLINE("offline");

    companion object {
        /** Unknown or empty values give null, so a typo in the page never changes the ring. */
        fun fromWire(value: String?): RingState? {
            val v = value?.trim()?.lowercase() ?: return null
            return values().firstOrNull { it.wire == v }
        }
    }
}

enum class RingEffect { STEADY, PULSE, OFF }

/** What the ring should show: a colour as 0xRRGGBB and how to show it. */
data class RingLook(val rgb: Int, val effect: RingEffect)

object RingColors {
    const val GREEN = 0x0A786B
    const val GOLD = 0xD0B26C
    const val TEAL = 0x187373
    const val MAROON = 0x560F12
    const val WHITE = 0xFFFFFF
    const val ALERT_RED = 0xC62828
    const val OFF = 0x000000

    /** Brightness kept for "gold dim", in percent. */
    const val PREP_DIM_PERCENT = 35

    /** Slow pulse used for the offline state. */
    const val OFFLINE_PULSE_MS = 4000L

    /** Scales each channel to [percent] of its value, rounded to nearest. */
    fun dim(rgb: Int, percent: Int): Int {
        val p = percent.coerceIn(0, 100)
        fun ch(shift: Int): Int = (((rgb shr shift) and 0xFF) * p + 50) / 100
        return (ch(16) shl 16) or (ch(8) shl 8) or ch(0)
    }

    fun lookFor(state: RingState): RingLook = when (state) {
        RingState.FREE -> RingLook(GREEN, RingEffect.STEADY)
        RingState.SOON -> RingLook(GOLD, RingEffect.STEADY)
        RingState.CHECKIN -> RingLook(TEAL, RingEffect.STEADY)
        RingState.BUSY -> RingLook(MAROON, RingEffect.STEADY)
        RingState.PREP -> RingLook(dim(GOLD, PREP_DIM_PERCENT), RingEffect.STEADY)
        RingState.CLOSED -> RingLook(OFF, RingEffect.OFF)
        RingState.OFFLINE -> RingLook(WHITE, RingEffect.PULSE)
    }
}
