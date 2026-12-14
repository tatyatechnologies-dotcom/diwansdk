package om.diwan.delta

import java.security.MessageDigest
import java.security.SecureRandom
import java.security.NoSuchAlgorithmException
import javax.crypto.Mac
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.SecretKeySpec
import javax.crypto.spec.PBEKeySpec

/** Setup PIN storage: PBKDF2-HMAC-SHA256 with a random salt. Only the hash is kept. */
object PinHasher {
    private const val ITERATIONS = 120_000
    private const val BITS = 256

    fun hash(pin: String): String {
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        return "v1:$ITERATIONS:" + b64(salt) + ":" + b64(derive(pin, salt, ITERATIONS))
    }

    fun verify(pin: String, stored: String): Boolean {
        val parts = stored.split(":")
        if (parts.size != 4 || parts[0] != "v1") return false
        val iterations = parts[1].toIntOrNull() ?: return false
        val salt = try { B64.decode(parts[2]) } catch (e: IllegalArgumentException) { return false }
        val expected = try { B64.decode(parts[3]) } catch (e: IllegalArgumentException) { return false }
        return MessageDigest.isEqual(derive(pin, salt, iterations), expected)
    }

    private fun derive(pin: String, salt: ByteArray, iterations: Int): ByteArray {
        val spec = PBEKeySpec(pin.toCharArray(), salt, iterations, BITS)
        return try {
            SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        } catch (e: NoSuchAlgorithmException) {
            // Android 6 and 7 do not ship this algorithm; the same result is worked out with HMAC-SHA256.
            pbkdf2(pin.toByteArray(Charsets.UTF_8), salt, iterations, BITS / 8)
        } finally {
            spec.clearPassword()
        }
    }

    /** PBKDF2 (RFC 8018) with HMAC-SHA256. */
    internal fun pbkdf2(password: ByteArray, salt: ByteArray, iterations: Int, length: Int): ByteArray {
        val mac = Mac.getInstance("HmacSHA256").apply { init(SecretKeySpec(password, "HmacSHA256")) }
        val out = ByteArray(length)
        var block = 1
        var done = 0
        while (done < length) {
            mac.update(salt)
            mac.update(byteArrayOf((block ushr 24).toByte(), (block ushr 16).toByte(), (block ushr 8).toByte(), block.toByte()))
            var u = mac.doFinal()
            val t = u.copyOf()
            for (i in 1 until iterations) {
                u = mac.doFinal(u)
                for (k in t.indices) t[k] = (t[k].toInt() xor u[k].toInt()).toByte()
            }
            val n = minOf(t.size, length - done)
            System.arraycopy(t, 0, out, done, n)
            done += n
            block++
        }
        return out
    }

    private fun b64(b: ByteArray): String = B64.encode(b)
}
