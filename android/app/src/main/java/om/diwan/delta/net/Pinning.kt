package om.diwan.delta.net

import android.annotation.SuppressLint
import java.security.KeyStore
import java.security.cert.CertificateException
import java.security.cert.X509Certificate
import javax.net.ssl.SSLContext
import javax.net.ssl.SSLSocketFactory
import javax.net.ssl.TrustManager
import javax.net.ssl.TrustManagerFactory
import javax.net.ssl.X509TrustManager

/**
 * Certificate pinning for the app's own HTTPS calls (card check-in and the reachability check).
 * The normal chain check runs first (system CAs plus the client's private CA), then the server
 * certificate's public key must match the pin entered at setup.
 */
object Pinning {
    fun socketFactory(pin: String): SSLSocketFactory {
        val tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm())
        tmf.init(null as KeyStore?)
        val platform = tmf.trustManagers.filterIsInstance<X509TrustManager>().first()
        val ctx = SSLContext.getInstance("TLS")
        ctx.init(null, arrayOf<TrustManager>(PinnedTrustManager(platform, pin)), null)
        return ctx.socketFactory
    }

    /** True when the leaf certificate's public key matches [pin]. */
    fun leafMatches(cert: X509Certificate?, pin: String): Boolean =
        cert != null && SpkiPin.of(cert.publicKey.encoded) == pin

    @SuppressLint("CustomX509TrustManager")
    private class PinnedTrustManager(
        private val platform: X509TrustManager,
        private val pin: String,
    ) : X509TrustManager {
        override fun checkClientTrusted(chain: Array<out X509Certificate>?, authType: String?) {
            platform.checkClientTrusted(chain, authType)
        }

        override fun checkServerTrusted(chain: Array<out X509Certificate>?, authType: String?) {
            platform.checkServerTrusted(chain, authType)
            val leaf = chain?.firstOrNull()
            if (!leafMatches(leaf, pin)) throw CertificateException("Server key does not match the pin set on this panel")
        }

        override fun getAcceptedIssuers(): Array<X509Certificate> = platform.acceptedIssuers
    }
}
