package om.diwan.delta.hw

enum class CardTech(val wire: String) {
    NFC("nfc"),
    RFID("rfid"),
}

fun interface CardListener {
    /** [uidHex] is upper-case hex. Called on the main thread. */
    fun onCard(uidHex: String, tech: CardTech)
}

/** A source of card reads. start() and stop() are called from the main thread. */
interface CardReader {
    fun start(listener: CardListener)
    fun stop()
}
