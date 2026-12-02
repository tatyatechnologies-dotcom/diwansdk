package om.diwan.delta.hw

/** Formatting for card identifiers. Full UIDs are sent to the server but never written to the log. */
object CardUid {
    private const val HEX = "0123456789ABCDEF"

    /** Bytes as upper-case hex with no separators, for example 04A1B2C3D4E5F6. */
    fun hex(bytes: ByteArray): String {
        val out = StringBuilder(bytes.size * 2)
        for (b in bytes) {
            val v = b.toInt() and 0xFF
            out.append(HEX[v ushr 4]).append(HEX[v and 0x0F])
        }
        return out.toString()
    }

    /** For logs: only the last 4 characters, for example ****D4E5. */
    fun mask(uid: String): String {
        val clean = uid.trim()
        return if (clean.length <= 4) "****" else "****" + clean.takeLast(4)
    }

    /** Upper-case and check a UID typed by a reader. Returns null unless it is 1 to 32 hex characters. */
    fun normalize(raw: String): String? {
        val v = raw.trim().uppercase()
        if (v.isEmpty() || v.length > 32) return null
        return if (v.all { it in HEX }) v else null
    }
}
