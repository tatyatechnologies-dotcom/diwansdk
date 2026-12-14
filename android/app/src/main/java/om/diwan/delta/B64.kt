package om.diwan.delta

/**
 * Standard base64 with padding. java.util.Base64 only exists from Android 8, and the app also runs on
 * Android 6, so the few places that need base64 use this instead.
 */
object B64 {
    private const val ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"

    fun encode(b: ByteArray): String {
        val out = StringBuilder((b.size + 2) / 3 * 4)
        var i = 0
        while (i < b.size) {
            val b0 = b[i].toInt() and 0xff
            val b1 = if (i + 1 < b.size) b[i + 1].toInt() and 0xff else 0
            val b2 = if (i + 2 < b.size) b[i + 2].toInt() and 0xff else 0
            out.append(ABC[b0 shr 2])
            out.append(ABC[((b0 and 3) shl 4) or (b1 shr 4)])
            out.append(if (i + 1 < b.size) ABC[((b1 and 15) shl 2) or (b2 shr 6)] else '=')
            out.append(if (i + 2 < b.size) ABC[b2 and 63] else '=')
            i += 3
        }
        return out.toString()
    }

    /** Throws IllegalArgumentException when the text is not base64. */
    fun decode(text: String): ByteArray {
        val s = text.trimEnd('=')
        require(text.length % 4 == 0 && text.length - s.length <= 2 && s.length % 4 != 1) { "not base64" }
        val out = ByteArray(s.length * 3 / 4)
        var acc = 0
        var bits = 0
        var n = 0
        for (c in s) {
            val v = ABC.indexOf(c)
            require(v >= 0) { "not base64" }
            acc = (acc shl 6) or v
            bits += 6
            if (bits >= 8) {
                bits -= 8
                out[n++] = ((acc shr bits) and 0xff).toByte()
            }
        }
        return out
    }
}
