package om.diwan.delta.net

import java.net.URI
import java.net.URISyntaxException

/**
 * The panel talks to exactly one server origin (scheme, host, port). Everything else is blocked.
 * Pure logic on java.net.URI, so it can be tested on the JVM.
 */
object OriginPolicy {
    data class Origin(val scheme: String, val host: String, val port: Int) {
        /** As a URL with no path, leaving out the default port. */
        fun toUrl(): String {
            val default = (scheme == "https" && port == 443) || (scheme == "http" && port == 80)
            return if (default) "$scheme://$host" else "$scheme://$host:$port"
        }
    }

    /**
     * Reads the server address typed at setup, for example https://diwan.example.om or
     * https://10.0.0.5:8443/. Only an origin is accepted (an optional trailing "/"), with no
     * user name, path, query or fragment. http is accepted only when [allowHttp] is true.
     */
    fun parseServer(input: String, allowHttp: Boolean): Origin? {
        val text = input.trim()
        if (text.isEmpty()) return null
        val uri = parse(text) ?: return null
        if (uri.rawUserInfo != null || uri.rawQuery != null || uri.rawFragment != null) return null
        val path = uri.rawPath ?: ""
        if (path.isNotEmpty() && path != "/") return null
        val origin = originOf(uri) ?: return null
        if (origin.scheme == "http" && !allowHttp) return null
        return origin
    }

    /** The origin of a URL, or null if it is not an absolute http or https URL with a host. */
    fun originOf(url: String): Origin? = parse(url.trim())?.let { originOf(it) }

    /** True when [url] is on the configured server. Used for page navigation. */
    fun isAllowed(url: String, server: Origin): Boolean = originOf(url) == server

    /**
     * True when the WebView may fetch [url] as part of the page: the server origin itself,
     * inline data: URLs, and blob: URLs that the server's own page created.
     */
    fun isAllowedResource(url: String, server: Origin): Boolean {
        val u = url.trim()
        val lower = u.lowercase()
        if (lower.startsWith("data:")) return true
        if (lower.startsWith("blob:")) return isAllowed(u.substring(5), server)
        return isAllowed(u, server)
    }

    private fun parse(text: String): URI? = try {
        URI(text)
    } catch (e: URISyntaxException) {
        null
    }

    private fun originOf(uri: URI): Origin? {
        val scheme = uri.scheme?.lowercase() ?: return null
        if (scheme != "https" && scheme != "http") return null
        val host = uri.host?.lowercase()?.takeIf { it.isNotEmpty() } ?: return null
        val port = when {
            uri.port in 1..65535 -> uri.port
            uri.port == -1 && scheme == "https" -> 443
            uri.port == -1 && scheme == "http" -> 80
            else -> return null
        }
        return Origin(scheme, host, port)
    }
}
