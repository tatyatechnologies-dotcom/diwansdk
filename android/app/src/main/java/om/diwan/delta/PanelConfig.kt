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
) {
    val origin: OriginPolicy.Origin?
        get() = OriginPolicy.parseServer(serverUrl, allowHttp)

    /** The page for this room. The token goes in the fragment, which is never sent over the network;
     *  the page's core.js moves it into localStorage and sends it as X-Panel-Token. */
    fun panelUrl(): String = "$serverUrl/panel/$roomId#token=" + java.net.URLEncoder.encode(token, "UTF-8").replace("+", "%20")
}
