// The one place the SDK talks to the network. No dependencies; uses the global fetch.
//
// Rules:
//  * Every request goes to the base URL given to the client, and nowhere else. Redirects are not followed.
//  * POST and PUT carry an Idempotency-Key (a fresh uuid4 unless you pass one).
//  * A GET is retried once after a 5xx reply or a network error. Writes are never retried by the SDK.
//  * 429 throws RateLimited with retryAfter; other errors throw DiwanError subclasses.
//  * In Node, cookies are not automatic: the diwan_sid session cookie is kept in memory and sent back.
//    In a browser the browser keeps it (it is HttpOnly, so scripts never see it).

import { NetworkError, DiwanError, errorFor } from './errors.js';

export const VERSION = '0.1.0';
export const SESSION_COOKIE = 'diwan_sid';

/**
 * Unix seconds from a number of seconds or a Date.
 * @param {number|Date} value
 * @returns {number}
 */
export function toTs(value) {
  if (value instanceof Date) {
    const t = value.getTime();
    if (Number.isNaN(t)) throw new TypeError('Invalid Date');
    return Math.floor(t / 1000);
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (Math.abs(value) > 1e11) throw new TypeError('Timestamps are unix seconds; this looks like milliseconds (Date.now()). Divide by 1000 or pass a Date.');
    return Math.trunc(value);
  }
  throw new TypeError('A timestamp must be a number of unix seconds or a Date');
}

async function uuid4() {
  let c = globalThis.crypto;
  if (!c || typeof c.getRandomValues !== 'function') {
    c = (await import('node:crypto')).webcrypto; // Node 18 without the global
  }
  if (typeof c.randomUUID === 'function') return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export class DiwanResponse {
  /**
   * @param {number} status
   * @param {Headers} headers
   * @param {string} text
   */
  constructor(status, headers, text) {
    this.status = status;
    this.headers = headers;
    this.text = text;
    this.requestId = headers.get('x-request-id');
    this.replayed = headers.get('x-idempotent-replay') === 'true';
  }

  get data() {
    if (!this.text) return null;
    if ((this.headers.get('content-type') || '').includes('json')) return JSON.parse(this.text);
    return this.text;
  }
}

function setCookieLines(headers) {
  if (typeof headers.getSetCookie === 'function') return headers.getSetCookie();
  const raw = headers.get('set-cookie');
  return raw ? raw.split(/,(?=\s*[A-Za-z0-9_\-]+=)/) : [];
}

export class Transport {
  /**
   * @param {string} baseUrl
   * @param {{timeout?: number, headers?: Record<string,string>, fetch?: typeof fetch, cookies?: boolean}} [opts]
   */
  constructor(baseUrl, opts = {}) {
    let u;
    try {
      u = new URL(baseUrl);
    } catch {
      throw new TypeError('baseUrl must look like https://diwan.example.internal');
    }
    if (!['http:', 'https:'].includes(u.protocol)) throw new TypeError('baseUrl must be http or https');
    if (u.search || u.hash) throw new TypeError('baseUrl must not have a query or fragment');
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeout = opts.timeout ?? 15;
    this.extraHeaders = { ...(opts.headers || {}) };
    this.fetch = opts.fetch || globalThis.fetch;
    if (typeof this.fetch !== 'function') throw new TypeError('No fetch available; use Node 18+ or pass opts.fetch');
    this.useCookies = opts.cookies !== false;
    /** @type {string|null} */
    this.sessionToken = null;
    /** @type {DiwanResponse|null} */
    this.lastResponse = null;
  }

  url(path, params) {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('://')) {
      throw new TypeError('path must be a server path such as /api/me');
    }
    let url = this.baseUrl + path;
    if (params) {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) q.append(k, String(v));
      const s = q.toString();
      if (s) url += '?' + s;
    }
    return url;
  }

  clearCookies() {
    this.sessionToken = null;
  }

  _keepCookie(headers) {
    if (!this.useCookies) return;
    for (const line of setCookieLines(headers)) {
      const [pair, ...attrs] = line.split(';');
      const eq = pair.indexOf('=');
      if (eq < 0 || pair.slice(0, eq).trim() !== SESSION_COOKIE) continue;
      let value = pair.slice(eq + 1).trim().replace(/^"(.*)"$/, '$1');
      for (const a of attrs) {
        const [k, v = ''] = a.trim().split('=');
        if (k.toLowerCase() === 'max-age' && Number(v) <= 0) value = '';
        if (k.toLowerCase() === 'expires' && Date.parse(v) <= Date.now()) value = '';
      }
      this.sessionToken = value || null;
    }
  }

  /**
   * @param {string} method
   * @param {string} path
   * @param {{params?: object, json?: any, headers?: Record<string,string>, idempotencyKey?: string}} [opts]
   * @returns {Promise<DiwanResponse>}
   */
  async request(method, path, opts = {}) {
    method = method.toUpperCase();
    const url = this.url(path, opts.params);
    const h = { Accept: 'application/json', ...this.extraHeaders };
    let body;
    if (opts.json !== undefined) {
      body = JSON.stringify(opts.json);
      h['Content-Type'] = 'application/json';
    }
    if (['POST', 'PUT', 'PATCH'].includes(method)) h['Idempotency-Key'] = opts.idempotencyKey || (await uuid4());
    Object.assign(h, opts.headers || {});
    const attempts = method === 'GET' ? 2 : 1;
    for (let i = 0; i < attempts; i++) {
      const last = i === attempts - 1;
      let res;
      try {
        res = await this._send(method, url, body, h);
      } catch (e) {
        if (e instanceof NetworkError && !last) continue;
        throw e;
      }
      if (res.status >= 500 && !last) continue;
      this.lastResponse = res;
      if (res.status >= 300 || res.status === 0) throw errorFrom(res);
      return res;
    }
    throw new Error('unreachable');
  }

  async _send(method, url, body, headers) {
    const h = { ...headers };
    if (this.useCookies && this.sessionToken) h.Cookie = `${SESSION_COOKIE}=${this.sessionToken}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeout * 1000);
    try {
      const r = await this.fetch(url, {
        method, headers: h, body, redirect: 'manual', credentials: 'include', signal: ctrl.signal,
      });
      if (r.type === 'opaqueredirect') return new DiwanResponse(302, new Headers(), '');
      const text = await r.text();
      this._keepCookie(r.headers);
      return new DiwanResponse(r.status, r.headers, text);
    } catch (e) {
      if (e instanceof DiwanError) throw e;
      const why = e && e.name === 'AbortError' ? `timed out after ${this.timeout}s` : (e && (e.cause?.code || e.message)) || String(e);
      throw new NetworkError(`Could not reach ${this.baseUrl}: ${why}`);
    } finally {
      clearTimeout(timer);
    }
  }
}

/** @param {DiwanResponse} res */
function errorFrom(res) {
  let detail = null;
  let rid = res.requestId;
  let parsed = null;
  try {
    const b = res.text ? JSON.parse(res.text) : null;
    parsed = b;
    if (b && typeof b === 'object') {
      detail = typeof b.detail === 'string' ? b.detail : b.detail != null ? JSON.stringify(b.detail) : null;
      rid = b.request_id || rid;
    }
  } catch { /* not JSON */ }
  if (res.status >= 300 && res.status < 400) {
    detail = 'The server answered with a redirect. The SDK does not follow redirects; check baseUrl.';
  }
  if (!detail) detail = `HTTP ${res.status}`;
  let retry = null;
  if (res.status === 429) {
    const ra = (res.headers.get('retry-after') || '').trim();
    retry = /^\d+$/.test(ra) ? Number(ra) : null;
  }
  const err = errorFor(res.status, detail, rid || null, retry);
  err.body = parsed && typeof parsed === 'object' ? parsed : null;
  return err;
}
