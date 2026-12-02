package om.diwan.delta.hw

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RingColorsTest {
    @Test
    fun eachStateHasItsColour() {
        assertEquals(RingLook(0x0A786B, RingEffect.STEADY), RingColors.lookFor(RingState.FREE))
        assertEquals(RingLook(0xD0B26C, RingEffect.STEADY), RingColors.lookFor(RingState.SOON))
        assertEquals(RingLook(0x187373, RingEffect.STEADY), RingColors.lookFor(RingState.CHECKIN))
        assertEquals(RingLook(0x560F12, RingEffect.STEADY), RingColors.lookFor(RingState.BUSY))
        assertEquals(RingLook(0x000000, RingEffect.OFF), RingColors.lookFor(RingState.CLOSED))
        assertEquals(RingLook(0xFFFFFF, RingEffect.PULSE), RingColors.lookFor(RingState.OFFLINE))
    }

    @Test
    fun prepIsGoldDimmed() {
        // 35 % of D0 B2 6C, rounded: 73 62 38
        assertEquals(RingLook(0x493E26, RingEffect.STEADY), RingColors.lookFor(RingState.PREP))
    }

    @Test
    fun dimLimits() {
        assertEquals(0xD0B26C, RingColors.dim(0xD0B26C, 100))
        assertEquals(0x000000, RingColors.dim(0xD0B26C, 0))
        assertEquals(0xFFFFFF, RingColors.dim(0xFFFFFF, 150))
        assertEquals(0x808080, RingColors.dim(0xFFFFFF, 50))
    }

    @Test
    fun wireNamesParse() {
        for (s in RingState.values()) assertEquals(s, RingState.fromWire(s.wire))
        assertEquals(RingState.BUSY, RingState.fromWire(" Busy "))
        assertNull(RingState.fromWire("pending"))
        assertNull(RingState.fromWire(""))
        assertNull(RingState.fromWire(null))
    }
}
