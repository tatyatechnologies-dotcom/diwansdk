package om.diwan.delta.net

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class OriginPolicyTest {
    private val server = OriginPolicy.Origin("https", "diwan.example.om", 443)

    @Test
    fun parsesServerOrigins() {
        assertEquals(server, OriginPolicy.parseServer("https://diwan.example.om", false))
        assertEquals(server, OriginPolicy.parseServer(" https://Diwan.Example.OM/ ", false))
        assertEquals(OriginPolicy.Origin("https", "10.0.0.5", 8443), OriginPolicy.parseServer("https://10.0.0.5:8443", false))
    }

    @Test
    fun rejectsBadServerInput() {
        assertNull(OriginPolicy.parseServer("diwan.example.om", false))
        assertNull(OriginPolicy.parseServer("https://diwan.example.om/panel/3", false))
        assertNull(OriginPolicy.parseServer("https://user@diwan.example.om", false))
        assertNull(OriginPolicy.parseServer("https://diwan.example.om?x=1", false))
        assertNull(OriginPolicy.parseServer("ftp://diwan.example.om", false))
        assertNull(OriginPolicy.parseServer("", false))
    }

    @Test
    fun httpOnlyWhenAllowed() {
        assertNull(OriginPolicy.parseServer("http://10.0.0.5:8000", false))
        assertEquals(OriginPolicy.Origin("http", "10.0.0.5", 8000), OriginPolicy.parseServer("http://10.0.0.5:8000", true))
    }

    @Test
    fun toUrlDropsDefaultPort() {
        assertEquals("https://diwan.example.om", server.toUrl())
        assertEquals("https://10.0.0.5:8443", OriginPolicy.Origin("https", "10.0.0.5", 8443).toUrl())
        assertEquals("http://h", OriginPolicy.Origin("http", "h", 80).toUrl())
    }

    @Test
    fun allowsOnlyTheServerOrigin() {
        assertTrue(OriginPolicy.isAllowed("https://diwan.example.om/panel/3#token=abc", server))
        assertTrue(OriginPolicy.isAllowed("https://diwan.example.om:443/api/panel/3", server))
        assertTrue(OriginPolicy.isAllowed("HTTPS://DIWAN.EXAMPLE.OM/static/js/core.js", server))
        assertFalse(OriginPolicy.isAllowed("http://diwan.example.om/panel/3", server))
        assertFalse(OriginPolicy.isAllowed("https://diwan.example.om:8443/", server))
        assertFalse(OriginPolicy.isAllowed("https://diwan.example.om.evil.test/", server))
        assertFalse(OriginPolicy.isAllowed("https://evil.test/?u=https://diwan.example.om", server))
        assertFalse(OriginPolicy.isAllowed("file:///sdcard/x.html", server))
        assertFalse(OriginPolicy.isAllowed("javascript:alert(1)", server))
        assertFalse(OriginPolicy.isAllowed("intent://scan/#Intent;end", server))
        assertFalse(OriginPolicy.isAllowed("not a url", server))
    }

    @Test
    fun resourcesAllowDataAndOwnBlobs() {
        assertTrue(OriginPolicy.isAllowedResource("data:image/png;base64,AAAA", server))
        assertTrue(OriginPolicy.isAllowedResource("blob:https://diwan.example.om/1234-5678", server))
        assertFalse(OriginPolicy.isAllowedResource("blob:https://evil.test/1234", server))
        assertFalse(OriginPolicy.isAllowedResource("https://fonts.example.com/a.woff2", server))
        assertTrue(OriginPolicy.isAllowedResource("https://diwan.example.om/api/qr.svg?data=x", server))
    }
}
