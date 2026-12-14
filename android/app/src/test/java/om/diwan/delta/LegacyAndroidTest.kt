package om.diwan.delta

import java.util.Base64
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** The parts written by hand for Android 6 must give exactly what the platform versions give. */
class LegacyAndroidTest {
    @Test
    fun base64MatchesThePlatform() {
        for (n in 0..40) {
            val bytes = ByteArray(n) { (it * 37 + n).toByte() }
            val text = Base64.getEncoder().encodeToString(bytes)
            assertEquals(text, B64.encode(bytes))
            assertArrayEquals(bytes, B64.decode(text))
        }
    }

    @Test(expected = IllegalArgumentException::class)
    fun base64RejectsOtherText() {
        B64.decode("not base64!")
    }

    @Test
    fun pbkdf2MatchesThePlatform() {
        val salt = ByteArray(16) { it.toByte() }
        for (pin in listOf("1234", "00000000", "9731")) {
            val spec = PBEKeySpec(pin.toCharArray(), salt, 1000, 256)
            val expected = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
            assertArrayEquals(expected, PinHasher.pbkdf2(pin.toByteArray(Charsets.UTF_8), salt, 1000, 32))
        }
    }

    @Test
    fun pinStillVerifies() {
        assertTrue(PinHasher.verify("4821", PinHasher.hash("4821")))
    }
}
