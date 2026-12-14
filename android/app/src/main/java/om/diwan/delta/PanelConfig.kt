package om.diwan.delta

import om.diwan.delta.net.OriginPolicy

/** What the admin entered on the setup screen. */
data class PanelConfig(
    /** Server origin with no path, for example https://diwan.example.om. */
    val serverUrl: String,
    val roomId: Int,
    val token: String,
    /** Optional base64 SHA-256 pin of the server certificate's public key. */
    val spkiPin: String?,
    val allowHttp: Boolean,
    val useWifi: Boolean,
    val useBluetooth: Boolean,
    /** Screen saver: the host stands in front of a plain colour, in place of the photographs. */
    val showHost: Boolean = false,
    /** Demo: a swipe left or right shows the panel in the next room state. For showing the colours, not for a door. */
    val demoSwipe: Boolean = false,
    /** Standalone demo: no server. The panel page and a sample day come from inside the app. */
    val standalone: Boolean = false,
) {
    val origin: OriginPolicy.Origin?
        get() = OriginPolicy.parseServer(serverUrl, allowHttp)

    /** The page for this room. The token goes in the fragment, which is never sent over the network;
     *  the page's core.js moves it into localStorage and sends it as X-Panel-Token. */
    companion object {
        /** The address the standalone demo is shown under. Nothing is listening there: the app answers it itself. */
        const val STANDALONE_URL = "http://diwan.standalone"
        const val STANDALONE_HOST = "diwan.standalone"
    }

    private fun query(): String {
        val parts = listOfNotNull(if (showHost) "scene=0" else null, if (demoSwipe) "demo=1" else null)
        return if (parts.isEmpty()) "" else "?" + parts.joinToString("&")
    }

    fun panelUrl(): String = "$serverUrl/panel/$roomId" + query() + "#token=" + java.net.URLEncoder.encode(token, "UTF-8").replace("+", "%20")
}
