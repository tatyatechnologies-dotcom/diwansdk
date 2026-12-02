"""Errors raised by the Diwan SDK.

Every error from the server becomes a DiwanError (or one of its subclasses) with the HTTP status,
the server's plain-English `detail`, and the `request_id` that also appears in the server log.
"""
from __future__ import annotations

from typing import Optional


class DiwanError(Exception):
    """Base class. `status` is the HTTP status (0 when the server could not be reached)."""

    def __init__(self, status: int, detail: str, request_id: Optional[str] = None):
        self.status = status
        self.detail = detail
        self.request_id = request_id or None
        self.body = None  # the parsed JSON error body, for extra fields such as need_code
        msg = f"{status}: {detail}" if status else detail
        if self.request_id:
            msg += f" (request {self.request_id})"
        super().__init__(msg)


class NetworkError(DiwanError):
    """The server could not be reached, the connection broke, or the request timed out."""

    def __init__(self, detail: str):
        super().__init__(0, detail, None)


class BadRequest(DiwanError):
    """400 or 422: the server refused the input (for example a time in the past or a missing field)."""


class AuthError(DiwanError):
    """401: not signed in, wrong email or password, or an unknown door panel token."""


class Forbidden(DiwanError):
    """403: signed in, but this role cannot do this."""


class NotFound(DiwanError):
    """404: no such booking, room, floor, or action."""


class Conflict(DiwanError):
    """409: the slot was taken, or the next meeting starts too soon."""


class RateLimited(DiwanError):
    """429: too many requests. Wait `retry_after` seconds (may be None) before trying again."""

    def __init__(self, status: int, detail: str, request_id: Optional[str] = None,
                 retry_after: Optional[int] = None):
        super().__init__(status, detail, request_id)
        self.retry_after = retry_after


_BY_STATUS = {400: BadRequest, 422: BadRequest, 401: AuthError, 403: Forbidden, 404: NotFound, 409: Conflict}


def error_for(status: int, detail: str, request_id: Optional[str], retry_after: Optional[int] = None) -> DiwanError:
    if status == 429:
        return RateLimited(status, detail, request_id, retry_after)
    return _BY_STATUS.get(status, DiwanError)(status, detail, request_id)
