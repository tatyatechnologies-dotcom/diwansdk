package om.diwan.delta.hw

import android.util.Log
import android.view.InputDevice
import android.view.KeyEvent

/**
 * 125 kHz (EM4100) readers that present as a USB or serial keyboard.
 * The activity passes every key event to [onKeyEvent]; key presses from real (non-virtual) keyboards
 * that are hex digits or Enter are taken by this reader. The panel page has no text fields, so nothing
 * on the page needs them.
 */
class KeyboardWedgeRfidReader(
    private val parser: RfidBurstParser = RfidBurstParser(),
) : CardReader {
    private var listener: CardListener? = null

    override fun start(listener: CardListener) {
        this.listener = listener
        parser.reset()
    }

    override fun stop() {
        listener = null
        parser.reset()
    }

    /** Returns true when the event was used (the caller should then not pass it on). */
    fun onKeyEvent(event: KeyEvent): Boolean {
        val l = listener ?: return false
        val device = event.device ?: return false
        if (device.isVirtual) return false
        if ((event.source and InputDevice.SOURCE_KEYBOARD) != InputDevice.SOURCE_KEYBOARD) return false

        val code = event.keyCode
        val isEnter = code == KeyEvent.KEYCODE_ENTER || code == KeyEvent.KEYCODE_NUMPAD_ENTER
        val ch = charFor(code)
        if (!isEnter && ch == null) return false
        if (event.action != KeyEvent.ACTION_DOWN) return true

        if (isEnter) {
            val raw = parser.onEnter(event.eventTime) ?: return true
            val uid = CardUid.normalize(raw) ?: return true
            Log.i(TAG, "rfid card ${CardUid.mask(uid)}")
            l.onCard(uid, CardTech.RFID)
        } else if (ch != null) {
            parser.onChar(ch, event.eventTime)
        }
        return true
    }

    private fun charFor(code: Int): Char? = when (code) {
        in KeyEvent.KEYCODE_0..KeyEvent.KEYCODE_9 -> '0' + (code - KeyEvent.KEYCODE_0)
        in KeyEvent.KEYCODE_NUMPAD_0..KeyEvent.KEYCODE_NUMPAD_9 -> '0' + (code - KeyEvent.KEYCODE_NUMPAD_0)
        in KeyEvent.KEYCODE_A..KeyEvent.KEYCODE_F -> 'A' + (code - KeyEvent.KEYCODE_A)
        else -> null
    }

    private companion object {
        const val TAG = "DeltaRfid"
    }
}
