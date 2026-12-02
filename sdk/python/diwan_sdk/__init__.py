"""Diwan SDK for Python. Standard library only, no telemetry; it talks only to the base URL you give it."""
from ._http import __version__, Response, to_ts
from .client import Client
from .errors import (AuthError, BadRequest, Conflict, DiwanError, Forbidden, NetworkError, NotFound,
                     RateLimited)
from .panel import PanelClient
from .sensor import SensorClient

__all__ = ["Client", "PanelClient", "SensorClient", "Response", "to_ts", "__version__", "DiwanError", "NetworkError",
           "BadRequest", "AuthError", "Forbidden", "NotFound", "Conflict", "RateLimited"]
