package om.diwan.delta.net

import android.util.Log
import om.diwan.delta.PanelConfig
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLSocketFactory

/**
 * The app's own calls to the Diwan server, with HttpURLConnection only. Every call carries
 * X-Panel-Token, uses a 10 s timeout, never follows redirects and only goes to the configured origin.
 * Blocking: call from a background thread.
 */
class PanelHttp(private val config: PanelConfig) {
    private val origin = config.origin
    private val pinnedFactory: SSLSocketFactory? = config.spkiPin?.let { Pinning.socketFactory(it) }

    /** GET [path]; returns the HTTP status, or -1 when the server could not be reached. */
    fun get(path: String): Int = request("GET", path, null)

    /** POST a JSON [body] to [path]; returns the HTTP status, or -1 when the server could not be reached. */
    fun postJson(path: String, body: String): Int = request("POST", path, body)

    private fun request(method: String, path: String, body: String?): Int {
        val o = origin ?: return -1
        val target = o.toUrl() + path
        if (!OriginPolicy.isAllowed(target, o)) return -1
        var conn: HttpURLConnection? = null
        return try {
            val c = URL(target).openConnection() as HttpURLConnection
            conn = c
            val f = pinnedFactory
            if (c is HttpsURLConnection && f != null) c.sslSocketFactory = f
            c.connectTimeout = TIMEOUT_MS
            c.readTimeout = TIMEOUT_MS
            c.instanceFollowRedirects = false
            c.useCaches = false
            c.requestMethod = method
            c.setRequestProperty("X-Panel-Token", config.token)
            c.setRequestProperty("Accept", "application/json")
            if (body != null) {
                val bytes = body.toByteArray(Charsets.UTF_8)
                c.doOutput = true
                c.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                c.setRequestProperty("Idempotency-Key", UUID.randomUUID().toString())
                c.setFixedLengthStreamingMode(bytes.size)
                c.outputStream.use { it.write(bytes) }
            }
            val code = c.responseCode
            // Read and drop the body so the connection can be reused.
            try {
                (if (code >= 400) c.errorStream else c.inputStream)?.use { it.readBytes() }
            } catch (e: IOException) {
                // Body not needed.
            }
            code
        } catch (e: IOException) {
            Log.w(TAG, "$method ${pathForLog(path)} failed: ${e.javaClass.simpleName}")
            -1
        } catch (e: RuntimeException) {
            Log.w(TAG, "$method ${pathForLog(path)} failed: ${e.javaClass.simpleName}")
            -1
        } finally {
            conn?.disconnect()
        }
    }

    private fun pathForLog(path: String): String = path.substringBefore('?')

    private companion object {
        const val TAG = "DeltaHttp"
        const val TIMEOUT_MS = 10_000
    }
}
