// Errors raised by the Diwan SDK. Every server error carries the HTTP status, the server's
// plain-English `detail`, and the `requestId` that also appears in the server log.

export class DiwanError extends Error {
  /**
   * @param {number} status HTTP status, or 0 when the server could not be reached
   * @param {string} detail
   * @param {string|null} [requestId]
   */
  constructor(status, detail, requestId = null) {
    let msg = status ? `${status}: ${detail}` : detail;
    if (requestId) msg += ` (request ${requestId})`;
    super(msg);
    this.name = new.target.name;
    this.status = status;
    this.detail = detail;
    this.requestId = requestId || null;
    /** The parsed JSON error body, for extra fields such as need_code. */
    this.body = null;
  }
}

/** The server could not be reached, the connection broke, or the request timed out. */
export class NetworkError extends DiwanError {
  /** @param {string} detail */
  constructor(detail) {
    super(0, detail, null);
  }
}

/** 400 or 422: the server refused the input. */
export class BadRequest extends DiwanError {}
/** 401: not signed in, wrong email or password, or an unknown door panel token. */
export class AuthError extends DiwanError {}
/** 403: signed in, but this role cannot do this. */
export class Forbidden extends DiwanError {}
/** 404: no such booking, room, floor, or action. */
export class NotFound extends DiwanError {}
/** 409: the slot was taken, or the next meeting starts too soon. */
export class Conflict extends DiwanError {}

/** 429: too many requests. Wait `retryAfter` seconds (may be null) before trying again. */
export class RateLimited extends DiwanError {
  /**
   * @param {number} status
   * @param {string} detail
   * @param {string|null} requestId
   * @param {number|null} retryAfter
   */
  constructor(status, detail, requestId = null, retryAfter = null) {
    super(status, detail, requestId);
    this.retryAfter = retryAfter;
  }
}

const BY_STATUS = { 400: BadRequest, 422: BadRequest, 401: AuthError, 403: Forbidden, 404: NotFound, 409: Conflict };

/**
 * @param {number} status
 * @param {string} detail
 * @param {string|null} requestId
 * @param {number|null} [retryAfter]
 * @returns {DiwanError}
 */
export function errorFor(status, detail, requestId, retryAfter = null) {
  if (status === 429) return new RateLimited(status, detail, requestId, retryAfter);
  const Cls = BY_STATUS[status] || DiwanError;
  return new Cls(status, detail, requestId);
}
