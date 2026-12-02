package om.diwan.delta.hw

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

class RfidBurstParserTest {
    private fun type(p: RfidBurstParser, text: String, startMs: Long, stepMs: Long): Long {
        var t = startMs
        for (c in text) {
            p.onChar(c, t)
            t += stepMs
        }
        return t
    }

    @Test
    fun fastBurstWithEnterGivesCard() {
        val p = RfidBurstParser()
        val end = type(p, "0012345678", 1000, 8)
        assertEquals("0012345678", p.onEnter(end))
    }

    @Test
    fun hexIsUpperCased() {
        val p = RfidBurstParser()
        val end = type(p, "1a2b3c4d5e", 0, 10)
        assertEquals("1A2B3C4D5E", p.onEnter(end))
    }

    @Test
    fun slowTypingIsNotACard() {
        val p = RfidBurstParser()
        val end = type(p, "0012345678", 0, 150)
        assertNull(p.onEnter(end))
    }

    @Test
    fun pauseStartsANewBurst() {
        val p = RfidBurstParser()
        type(p, "999", 0, 10)
        // 500 ms later a real card arrives; the stray digits are dropped
        val end = type(p, "0004567890", 520, 10)
        assertEquals("0004567890", p.onEnter(end))
    }

    @Test
    fun lateEnterIsRejected() {
        val p = RfidBurstParser()
        val end = type(p, "0012345678", 0, 10)
        assertNull(p.onEnter(end + 200))
    }

    @Test
    fun tooShortIsRejected() {
        val p = RfidBurstParser()
        val end = type(p, "1234", 0, 10)
        assertNull(p.onEnter(end))
    }

    @Test
    fun nonHexResets() {
        val p = RfidBurstParser()
        type(p, "00123", 0, 10)
        assertFalse(p.onChar('Z', 50))
        val end = type(p, "45678", 60, 10)
        assertNull(p.onEnter(end))
    }

    @Test
    fun enterAloneGivesNothing() {
        assertNull(RfidBurstParser().onEnter(0))
    }

    @Test
    fun parserIsReusableAfterACard() {
        val p = RfidBurstParser()
        var end = type(p, "0012345678", 0, 10)
        assertEquals("0012345678", p.onEnter(end))
        end = type(p, "00ABCDEF12", 5000, 10)
        assertEquals("00ABCDEF12", p.onEnter(end))
    }
}
