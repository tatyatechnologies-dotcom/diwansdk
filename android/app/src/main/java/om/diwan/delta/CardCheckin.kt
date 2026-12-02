package om.diwan.delta

import android.os.Handler
import android.util.Log
import om.diwan.delta.hw.CardTech
import om.diwan.delta.hw.CardUid
import om.diwan.delta.net.PanelHttp
import java.util.concurrent.ExecutorService

/**
 * Sends a card read to the server:
 *   POST <server>/api/panel/<roomId>/card
 *   X-Panel-Token: <token>
 *   Content-Type: application/json
 *   {"card": "<upper-case hex UID>", "tech": "nfc" | "rfid"}
 * The result (HTTP status, or -1 when unreachable) is delivered on the main thread.
 */
class CardCheckin(
    private val config: PanelConfig,
    private val http: PanelHttp,
    private val io: ExecutorService,
    private val main: Handler,
) {
    fun submit(uid: String, tech: CardTech, done: (Int) -> Unit) {
        val card = CardUid.normalize(uid) ?: return
        val path = "/api/panel/${config.roomId}/card"
        io.execute {
            val code = http.postJson(path, body(card, tech))
            Log.i(TAG, "card ${CardUid.mask(card)} (${tech.wire}) -> $code")
            main.post { done(code) }
        }
    }

    companion object {
        private const val TAG = "DeltaCard"

        /** The JSON body. [card] must already be upper-case hex, so no escaping is needed. */
        fun body(card: String, tech: CardTech): String = "{\"card\":\"$card\",\"tech\":\"${tech.wire}\"}"
    }
}
