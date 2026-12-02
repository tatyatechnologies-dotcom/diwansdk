package om.diwan.delta.net

import java.security.MessageDigest
import java.util.Base64

/**
 * SHA-256 pins of a certificate's public key (SubjectPublicKeyInfo), written in base64,
 * the same form as `openssl ... | openssl dgst -sha256 -binary | base64` and HPKP "sha256/..." pins.
 */
object SpkiPin {
    /** Pin of a DER-encoded SubjectPublicKeyInfo (PublicKey.getEncoded()). */
    fun of(spkiDer: ByteArray): String =
        Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(spkiDer))

    /**
     * Cleans a pin typed at setup: drops an optional "sha256/" prefix and spaces.
     * Returns null unless it is base64 for exactly 32 bytes.
     */
    fun normalize(input: String): String? {
        var v = input.filterNot { it.isWhitespace() }
        if (v.startsWith("sha256/", ignoreCase = true)) v = v.substring(7)
        if (v.isEmpty()) return null
        val bytes = try {
            Base64.getDecoder().decode(v)
        } catch (e: IllegalArgumentException) {
            return null
        }
        if (bytes.size != 32) return null
        return Base64.getEncoder().encodeToString(bytes)
    }
}
