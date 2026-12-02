"""Diwan features beyond core booking. Everything here runs on the same server with no outside calls,
except the optional calendar connectors at the bottom, which are off unless DIWAN_INTEGRATIONS is set.

  two-step sign-in for admins (TOTP)      PIN-protected bookings          group-based room access
  staff card check-in (with the Delta app) directory import               locations: site > building > floor > zone > room
  branding, panel themes, custom wording  notices (content board)         nearby free rooms
  wayfinding                              occupancy sensor hooks          analytics export
  several organisations on one server     booking a room another organisation shares
"""
from __future__ import annotations

import base64
import csv
import hashlib
import hmac
import io
import json
import os
import re
import secrets
import struct
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, HTTPException, Request
from fastapi.responses import HTMLResponse, RedirectResponse, Response
from pydantic import BaseModel, Field

from . import db
from . import hardening as hd

SENSOR_TOKEN = os.environ.get("DIWAN_SENSOR_TOKEN", "")
# name:host pairs, for example "hq:diwan.hq.example,annex:diwan.annex.example". Each name gets its own database file.
TENANTS = dict(x.strip().split(":", 1) for x in os.environ.get("DIWAN_TENANTS", "").split(",") if ":" in x)
TENANT_DIR = Path(os.environ.get("DIWAN_TENANT_DIR", db.DB_PATH.parent / "tenants"))
INTEGRATIONS = {x.strip() for x in os.environ.get("DIWAN_INTEGRATIONS", "").split(",") if x.strip()}

THEMES = ("ivory", "graphite", "sage")
PIN_TRIES = hd.SlidingWindow(5, 10 * 60)      # wrong PINs per booking
CODE_TRIES = hd.SlidingWindow(5, 10 * 60)     # wrong two-step codes per person
_used_codes: dict[tuple[str, int, int], float] = {}


# --------------------------------------------------------------------------- small helpers

def setting(c, key: str, default=None):
    row = c.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
    return json.loads(row["value"]) if row else default


def set_setting(c, key: str, value) -> None:
    c.execute("INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
              (key, json.dumps(value, ensure_ascii=False)))


def card_hash(card: str) -> str:
    """Card numbers are never stored; only a keyed hash, so the database cannot be used to clone a card list."""
    uid = re.sub(r"[^0-9A-F]", "", card.upper())
    if not 4 <= len(uid) <= 32:
        raise HTTPException(400, "That does not look like a card number")
    return hashlib.sha256(b"diwan-card|" + uid.encode()).hexdigest()


# --------------------------------------------------------------------------- two-step sign-in (TOTP, RFC 6238)

def totp_at(secret_b32: str, step: int) -> str:
    key = base64.b32decode(secret_b32 + "=" * (-len(secret_b32) % 8))
    mac = hmac.new(key, struct.pack(">Q", step), hashlib.sha1).digest()
    o = mac[-1] & 15
    return f"{(struct.unpack('>I', mac[o:o + 4])[0] & 0x7FFFFFFF) % 1_000_000:06d}"


def totp_ok(user_id: int, secret_b32: str | None, code: str, now: float | None = None) -> bool:
    """Accepts the current code or the one either side (30 s clock drift). A code works once."""
    if not secret_b32 or not re.fullmatch(r"\d{6}", code or ""):
        return False
    who = f"{db.db_path()}|{user_id}"
    ok, _ = CODE_TRIES.hit(who) if hd.RATE_LIMITS_ON else (True, 0)
    if not ok:
        raise HTTPException(429, "Too many wrong codes. Please wait and try again.")
    step = int((now or time.time()) // 30)
    for s in (step - 1, step, step + 1):
        if hmac.compare_digest(totp_at(secret_b32, s), code):
            if (who, user_id, s) in _used_codes:
                return False
            for k in [k for k, t in _used_codes.items() if t < time.time() - 300]:
                del _used_codes[k]
            _used_codes[(who, user_id, s)] = time.time()
            return True
    return False


# --------------------------------------------------------------------------- group-based access

def can_book(c, user: dict | None, room_id: int) -> bool:
    """A room with no groups is open to everyone. Otherwise the person must be in one of its groups (admins always may)."""
    groups = [r[0] for r in c.execute("SELECT group_id FROM room_groups WHERE room_id = ?", (room_id,))]
    if not groups:
        return True
    if not user or not user.get("id"):
        return False
    if user.get("role") == "admin":
        return True
    marks = ",".join("?" * len(groups))
    return bool(c.execute(f"SELECT 1 FROM user_groups WHERE user_id = ? AND group_id IN ({marks})", (user["id"], *groups)).fetchone())


def restricted_rooms(c, user: dict) -> set[int]:
    """Rooms this person may not book."""
    if user.get("role") == "admin":
        return set()
    return {r[0] for r in c.execute(
        "SELECT DISTINCT room_id FROM room_groups WHERE room_id NOT IN"
        " (SELECT rg.room_id FROM room_groups rg JOIN user_groups ug ON ug.group_id = rg.group_id WHERE ug.user_id = ?)",
        (user["id"],))}


# --------------------------------------------------------------------------- PIN-protected bookings

def set_pin(c, booking_id: int, pin: str | None) -> None:
    if pin:
        c.execute("INSERT OR REPLACE INTO booking_pins (booking_id, pin_hash) VALUES (?,?)", (booking_id, db.hash_password(pin)))


def has_pin(c, booking_id: int) -> bool:
    return bool(c.execute("SELECT 1 FROM booking_pins WHERE booking_id = ?", (booking_id,)).fetchone())


def check_pin(c, booking_id: int, pin: str | None) -> None:
    row = c.execute("SELECT pin_hash FROM booking_pins WHERE booking_id = ?", (booking_id,)).fetchone()
    if not row:
        return
    if not pin:
        raise HTTPException(403, "This meeting needs its PIN")
    ok, _ = PIN_TRIES.hit(f"{db.db_path()}|{booking_id}") if hd.RATE_LIMITS_ON else (True, 0)
    if not ok:
        raise HTTPException(429, "Too many wrong PINs. Please wait ten minutes.")
    if not db.check_password(pin, row["pin_hash"]):
        raise HTTPException(403, "That PIN is not right")


# --------------------------------------------------------------------------- directory import

def import_users(c, people: list[dict], deactivate_missing: bool, actor: str) -> dict:
    """Create or update staff from the organisation's directory export. Matches on external_id, then email."""
    made = changed = 0
    seen: set[int] = set()
    for p in people:
        email = str(p.get("email", "")).strip().lower()
        name = str(p.get("name", "")).strip()
        if not re.fullmatch(r"[^@\s]{1,80}@[^@\s]{1,120}", email) or not name:
            raise HTTPException(400, f"Each person needs a name and an email (got {email or 'nothing'})")
        role = p.get("role") or "staff"
        if role not in ("staff", "manager", "admin"):
            raise HTTPException(400, f"Unknown role for {email}")
        ext = str(p.get("external_id") or "")[:120] or None
        row = (c.execute("SELECT id FROM users WHERE external_id = ?", (ext,)).fetchone() if ext else None) \
            or c.execute("SELECT id FROM users WHERE lower(email) = ?", (email,)).fetchone()
        vals = (name[:80], str(p.get("name_ar") or name)[:80], email, role, str(p.get("dept") or "")[:80], ext)
        if row:
            c.execute("UPDATE users SET name=?, name_ar=?, email=?, role=?, dept=?, external_id=?, active=1 WHERE id=?", (*vals, row["id"]))
            uid, changed = row["id"], changed + 1
        else:
            uid = c.execute("INSERT INTO users (name, name_ar, email, role, dept, external_id) VALUES (?,?,?,?,?,?)", vals).lastrowid
            made += 1
        seen.add(uid)
        if "groups" in p:
            c.execute("DELETE FROM user_groups WHERE user_id = ?", (uid,))
            for g in list(p["groups"] or [])[:50]:
                g = str(g).strip()[:60]
                if g:
                    c.execute("INSERT OR IGNORE INTO groups (name) VALUES (?)", (g,))
                    gid = c.execute("SELECT id FROM groups WHERE name = ?", (g,)).fetchone()["id"]
                    c.execute("INSERT OR IGNORE INTO user_groups VALUES (?,?)", (uid, gid))
    off = 0
    if deactivate_missing and seen:
        marks = ",".join("?" * len(seen))
        # only people who came from the directory are switched off; locally made accounts are left alone
        gone = [r[0] for r in c.execute(f"SELECT id FROM users WHERE external_id IS NOT NULL AND active = 1 AND id NOT IN ({marks})", tuple(seen))]
        for uid in gone:
            c.execute("UPDATE users SET active = 0 WHERE id = ?", (uid,))
            c.execute("DELETE FROM sessions WHERE user_id = ?", (uid,))
        off = len(gone)
    db.audit(c, actor, "directory_import", "users", {"created": made, "updated": changed, "deactivated": off})
    hd.cache.clear()
    return {"created": made, "updated": changed, "deactivated": off}


# --------------------------------------------------------------------------- notices, nearby rooms, branding (shared by panel and board)

def notices_for(c, now: int, room_id: int | None = None, floor_id: int | None = None) -> list[dict]:
    return db.rows(c.execute(
        "SELECT id, title, title_ar, body, body_ar, starts, ends FROM notices WHERE starts <= ? AND ends > ?"
        " AND (room_id IS NULL OR room_id = ?) AND (floor_id IS NULL OR floor_id = ?) ORDER BY starts DESC LIMIT 5",
        (now, now, room_id, floor_id)))


def nearby_free(c, m, room: dict, now: int, rules: dict, limit: int = 3) -> list[dict]:
    out = []
    cx, cy = room["x"] + room["w"] / 2, room["y"] + room["h"] / 2
    for row in c.execute("SELECT * FROM rooms WHERE floor_id = ? AND id <> ? AND active = 1", (room["floor_id"], room["id"])).fetchall():
        other = m.room_row(row)
        st = m.room_state(c, other, now, rules)
        if st["state"] not in ("free", "soon") or c.execute("SELECT 1 FROM room_groups WHERE room_id = ?", (other["id"],)).fetchone():
            continue
        dist = abs(other["x"] + other["w"] / 2 - cx) + abs(other["y"] + other["h"] / 2 - cy)
        out.append({"id": other["id"], "name": other["name"], "name_ar": other["name_ar"], "capacity": other["capacity"],
                    "free_until": st["free_until"], "distance": round(dist)})
    return sorted(out, key=lambda r: r["distance"])[:limit]


def brand(c) -> dict:
    b = setting(c, "brand", {}) or {}
    return {"org_name": b.get("org_name", ""), "org_name_ar": b.get("org_name_ar", ""),
            "theme": b.get("theme", "sage"), "logo": bool(setting(c, "logo")), "v": b.get("v", 0)}


def panel_extras(c, m, room: dict, state: dict, now: int, rules: dict) -> dict:
    cur = state.get("current")
    if cur:
        cur["pin_required"] = has_pin(c, cur["id"])
    return {
        "notices": notices_for(c, now, room["id"], room["floor_id"]),
        "nearby": nearby_free(c, m, room, now, rules) if state["state"] in ("busy", "checkin", "prep") else [],
        "brand": brand(c),
        "restricted": bool(c.execute("SELECT 1 FROM room_groups WHERE room_id = ?", (room["id"],)).fetchone()),
    }


# --------------------------------------------------------------------------- sensors

def sensor_sweep(c, now: int, rules: dict) -> int:
    """End checked-in meetings in rooms a sensor has reported empty for long enough."""
    mins = rules.get("sensor_release_min", 0)
    if not mins:
        return 0
    rows = db.rows(c.execute(
        "SELECT b.id, b.start, b.resource_id FROM bookings b JOIN rooms r ON r.id = b.resource_id WHERE b.kind = 'room'"
        " AND b.status = 'checked_in' AND r.occupied = 0 AND r.empty_since IS NOT NULL AND r.empty_since <= ?"
        " AND r.sensor_seen > ? AND b.start <= ?", (now - mins * 60, now - 15 * 60, now - mins * 60)))
    for b in rows:
        c.execute('UPDATE bookings SET status = \'ended\', "end" = ? WHERE id = ?', (max(now, b["start"] + 60), b["id"]))
        db.audit(c, "system", "sensor_release", f"booking:{b['id']}", {"room": b["resource_id"], "empty_min": mins})
    return len(rows)


# --------------------------------------------------------------------------- organisations (one database file each)

def tenant_path(name: str) -> Path:
    return TENANT_DIR / f"{name}.db"


def tenant_for(host: str) -> str | None:
    host = host.split(":")[0].lower()
    return next((n for n, h in TENANTS.items() if h.lower() == host), None)


def each_database():
    """Yield once per database, with it selected. Used by the background sweeper."""
    if not TENANTS:
        yield None
        return
    for name in TENANTS:
        tok = db.CURRENT_DB.set(tenant_path(name))
        try:
            yield name
        finally:
            db.CURRENT_DB.reset(tok)


def init_tenants() -> None:
    for _ in each_database():
        db.init()


# --------------------------------------------------------------------------- optional calendar connectors (off by default)
# Diwan works with no outside systems. If the organisation chooses to mirror room bookings to a calendar, set
# DIWAN_INTEGRATIONS=webhook and/or graph. Bookings are queued in the outbox table and pushed by the sweeper;
# a failed push is retried and never blocks or changes the booking in Diwan.

def queue_push(c, booking_id: int, op: str) -> None:
    for provider in INTEGRATIONS & {"webhook", "graph"}:
        c.execute("INSERT INTO outbox (provider, booking_id, op, created_at) VALUES (?,?,?,?)", (provider, booking_id, op, int(time.time())))


def _post(url: str, body: dict, headers: dict, method: str = "POST") -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json", **headers})
    with urllib.request.urlopen(req, timeout=10) as r:
        raw = r.read()
        return json.loads(raw) if raw else {}


def _push_webhook(c, b: dict, op: str) -> None:
    """Signed POST to an address on the organisation's own network; their bridge can pass it to any calendar."""
    cfg = setting(c, "webhook") or {}
    if not cfg.get("url"):
        raise RuntimeError("webhook url is not set")
    payload = {"op": op, "booking": {k: b[k] for k in ("id", "resource_id", "start", "end", "status")},
               "room": b["room"], "title": "" if b["private"] else b["title"], "host": None if b["private"] else b["email"]}
    raw = json.dumps(payload, sort_keys=True)
    sig = hmac.new(os.environ.get("DIWAN_WEBHOOK_SECRET", "").encode(), raw.encode(), hashlib.sha256).hexdigest()
    _post(cfg["url"], payload, {"X-Diwan-Signature": sig})


def _push_graph(c, b: dict, op: str) -> None:
    """Microsoft 365 room calendar through Microsoft Graph, with an app registration the organisation owns.
    The sign-in and Graph addresses are settings, so a national cloud can be used. Not tested against a live tenant."""
    cfg = setting(c, "graph") or {}
    mailbox = (cfg.get("rooms") or {}).get(str(b["resource_id"]))
    secret = os.environ.get("DIWAN_GRAPH_SECRET", "")
    if not (cfg.get("tenant") and cfg.get("client_id") and secret and mailbox):
        raise RuntimeError("graph is not fully configured for this room")
    login = cfg.get("login_url", "https://login.microsoftonline.com").rstrip("/")
    graph = cfg.get("graph_url", "https://graph.microsoft.com").rstrip("/")
    form = urllib.parse.urlencode({"grant_type": "client_credentials", "client_id": cfg["client_id"], "client_secret": secret,
                                   "scope": graph + "/.default"}).encode()
    with urllib.request.urlopen(urllib.request.Request(f"{login}/{cfg['tenant']}/oauth2/v2.0/token", data=form), timeout=10) as r:
        token = json.loads(r.read())["access_token"]
    auth = {"Authorization": "Bearer " + token}
    base = f"{graph}/v1.0/users/{urllib.parse.quote(mailbox)}/events"
    iso = lambda ts: {"dateTime": datetime.fromtimestamp(ts, timezone.utc).strftime("%Y-%m-%dT%H:%M:%S"), "timeZone": "UTC"}  # noqa: E731
    if op == "delete":
        if b["external_ref"]:
            _post(f"{base}/{b['external_ref']}", None, auth, "DELETE")
        return
    event = {"subject": "Private meeting" if b["private"] else (b["title"] or "Meeting"), "start": iso(b["start"]), "end": iso(b["end"]),
             "sensitivity": "private" if b["private"] else "normal"}
    if b["external_ref"]:
        _post(f"{base}/{b['external_ref']}", event, auth, "PATCH")
    else:
        ref = _post(base, event, auth).get("id")
        c.execute("UPDATE bookings SET external_ref = ? WHERE id = ?", (ref, b["id"]))


PUSHERS = {"webhook": _push_webhook, "graph": _push_graph}


def drain_outbox(limit: int = 20) -> int:
    if not INTEGRATIONS:
        return 0
    done = 0
    with db.ro() as c:
        jobs = db.rows(c.execute("SELECT * FROM outbox WHERE done_at IS NULL AND tries < 8 ORDER BY id LIMIT ?", (limit,)))
    for j in jobs:
        try:
            with db.tx() as c:
                b = c.execute("SELECT b.*, u.email, r.name room FROM bookings b JOIN users u ON u.id = b.user_id"
                              " JOIN rooms r ON r.id = b.resource_id WHERE b.id = ? AND b.kind = 'room'", (j["booking_id"],)).fetchone()
                if b and j["provider"] in INTEGRATIONS:
                    PUSHERS[j["provider"]](c, dict(b), j["op"])
                c.execute("UPDATE outbox SET done_at = ? WHERE id = ?", (int(time.time()), j["id"]))
            done += 1
        except Exception as ex:  # keep the queue moving; the booking itself is unaffected
            with db.tx() as c:
                c.execute("UPDATE outbox SET tries = tries + 1, last_error = ? WHERE id = ?", (str(ex)[:200], j["id"]))
            hd.log.warning("integration_push_failed provider=%s booking=%s", j["provider"], j["booking_id"])
    return done


# --------------------------------------------------------------------------- request models

class Code(BaseModel):
    code: str = Field(pattern=r"^\d{6}$")


class CardIn(BaseModel):
    card: str = Field(min_length=4, max_length=40)
    tech: str = Field(default="nfc", pattern="^(nfc|rfid)$")


class PanelIssueIn(BaseModel):
    kind: str = Field(pattern="^(screen|video|cleaning|temperature|furniture|other)$")


class GroupIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)


class Ids(BaseModel):
    ids: list[int] = Field(max_length=2000)


class DirectoryIn(BaseModel):
    people: list[dict] = Field(max_length=500)
    deactivate_missing: bool = False


class NoticeIn(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    title_ar: str = Field(default="", max_length=80)
    body: str = Field(default="", max_length=300)
    body_ar: str = Field(default="", max_length=300)
    starts: int
    ends: int
    floor_id: int | None = None
    room_id: int | None = None


class BrandIn(BaseModel):
    org_name: str = Field(default="", max_length=60)
    org_name_ar: str = Field(default="", max_length=60)
    theme: str = Field(default="sage", pattern="^(ivory|graphite|sage)$")
    logo: str | None = Field(default=None, max_length=60_000)  # base64 PNG, JPEG or WebP; "" removes it


class StringsIn(BaseModel):
    en: dict[str, str] = Field(default={}, max_length=200)
    ar: dict[str, str] = Field(default={}, max_length=200)


class SensorIn(BaseModel):
    occupied: bool


class SiteIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    name_ar: str = Field(default="", max_length=60)
    building_ids: list[int] = Field(default=[], max_length=200)


class PlaceIn(BaseModel):
    zone: str | None = Field(default=None, max_length=40)
    shared: bool | None = None


class SharedBookingIn(BaseModel):
    organisation: str = Field(min_length=1, max_length=40)
    room_id: int
    start: int
    end: int
    title: str = Field(default="", max_length=120)
    attendees: int = Field(default=1, ge=1, le=500)


class ConnectorIn(BaseModel):
    webhook: dict | None = None
    graph: dict | None = None


def _image_type(raw: bytes) -> str | None:
    if raw[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if raw[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"
    return None


# --------------------------------------------------------------------------- routes

def install(app, m) -> None:  # m is diwan.main, passed in to avoid a circular import
    admin, manager, me = m.admin_only, m.manager_up, m.current_user

    if TENANTS:
        @app.middleware("http")
        async def pick_database(request: Request, call_next):
            name = tenant_for(request.headers.get("host", ""))
            if not name:
                return hd._json(404, "Unknown organisation", "")
            tok = db.CURRENT_DB.set(tenant_path(name))
            try:
                request.state.tenant = name
                return await call_next(request)
            finally:
                db.CURRENT_DB.reset(tok)

    # ---- two-step sign-in
    @app.post("/api/me/2fa/setup")
    def twofa_setup(user: dict = Depends(me)):
        if user.get("totp_on"):
            raise HTTPException(400, "Two-step sign-in is already on")
        secret = base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")
        with db.tx() as c:
            c.execute("UPDATE users SET totp_secret = ? WHERE id = ?", (secret, user["id"]))
        label = urllib.parse.quote(f"Diwan:{user['email']}")
        return {"secret": secret, "uri": f"otpauth://totp/{label}?secret={secret}&issuer=Diwan&digits=6&period=30"}

    @app.post("/api/me/2fa/enable")
    def twofa_enable(p: Code, user: dict = Depends(me)):
        with db.tx() as c:
            row = c.execute("SELECT totp_secret FROM users WHERE id = ?", (user["id"],)).fetchone()
            if not totp_ok(user["id"], row["totp_secret"], p.code):
                raise HTTPException(400, "That code is not right. Check the time on your phone and try again.")
            c.execute("UPDATE users SET totp_on = 1 WHERE id = ?", (user["id"],))
            db.audit(c, user["email"], "2fa_on", f"user:{user['id']}")
        return {"ok": True}

    @app.post("/api/me/2fa/disable")
    def twofa_disable(p: Code, user: dict = Depends(me)):
        with db.tx() as c:
            row = c.execute("SELECT totp_secret FROM users WHERE id = ?", (user["id"],)).fetchone()
            if not user.get("totp_on") or not totp_ok(user["id"], row["totp_secret"], p.code):
                raise HTTPException(400, "That code is not right")
            c.execute("UPDATE users SET totp_on = 0, totp_secret = NULL WHERE id = ?", (user["id"],))
            db.audit(c, user["email"], "2fa_off", f"user:{user['id']}")
        return {"ok": True}

    # ---- staff cards
    @app.put("/api/admin/users/{uid}/card")
    def set_card(uid: int, p: CardIn, user: dict = Depends(admin)):
        with db.tx() as c:
            if not c.execute("SELECT 1 FROM users WHERE id = ?", (uid,)).fetchone():
                raise HTTPException(404, "No such user")
            h = card_hash(p.card)
            if c.execute("SELECT 1 FROM users WHERE card_hash = ? AND id <> ?", (h, uid)).fetchone():
                raise HTTPException(409, "That card already belongs to someone else")
            c.execute("UPDATE users SET card_hash = ? WHERE id = ?", (h, uid))
            db.audit(c, user["email"], "card_set", f"user:{uid}", {"tech": p.tech})
        return {"ok": True}

    @app.delete("/api/admin/users/{uid}/card")
    def clear_card(uid: int, user: dict = Depends(admin)):
        with db.tx() as c:
            c.execute("UPDATE users SET card_hash = NULL WHERE id = ?", (uid,))
            db.audit(c, user["email"], "card_clear", f"user:{uid}")
        return {"ok": True}

    @app.post("/api/panel/{room_id}/card", dependencies=[Depends(m.panel_device)])
    def panel_card(room_id: int, p: CardIn):
        """A staff card held to the door panel: checks that person in, or books the free room for them for 30 minutes."""
        now = int(time.time())
        with db.tx() as c:
            who = c.execute("SELECT * FROM users WHERE card_hash = ? AND active = 1", (card_hash(p.card),)).fetchone()
            if not who:
                db.audit(c, f"panel:{room_id}", "card_unknown", f"room:{room_id}", {"tech": p.tech})
                raise HTTPException(404, "This card is not registered")
            who = dict(who)
            st = m.panel_payload(c, room_id)
            w = st["rules"]["checkin_window_min"] * 60
            mine = c.execute("SELECT id FROM bookings WHERE kind='room' AND resource_id=? AND user_id=? AND status='confirmed'"
                             ' AND start - ? <= ? AND "end" > ? ORDER BY start LIMIT 1', (room_id, who["id"], w, now, now)).fetchone()
            if mine:
                c.execute("UPDATE bookings SET status='checked_in', checked_in_at=? WHERE id=?", (now, mine["id"]))
                did = "checkin"
            elif st["state"] in ("free", "soon"):
                if not can_book(c, who, room_id):
                    raise HTTPException(403, "This room is limited to certain groups")
                end = min(now + 1800, st["free_until"]) if st["free_until"] else now + 1800
                m.insert_booking(c, kind="room", resource_id=room_id, user=who, start=now, end=end, title="Walk-in",
                                 status="checked_in", source="card")
                did = "walkin"
            else:
                raise HTTPException(409, "You have no booking here right now")
            db.audit(c, who["email"], f"card_{did}", f"room:{room_id}", {"tech": p.tech})
            return {"did": did, "name": who["name"], "name_ar": who["name_ar"], **m.panel_payload(c, room_id)}

    @app.post("/api/panel/{room_id}/issue", dependencies=[Depends(m.panel_device)])
    def panel_issue(room_id: int, p: PanelIssueIn):
        """Report a problem from the door. The panel is a device, so the report is not tied to a person."""
        with db.tx() as c:
            if not c.execute("SELECT 1 FROM rooms WHERE id = ?", (room_id,)).fetchone():
                raise HTTPException(404, "No such room")
            host = c.execute("SELECT id FROM users ORDER BY id LIMIT 1").fetchone()["id"]  # issues need an owner row
            c.execute("INSERT INTO issues (room_id, user_id, kind, note, created_at) VALUES (?,?,?,?,?)",
                      (room_id, host, p.kind, "From door panel", int(time.time())))
            db.audit(c, f"panel:{room_id}", "issue_report", f"room:{room_id}", {"kind": p.kind})
        return {"ok": True}

    # ---- groups
    @app.get("/api/admin/groups")
    def groups(user: dict = Depends(admin)):
        with db.ro() as c:
            out = db.rows(c.execute("SELECT * FROM groups ORDER BY name"))
            for g in out:
                g["users"] = [r[0] for r in c.execute("SELECT user_id FROM user_groups WHERE group_id = ?", (g["id"],))]
                g["rooms"] = [r[0] for r in c.execute("SELECT room_id FROM room_groups WHERE group_id = ?", (g["id"],))]
            return out

    @app.post("/api/admin/groups")
    def group_new(p: GroupIn, user: dict = Depends(admin)):
        with db.tx() as c:
            if c.execute("SELECT 1 FROM groups WHERE name = ?", (p.name.strip(),)).fetchone():
                raise HTTPException(409, "A group with that name exists")
            gid = c.execute("INSERT INTO groups (name) VALUES (?)", (p.name.strip(),)).lastrowid
            db.audit(c, user["email"], "group_create", f"group:{gid}", {"name": p.name.strip()})
        return {"id": gid}

    @app.delete("/api/admin/groups/{gid}")
    def group_delete(gid: int, user: dict = Depends(admin)):
        with db.tx() as c:
            if not c.execute("DELETE FROM groups WHERE id = ?", (gid,)).rowcount:
                raise HTTPException(404, "No such group")
            db.audit(c, user["email"], "group_delete", f"group:{gid}")
        return {"ok": True}

    def _set_links(table: str, col: str, other: str, gid: int, ids: list[int], user: dict) -> dict:
        with db.tx() as c:
            if not c.execute("SELECT 1 FROM groups WHERE id = ?", (gid,)).fetchone():
                raise HTTPException(404, "No such group")
            c.execute(f"DELETE FROM {table} WHERE group_id = ?", (gid,))
            for i in set(ids):
                if not c.execute(f"SELECT 1 FROM {other} WHERE id = ?", (i,)).fetchone():
                    raise HTTPException(404, f"No such {other[:-1]}: {i}")
                c.execute(f"INSERT INTO {table} ({col}, group_id) VALUES (?,?)", (i, gid))
            db.audit(c, user["email"], f"group_{other}", f"group:{gid}", {"ids": sorted(set(ids))})
        return {"ok": True}

    @app.put("/api/admin/groups/{gid}/users")
    def group_users(gid: int, p: Ids, user: dict = Depends(admin)):
        return _set_links("user_groups", "user_id", "users", gid, p.ids, user)

    @app.put("/api/admin/groups/{gid}/rooms")
    def group_rooms(gid: int, p: Ids, user: dict = Depends(admin)):
        return _set_links("room_groups", "room_id", "rooms", gid, p.ids, user)

    # ---- directory
    @app.post("/api/admin/directory/import")
    def directory_import(p: DirectoryIn, user: dict = Depends(admin)):
        with db.tx() as c:
            return import_users(c, p.people, p.deactivate_missing, user["email"])

    # ---- notices (content board)
    @app.get("/api/admin/notices")
    def notices(user: dict = Depends(manager)):
        with db.ro() as c:
            return db.rows(c.execute("SELECT * FROM notices ORDER BY ends DESC LIMIT 200"))

    @app.post("/api/admin/notices")
    def notice_new(p: NoticeIn, user: dict = Depends(manager)):
        if p.ends <= p.starts or p.ends - p.starts > 366 * 86400:
            raise HTTPException(400, "A notice runs for up to one year")
        with db.tx() as c:
            nid = c.execute("INSERT INTO notices (title, title_ar, body, body_ar, starts, ends, floor_id, room_id, created_by)"
                            " VALUES (?,?,?,?,?,?,?,?,?)", (p.title, p.title_ar, p.body, p.body_ar, p.starts, p.ends,
                                                           p.floor_id, p.room_id, user["email"])).lastrowid
            db.audit(c, user["email"], "notice_create", f"notice:{nid}", {"title": p.title})
        return {"id": nid}

    @app.delete("/api/admin/notices/{nid}")
    def notice_delete(nid: int, user: dict = Depends(manager)):
        with db.tx() as c:
            if not c.execute("DELETE FROM notices WHERE id = ?", (nid,)).rowcount:
                raise HTTPException(404, "No such notice")
            db.audit(c, user["email"], "notice_delete", f"notice:{nid}")
        return {"ok": True}

    @app.get("/api/board/{floor_id}", dependencies=[Depends(m.panel_device)])
    def board(floor_id: int):
        """Everything a lobby or corridor screen shows for one floor. Private meetings show only their times."""
        now = int(time.time())
        with db.ro() as c:
            floor = c.execute("SELECT * FROM floors WHERE id = ?", (floor_id,)).fetchone()
            if not floor:
                raise HTTPException(404, "No such floor")
            rules = db.rules(c)
            rooms = []
            for row in c.execute("SELECT * FROM rooms WHERE floor_id = ? AND active = 1 ORDER BY name", (floor_id,)).fetchall():
                room = m.room_row(row)
                st = m.room_state(c, room, now, rules)
                rooms.append({k: room[k] for k in ("id", "name", "name_ar", "capacity", "zone")}
                             | {"state": st["state"], "free_until": st["free_until"],
                                "current": m.mask(st["current"]), "next": m.mask(st["next"])})
            for r in rooms:
                for k in ("current", "next"):
                    if r[k]:
                        r[k] = {x: r[k][x] for x in ("title", "host", "host_ar", "start", "end", "private", "status")}
            return {"floor": dict(floor), "rooms": rooms, "notices": notices_for(c, now, None, floor_id), "brand": brand(c), "now": now,
                    "tz": str(m.tz_of_floor(c, floor_id))}

    @app.get("/board/{floor_id}", response_class=HTMLResponse, include_in_schema=False)
    async def board_page(request: Request, floor_id: int):
        return m.templates.TemplateResponse(request, "board.html", {"floor_id": floor_id})

    # ---- branding, themes, wording
    @app.get("/api/brand")
    def brand_get(user: dict = Depends(me)):
        with db.ro() as c:
            return {**brand(c), "strings": setting(c, "strings", {"en": {}, "ar": {}})}

    def _logo(c) -> dict:
        logo = setting(c, "logo")
        return {"logo": f"data:{logo['type']};base64,{logo['data']}" if logo else None,
                "strings": setting(c, "strings", {"en": {}, "ar": {}})}

    @app.get("/api/brand/logo")
    def brand_logo(user: dict = Depends(me)):
        with db.ro() as c:
            return _logo(c)

    @app.get("/api/panel/{room_id}/logo", dependencies=[Depends(m.panel_device)])
    def panel_logo(room_id: int):
        with db.ro() as c:
            return _logo(c)

    @app.put("/api/admin/brand")
    def brand_put(p: BrandIn, user: dict = Depends(admin)):
        with db.tx() as c:
            old = setting(c, "brand", {}) or {}
            if p.logo is not None:
                if p.logo == "":
                    c.execute("DELETE FROM settings WHERE key = 'logo'")
                else:
                    try:
                        raw = base64.b64decode(p.logo, validate=True)
                    except Exception:
                        raise HTTPException(400, "The logo must be base64")
                    kind = _image_type(raw)
                    if not kind:
                        raise HTTPException(400, "The logo must be a PNG, JPEG or WebP image")
                    set_setting(c, "logo", {"type": kind, "data": base64.b64encode(raw).decode()})
            set_setting(c, "brand", {"org_name": p.org_name, "org_name_ar": p.org_name_ar, "theme": p.theme, "v": old.get("v", 0) + 1})
            db.audit(c, user["email"], "brand_change", "brand", {"theme": p.theme, "org_name": p.org_name, "logo": p.logo is not None})
            hd.cache.clear()
            return brand(c)

    @app.put("/api/admin/strings")
    def strings_put(p: StringsIn, user: dict = Depends(admin)):
        for lang in (p.en, p.ar):
            for k, v in lang.items():
                if not re.fullmatch(r"[a-z0-9_]{1,40}", k) or len(v) > 200:
                    raise HTTPException(400, f"Invalid wording for {k[:40]}")
        with db.tx() as c:
            set_setting(c, "strings", {"en": p.en, "ar": p.ar})
            b = setting(c, "brand", {}) or {}
            set_setting(c, "brand", {**b, "v": b.get("v", 0) + 1})  # panels reload their wording when this changes
            hd.cache.clear()
            db.audit(c, user["email"], "strings_change", "strings", {"en": len(p.en), "ar": len(p.ar)})
        return {"ok": True}

    # ---- locations: site > building > floor > zone > room
    @app.get("/api/locations")
    def locations(user: dict = Depends(me)):
        with db.ro() as c:
            sites = db.rows(c.execute("SELECT * FROM sites ORDER BY name")) + [{"id": None, "name": "", "name_ar": ""}]
            for s in sites:
                s["buildings"] = db.rows(c.execute("SELECT id, name, name_ar, city, tz FROM buildings WHERE site_id IS ?", (s["id"],)))
                for b in s["buildings"]:
                    b["floors"] = db.rows(c.execute("SELECT id, name, name_ar, level FROM floors WHERE building_id = ? ORDER BY level", (b["id"],)))
                    for f in b["floors"]:
                        zones: dict[str, list] = {}
                        for r in c.execute("SELECT id, name, name_ar, capacity, zone FROM rooms WHERE floor_id = ? AND active = 1 ORDER BY name", (f["id"],)):
                            zones.setdefault(r["zone"], []).append({k: r[k] for k in ("id", "name", "name_ar", "capacity")})
                        f["zones"] = [{"name": z, "rooms": rooms} for z, rooms in sorted(zones.items())]
            return [s for s in sites if s["buildings"] or s["id"] is not None]

    @app.post("/api/admin/sites")
    def site_new(p: SiteIn, user: dict = Depends(admin)):
        with db.tx() as c:
            sid = c.execute("INSERT INTO sites (name, name_ar) VALUES (?,?)", (p.name, p.name_ar)).lastrowid
            for b in p.building_ids:
                c.execute("UPDATE buildings SET site_id = ? WHERE id = ?", (sid, b))
            db.audit(c, user["email"], "site_create", f"site:{sid}", {"name": p.name, "buildings": p.building_ids})
            hd.cache.clear()
        return {"id": sid}

    @app.put("/api/admin/rooms/{room_id}/place")
    def room_place(room_id: int, p: PlaceIn, user: dict = Depends(admin)):
        data = {k: (int(v) if isinstance(v, bool) else v) for k, v in p.model_dump(exclude_none=True).items()}
        if not data:
            raise HTTPException(400, "Nothing to change")
        with db.tx() as c:
            if not c.execute("SELECT 1 FROM rooms WHERE id = ?", (room_id,)).fetchone():
                raise HTTPException(404, "No such room")
            c.execute(f"UPDATE rooms SET {', '.join(k + '=?' for k in data)} WHERE id = ?", (*data.values(), room_id))
            db.audit(c, user["email"], "room_place", f"room:{room_id}", data)
        return {"ok": True}

    # ---- wayfinding
    @app.get("/api/wayfinding/room/{room_id}")
    def wayfinding(room_id: int, user: dict = Depends(me)):
        """A simple route on the floor plan: from the floor's entry point along the corridor to the room's door side."""
        with db.ro() as c:
            r = c.execute("SELECT r.*, f.name floor, f.name_ar floor_ar, f.level, f.width, f.height, f.entry_x, f.entry_y,"
                          " b.name building, b.name_ar building_ar FROM rooms r JOIN floors f ON f.id = r.floor_id"
                          " JOIN buildings b ON b.id = f.building_id WHERE r.id = ?", (room_id,)).fetchone()
            if not r:
                raise HTTPException(404, "No such room")
        cx, cy = r["x"] + r["w"] // 2, r["y"] + r["h"] // 2
        mid = r["height"] // 2
        door_y = r["y"] + r["h"] if cy < mid else r["y"]          # the side that faces the middle corridor
        path = [[r["entry_x"], r["entry_y"]], [r["entry_x"], mid], [cx, mid], [cx, door_y]]
        side = ("left", "اليسار") if cx < r["entry_x"] else ("right", "اليمين")
        far = ("far", "البعيد") if cy < mid else ("near", "القريب")
        zone = f", {r['zone']}" if r["zone"] else ""
        return {
            "room": {k: r[k] for k in ("id", "name", "name_ar", "x", "y", "w", "h", "floor_id", "zone")},
            "floor": {"name": r["floor"], "name_ar": r["floor_ar"], "width": r["width"], "height": r["height"]},
            "building": {"name": r["building"], "name_ar": r["building_ar"]},
            "path": path,
            "text": f"{r['building']}, {r['floor']}{zone}. From the entrance, walk to the corridor and turn {side[0]}. "
                    f"{r['name']} is on the {far[0]} side.",
            "text_ar": f"{r['building_ar']}، {r['floor_ar']}. من المدخل، امشِ إلى الممر ثم اتجه إلى {side[1]}. "
                       f"{r['name_ar']} في الجانب {far[1]}.",
        }

    # ---- occupancy sensors
    @app.post("/api/sensors/{room_id}")
    def sensor(room_id: int, p: SensorIn, request: Request):
        """A presence sensor (or the building system that reads it) reports whether a room is occupied."""
        if not SENSOR_TOKEN or not secrets.compare_digest(request.headers.get("x-sensor-token", ""), SENSOR_TOKEN):
            raise HTTPException(401, "Unknown sensor")
        now = int(time.time())
        with db.tx() as c:
            room = c.execute("SELECT occupied FROM rooms WHERE id = ?", (room_id,)).fetchone()
            if not room:
                raise HTTPException(404, "No such room")
            was = room["occupied"]
            c.execute("UPDATE rooms SET occupied = ?, sensor_seen = ?, empty_since = CASE WHEN ? = 1 THEN NULL"
                      " WHEN empty_since IS NULL OR ? IS NOT 0 THEN ? ELSE empty_since END WHERE id = ?",
                      (int(p.occupied), now, int(p.occupied), was, now, room_id))
            did = None
            rules = db.rules(c)
            if p.occupied and rules.get("sensor_auto_checkin"):
                b = c.execute("SELECT id FROM bookings WHERE kind='room' AND resource_id=? AND status='confirmed' AND start <= ?"
                              ' AND "end" > ? AND id NOT IN (SELECT booking_id FROM booking_pins)', (room_id, now, now)).fetchone()
                if b:
                    c.execute("UPDATE bookings SET status='checked_in', checked_in_at=? WHERE id=?", (now, b["id"]))
                    db.audit(c, f"sensor:{room_id}", "sensor_checkin", f"booking:{b['id']}")
                    did = "checkin"
        return {"ok": True, "did": did}

    # ---- analytics export
    @app.get("/api/admin/report.csv")
    def report_csv(days: int = 30, user: dict = Depends(manager)):
        if not 1 <= days <= 366:
            raise HTTPException(400, "Report on 1 to 366 days")
        since = int(time.time()) - days * 86400
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["date_utc", "room_id", "room", "floor", "bookings", "booked_minutes", "used_minutes", "no_shows", "attendees"])
        with db.ro() as c:
            for r in c.execute(
                    "SELECT date(b.start, 'unixepoch') d, r.id, r.name, f.name floor, COUNT(*) n,"
                    ' SUM(b."end" - b.start) / 60 booked,'
                    " SUM(CASE WHEN b.status IN ('ended','checked_in') AND b.checked_in_at IS NOT NULL THEN b.\"end\" - b.start ELSE 0 END) / 60 used,"
                    " SUM(b.status = 'released') ns, SUM(b.attendees) att FROM bookings b JOIN rooms r ON r.id = b.resource_id"
                    " JOIN floors f ON f.id = r.floor_id WHERE b.kind = 'room' AND b.start > ? AND b.status NOT IN ('cancelled','rejected','pending')"
                    " GROUP BY d, r.id ORDER BY d, r.id", (since,)):
                w.writerow([r["d"], r["id"], m._cell(r["name"]), m._cell(r["floor"]), r["n"], r["booked"], r["used"], r["ns"], r["att"]])
        return Response(buf.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=diwan-analytics.csv"})

    # ---- rooms another organisation shares (several organisations on one server)
    @app.get("/api/shared/rooms")
    def shared_rooms(start: int, end: int, user: dict = Depends(me)):
        if end <= start or end - start > 86400:
            raise HTTPException(400, "Search a window of up to 24 hours")
        here = getattr_tenant()
        out = []
        for name in TENANTS:
            if name == here:
                continue
            tok = db.CURRENT_DB.set(tenant_path(name))
            try:
                with db.ro() as c:
                    for r in c.execute(
                            "SELECT r.id, r.name, r.name_ar, r.capacity, f.name floor, f.name_ar floor_ar FROM rooms r JOIN floors f ON f.id = r.floor_id"
                            " WHERE r.shared = 1 AND r.active = 1 AND r.id NOT IN (SELECT resource_id FROM bookings WHERE kind='room'"
                            ' AND status IN (\'pending\',\'confirmed\',\'checked_in\') AND start < ? AND "end" > ?) ORDER BY r.capacity', (end, start)):
                        out.append({"organisation": name, **dict(r)})
            finally:
                db.CURRENT_DB.reset(tok)
        return out

    def getattr_tenant() -> str | None:
        p = db.CURRENT_DB.get()
        return p.stem if p else None

    @app.post("/api/shared/bookings")
    def shared_book(p: SharedBookingIn, user: dict = Depends(me)):
        """Ask for a room another organisation has marked as shared. It always goes to that organisation for approval."""
        here = getattr_tenant()
        if p.organisation not in TENANTS or p.organisation == here:
            raise HTTPException(404, "No such organisation")
        tok = db.CURRENT_DB.set(tenant_path(p.organisation))
        try:
            with db.tx() as c:
                room = c.execute("SELECT shared FROM rooms WHERE id = ? AND active = 1", (p.room_id,)).fetchone()
                if not room or not room["shared"]:
                    raise HTTPException(404, "That room is not shared")
                ext = f"{here}:{user['id']}"
                guest = c.execute("SELECT * FROM users WHERE external_id = ?", (ext,)).fetchone()
                if not guest:
                    # a guest record with no password and switched off: it can hold a booking but can never sign in there
                    gid = c.execute("INSERT INTO users (name, name_ar, email, role, dept, external_id, active) VALUES (?,?,?,?,?,?,0)",
                                    (user["name"], user["name_ar"], f"{user['email']}#{here}", "staff", f"Guest from {here}", ext)).lastrowid
                    guest = c.execute("SELECT * FROM users WHERE id = ?", (gid,)).fetchone()
                bid = m.insert_booking(c, kind="room", resource_id=p.room_id, user=dict(guest), start=p.start, end=p.end,
                                       title=p.title, attendees=p.attendees, status="pending", source="shared")
                db.audit(c, f"{user['email']}@{here}", "shared_request", f"booking:{bid}", {"room": p.room_id})
        finally:
            db.CURRENT_DB.reset(tok)
        with db.tx() as c:
            db.audit(c, user["email"], "shared_request_sent", f"org:{p.organisation}", {"room": p.room_id, "booking": bid})
        return {"id": bid, "status": "pending", "organisation": p.organisation}

    # ---- calendar connectors
    @app.get("/api/admin/integrations")
    def integrations(user: dict = Depends(admin)):
        with db.ro() as c:
            waiting = c.execute("SELECT COUNT(*) FROM outbox WHERE done_at IS NULL").fetchone()[0]
            failed = db.rows(c.execute("SELECT provider, booking_id, tries, last_error FROM outbox WHERE done_at IS NULL AND tries > 0 ORDER BY id DESC LIMIT 20"))
            return {"enabled": sorted(INTEGRATIONS), "webhook": setting(c, "webhook") or {}, "graph": setting(c, "graph") or {},
                    "waiting": waiting, "failed": failed}

    @app.put("/api/admin/integrations")
    def integrations_put(p: ConnectorIn, user: dict = Depends(admin)):
        with db.tx() as c:
            for key in ("webhook", "graph"):
                val = getattr(p, key)
                if val is not None:
                    if len(json.dumps(val)) > 8000 or any("secret" in k.lower() for k in val):
                        raise HTTPException(400, "Secrets go in the server environment, not here")
                    set_setting(c, key, val)
            db.audit(c, user["email"], "integrations_change", "integrations", {"webhook": p.webhook is not None, "graph": p.graph is not None})
        return {"ok": True, "enabled": sorted(INTEGRATIONS)}

    # /api/panel/{room}/card must be tried before the older /api/panel/{room}/{action} route
    routes = app.router.routes
    for r in [r for r in routes if getattr(r, "path", "") in ("/api/panel/{room_id}/card", "/api/panel/{room_id}/issue")]:
        routes.remove(r)
        routes.insert(0, r)
