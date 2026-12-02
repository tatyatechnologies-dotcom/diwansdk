package om.diwan.delta.hw

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class CardUidTest {
    @Test
    fun hexIsUpperCaseWithLeadingZeros() {
        val bytes = byteArrayOf(0x04, 0xA1.toByte(), 0x0B, 0x00, 0xFF.toByte(), 0x7F)
        assertEquals("04A10B00FF7F", CardUid.hex(bytes))
    }

    @Test
    fun emptyBytesGiveEmptyString() {
        assertEquals("", CardUid.hex(ByteArray(0)))
    }

    @Test
    fun maskKeepsOnlyLastFour() {
        assertEquals("****E5F6", CardUid.mask("04A1B2C3D4E5F6"))
        assertEquals("****", CardUid.mask("ABCD"))
        assertEquals("****", CardUid.mask(""))
    }

    @Test
    fun maskNeverContainsTheFullUid() {
        val uid = "04A1B2C3D4E5F6"
        val masked = CardUid.mask(uid)
        assertEquals(false, masked.contains(uid.dropLast(4)))
    }

    @Test
    fun normalizeAcceptsHexOnly() {
        assertEquals("04A1B2", CardUid.normalize(" 04a1b2 "))
        assertEquals("0012345678", CardUid.normalize("0012345678"))
        assertNull(CardUid.normalize("04:A1:B2"))
        assertNull(CardUid.normalize(""))
        assertNull(CardUid.normalize("0".repeat(33)))
    }
}
