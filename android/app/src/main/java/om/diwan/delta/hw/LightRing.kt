package om.diwan.delta.hw

/**
 * The RGB light ring round the panel edge. Colours are 0xRRGGBB.
 * Calls come from the main thread. Implementations must not block for long.
 */
interface LightRing {
    fun steady(rgb: Int)

    /** Breathe between off and [rgb], one full cycle every [periodMs]. */
    fun pulse(rgb: Int, periodMs: Long)

    fun off()

    fun release() {}
}
