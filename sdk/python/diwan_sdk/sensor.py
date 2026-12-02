"""Client for an occupancy sensor, or the building system that reads one. Uses the X-Sensor-Token header."""
from __future__ import annotations

from typing import Any, Dict, Optional
from urllib.parse import quote

from ._http import Response, Transport, Verify


class SensorClient:
    """
    >>> s = SensorClient("https://diwan.example.internal", token="...")
    >>> s.report(4, occupied=True)   # {"ok": True, "did": "checkin" or None}
    """

    def __init__(self, base_url: str, token: str, *, verify: Verify = True, timeout: float = 15,
                 use_env_proxy: bool = False):
        self._t = Transport(base_url, verify=verify, timeout=timeout, headers={"X-Sensor-Token": token},
                            use_env_proxy=use_env_proxy, cookies=False)

    @property
    def last_response(self) -> Optional[Response]:
        return self._t.last_response

    def report(self, room_id: int, occupied: bool) -> Dict[str, Any]:
        """Say whether the room is occupied now. With sensor_auto_checkin on, this can check a meeting in."""
        return self._t.request("POST", f"/api/sensors/{quote(str(room_id), safe='')}",
                               json_body={"occupied": bool(occupied)}).data
