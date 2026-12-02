package om.diwan.delta.hw

import android.app.Activity
import android.nfc.NfcAdapter
import android.nfc.Tag
import android.nfc.tech.MifareClassic
import android.nfc.tech.NfcA
import android.nfc.tech.NfcB
import android.nfc.tech.NfcV
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log

/**
 * 13.56 MHz cards through the standard Android NFC reader mode: ISO 14443 A (including MIFARE Classic),
 * ISO 14443 B and ISO 15693. Only the tag UID is read; no sectors or NDEF data.
 * start() must be called while the activity is resumed, stop() from onPause().
 */
class AndroidNfcReader(private val activity: Activity) : CardReader {
    private val adapter: NfcAdapter? = NfcAdapter.getDefaultAdapter(activity)
    private val main = Handler(Looper.getMainLooper())
    private var listener: CardListener? = null
    private var lastUid: String? = null
    private var lastAtMs = 0L

    val available: Boolean
        get() = adapter != null && adapter.isEnabled

    override fun start(listener: CardListener) {
        this.listener = listener
        val a = adapter
        if (a == null) {
            Log.w(TAG, "no NFC on this device")
            return
        }
        val flags = NfcAdapter.FLAG_READER_NFC_A or
            NfcAdapter.FLAG_READER_NFC_B or
            NfcAdapter.FLAG_READER_NFC_V or
            NfcAdapter.FLAG_READER_SKIP_NDEF_CHECK or
            NfcAdapter.FLAG_READER_NO_PLATFORM_SOUNDS
        val extras = Bundle().apply { putInt(NfcAdapter.EXTRA_READER_PRESENCE_CHECK_DELAY, 250) }
        a.enableReaderMode(activity, { tag -> onTag(tag) }, flags, extras)
    }

    override fun stop() {
        listener = null
        try {
            adapter?.disableReaderMode(activity)
        } catch (e: IllegalStateException) {
            // Activity already paused; reader mode is off anyway.
        }
    }

    /** Called on an NFC binder thread. */
    private fun onTag(tag: Tag) {
        val techs = tag.techList.toSet()
        if (SUPPORTED.none { it in techs }) return
        val id = tag.id ?: return
        if (id.isEmpty()) return
        val uid = CardUid.hex(id)
        main.post {
            val now = SystemClock.elapsedRealtime()
            // A card held on the reader is seen again and again; count it once per 3 s.
            if (uid == lastUid && now - lastAtMs < REPEAT_MS) return@post
            lastUid = uid
            lastAtMs = now
            Log.i(TAG, "nfc card ${CardUid.mask(uid)}")
            listener?.onCard(uid, CardTech.NFC)
        }
    }

    private companion object {
        const val TAG = "DeltaNfc"
        const val REPEAT_MS = 3000L
        val SUPPORTED = setOf(
            NfcA::class.java.name,
            NfcB::class.java.name,
            NfcV::class.java.name,
            MifareClassic::class.java.name,
        )
    }
}
