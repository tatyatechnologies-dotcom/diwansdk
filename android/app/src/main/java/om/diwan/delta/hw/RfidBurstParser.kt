package om.diwan.delta.hw

/**
 * Picks card numbers out of key presses from a 125 kHz reader that types like a keyboard.
 * A reader types a burst of hex digits and then Enter, each key well under [maxGapMs] after the last.
 * A person typing is much slower, so a slow key starts a new burst and slow input never forms a card.
 *
 * Pure logic with no Android types, so it can be tested on the JVM.
 */
class RfidBurstParser(
    private val maxGapMs: Long = 100,
    private val minLength: Int = 6,
    private val maxLength: Int = 24,
) {
    private val buffer = StringBuilder()
    private var lastAtMs = 0L

    /** Feed one character typed at [atMs]. Returns true when the character is part of a possible burst. */
    fun onChar(c: Char, atMs: Long): Boolean {
        val u = c.uppercaseChar()
        if (!isHex(u)) {
            reset()
            return false
        }
        if (buffer.isNotEmpty() && atMs - lastAtMs > maxGapMs) buffer.setLength(0)
        if (buffer.length >= maxLength) buffer.setLength(0)
        buffer.append(u)
        lastAtMs = atMs
        return true
    }

    /** Feed Enter at [atMs]. Returns the card number if a complete burst just ended, otherwise null. */
    fun onEnter(atMs: Long): String? {
        val ok = buffer.length in minLength..maxLength && atMs - lastAtMs <= maxGapMs
        val result = if (ok) buffer.toString() else null
        reset()
        return result
    }

    fun reset() {
        buffer.setLength(0)
        lastAtMs = 0L
    }

    private fun isHex(c: Char): Boolean = c in '0'..'9' || c in 'A'..'F'
}
