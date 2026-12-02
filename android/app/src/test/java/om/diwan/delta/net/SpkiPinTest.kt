package om.diwan.delta.net

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.MessageDigest
import java.util.Base64

class SpkiPinTest {
    @Test
    fun pinIsBase64Sha256OfSpki() {
        val key = KeyPairGenerator.getInstance("EC").apply { initialize(256) }.generateKeyPair().public
        val expected = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(key.encoded))
        assertEquals(expected, SpkiPin.of(key.encoded))
        assertEquals(44, SpkiPin.of(key.encoded).length)
    }

    @Test
    fun normalizeAcceptsPrefixAndSpaces() {
        val pin = Base64.getEncoder().encodeToString(ByteArray(32) { it.toByte() })
        assertEquals(pin, SpkiPin.normalize(pin))
        assertEquals(pin, SpkiPin.normalize("sha256/$pin"))
        assertEquals(pin, SpkiPin.normalize(" ${pin.substring(0, 10)} ${pin.substring(10)} "))
    }

    @Test
    fun normalizeRejectsWrongLength() {
        assertNull(SpkiPin.normalize(Base64.getEncoder().encodeToString(ByteArray(20))))
        assertNull(SpkiPin.normalize("not base64 !!"))
        assertNull(SpkiPin.normalize(""))
    }
}
