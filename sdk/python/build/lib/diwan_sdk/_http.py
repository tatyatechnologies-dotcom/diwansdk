"""The one place the SDK talks to the network. Standard library only.

Rules:
  * Every request goes to the base URL given to the client, and nowhere else. Redirects are not
    followed and proxy settings from the environment are ignored unless you pass use_env_proxy=True.
  * POST and PUT carry an Idempotency-Key (a fresh uuid4 unless you pass one).
  * A GET is retried once after a 5xx reply or a network error. Writes are never retried by the SDK.
  * 429 raises RateLimited with retry_after; other errors raise DiwanError subclasses.
"""
from __future__ import annotations

import http.cookiejar
import json
import socket
import ssl
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime
from typing import Any, Dict, Mapping, Optional, Union

from .errors import DiwanError, NetworkError, error_for

__version__ = "0.1.0"
USER_AGENT = f"diwan-sdk-python/{__version__}"
SESSION_COOKIE = "diwan_sid"

Verify = Union[bool, str]


def to_ts(value: Any) -> int:
    """Unix seconds from an int, a float, or a datetime (a naive datetime is read as local time)."""
    if isinstance(value, bool):
        raise TypeError("A timestamp must be a number or a datetime, not a bool")
    if isinstance(value, datetime):
        return int(value.timestamp())
    if isinstance(value, (int, float)):
        return int(value)
    raise TypeError(f"A timestamp must be a number or a datetime, not {type(value).__name__}")


class Response:
    """What came back: status, headers, raw body, and the parsed JSON (or text) as `data`."""

    def __init__(self, status: int, headers: Mapping[str, str], body: bytes):
        self.status = status
        self.headers = {k.lower(): v for k, v in headers.items()}
        self.body = body
        self.request_id = self.headers.get("x-request-id")
        self.replayed = self.headers.get("x-idempotent-replay") == "true"

    @property
    def data(self) -> Any:
        if not self.body:
            return None
        if "json" in self.headers.get("content-type", ""):
            return json.loads(self.body.decode("utf-8"))
        return self.body.decode("utf-8", errors="replace")


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D401
        return None  # urllib then raises HTTPError with the 3xx status, which we report


def _ssl_context(verify: Verify) -> ssl.SSLContext:
    if verify is True:
        return ssl.create_default_context()
    if verify is False:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        return ctx
    if isinstance(verify, str):
        return ssl.create_default_context(cafile=verify)
    raise TypeError("verify must be True, False, or a path to a CA bundle")


class Transport:
    def __init__(self, base_url: str, *, verify: Verify = True, timeout: float = 15,
                 headers: Optional[Mapping[str, str]] = None, use_env_proxy: bool = False,
                 cookies: bool = True):
        parts = urllib.parse.urlsplit(base_url)
        if parts.scheme not in ("http", "https") or not parts.netloc:
            raise ValueError("base_url must look like https://diwan.example.internal")
        if parts.query or parts.fragment:
            raise ValueError("base_url must not have a query or fragment")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.extra_headers = dict(headers or {})
        self.cookie_jar = http.cookiejar.CookieJar() if cookies else None
        handlers: list = [_NoRedirect(), urllib.request.HTTPSHandler(context=_ssl_context(verify))]
        if not use_env_proxy:
            handlers.append(urllib.request.ProxyHandler({}))
        if self.cookie_jar is not None:
            handlers.append(urllib.request.HTTPCookieProcessor(self.cookie_jar))
        self._opener = urllib.request.build_opener(*handlers)
        self.last_response: Optional[Response] = None

    # ------------------------------------------------------------------ cookies

    @property
    def session_token(self) -> Optional[str]:
        if self.cookie_jar is None:
            return None
        for c in self.cookie_jar:
            if c.name == SESSION_COOKIE:
                return c.value
        return None

    def clear_cookies(self) -> None:
        if self.cookie_jar is not None:
            self.cookie_jar.clear()

    # ------------------------------------------------------------------ requests

    def url(self, path: str, params: Optional[Mapping[str, Any]] = None) -> str:
        if not path.startswith("/") or "://" in path or path.startswith("//"):
            raise ValueError("path must be a server path such as /api/me")
        url = self.base_url + path
        if params:
            clean = {k: v for k, v in params.items() if v is not None}
            if clean:
                url += "?" + urllib.parse.urlencode(clean)
        return url

    def request(self, method: str, path: str, *, params: Optional[Mapping[str, Any]] = None,
                json_body: Any = None, headers: Optional[Mapping[str, str]] = None,
                idempotency_key: Optional[str] = None) -> Response:
        method = method.upper()
        h: Dict[str, str] = {"Accept": "application/json", "User-Agent": USER_AGENT, **self.extra_headers}
        data = None
        if json_body is not None:
            data = json.dumps(json_body).encode("utf-8")
            h["Content-Type"] = "application/json"
        if method in ("POST", "PUT", "PATCH"):
            h["Idempotency-Key"] = idempotency_key or str(uuid.uuid4())
            if data is None:
                data = b""
        if headers:
            h.update(headers)
        url = self.url(path, params)
        attempts = 2 if method == "GET" else 1
        for attempt in range(attempts):
            last = attempt == attempts - 1
            try:
                resp = self._send(method, url, data, h)
            except NetworkError:
                if last:
                    raise
                continue
            if resp.status >= 500 and not last:
                continue
            self.last_response = resp
            if resp.status >= 300:
                raise _error_from(resp)
            return resp
        raise AssertionError("unreachable")

    def _send(self, method: str, url: str, data: Optional[bytes], headers: Mapping[str, str]) -> Response:
        req = urllib.request.Request(url, data=data, headers=dict(headers), method=method)
        try:
            with self._opener.open(req, timeout=self.timeout) as r:
                return Response(r.status, dict(r.headers.items()), r.read())
        except urllib.error.HTTPError as e:
            body = e.read() if e.fp is not None else b""
            return Response(e.code, dict(e.headers.items()) if e.headers else {}, body)
        except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError, ssl.SSLError) as e:
            reason = getattr(e, "reason", e)
            raise NetworkError(f"Could not reach {self.base_url}: {reason}") from e


def _error_from(resp: Response) -> DiwanError:
    detail, rid = None, resp.request_id
    try:
        body = json.loads(resp.body.decode("utf-8")) if resp.body else None
    except (ValueError, UnicodeDecodeError):
        body = None
    if isinstance(body, dict):
        d = body.get("detail")
        detail = d if isinstance(d, str) else (json.dumps(d) if d is not None else None)
        rid = body.get("request_id") or rid
    if 300 <= resp.status < 400:
        detail = "The server answered with a redirect. The SDK does not follow redirects; check base_url."
    if not detail:
        detail = f"HTTP {resp.status}"
    retry = None
    if resp.status == 429:
        ra = resp.headers.get("retry-after", "")
        retry = int(ra) if ra.strip().isdigit() else None
    err = error_for(resp.status, detail, rid, retry)
    err.body = body if isinstance(body, dict) else None
    return err
