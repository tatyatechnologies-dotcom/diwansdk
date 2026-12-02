"""Client for a door panel: a device fixed to one room, identified by the X-Panel-Token header."""
from __future__ import annotations

from typing import Any, Dict, Mapping, Optional
from urllib.parse import quote

from ._http import Response, Transport, Verify


class PanelClient:
    """
    >>> p = PanelClient("https://diwan.example.internal", room_id=4, token="...")
    >>> p.state()["state"]   # free, soon, checkin, busy, prep or closed
    """

    def __init__(self, base_url: str, room_id: int, token: Optional[str] = None, *, verify: Verify = True,
                 timeout: float = 15, use_env_proxy: bool = False):
        headers = {"X-Panel-Token": token} if token else {}
        self._t = Transport(base_url, verify=verify, timeout=timeout, headers=headers,
                            use_env_proxy=use_env_proxy, cookies=False)
        self.room_id = room_id
        self._base = f"/api/panel/{quote(str(room_id), safe='')}"

    @property
    def last_response(self) -> Optional[Response]:
        return self._t.last_response

    def state(self) -> Dict[str, Any]:
        """The room's state, its current and next meeting, and today's schedule. Private meetings show only times."""
        return self._t.request("GET", self._base).data

    def _action(self, action: str, minutes: Optional[int] = None, body: Any = None,
                pin: Optional[str] = None) -> Dict[str, Any]:
        params: Mapping[str, Any] = {"minutes": minutes, "pin": pin}
        return self._t.request("POST", f"{self._base}/{action}", params=params, json_body=body).data

    def walkin(self, minutes: int = 30) -> Dict[str, Any]:
        """Take the room now, until the next meeting or `minutes` from now, whichever is sooner."""
        return self._action("walkin", minutes)

    # pin: only for servers with meeting PINs, when the current meeting was booked with one

    def checkin(self, pin: Optional[str] = None) -> Dict[str, Any]:
        return self._action("checkin", pin=pin)

    def extend(self, minutes: int = 30, pin: Optional[str] = None) -> Dict[str, Any]:
        return self._action("extend", minutes, pin=pin)

    def end(self, pin: Optional[str] = None) -> Dict[str, Any]:
        return self._action("end", pin=pin)

    def card(self, card_hex: str, tech: str = "nfc") -> Dict[str, Any]:
        """A staff card held to the panel: checks that person in, or books the free room for them for 30 minutes.
        card_hex is the card ID in hex; tech is "nfc" or "rfid"."""
        return self._action("card", body={"card": card_hex, "tech": tech})

    def logo(self) -> Dict[str, Any]:
        """{"logo": data URI or None, "strings": {...}}."""
        return self._t.request("GET", f"{self._base}/logo").data

    def board(self, floor_id: int) -> Dict[str, Any]:
        """What a lobby screen shows for a floor (same token as the panel). Private meetings show only their times."""
        return self._t.request("GET", f"/api/board/{quote(str(floor_id), safe='')}").data
