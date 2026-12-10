"""Client for the Diwan booking API. See README.md for a walk-through."""
from __future__ import annotations

from typing import Any, Dict, Iterable, Iterator, List, Mapping, Optional
from urllib.parse import quote

from ._http import Response, Transport, Verify, to_ts


def _p(value: Any) -> str:
    """One path segment, escaped."""
    return quote(str(value), safe="")


class _Group:
    def __init__(self, t: Transport):
        self._t = t

    def _get(self, path: str, **params: Any) -> Any:
        return self._t.request("GET", path, params=params).data

    def _post(self, path: str, body: Any = None, *, params: Optional[Mapping[str, Any]] = None,
              idempotency_key: Optional[str] = None) -> Any:
        return self._t.request("POST", path, params=params, json_body=body, idempotency_key=idempotency_key).data

    def _put(self, path: str, body: Any, *, idempotency_key: Optional[str] = None) -> Any:
        return self._t.request("PUT", path, json_body=body, idempotency_key=idempotency_key).data

    def _delete(self, path: str) -> Any:
        return self._t.request("DELETE", path).data


# --------------------------------------------------------------------------- staff groups

class Rooms(_Group):
    def search(self, start: Any, end: Any, capacity: int = 1, equipment: Iterable[str] = (),
               building: Optional[int] = None) -> List[Dict[str, Any]]:
        """Free rooms for [start, end), smallest that fits first, favourites before others."""
        return self._get("/api/rooms/search", start=to_ts(start), end=to_ts(end), capacity=capacity,
                         equipment=",".join(equipment), building=building)

    def toggle_favourite(self, room_id: int) -> Dict[str, Any]:
        """Add or remove a favourite room. Returns {"favourites": [...]}."""
        return self._post(f"/api/favourites/{_p(room_id)}")


class Bookings(_Group):
    def create(self, resource_id: int, start: Any, end: Any, *, kind: str = "room", title: str = "",
               attendees: int = 1, services: Iterable[str] = (), repeat: str = "none", count: int = 1,
               private: bool = False, pin: Optional[str] = None,
               idempotency_key: Optional[str] = None) -> Dict[str, Any]:
        """Book a room or desk. Returns {"ids": [...], "skipped": [...], "status": "confirmed" | "pending"}.

        private=True (rooms only): door panels, floor plans and the people finder show only the time,
        never the title or the host, to anyone but you.
        """
        body = {"kind": kind, "resource_id": resource_id, "start": to_ts(start), "end": to_ts(end),
                "title": title, "attendees": attendees, "services": list(services), "repeat": repeat,
                "count": count, "private": bool(private)}
        if pin is not None:
            body["pin"] = pin  # servers that support meeting PINs: 4 to 8 digits asked for at the door
        return self._post("/api/bookings", body, idempotency_key=idempotency_key)

    def mine(self) -> Dict[str, Any]:
        """Your upcoming bookings plus the last 15 past ones: {"bookings", "stats", "now", "window"}."""
        return self._get("/api/bookings/mine")

    def _act(self, booking_id: int, action: str, minutes: Optional[int] = None) -> Dict[str, Any]:
        params = {"minutes": minutes} if minutes is not None else None
        return self._post(f"/api/bookings/{_p(booking_id)}/{action}", params=params)

    def check_in(self, booking_id: int) -> Dict[str, Any]:
        return self._act(booking_id, "checkin")

    def cancel(self, booking_id: int) -> Dict[str, Any]:
        return self._act(booking_id, "cancel")

    def extend(self, booking_id: int, minutes: int = 15) -> Dict[str, Any]:
        return self._act(booking_id, "extend", minutes)

    def end(self, booking_id: int) -> Dict[str, Any]:
        return self._act(booking_id, "end")

    def check_in_at(self, kind: str, resource_id: int) -> Dict[str, Any]:
        """QR sticker check-in: checks in your booking on this room or desk that is open for check-in."""
        return self._post(f"/api/checkin/{_p(kind)}/{_p(resource_id)}")


class Floors(_Group):
    def live(self, floor_id: int, at: Any = None, until: Any = None) -> Dict[str, Any]:
        """Every room and desk on a floor with its state. Private meetings show only their times."""
        return self._get(f"/api/floors/{_p(floor_id)}/live",
                         at=to_ts(at) if at is not None else None, until=to_ts(until) if until is not None else None)


class People(_Group):
    def search(self, q: str = "", limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        return self._get("/api/people", q=q, limit=limit, offset=offset)


class Visitors(_Group):
    def list(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        return self._get("/api/visitors", limit=limit, offset=offset)

    def invite(self, name: str, company: str = "", arrive: Any = None, *,
               idempotency_key: Optional[str] = None) -> Dict[str, Any]:
        """Returns {"code": "ABC123"}, the reception code for the visitor."""
        if arrive is None:
            raise TypeError("arrive is required (unix seconds or a datetime)")
        return self._post("/api/visitors", {"name": name, "company": company, "arrive": to_ts(arrive)},
                          idempotency_key=idempotency_key)


class Issues(_Group):
    KINDS = ("screen", "video", "cleaning", "temperature", "furniture", "other")

    def report(self, room_id: int, kind: str, note: str = "", *, idempotency_key: Optional[str] = None) -> Dict[str, Any]:
        return self._post("/api/issues", {"room_id": room_id, "kind": kind, "note": note},
                          idempotency_key=idempotency_key)


class TwoStep(_Group):
    """Two-step sign-in (TOTP) for the signed-in person."""

    def setup(self) -> Dict[str, Any]:
        """Starts setup. Returns {"secret", "uri"}; show the otpauth:// uri as a QR code in an authenticator app."""
        return self._post("/api/me/2fa/setup")

    def enable(self, code: str) -> Dict[str, Any]:
        """Turns it on with the first 6-digit code from the app."""
        return self._post("/api/me/2fa/enable", {"code": code})

    def disable(self, code: str) -> Dict[str, Any]:
        return self._post("/api/me/2fa/disable", {"code": code})


class Shared(_Group):
    """Rooms that other organisations on the same server share (servers with DIWAN_TENANTS only)."""

    def rooms(self, start: Any, end: Any) -> List[Dict[str, Any]]:
        return self._get("/api/shared/rooms", start=to_ts(start), end=to_ts(end))

    def book(self, organisation: str, room_id: int, start: Any, end: Any, title: str = "", attendees: int = 1, *,
             idempotency_key: Optional[str] = None) -> Dict[str, Any]:
        """Asks for a shared room. It always goes to the other organisation for approval: {"id", "status": "pending"}."""
        return self._post("/api/shared/bookings", {"organisation": organisation, "room_id": room_id,
                                                   "start": to_ts(start), "end": to_ts(end), "title": title,
                                                   "attendees": attendees}, idempotency_key=idempotency_key)


# --------------------------------------------------------------------------- admin groups

class _Approvals(_Group):
    def list(self) -> List[Dict[str, Any]]:
        return self._get("/api/admin/approvals")

    def decide(self, booking_id: int, decision: str) -> Dict[str, Any]:
        """decision is "approve" or "reject"."""
        return self._post(f"/api/admin/approvals/{_p(booking_id)}/{_p(decision)}")

    def approve(self, booking_id: int) -> Dict[str, Any]:
        return self.decide(booking_id, "approve")

    def reject(self, booking_id: int) -> Dict[str, Any]:
        return self.decide(booking_id, "reject")


class _Rules(_Group):
    def get(self) -> Dict[str, int]:
        return self._get("/api/admin/rules")

    def put(self, changes: Mapping[str, int]) -> Dict[str, int]:
        """Change some rules (admin only). Returns the full rule set."""
        return self._put("/api/admin/rules", dict(changes))


class _AdminRooms(_Group):
    def create(self, floor_id: int, name: str, capacity: int, *, name_ar: str = "", x: int = 400, y: int = 400,
               w: int = 140, h: int = 110) -> Dict[str, Any]:
        return self._post("/api/admin/rooms", {"floor_id": floor_id, "name": name, "name_ar": name_ar,
                                               "capacity": capacity, "x": x, "y": y, "w": w, "h": h})

    def update(self, room_id: int, **fields: Any) -> Dict[str, Any]:
        """Fields: name, name_ar, capacity, equipment, x, y, w, h, requires_approval, active, panel_lang."""
        return self._put(f"/api/admin/rooms/{_p(room_id)}", fields)

    def place(self, room_id: int, zone: Optional[str] = None, shared: Optional[bool] = None) -> Dict[str, Any]:
        """Set the room's zone, and whether other organisations may ask for it. None leaves a field as it is."""
        body = {k: v for k, v in (("zone", zone), ("shared", shared)) if v is not None}
        return self._put(f"/api/admin/rooms/{_p(room_id)}/place", body)


class _AdminDesks(_Group):
    def update(self, desk_id: int, **fields: Any) -> Dict[str, Any]:
        """Fields: x, y, active."""
        return self._put(f"/api/admin/desks/{_p(desk_id)}", fields)


class _AdminIssues(_Group):
    def list(self, limit: int = 200, offset: int = 0) -> List[Dict[str, Any]]:
        return self._get("/api/admin/issues", limit=limit, offset=offset)

    def resolve(self, issue_id: int) -> Dict[str, Any]:
        return self._post(f"/api/admin/issues/{_p(issue_id)}/resolve")


class _AdminVisitors(_Group):
    def arrive(self, visitor_id: int) -> Dict[str, Any]:
        return self._post(f"/api/admin/visitors/{_p(visitor_id)}/arrive")


class _AdminGroups(_Group):
    """Groups limit who may book a room: a room linked to groups can only be booked by their members."""

    def list(self) -> List[Dict[str, Any]]:
        return self._get("/api/admin/groups")

    def create(self, name: str) -> Dict[str, Any]:
        return self._post("/api/admin/groups", {"name": name})

    def delete(self, group_id: int) -> Dict[str, Any]:
        return self._delete(f"/api/admin/groups/{_p(group_id)}")

    def set_users(self, group_id: int, user_ids: Iterable[int]) -> Dict[str, Any]:
        """Replaces the group's members."""
        return self._put(f"/api/admin/groups/{_p(group_id)}/users", {"ids": [int(i) for i in user_ids]})

    def set_rooms(self, group_id: int, room_ids: Iterable[int]) -> Dict[str, Any]:
        """Replaces the rooms limited to this group."""
        return self._put(f"/api/admin/groups/{_p(group_id)}/rooms", {"ids": [int(i) for i in room_ids]})


class _AdminUsers(_Group):
    def set_card(self, user_id: int, card: str, tech: str = "nfc") -> Dict[str, Any]:
        """Register a staff card (hex ID; tech "nfc" or "rfid"). The server keeps only a keyed hash."""
        return self._put(f"/api/admin/users/{_p(user_id)}/card", {"card": card, "tech": tech})

    def clear_card(self, user_id: int) -> Dict[str, Any]:
        return self._delete(f"/api/admin/users/{_p(user_id)}/card")


class _AdminDirectory(_Group):
    def import_people(self, people: Iterable[Mapping[str, Any]], deactivate_missing: bool = False) -> Dict[str, int]:
        """Create or update staff from a directory export. Each person: name, email, and optionally name_ar, role,
        dept, external_id, groups. Returns {"created", "updated", "deactivated"}."""
        return self._post("/api/admin/directory/import", {"people": [dict(p) for p in people],
                                                          "deactivate_missing": bool(deactivate_missing)})


class _AdminNotices(_Group):
    def list(self) -> List[Dict[str, Any]]:
        return self._get("/api/admin/notices")

    def create(self, title: str, starts: Any, ends: Any, *, title_ar: str = "", body: str = "", body_ar: str = "",
               floor_id: Optional[int] = None, room_id: Optional[int] = None) -> Dict[str, Any]:
        """A notice for door panels and lobby boards, for up to one year. Limit it to a floor or room, or show it everywhere."""
        return self._post("/api/admin/notices", {"title": title, "title_ar": title_ar, "body": body, "body_ar": body_ar,
                                                 "starts": to_ts(starts), "ends": to_ts(ends), "floor_id": floor_id,
                                                 "room_id": room_id})

    def delete(self, notice_id: int) -> Dict[str, Any]:
        return self._delete(f"/api/admin/notices/{_p(notice_id)}")


class _AdminBrand(_Group):
    def put(self, org_name: str = "", org_name_ar: str = "", theme: str = "sage",
            logo: Optional[str] = None) -> Dict[str, Any]:
        """theme: "ivory", "graphite" or "sage". logo: base64 PNG, JPEG or WebP; "" removes it; None leaves it."""
        body: Dict[str, Any] = {"org_name": org_name, "org_name_ar": org_name_ar, "theme": theme}
        if logo is not None:
            body["logo"] = logo
        return self._put("/api/admin/brand", body)


class _AdminStrings(_Group):
    def put(self, en: Optional[Mapping[str, str]] = None, ar: Optional[Mapping[str, str]] = None) -> Dict[str, Any]:
        """Replace the custom wording. Keys are lowercase words with underscores; values up to 200 characters."""
        return self._put("/api/admin/strings", {"en": dict(en or {}), "ar": dict(ar or {})})


class _AdminSites(_Group):
    def create(self, name: str, name_ar: str = "", building_ids: Iterable[int] = ()) -> Dict[str, Any]:
        return self._post("/api/admin/sites", {"name": name, "name_ar": name_ar,
                                               "building_ids": [int(b) for b in building_ids]})


class _AdminIntegrations(_Group):
    def get(self) -> Dict[str, Any]:
        return self._get("/api/admin/integrations")

    def put(self, webhook: Optional[Mapping[str, Any]] = None, graph: Optional[Mapping[str, Any]] = None) -> Dict[str, Any]:
        """Calendar connector settings. Secrets belong in the server environment; the server refuses keys named *secret*."""
        return self._put("/api/admin/integrations", {"webhook": dict(webhook) if webhook is not None else None,
                                                     "graph": dict(graph) if graph is not None else None})


class Admin(_Group):
    """Manager and admin calls. Some (rules.put, rooms, desks) are admin only."""

    def __init__(self, t: Transport):
        super().__init__(t)
        self.approvals = _Approvals(t)
        self.rules = _Rules(t)
        self.rooms = _AdminRooms(t)
        self.desks = _AdminDesks(t)
        self.issues = _AdminIssues(t)
        self.visitors = _AdminVisitors(t)
        self.groups = _AdminGroups(t)
        self.users = _AdminUsers(t)
        self.directory = _AdminDirectory(t)
        self.notices = _AdminNotices(t)
        self.brand = _AdminBrand(t)
        self.strings = _AdminStrings(t)
        self.sites = _AdminSites(t)
        self.integrations = _AdminIntegrations(t)

    def overview(self) -> Dict[str, Any]:
        return self._get("/api/admin/overview")

    def report(self, days: int = 14) -> Dict[str, Any]:
        return self._get("/api/admin/report", days=days)

    def export_csv(self) -> str:
        """All bookings (newest 5000) as CSV text, times in UTC."""
        return self._t.request("GET", "/api/admin/export.csv").body.decode("utf-8")

    def report_csv(self, days: int = 30) -> str:
        """Per room, per day analytics as CSV text (1 to 366 days)."""
        return self._t.request("GET", "/api/admin/report.csv", params={"days": days}).body.decode("utf-8")

    def panels(self) -> List[Dict[str, Any]]:
        return self._get("/api/admin/panels")

    def audit(self, limit: int = 200, before: Optional[int] = None) -> Dict[str, Any]:
        """One page of the audit log, newest first: {"rows", "next_before", "verify"}."""
        return self._get("/api/admin/audit", limit=limit, before=before)

    def iter_audit(self, page_size: int = 200, before: Optional[int] = None) -> Iterator[Dict[str, Any]]:
        """Every audit row, newest first, fetching pages as you go."""
        while True:
            page = self.audit(limit=page_size, before=before)
            yield from page["rows"]
            before = page.get("next_before")
            if before is None:
                return


# --------------------------------------------------------------------------- the client

class Client:
    """Talks to one Diwan server, and only that server.

    >>> c = Client("https://diwan.example.internal")
    >>> c.sign_in("name@example.org", "password")
    >>> c.rooms.search(start, end, capacity=4)
    """

    def __init__(self, base_url: str, *, verify: Verify = True, timeout: float = 15,
                 headers: Optional[Mapping[str, str]] = None, use_env_proxy: bool = False):
        self._t = Transport(base_url, verify=verify, timeout=timeout, headers=headers, use_env_proxy=use_env_proxy)
        self.rooms = Rooms(self._t)
        self.bookings = Bookings(self._t)
        self.floors = Floors(self._t)
        self.people = People(self._t)
        self.visitors = Visitors(self._t)
        self.issues = Issues(self._t)
        self.admin = Admin(self._t)
        self.two_step = TwoStep(self._t)
        self.shared = Shared(self._t)

    @property
    def base_url(self) -> str:
        return self._t.base_url

    @property
    def last_response(self) -> Optional[Response]:
        """The most recent reply: .status, .headers, .request_id, .replayed (True for an idempotent replay)."""
        return self._t.last_response

    @property
    def signed_in(self) -> bool:
        """True when this client holds a session cookie."""
        return self._t.session_token is not None

    def request(self, method: str, path: str, *, params: Optional[Mapping[str, Any]] = None, json: Any = None,
                headers: Optional[Mapping[str, str]] = None, idempotency_key: Optional[str] = None) -> Response:
        """Low-level call for anything the SDK has no method for. `path` is relative to base_url."""
        return self._t.request(method, path, params=params, json_body=json, headers=headers,
                               idempotency_key=idempotency_key)

    # ---- session

    def sign_in(self, email: str, password: str, code: Optional[str] = None) -> Dict[str, Any]:
        """Production sign-in. The server sets the diwan_sid cookie, which this client keeps in memory.

        With two-step sign-in on, pass the 6-digit `code`; without it the server answers AuthError whose
        `.body["need_code"]` is True.
        """
        body = {"email": email, "password": password}
        if code is not None:
            body["code"] = code
        return self._t.request("POST", "/api/signin", json_body=body).data

    def sign_out(self) -> Dict[str, Any]:
        try:
            return self._t.request("POST", "/api/signout").data
        finally:
            self._t.clear_cookies()

    def switch_persona(self, user_id: int) -> Dict[str, Any]:
        """Demo servers only (DIWAN_DEMO=1): act as another seeded person."""
        return self._t.request("POST", "/api/me", json_body={"uid": user_id}).data

    def set_preferences(self, *, lang: Optional[str] = None, numerals: Optional[str] = None) -> Dict[str, Any]:
        """lang: "en" or "ar". numerals: "latn" or "arab"."""
        body = {k: v for k, v in (("lang", lang), ("numerals", numerals)) if v is not None}
        return self._t.request("POST", "/api/me", json_body=body).data

    # ---- everyday calls

    def health(self) -> Dict[str, Any]:
        return self._t.request("GET", "/api/health").data

    def me(self) -> Dict[str, Any]:
        return self._t.request("GET", "/api/me").data

    def meta(self) -> Dict[str, Any]:
        """Buildings, floors, rules, the equipment list and the server time."""
        return self._t.request("GET", "/api/meta").data

    def brand(self) -> Dict[str, Any]:
        """Organisation name, theme and custom wording."""
        return self._t.request("GET", "/api/brand").data

    def brand_logo(self) -> Dict[str, Any]:
        """{"logo": "data:image/...;base64,..." or None, "strings": {...}}."""
        return self._t.request("GET", "/api/brand/logo").data

    def qr_svg(self, data: str) -> str:
        """A QR code for `data` (1 to 300 characters), as SVG text ready to save or put in a page."""
        return self._t.request("GET", "/api/qr.svg", params={"data": data}).data

    def locations(self) -> List[Dict[str, Any]]:
        """Site, building, floor, zone and room, as a tree."""
        return self._t.request("GET", "/api/locations").data

    def wayfinding(self, room_id: int) -> Dict[str, Any]:
        """A route on the floor plan from the entrance to the room, with directions in English and Arabic."""
        return self._t.request("GET", f"/api/wayfinding/room/{_p(room_id)}").data

    def quickbook(self, minutes: int = 30, capacity: int = 1, *, idempotency_key: Optional[str] = None) -> Dict[str, Any]:
        """Book the smallest free room that fits, starting now, already checked in."""
        return self._t.request("POST", "/api/quickbook", params={"minutes": minutes, "capacity": capacity},
                               idempotency_key=idempotency_key).data
