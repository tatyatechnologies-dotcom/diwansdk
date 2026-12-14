"""Diwan: rooms, desks, door panels and an admin console, in one FastAPI app."""
from __future__ import annotations

import asyncio
import contextvars
import csv
import hashlib
import os
import io
import json
import random
import re
import secrets
import socket
import sqlite3
import string
import sys
import threading
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from . import db
from . import features as ft
from . import hardening as hd

HERE = Path(__file__).resolve().parent
# API docs only when asked for (DIWAN_DOCS=1); never by default in production.
app = FastAPI(title="Diwan", version="0.1.0", docs_url="/api/docs" if hd.DOCS else None,
              openapi_url="/api/openapi.json" if hd.DOCS else None, redoc_url=None)
hd.install(app)
app.add_middleware(GZipMiddleware, minimum_size=1024)
app.mount("/static", StaticFiles(directory=HERE / "static"), name="static")
templates = Jinja2Templates(directory=HERE / "templates")
# Static files are cached for a day, so their links carry a stamp that changes whenever a file does.
# After an upgrade every browser and door panel then loads the new files on its next page load.
templates.env.globals["static_v"] = hashlib.sha256("".join(
    f"{f.name}{f.stat().st_mtime_ns}" for f in sorted((HERE / "static").rglob("*.*s"))).encode()).hexdigest()[:10]

ACTIVE = db.ACTIVE
BUILD = templates.env.globals["static_v"]
STARTED = int(time.time())
LAST_SWEEP = 0


# --------------------------------------------------------------------------- who is connected
# Each request is sorted into a kind of device from what the browser says about itself and the page it came from.
# The kind is written into the audit entry of a booking ("via"), so the dashboard can say where a change came from,
# and the server page counts the devices seen lately. The list is kept in memory only: it starts empty with the server.

VIA: contextvars.ContextVar[str] = contextvars.ContextVar("diwan_via", default="")
DEVICES: dict[tuple[str, str], dict] = {}
DEVICES_LOCK = threading.Lock()
DEVICE_KINDS = ("panel", "ipad_panel", "ipad", "phone", "tablet", "computer", "dashboard")
_PANEL_PATHS = ("/api/panel/", "/panel/", "/api/board/", "/board/")
_DESK_PATHS = ("/console", "/server", "/api/admin/", "/api/server")


def device_kind(path: str, agent: str, referer: str = "") -> str:
    """panel, ipad_panel, ipad, phone, tablet, dashboard or computer."""
    ua = agent.lower()
    if "ipad" in ua:
        dev = "ipad"
    elif "iphone" in ua or ("android" in ua and "mobile" in ua):
        dev = "phone"
    elif "android" in ua:
        dev = "tablet"
    else:
        dev = "computer"
    ref = re.sub(r"^https?://[^/]+", "", referer)
    if path.startswith(_PANEL_PATHS) or ref.startswith(("/panel/", "/board/")):
        return "ipad_panel" if dev == "ipad" else "panel"
    if dev == "computer" and (path.startswith(_DESK_PATHS) or ref.startswith(("/console", "/server"))):
        return "dashboard"
    return dev


def _seen(address: str, kind: str, path: str, now: int) -> None:
    with DEVICES_LOCK:
        d = DEVICES.get((address, kind))
        if d is None:
            if len(DEVICES) >= 500:  # forget the one silent the longest, so the list stays small
                del DEVICES[min(DEVICES, key=lambda k: DEVICES[k]["last"])]
            d = DEVICES[(address, kind)] = {"first": now, "requests": 0, "room": None}
        d["last"] = now
        d["requests"] += 1
        m = re.match(r"/(?:api/)?panel/(\d+)", path)
        if m:
            d["room"] = int(m.group(1))


# --------------------------------------------------------------------------- lifecycle

@asynccontextmanager
async def lifespan(_app):
    ft.init_tenants()

    def sweep_all():
        global LAST_SWEEP
        for _ in ft.each_database():
            sweep()
            ft.drain_outbox()
        LAST_SWEEP = int(time.time())

    async def sweeper():
        while True:
            try:
                await asyncio.to_thread(sweep_all)  # off the event loop, so a slow push never stalls requests
            except Exception:  # never let the sweeper die, but say what went wrong
                hd.log.exception("sweeper failed")
            await asyncio.sleep(30)

    task = asyncio.get_running_loop().create_task(sweeper())
    yield
    task.cancel()


app.router.lifespan_context = lifespan


@app.middleware("http")
async def security_headers(request: Request, call_next):
    path = request.url.path
    kind = device_kind(path, request.headers.get("user-agent", ""), request.headers.get("referer", ""))
    VIA.set(kind)
    if not path.startswith(("/static/", "/media/")):
        _seen(hd.client_key(request), kind, path, int(time.time()))
    resp = await call_next(request)
    resp.headers["Content-Security-Policy"] = (
        "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; "
        "script-src 'self'; connect-src 'self'; frame-ancestors 'none'"
    )
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "same-origin"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
    if request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https":
        resp.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if path.startswith("/api/"):
        resp.headers.setdefault("Cache-Control", "no-store")
    elif path.startswith(("/static/", "/media/")):
        resp.headers.setdefault("Cache-Control", "public, max-age=86400")
    return resp


def sweep(now: int | None = None) -> int:
    """Release bookings nobody checked into, and close out finished ones."""
    now = now or int(time.time())
    with db.tx() as c:
        r = db.rules(c)
        window = r["checkin_window_min"] * 60
        stale = db.rows(c.execute(
            "SELECT id, kind, resource_id FROM bookings WHERE status = 'confirmed' AND start + ? < ? AND \"end\" > ?"
            " AND (kind = 'room' OR ? = 1)",
            (window, now, now - 86400, r["desk_checkin_required"]),
        ))
        for b in stale:
            c.execute("UPDATE bookings SET status = 'released' WHERE id = ?", (b["id"],))
            db.audit(c, "system", "auto_release", f"booking:{b['id']}", {"kind": b["kind"], "resource": b["resource_id"]})
        c.execute("UPDATE bookings SET status = 'ended' WHERE status IN ('checked_in','confirmed') AND \"end\" <= ?", (now,))
        c.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))
        ft.sensor_sweep(c, now, r)
        return len(stale)


# --------------------------------------------------------------------------- identity
# The browser holds a random session token (cookie "diwan_sid"); the server keeps only its hash.
# Production (DIWAN_DEMO=0) signs in with an email and password set by an administrator
# (scripts/set_password.py). The demo also lets you pick a persona, which creates a session the same way.
# Roles are enforced on the server for every call.

SESSION_COOKIE = "diwan_sid"
SIGNIN_PER_ACCOUNT = hd.SlidingWindow(10, 15 * 60)  # 10 tries per account per 15 minutes, from any address


def current_user(request: Request) -> dict:
    token = request.cookies.get(SESSION_COOKIE)
    with db.ro() as c:
        uid = db.session_user_id(c, token)
        if uid is None:
            if not hd.DEMO:
                raise HTTPException(401, "Please sign in")
            uid = 1
        u = c.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        if not u or not u["active"]:
            raise HTTPException(401, "Please sign in")
    u = dict(u)
    for secret in ("password_hash", "totp_secret", "card_hash"):
        u.pop(secret, None)
    u["totp_on"] = bool(u["totp_on"])
    u["favourites"] = json.loads(u["favourites"])
    u["demo"] = hd.DEMO
    return u


def _is_https(request: Request) -> bool:
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"


def _start_session(request: Request, resp: Response, user_id: int) -> None:
    with db.tx() as c:
        db.end_session(c, request.cookies.get(SESSION_COOKIE))  # never reuse a session id across sign-ins
        token = db.new_session(c, user_id)
    resp.set_cookie(SESSION_COOKIE, token, httponly=True, samesite="lax", secure=_is_https(request),
                    max_age=db.SESSION_HOURS * 3600, path="/")


def require(*roles):
    def dep(user: dict = Depends(current_user)) -> dict:
        if user["role"] not in roles:
            raise HTTPException(403, "Your role cannot do this")
        if not hd.DEMO and not user["totp_on"]:
            with db.ro() as c:
                if db.rules(c).get("require_admin_2fa"):
                    raise HTTPException(403, "Set up two-step sign-in before using the console")
        return user
    return dep


admin_only = require("admin")
manager_up = require("manager", "admin")


# --------------------------------------------------------------------------- helpers

def tz_of_floor(c, floor_id: int) -> ZoneInfo:
    r = c.execute("SELECT b.tz FROM floors f JOIN buildings b ON b.id = f.building_id WHERE f.id = ?", (floor_id,)).fetchone()
    return ZoneInfo(r["tz"] if r else "Asia/Muscat")


def room_row(r) -> dict:
    d = dict(r)
    d["equipment"] = json.loads(d["equipment"])
    return d


def room_state(c, room: dict, now: int, rules: dict) -> dict:
    """Six states, the same on every door: free, soon, checkin, busy, prep, closed."""
    tz = tz_of_floor(c, room["floor_id"])
    local = datetime.fromtimestamp(now, tz)
    bookings = db.rows(c.execute(
        'SELECT b.*, u.name AS host, u.name_ar AS host_ar FROM bookings b JOIN users u ON u.id = b.user_id'
        " WHERE b.kind = 'room' AND b.resource_id = ? AND b.status IN ('pending','confirmed','checked_in')"
        ' AND b."end" > ? ORDER BY b.start LIMIT 6',
        (room["id"], now),
    ))
    current = next((b for b in bookings if b["start"] <= now < b["end"] and b["status"] != "pending"), None)
    nxt = next((b for b in bookings if b["start"] > now and b["status"] != "pending"), None)
    if not room["active"] or not (rules["hours_start"] <= local.hour < rules["hours_end"]):
        state = "closed"
    elif current and current["status"] == "checked_in":
        state = "busy"
    elif current:
        state = "checkin"
    elif nxt and nxt["setup_min"] and nxt["start"] - nxt["setup_min"] * 60 <= now:
        state = "prep"
    elif nxt and nxt["start"] - now <= rules["soon_min"] * 60:
        state = "soon"
    else:
        state = "free"
    free_until = nxt["start"] if nxt else None
    return {"state": state, "current": current, "next": nxt, "free_until": free_until}


def mask(b: dict | None, viewer: dict | None = None) -> dict | None:
    """A private meeting shows only its time to anyone but the person who booked it: no title, no host."""
    if b and b.get("private") and not (viewer and viewer.get("id") == b.get("user_id")):
        b = {**b, "title": "", "host": None, "host_ar": None}
    return b


def day_bounds(tz: ZoneInfo, ts: int) -> tuple[int, int]:
    d = datetime.fromtimestamp(ts, tz).replace(hour=0, minute=0, second=0, microsecond=0)
    return int(d.timestamp()), int((d + timedelta(days=1)).timestamp())


def insert_booking(c, *, kind, resource_id, user, start, end, title="", attendees=1, services=(), series=None,
                   source="app", status=None, setup_min=0, private=False) -> int:
    r = db.rules(c)
    now = int(time.time())
    if end <= start:
        raise HTTPException(400, "End must be after start")
    if (end - start) > r["max_duration_min"] * 60 and kind == "room":
        raise HTTPException(400, f"Bookings are limited to {r['max_duration_min']} minutes")
    if start > now + r["advance_days"] * 86400:
        raise HTTPException(400, f"You can book up to {r['advance_days']} days ahead")
    if end < now:
        raise HTTPException(400, "That time has already passed")
    if kind == "room" and source in ("app", "quick", "shared"):
        # rooms are closed outside working hours; the door panel would show "Closed" for such a booking
        row = c.execute("SELECT floor_id FROM rooms WHERE id = ?", (resource_id,)).fetchone()
        if row:
            tz = tz_of_floor(c, row["floor_id"])
            a, z = datetime.fromtimestamp(start, tz), datetime.fromtimestamp(end, tz)
            opens = a.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(hours=r["hours_start"])
            closes = a.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(hours=r["hours_end"])
            if a < opens or z > closes:
                raise HTTPException(400, f"Rooms can be booked between {r['hours_start']:02d}:00 and {r['hours_end']:02d}:00")
    if kind == "room":
        room = c.execute("SELECT * FROM rooms WHERE id = ?", (resource_id,)).fetchone()
        if not room or not room["active"]:
            raise HTTPException(404, "Room not available")
        if attendees > room["capacity"]:
            raise HTTPException(400, f"{room['name']} seats {room['capacity']}")
        if source not in ("panel", "shared") and not ft.can_book(c, user, resource_id):
            raise HTTPException(403, "This room is limited to certain groups")
        if status is None:
            status = "pending" if room["requires_approval"] and user["role"] == "staff" else "confirmed"
    else:
        desk = c.execute("SELECT * FROM desks WHERE id = ?", (resource_id,)).fetchone()
        if not desk or not desk["active"]:
            raise HTTPException(404, "Desk not available")
        status = status or "confirmed"
    try:
        cur = c.execute(
            'INSERT INTO bookings (kind, resource_id, user_id, title, start, "end", status, attendees, services, series, source, created_at, setup_min, checked_in_at, private)'
            " VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (kind, resource_id, user["id"], title.strip()[:120], start, end, status, attendees, json.dumps(list(services)),
             series, source, now, setup_min, now if status == "checked_in" else None, 1 if private and kind == "room" else 0),
        )
    except sqlite3.IntegrityError as e:
        msg = str(e)
        if "one desk" in msg:
            raise HTTPException(409, "You already have a desk at that time")
        raise HTTPException(409, "Someone booked that slot a moment ago")
    bid = cur.lastrowid
    if kind == "room":
        ft.queue_push(c, bid, "create")
    db.audit(c, user["email"], "book", f"booking:{bid}", {"kind": kind, "resource": resource_id, "start": start, "end": end, "status": status, "source": source, **_via()})
    return bid


def _via() -> dict:
    """Where the request came from, for the audit entry. Empty outside a request."""
    v = VIA.get()
    return {"via": v} if v else {}


def own_booking(c, bid: int, user: dict) -> dict:
    b = c.execute("SELECT * FROM bookings WHERE id = ?", (bid,)).fetchone()
    if not b:
        raise HTTPException(404, "Booking not found")
    if b["user_id"] != user["id"] and user["role"] == "staff":
        raise HTTPException(403, "Not your booking")
    return dict(b)


# --------------------------------------------------------------------------- pages

PAGES = {
    "/app": "staff.html",
    "/panel": "panel_pick.html",
    "/console": "console.html",
    "/server": "server.html",
    "/guide": "guide.html",
}


def page(name: str):
    async def view(request: Request):
        try:
            user = current_user(request)
        except HTTPException:
            return RedirectResponse("/signin?next=" + request.url.path, status_code=303)
        return templates.TemplateResponse(request, name, {"user": user})
    return view


@app.get("/signin", response_class=HTMLResponse, include_in_schema=False)
async def signin_page(request: Request):
    return templates.TemplateResponse(request, "signin.html", {})


for path, tpl in PAGES.items():
    app.add_api_route(path, page(tpl), methods=["GET"], response_class=HTMLResponse, include_in_schema=False)


DIST = HERE.parent / "dist"


def _ensure_showcase() -> None:
    if not (DIST / "index.html").exists():
        import runpy
        runpy.run_path(str(HERE.parent / "showcase" / "build.py"))


_ensure_showcase()
app.mount("/media", StaticFiles(directory=DIST / "media"), name="media")


# Which screen the home page opens. The same code ships in three repositories (app, dashboard, panel); each sets this with a
# one-word LANDING file beside run.sh, or DIWAN_LANDING. With neither, the home page is the showcase.
_LANDINGS = {"app": "/app", "dashboard": "/console", "panel": "/panel"}


def _landing() -> str | None:
    word = os.environ.get("DIWAN_LANDING", "")
    f = HERE.parent / "LANDING"
    if not word and f.exists():
        word = f.read_text(encoding="utf-8")
    return _LANDINGS.get(word.strip().lower())


LANDING = _landing()


@app.get("/", include_in_schema=False)
async def home():
    if LANDING:
        return RedirectResponse(LANDING, status_code=307)
    return FileResponse(DIST / "index.html")


@app.get("/showcase", include_in_schema=False)
async def showcase():
    return FileResponse(DIST / "index.html")


@app.get("/showcase.css", include_in_schema=False)
async def showcase_css():
    return FileResponse(DIST / "showcase.css", media_type="text/css")


@app.get("/showcase.js", include_in_schema=False)
async def showcase_js():
    return FileResponse(DIST / "showcase.js", media_type="text/javascript")


SITE_ICONS = {"icon.svg": "image/svg+xml", "favicon-32.png": "image/png", "favicon-192.png": "image/png",
              "favicon-512.png": "image/png", "site.webmanifest": "application/manifest+json"}


def _site_icon(name: str):
    # the showcase page's tab icons and web manifest; built into dist/, or kept in showcase/site-extra/
    async def serve():
        for folder in (DIST, HERE.parent / "showcase" / "site-extra"):
            if (folder / name).exists():
                return FileResponse(folder / name, media_type=SITE_ICONS[name])
        raise HTTPException(404)
    return serve


for _name in SITE_ICONS:
    app.add_api_route("/" + _name, _site_icon(_name), methods=["GET"], include_in_schema=False)


@app.get("/book", include_in_schema=False)
def book_page():
    """A short address for an iPad: it opens the first room's door panel straight away, with the host on screen."""
    with db.ro() as c:
        row = c.execute("SELECT id FROM rooms WHERE active = 1 ORDER BY id LIMIT 1").fetchone()
    return RedirectResponse(f"/panel/{row['id']}?scene=0" if row else "/panel", status_code=302)


@app.get("/panel/{room_id}", response_class=HTMLResponse, include_in_schema=False)
async def panel_page(request: Request, room_id: int, legacy: int | None = None):
    # Old Android panels (Android 6 ships a Chrome 44 WebView) cannot read the main panel page, so they get the same
    # panel built for that engine. ?legacy=1 forces it and ?legacy=0 turns it off.
    name = "panel_legacy.html" if (legacy == 1 or (legacy is None and _old_engine(request))) else "panel.html"
    return templates.TemplateResponse(request, name, {"room_id": room_id})


def _old_engine(request: Request) -> bool:
    m = re.search(r"Chrom(?:e|ium)/(\d+)\.", request.headers.get("user-agent", ""))
    return bool(m) and int(m.group(1)) < 80


@app.get("/c/{kind}/{rid}", response_class=HTMLResponse, include_in_schema=False)
async def qr_checkin_page(request: Request, kind: str, rid: int):
    try:
        user = current_user(request)
    except HTTPException:
        return RedirectResponse(f"/signin?next=/c/{kind}/{rid}", status_code=303)
    return templates.TemplateResponse(request, "checkin.html", {"kind": kind, "rid": rid, "user": user})


# --------------------------------------------------------------------------- shared API

@app.get("/api/health")
def health():
    """For uptime monitoring: 200 when the database answers, 503 when it does not."""
    try:
        with db.ro() as c:
            c.execute("SELECT 1").fetchone()
            last = c.execute("SELECT MAX(last_seen) FROM panels").fetchone()[0]
            offline = c.execute("SELECT COUNT(*) FROM panels WHERE last_seen < ?", (int(time.time()) - 120,)).fetchone()[0]
    except Exception:
        hd.log.exception("health check: database unavailable")
        return JSONResponse({"app": "ok", "database": "down"}, status_code=503)
    return {"app": "ok", "database": "ok", "scheduler": "ok", "panels_offline": offline, "last_panel_seen": last}


@app.get("/api/me")
def me(user: dict = Depends(current_user)):
    return user


class Prefs(BaseModel):
    uid: int | None = Field(default=None, ge=1)
    lang: str | None = Field(default=None, pattern="^(en|ar)$")
    numerals: str | None = Field(default=None, pattern="^(latn|arab)$")


@app.post("/api/me")
def set_me(p: Prefs, request: Request):
    user = current_user(request)
    resp = JSONResponse({"ok": True})
    if p.uid:
        # Switching persona is a demo feature only. Production signs in at /signin.
        if not hd.DEMO:
            raise HTTPException(403, "Persona switching is only available in the demo")
        with db.ro() as c:
            if not c.execute("SELECT 1 FROM users WHERE id = ?", (p.uid,)).fetchone():
                raise HTTPException(404, "No such user")
        _start_session(request, resp, p.uid)
        user = {"id": p.uid}
    with db.tx() as c:
        if p.lang:
            c.execute("UPDATE users SET lang = ? WHERE id = ?", (p.lang, user["id"]))
        if p.numerals:
            c.execute("UPDATE users SET numerals = ? WHERE id = ?", (p.numerals, user["id"]))
    return resp


class SignIn(BaseModel):
    email: str = Field(min_length=3, max_length=200)
    password: str = Field(min_length=1, max_length=200)
    code: str | None = Field(default=None, pattern=r"^\d{6}$")


@app.post("/api/signin")
def sign_in(p: SignIn, request: Request):
    email = p.email.strip().lower()
    ok, retry = SIGNIN_PER_ACCOUNT.hit(email) if hd.RATE_LIMITS_ON else (True, 0)
    if not ok:
        hd.log.warning("signin_locked email=%s ip=%s", email, hd.client_key(request))
        raise HTTPException(429, "Too many sign-in attempts. Please wait and try again.", headers={"Retry-After": str(retry)})
    with db.ro() as c:
        u = c.execute("SELECT id, email, password_hash, totp_on, totp_secret FROM users WHERE lower(email) = ? AND active = 1", (email,)).fetchone()
    if not db.check_password(p.password, u["password_hash"] if u else None):
        hd.log.warning("signin_failed email=%s ip=%s", email, hd.client_key(request))
        raise HTTPException(401, "The email or password is not right")
    if u["totp_on"]:
        if not p.code:
            return JSONResponse({"detail": "Enter the 6-digit code from your authenticator app", "need_code": True,
                                 "request_id": request.state.rid}, status_code=401)
        if not ft.totp_ok(u["id"], u["totp_secret"], p.code):
            hd.log.warning("signin_bad_code email=%s ip=%s", email, hd.client_key(request))
            return JSONResponse({"detail": "That code is not right", "need_code": True, "request_id": request.state.rid}, status_code=401)
    resp = JSONResponse({"ok": True})
    _start_session(request, resp, u["id"])
    with db.tx() as c:
        db.audit(c, u["email"], "signin", f"user:{u['id']}", {"ip": hd.client_key(request)})
    return resp


@app.post("/api/signout")
def sign_out(request: Request):
    token = request.cookies.get(SESSION_COOKIE)
    with db.tx() as c:
        uid = db.session_user_id(c, token)
        db.end_session(c, token)
        if uid is not None:
            db.audit(c, f"user:{uid}", "signout", f"user:{uid}")
    resp = JSONResponse({"ok": True})
    resp.delete_cookie(SESSION_COOKIE, path="/")
    return resp


def _meta():
    with db.ro() as c:
        return {
            "buildings": db.rows(c.execute("SELECT * FROM buildings")),
            "floors": db.rows(c.execute("SELECT * FROM floors ORDER BY building_id, level")),
            "users": db.rows(c.execute("SELECT id, name, name_ar, role, dept FROM users ORDER BY id")),
            "rules": db.rules(c),
            "equipment": db.EQUIPMENT,
            "brand": ft.brand(c),
            "strings": ft.setting(c, "strings", {"en": {}, "ar": {}}),
            "organisations": sorted(ft.TENANTS),
        }


@app.get("/api/changes")
def changes(user: dict = Depends(current_user)):
    """A number that moves whenever anything is booked or edited: every such write adds an audit entry.
    Open screens ask for it every few seconds and reload their view only when it has moved."""
    with db.ro() as c:
        return {"v": c.execute("SELECT COALESCE(MAX(id), 0) FROM audit").fetchone()[0]}


@app.get("/api/meta")
def meta(user: dict = Depends(current_user)):
    # Buildings, floors and rules change rarely: cache for 30 seconds; edits clear the cache.
    out = {**hd.cache.get_or_set(f"meta|{db.db_path()}", 30, _meta), "now": int(time.time())}
    if not hd.DEMO:
        out.pop("users")  # the staff list is only for the demo persona picker
    return out


@app.get("/api/floors/{floor_id}/live")
def floor_live(floor_id: int, at: int | None = None, until: int | None = None, user: dict = Depends(current_user)):
    now = at or int(time.time())
    end = until or now + 1800
    if end <= now or end - now > 86400:
        raise HTTPException(400, "The time window must be between 1 second and 24 hours")
    with db.ro() as c:
        floor = c.execute("SELECT * FROM floors WHERE id = ?", (floor_id,)).fetchone()
        if not floor:
            raise HTTPException(404, "No such floor")
        r = db.rules(c)
        rooms = []
        for row in c.execute("SELECT * FROM rooms WHERE floor_id = ? ORDER BY id", (floor_id,)).fetchall():
            room = room_row(row)
            room.update(room_state(c, room, now, r))
            room["current"], room["next"] = mask(room["current"], user), mask(room["next"], user)
            room["available"] = not c.execute(
                "SELECT 1 FROM bookings WHERE kind='room' AND resource_id=? AND status IN ('pending','confirmed','checked_in')"
                ' AND start < ? AND "end" > ?', (room["id"], end, now)).fetchone() and room["state"] != "closed"
            rooms.append(room)
        # one query for every desk booking on the floor, instead of one per desk
        taken = {}
        for b in c.execute(
                "SELECT b.resource_id, b.id, b.status, b.user_id, u.name, u.name_ar, u.dept FROM bookings b"
                " JOIN users u ON u.id = b.user_id JOIN desks d ON d.id = b.resource_id"
                " WHERE b.kind='desk' AND d.floor_id = ? AND b.status IN ('pending','confirmed','checked_in')"
                ' AND b.start < ? AND b."end" > ? ORDER BY b.start', (floor_id, end, now)):
            taken.setdefault(b["resource_id"], {k: b[k] for k in ("id", "status", "user_id", "name", "name_ar", "dept")})
        desks = []
        for row in c.execute("SELECT * FROM desks WHERE floor_id = ? ORDER BY id", (floor_id,)).fetchall():
            d = dict(row)
            d["features"] = json.loads(d["features"])
            d["booking"] = taken.get(d["id"])
            desks.append(d)
        return {"floor": dict(floor), "rooms": rooms, "desks": desks, "now": now}


@app.get("/api/rooms/search")
def search_rooms(start: int, end: int, capacity: int = 1, equipment: str = "", building: int | None = None,
                 user: dict = Depends(current_user)):
    if end <= start or end - start > 86400:
        raise HTTPException(400, "Search a window of up to 24 hours")
    if not 1 <= capacity <= 500 or len(equipment) > 200:
        raise HTTPException(400, "Invalid search")
    need = [e for e in equipment.split(",") if e]
    with db.ro() as c:
        q = ("SELECT r.*, f.name AS floor, f.name_ar AS floor_ar, f.building_id FROM rooms r JOIN floors f ON f.id = r.floor_id"
             " WHERE r.active = 1 AND r.capacity >= ?")
        args: list = [capacity]
        if building:
            q += " AND f.building_id = ?"
            args.append(building)
        busy = {r[0] for r in c.execute(
            "SELECT DISTINCT resource_id FROM bookings WHERE kind='room' AND status IN ('pending','confirmed','checked_in')"
            ' AND start < ? AND "end" > ?', (end, start))}
        hidden = ft.restricted_rooms(c, user)  # rooms limited to groups this person is not in
        out = []
        for row in c.execute(q + " ORDER BY r.capacity, r.name", args).fetchall():
            room = room_row(row)
            if not all(e in room["equipment"] for e in need):
                continue
            if room["id"] in busy or room["id"] in hidden:
                continue
            room["favourite"] = room["id"] in user["favourites"]
            # "fit" score: smallest room that fits, favourites first
            room["score"] = (0 if room["favourite"] else 1, room["capacity"] - capacity)
            out.append(room)
        out.sort(key=lambda r: r["score"])
        return out


class BookingIn(BaseModel):
    kind: str = Field(pattern="^(room|desk)$")
    resource_id: int
    start: int
    end: int
    title: str = Field(default="", max_length=120)
    attendees: int = Field(default=1, ge=1, le=500)
    services: list[str] = Field(default=[], max_length=10)
    repeat: str = Field(default="none", pattern="^(none|daily|weekly)$")
    count: int = Field(default=1, ge=1, le=12)
    private: bool = False
    pin: str | None = Field(default=None, pattern=r"^\d{4,8}$")


@app.post("/api/bookings")
def create_booking(b: BookingIn, user: dict = Depends(current_user)):
    created, skipped = [], []
    series = "".join(random.choices(string.ascii_lowercase, k=8)) if b.repeat != "none" else None
    step = {"none": 0, "daily": 86400, "weekly": 7 * 86400}[b.repeat]
    n = b.count if b.repeat != "none" else 1
    for i in range(n):
        s, e = b.start + i * step, b.end + i * step
        try:
            with db.tx() as c:
                created.append(insert_booking(c, kind=b.kind, resource_id=b.resource_id, user=user, start=s, end=e,
                                              title=b.title, attendees=b.attendees, services=b.services, series=series,
                                              private=b.private))
                if b.kind == "room":
                    ft.set_pin(c, created[-1], b.pin)
        except HTTPException as ex:
            if i == 0:
                raise
            skipped.append({"start": s, "reason": ex.detail})
    with db.ro() as c:
        status = c.execute("SELECT status FROM bookings WHERE id = ?", (created[0],)).fetchone()["status"]
    return {"ids": created, "skipped": skipped, "status": status}


@app.post("/api/quickbook")
def quick_book(minutes: int = 30, capacity: int = 1, user: dict = Depends(current_user)):
    """Book the smallest free room that fits, starting now. One tap from the home screen."""
    if not 15 <= minutes <= 240 or not 1 <= capacity <= 500:
        raise HTTPException(400, "Quick booking is 15 to 240 minutes")
    now = int(time.time())
    start = now - now % 60
    rooms = search_rooms(start, start + minutes * 60, capacity, "", None, user)
    for room in rooms:
        if room["requires_approval"]:
            continue
        try:
            with db.tx() as c:
                bid = insert_booking(c, kind="room", resource_id=room["id"], user=user, start=start,
                                     end=start + minutes * 60, title="Quick booking", attendees=capacity,
                                     status="checked_in", source="quick")
            return {"id": bid, "room": room}
        except HTTPException:
            continue
    raise HTTPException(409, "No room is free right now")


@app.get("/api/bookings/mine")
def my_bookings(user: dict = Depends(current_user)):
    now = int(time.time())
    with db.ro() as c:
        rows = db.rows(c.execute(
            "SELECT b.*, CASE b.kind WHEN 'room' THEN r.name ELSE d.label END AS place,"
            " CASE b.kind WHEN 'room' THEN r.name_ar ELSE d.label END AS place_ar,"
            " COALESCE(rf.name, df.name) AS floor, COALESCE(rf.name_ar, df.name_ar) AS floor_ar"
            " FROM bookings b LEFT JOIN rooms r ON b.kind='room' AND r.id = b.resource_id"
            " LEFT JOIN floors rf ON rf.id = r.floor_id"
            " LEFT JOIN desks d ON b.kind='desk' AND d.id = b.resource_id LEFT JOIN floors df ON df.id = d.floor_id"
            ' WHERE b.user_id = ? AND (b."end" > ? OR b.id IN (SELECT id FROM bookings WHERE user_id = ? AND "end" <= ?'
            ' ORDER BY start DESC LIMIT 15)) ORDER BY b.start LIMIT 100', (user["id"], now, user["id"], now)))
        for r in rows:
            r["services"] = json.loads(r["services"])
        stats = c.execute(
            "SELECT COUNT(*) n, SUM(status='released') ns FROM bookings WHERE user_id = ? AND start > ?",
            (user["id"], now - 30 * 86400)).fetchone()
        return {"bookings": rows, "stats": {"total": stats["n"], "no_shows": stats["ns"] or 0}, "now": now,
                "window": db.rules(c)["checkin_window_min"]}


def _act(bid: int, user: dict, action: str, minutes: int = 15) -> dict:
    now = int(time.time())
    with db.tx() as c:
        b = own_booking(c, bid, user)
        r = db.rules(c)
        if action == "checkin":
            if b["status"] != "confirmed":
                raise HTTPException(400, "This booking cannot be checked in")
            if not (b["start"] - r["checkin_window_min"] * 60 <= now <= b["end"]):
                raise HTTPException(400, "Check-in opens shortly before the start time")
            c.execute("UPDATE bookings SET status='checked_in', checked_in_at=? WHERE id=?", (now, bid))
        elif action == "cancel":
            if b["status"] not in ACTIVE:
                raise HTTPException(400, "Already closed")
            c.execute("UPDATE bookings SET status='cancelled' WHERE id=?", (bid,))
        elif action == "end":
            if b["status"] not in ("checked_in", "confirmed"):
                raise HTTPException(400, "Nothing to end")
            c.execute('UPDATE bookings SET status=\'ended\', "end"=? WHERE id=?', (max(now, b["start"] + 60), bid))
        elif action == "extend":
            if b["status"] not in ("confirmed", "checked_in"):
                raise HTTPException(400, "Only a current booking can be extended")
            try:
                c.execute('UPDATE bookings SET "end" = "end" + ? WHERE id=?', (minutes * 60, bid))
            except sqlite3.IntegrityError:
                raise HTTPException(409, "The next meeting starts before then")
        if b["kind"] == "room" and action != "checkin":
            ft.queue_push(c, bid, "delete" if action == "cancel" else "update")
        db.audit(c, user["email"], action, f"booking:{bid}", {**({"minutes": minutes} if action == "extend" else {}), **_via()})
        return dict(c.execute("SELECT * FROM bookings WHERE id=?", (bid,)).fetchone())


@app.post("/api/bookings/{bid}/{action}")
def booking_action(bid: int, action: str, minutes: int = 15, user: dict = Depends(current_user)):
    if action not in ("checkin", "cancel", "end", "extend"):
        raise HTTPException(404)
    if not 5 <= minutes <= 240:
        raise HTTPException(400, "Extend by 5 to 240 minutes")
    return _act(bid, user, action, minutes)


@app.post("/api/checkin/{kind}/{rid}")
def qr_checkin(kind: str, rid: int, user: dict = Depends(current_user)):
    """QR sticker check-in: finds your booking on this room or desk that is open for check-in."""
    if kind not in ("room", "desk"):
        raise HTTPException(404)
    now = int(time.time())
    with db.ro() as c:
        w = db.rules(c)["checkin_window_min"] * 60
        b = c.execute("SELECT id FROM bookings WHERE kind=? AND resource_id=? AND user_id=? AND status='confirmed'"
                      ' AND start - ? <= ? AND "end" > ? ORDER BY start LIMIT 1', (kind, rid, user["id"], w, now, now)).fetchone()
    if not b:
        raise HTTPException(404, "You have no booking here to check in right now")
    return _act(b["id"], user, "checkin")


@app.post("/api/favourites/{room_id}")
def toggle_fav(room_id: int, user: dict = Depends(current_user)):
    favs = set(user["favourites"])
    favs ^= {room_id}
    with db.tx() as c:
        c.execute("UPDATE users SET favourites=? WHERE id=?", (json.dumps(sorted(favs)), user["id"]))
    return {"favourites": sorted(favs)}


@app.get("/api/people")
def people(q: str = "", limit: int = 100, offset: int = 0, user: dict = Depends(current_user)):
    if len(q) > 60 or not 1 <= limit <= 200 or offset < 0:
        raise HTTPException(400, "Invalid search")
    now = int(time.time())
    like = "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
    with db.ro() as c:
        rows = db.rows(c.execute(
            "SELECT id, name, name_ar, dept, role FROM users WHERE name LIKE ? ESCAPE '\\' OR name_ar LIKE ? ESCAPE '\\'"
            " OR dept LIKE ? ESCAPE '\\' ORDER BY name LIMIT ? OFFSET ?", (like, like, like, limit, offset)))
        ids = [p["id"] for p in rows] or [0]
        marks = ",".join("?" * len(ids))
        # two queries for the whole page of people, instead of two per person
        desks = {r["user_id"]: {k: r[k] for k in ("label", "zone", "floor_id", "floor", "floor_ar", "status")} for r in c.execute(
            "SELECT b.user_id, d.label, d.zone, d.floor_id, f.name floor, f.name_ar floor_ar, b.status FROM bookings b"
            " JOIN desks d ON d.id=b.resource_id JOIN floors f ON f.id=d.floor_id WHERE b.kind='desk'"
            f" AND b.user_id IN ({marks}) AND b.status IN ('confirmed','checked_in') AND b.start <= ? AND b.\"end\" > ?",
            (*ids, now + 3600, now))}
        meets = {r["user_id"]: {k: r[k] for k in ("name", "name_ar", "end")} for r in c.execute(
            "SELECT b.user_id, CASE WHEN b.private THEN NULL ELSE r.name END name,"
            " CASE WHEN b.private THEN NULL ELSE r.name_ar END name_ar, b.\"end\" FROM bookings b JOIN rooms r ON r.id=b.resource_id WHERE b.kind='room'"
            f" AND b.user_id IN ({marks}) AND b.status='checked_in' AND b.start <= ? AND b.\"end\" > ?", (*ids, now, now))}
        for p in rows:
            p["desk"] = desks.get(p["id"])
            p["meeting"] = meets.get(p["id"])
        return rows


class VisitorIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    company: str = Field(default="", max_length=80)
    arrive: int


@app.get("/api/visitors")
def visitors(limit: int = 100, offset: int = 0, user: dict = Depends(current_user)):
    if not 1 <= limit <= 500 or offset < 0:
        raise HTTPException(400, "Invalid page")
    with db.ro() as c:
        q = "SELECT v.*, u.name host FROM visitors v JOIN users u ON u.id = v.host_id"
        if user["role"] == "staff":
            return db.rows(c.execute(q + " WHERE host_id = ? ORDER BY arrive DESC LIMIT ? OFFSET ?", (user["id"], limit, offset)))
        return db.rows(c.execute(q + " ORDER BY arrive DESC LIMIT ? OFFSET ?", (limit, offset)))


@app.post("/api/visitors")
def add_visitor(v: VisitorIn, user: dict = Depends(current_user)):
    now = int(time.time())
    if not now - 86400 <= v.arrive <= now + 90 * 86400:
        raise HTTPException(400, "Arrival must be within the next 90 days")
    code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))
    with db.tx() as c:
        c.execute("INSERT INTO visitors (host_id, name, company, arrive, code) VALUES (?,?,?,?,?)",
                  (user["id"], v.name, v.company, v.arrive, code))
        db.audit(c, user["email"], "visitor_invite", "visitor", {"name": v.name, "arrive": v.arrive})
    return {"code": code}


class IssueIn(BaseModel):
    room_id: int
    kind: str = Field(pattern="^(screen|video|cleaning|temperature|furniture|other)$")
    note: str = Field(default="", max_length=300)


@app.post("/api/issues")
def add_issue(i: IssueIn, request: Request):
    user = current_user(request)
    with db.tx() as c:
        if not c.execute("SELECT 1 FROM rooms WHERE id = ?", (i.room_id,)).fetchone():
            raise HTTPException(404, "No such room")
        c.execute("INSERT INTO issues (room_id, user_id, kind, note, created_at) VALUES (?,?,?,?,?)",
                  (i.room_id, user["id"], i.kind, i.note[:300], int(time.time())))
        db.audit(c, user["email"], "issue_report", f"room:{i.room_id}", {"kind": i.kind})
    return {"ok": True}


# --------------------------------------------------------------------------- door panel API

def panel_payload(c, room_id: int) -> dict:
    now = int(time.time())
    row = c.execute("SELECT r.*, f.name floor, f.name_ar floor_ar FROM rooms r JOIN floors f ON f.id=r.floor_id WHERE r.id=?",
                    (room_id,)).fetchone()
    if not row:
        raise HTTPException(404, "No such room")
    room = room_row(row)
    r = db.rules(c)
    st = room_state(c, room, now, r)
    tz = tz_of_floor(c, room["floor_id"])
    d0, d1 = day_bounds(tz, now)
    today = db.rows(c.execute(
        'SELECT b.id, b.title, b.start, b."end", b.status, b.attendees, b.private, u.name host, u.name_ar host_ar FROM bookings b'
        " JOIN users u ON u.id=b.user_id WHERE b.kind='room' AND b.resource_id=? AND b.status IN ('pending','confirmed','checked_in','ended')"
        ' AND b.start < ? AND b."end" > ? ORDER BY b.start', (room_id, d1, d0)))
    c.execute("UPDATE panels SET last_seen=? WHERE room_id=?", (now, room_id))
    # the door is in a public corridor: private meetings show only their times
    st["current"], st["next"] = mask(st["current"]), mask(st["next"])
    today = [mask(b) for b in today]
    st.update(ft.panel_extras(c, sys.modules[__name__], room, st, now, r))
    return {"room": room, **st, "today": today, "now": now, "rules": r, "tz": str(tz),
            "day": [d0 + r["hours_start"] * 3600, d0 + r["hours_end"] * 3600]}


PANEL_USER = {"id": 0, "email": "door-panel", "role": "manager", "favourites": []}


def panel_device(request: Request) -> None:
    """Door panels are devices, not people. When DIWAN_PANEL_TOKEN is set, each must present it.
    In production the token is required: with none configured, the panel API stays closed."""
    if not hd.PANEL_TOKEN:
        if hd.DEMO:
            return
        raise HTTPException(401, "Door panels are not set up on this server")
    if not secrets.compare_digest(request.headers.get("x-panel-token", ""), hd.PANEL_TOKEN):
        raise HTTPException(401, "Unknown door panel")


@app.get("/api/panel/{room_id}", dependencies=[Depends(panel_device)])
def panel_get(room_id: int):
    with db.tx() as c:
        return panel_payload(c, room_id)


@app.post("/api/panel/{room_id}/{action}", dependencies=[Depends(panel_device)])
def panel_action(room_id: int, action: str, minutes: int = 30, pin: str | None = None):
    if action not in ("walkin", "checkin", "extend", "end"):
        raise HTTPException(404)
    if not 5 <= minutes <= 240:
        raise HTTPException(400, "5 to 240 minutes")
    now = int(time.time())
    with db.tx() as c:
        st = panel_payload(c, room_id)
        cur = st["current"]
        actor = f"panel:{room_id}"
        if pin is not None and not (pin.isdigit() and 4 <= len(pin) <= 8):
            raise HTTPException(400, "A PIN is 4 to 8 digits")
        if action != "walkin" and cur:
            ft.check_pin(c, cur["id"], pin)
        if action == "walkin":
            if st["restricted"]:
                raise HTTPException(403, "This room is limited to certain groups. Use your card or book it in the app.")
            if st["state"] not in ("free", "soon"):
                raise HTTPException(409, "Room is not free")
            end = now + minutes * 60
            if st["free_until"]:
                end = min(end, st["free_until"])
            host = c.execute("SELECT * FROM users WHERE id = 1").fetchone()
            insert_booking(c, kind="room", resource_id=room_id, user={**dict(host), "role": "admin"}, start=now, end=end,
                           title="Walk-in", status="checked_in", source="panel")
        elif action == "checkin" and cur and cur["status"] == "confirmed":
            c.execute("UPDATE bookings SET status='checked_in', checked_in_at=? WHERE id=?", (now, cur["id"]))
        elif action == "extend" and cur:
            try:
                c.execute('UPDATE bookings SET "end" = "end" + ? WHERE id=?', (minutes * 60, cur["id"]))
            except sqlite3.IntegrityError:
                raise HTTPException(409, "The next meeting starts before then")
        elif action == "end" and cur:
            c.execute('UPDATE bookings SET status=\'ended\', "end"=? WHERE id=?', (max(now, cur["start"] + 60), cur["id"]))
        else:
            raise HTTPException(400, "Nothing to do")
        detail = {"minutes": minutes, **_via()}
        if action != "walkin" and cur:
            detail["booking"] = cur["id"]
        db.audit(c, actor, f"panel_{action}", f"room:{room_id}", detail)
        return panel_payload(c, room_id)


# --------------------------------------------------------------------------- admin console API

@app.get("/api/admin/overview")
def overview(user: dict = Depends(manager_up)):
    now = int(time.time())
    with db.ro() as c:
        r = db.rules(c)
        states: dict[str, int] = {}
        for row in c.execute("SELECT * FROM rooms").fetchall():
            s = room_state(c, room_row(row), now, r)["state"]
            states[s] = states.get(s, 0) + 1
        desks_total = c.execute("SELECT COUNT(*) FROM desks WHERE active=1").fetchone()[0]
        desks_taken = c.execute(
            "SELECT COUNT(DISTINCT resource_id) FROM bookings WHERE kind='desk' AND status IN ('confirmed','checked_in')"
            ' AND start <= ? AND "end" > ?', (now, now)).fetchone()[0]
        since = now - 14 * 86400
        tot = c.execute("SELECT COUNT(*) n, SUM(status='released') ns FROM bookings WHERE kind='room' AND start > ? AND start < ?"
                        " AND status IN ('ended','released','checked_in')", (since, now)).fetchone()
        return {
            "rooms": states,
            "rooms_total": sum(states.values()),
            "desks": {"total": desks_total, "taken": desks_taken},
            "no_show_rate": round((tot["ns"] or 0) / tot["n"], 3) if tot["n"] else 0,
            "bookings_14d": tot["n"],
            "pending": c.execute("SELECT COUNT(*) FROM bookings WHERE status='pending'").fetchone()[0],
            "issues": c.execute("SELECT COUNT(*) FROM issues WHERE status='open'").fetchone()[0],
            "panels_offline": c.execute("SELECT COUNT(*) FROM panels WHERE last_seen < ?", (now - 120,)).fetchone()[0],
            "visitors_today": c.execute("SELECT COUNT(*) FROM visitors WHERE arrive BETWEEN ? AND ?", (now - 43200, now + 43200)).fetchone()[0],
            "released_saved_hours": round(c.execute(
                "SELECT COALESCE(SUM(\"end\" - start), 0) FROM bookings WHERE status='released' AND start > ?", (since,)).fetchone()[0] / 3600, 1),
        }


@app.get("/api/admin/report")
def report(days: int = 14, user: dict = Depends(manager_up)):
    if not 1 <= days <= 90:
        raise HTTPException(400, "Report on 1 to 90 days")
    now = int(time.time())
    since = now - days * 86400
    with db.ro() as c:
        hours = db.rules(c)
        tz = ZoneInfo(c.execute("SELECT tz FROM buildings ORDER BY id LIMIT 1").fetchone()["tz"])
        span = (hours["hours_end"] - hours["hours_start"]) * 3600
        workdays = sum(1 for d in range(days) if datetime.fromtimestamp(now - d * 86400, tz).weekday() < 5) or 1
        per_room = []
        for r in c.execute("SELECT r.id, r.name, r.name_ar, r.capacity, f.name floor FROM rooms r JOIN floors f ON f.id=r.floor_id ORDER BY r.id"):
            row = c.execute(
                'SELECT COALESCE(SUM(CASE WHEN status IN (\'ended\',\'checked_in\') THEN MIN("end", ?) - start END),0) used,'
                " SUM(status='released') ns, COUNT(*) n, AVG(attendees) att FROM bookings WHERE kind='room' AND resource_id=?"
                " AND start > ? AND start < ? AND status IN ('ended','released','checked_in')",
                (now, r["id"], since, now)).fetchone()
            per_room.append({**dict(r), "utilisation": round(row["used"] / (span * workdays), 3), "bookings": row["n"],
                             "no_shows": row["ns"] or 0, "avg_attendees": round(row["att"] or 0, 1),
                             "fit": round((row["att"] or 0) / r["capacity"], 2)})
        heat = [[0] * 24 for _ in range(7)]
        for b in c.execute("SELECT start, \"end\" FROM bookings WHERE kind='room' AND status IN ('ended','checked_in') AND start > ?", (since,)):
            t = b["start"]
            while t < b["end"]:
                d = datetime.fromtimestamp(t, tz)
                heat[d.weekday()][d.hour] += 1
                t += 1800
        return {"rooms": per_room, "heatmap": heat, "days": days, "hours": [hours["hours_start"], hours["hours_end"]]}


def _cell(v: str) -> str:
    """Stop a booking title such as "=HYPERLINK(...)" running as a formula when the CSV is opened in a spreadsheet."""
    v = str(v or "")
    return "'" + v if v[:1] in ("=", "+", "-", "@", "\t", "\r") else v


def _utc(ts: int) -> str:
    return datetime.fromtimestamp(ts, timezone.utc).replace(tzinfo=None).isoformat()


@app.get("/api/admin/export.csv")
def export_csv(user: dict = Depends(manager_up)):
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["id", "kind", "resource_id", "user", "title", "start_utc", "end_utc", "status", "attendees", "source"])
    with db.ro() as c:
        for b in c.execute('SELECT b.*, u.email FROM bookings b JOIN users u ON u.id=b.user_id ORDER BY b.start DESC LIMIT 5000'):
            w.writerow([b["id"], b["kind"], b["resource_id"], _cell(b["email"]), _cell(b["title"]),
                        _utc(b["start"]), _utc(b["end"]), b["status"], b["attendees"], b["source"]])
    return Response(buf.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=diwan-bookings.csv"})


@app.get("/api/admin/approvals")
def approvals(user: dict = Depends(manager_up)):
    with db.ro() as c:
        return db.rows(c.execute(
            'SELECT b.*, r.name room, r.capacity, u.name host, u.dept FROM bookings b JOIN rooms r ON r.id=b.resource_id'
            " JOIN users u ON u.id=b.user_id WHERE b.status='pending' ORDER BY b.start"))


@app.post("/api/admin/approvals/{bid}/{decision}")
def decide(bid: int, decision: str, user: dict = Depends(manager_up)):
    if decision not in ("approve", "reject"):
        raise HTTPException(404)
    with db.tx() as c:
        b = c.execute("SELECT * FROM bookings WHERE id=? AND status='pending'", (bid,)).fetchone()
        if not b:
            raise HTTPException(404, "Nothing pending")
        c.execute("UPDATE bookings SET status=? WHERE id=?", ("confirmed" if decision == "approve" else "rejected", bid))
        db.audit(c, user["email"], decision, f"booking:{bid}", _via())
    return {"ok": True}


@app.get("/api/admin/rules")
def get_rules(user: dict = Depends(manager_up)):
    with db.ro() as c:
        return db.rules(c)


RULE_BOUNDS = {"checkin_window_min": (1, 60), "max_duration_min": (15, 1440), "advance_days": (1, 365),
               "hours_start": (0, 23), "hours_end": (1, 24), "soon_min": (0, 120), "approval_capacity": (1, 500),
               "desk_checkin_required": (0, 1), "require_admin_2fa": (0, 1), "sensor_release_min": (0, 240),
               "sensor_auto_checkin": (0, 1)}


@app.put("/api/admin/rules")
def put_rules(new: dict[str, int], user: dict = Depends(admin_only)):
    for k, v in new.items():
        lo, hi = RULE_BOUNDS.get(k, (None, None))
        if lo is None or not lo <= v <= hi:
            raise HTTPException(400, f"Invalid value for {k}")
    with db.tx() as c:
        old = db.rules(c)
        changed = {k: [old[k], v] for k, v in new.items() if k in old and old[k] != v}
        for k, (_, v) in changed.items():
            c.execute("UPDATE rules SET value=? WHERE key=?", (str(int(v)), k))
        if changed:
            db.audit(c, user["email"], "rules_change", "rules", changed)
            hd.cache.clear()
        return db.rules(c)


class RoomPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=60)
    name_ar: str | None = Field(default=None, max_length=60)
    capacity: int | None = Field(default=None, ge=1, le=500)
    equipment: list[str] | None = Field(default=None, max_length=10)
    x: int | None = Field(default=None, ge=0, le=5000)
    y: int | None = Field(default=None, ge=0, le=5000)
    w: int | None = Field(default=None, ge=40)
    h: int | None = Field(default=None, ge=40)
    requires_approval: bool | None = None
    active: bool | None = None
    panel_lang: str | None = Field(default=None, pattern="^(en|ar)$")


@app.put("/api/admin/rooms/{room_id}")
def patch_room(room_id: int, p: RoomPatch, user: dict = Depends(admin_only)):
    data = p.model_dump(exclude_none=True)
    if "equipment" in data:
        data["equipment"] = json.dumps(data["equipment"])
    if not data:
        raise HTTPException(400, "Nothing to change")
    if "equipment" in p.model_dump(exclude_none=True) and not set(p.equipment or []) <= set(db.EQUIPMENT):
        raise HTTPException(400, "Unknown equipment")
    with db.tx() as c:
        if not c.execute("SELECT 1 FROM rooms WHERE id=?", (room_id,)).fetchone():
            raise HTTPException(404, "No such room")
        c.execute(f"UPDATE rooms SET {', '.join(f'{k}=?' for k in data)} WHERE id=?", (*data.values(), room_id))
        db.audit(c, user["email"], "room_update", f"room:{room_id}", {k: v for k, v in data.items()})
        return room_row(c.execute("SELECT * FROM rooms WHERE id=?", (room_id,)).fetchone())


class RoomNew(BaseModel):
    floor_id: int
    name: str = Field(min_length=1, max_length=60)
    name_ar: str = Field(default="", max_length=60)
    capacity: int = Field(ge=1, le=500)
    x: int = 400
    y: int = 400
    w: int = 140
    h: int = 110


@app.post("/api/admin/rooms")
def new_room(p: RoomNew, user: dict = Depends(admin_only)):
    with db.tx() as c:
        if not c.execute("SELECT 1 FROM floors WHERE id = ?", (p.floor_id,)).fetchone():
            raise HTTPException(404, "No such floor")
        cur = c.execute("INSERT INTO rooms (floor_id, name, name_ar, capacity, x, y, w, h) VALUES (?,?,?,?,?,?,?,?)",
                        (p.floor_id, p.name, p.name_ar or p.name, p.capacity, p.x, p.y, p.w, p.h))
        c.execute("INSERT INTO panels (room_id, name, last_seen, battery) VALUES (?,?,NULL,100)", (cur.lastrowid, f"Panel {p.name}"))
        db.audit(c, user["email"], "room_create", f"room:{cur.lastrowid}", p.model_dump())
        return {"id": cur.lastrowid}


class DeskPatch(BaseModel):
    x: int | None = Field(default=None, ge=0, le=5000)
    y: int | None = Field(default=None, ge=0, le=5000)
    active: bool | None = None


@app.put("/api/admin/desks/{desk_id}")
def patch_desk(desk_id: int, p: DeskPatch, user: dict = Depends(admin_only)):
    data = p.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(400, "Nothing to change")
    with db.tx() as c:
        c.execute(f"UPDATE desks SET {', '.join(f'{k}=?' for k in data)} WHERE id=?", (*data.values(), desk_id))
        db.audit(c, user["email"], "desk_update", f"desk:{desk_id}", data)
    return {"ok": True}


@app.get("/api/admin/panels")
def panels(user: dict = Depends(manager_up)):
    now = int(time.time())
    with db.ro() as c:
        rows = db.rows(c.execute(
            "SELECT p.*, r.name room, r.panel_lang, f.name floor FROM panels p JOIN rooms r ON r.id=p.room_id JOIN floors f ON f.id=r.floor_id ORDER BY p.id"))
    for r in rows:
        r["online"] = bool(r["last_seen"] and now - r["last_seen"] < 120)
    return rows


@app.get("/api/admin/issues")
def issues(limit: int = 200, offset: int = 0, user: dict = Depends(manager_up)):
    if not 1 <= limit <= 500 or offset < 0:
        raise HTTPException(400, "Invalid page")
    with db.ro() as c:
        return db.rows(c.execute(
            "SELECT i.*, r.name room, u.name reporter FROM issues i LEFT JOIN rooms r ON r.id=i.room_id LEFT JOIN users u ON u.id=i.user_id"
            " ORDER BY i.status='resolved', i.created_at DESC LIMIT ? OFFSET ?", (limit, offset)))


@app.post("/api/admin/issues/{iid}/resolve")
def resolve(iid: int, user: dict = Depends(manager_up)):
    with db.tx() as c:
        c.execute("UPDATE issues SET status='resolved' WHERE id=?", (iid,))
        db.audit(c, user["email"], "issue_resolve", f"issue:{iid}", {})
    return {"ok": True}


@app.post("/api/admin/visitors/{vid}/arrive")
def visitor_arrive(vid: int, user: dict = Depends(manager_up)):
    with db.tx() as c:
        c.execute("UPDATE visitors SET status='arrived' WHERE id=?", (vid,))
        db.audit(c, user["email"], "visitor_arrive", f"visitor:{vid}", {})
    return {"ok": True}


@app.get("/api/admin/audit")
def audit_log(limit: int = 200, before: int | None = None, user: dict = Depends(manager_up)):
    """Newest first. Pass ?before=<id> with the last id you have to read the next page."""
    if not 1 <= limit <= 1000:
        raise HTTPException(400, "Invalid page")
    with db.ro() as c:
        rows = db.rows(c.execute("SELECT * FROM audit WHERE id < ? ORDER BY id DESC LIMIT ?", (before or 2**62, limit)))
        return {"rows": rows, "next_before": rows[-1]["id"] if len(rows) == limit else None, "verify": db.verify_audit(c)}


# --------------------------------------------------------------------------- live view and server page

# audit action -> what happened, as the live feed words it
EVENTS = {
    "book": "booked", "checkin": "checked_in", "panel_checkin": "checked_in", "card_checkin": "checked_in",
    "sensor_checkin": "checked_in", "extend": "extended", "panel_extend": "extended", "end": "ended", "panel_end": "ended",
    "cancel": "cancelled", "auto_release": "released", "sensor_release": "released", "approve": "approved",
    "reject": "declined",
}


def _origin(a: dict, detail: dict, booking: dict | None) -> str:
    """Where an event came from: a door panel, an iPad, a phone, the dashboard, a computer, or the system itself."""
    actor, action = a["actor"], a["action"]
    if actor == "system":
        return "system"
    if actor.startswith("sensor:"):
        return "sensor"
    if action.startswith("card_") or detail.get("source") == "card":
        return "card"
    via = detail.get("via") or ""
    if actor.startswith("panel:") or detail.get("source") == "panel":
        return "ipad_panel" if via == "ipad_panel" else "panel"
    if via in DEVICE_KINDS:
        return via
    return "app"  # an older entry: made in the staff app, and the device was not recorded then


def _events(c, viewer: dict, after: int | None, limit: int) -> list[dict]:
    """The newest booking events, newest first, each with its room, its meeting and where it came from."""
    marks = ",".join("?" * len(EVENTS))
    rows = db.rows(c.execute(f"SELECT * FROM audit WHERE action IN ({marks}) AND id > ? ORDER BY id DESC LIMIT ?",
                             (*EVENTS, after or 0, limit)))
    out = []
    for a in rows:
        try:
            detail = json.loads(a["detail"]) if a["detail"] else {}
        except ValueError:
            detail = {}
        if not isinstance(detail, dict):
            detail = {}
        kind, _, ident = a["entity"].partition(":")
        bid = int(ident) if kind == "booking" and ident.isdigit() else detail.get("booking")
        b = None
        if isinstance(bid, int):
            b = c.execute(
                'SELECT b.id, b.kind, b.resource_id, b.user_id, b.title, b.start, b."end", b.status, b.source, b.private,'
                " u.name host, u.name_ar host_ar FROM bookings b JOIN users u ON u.id = b.user_id WHERE b.id = ?", (bid,)).fetchone()
            b = mask(dict(b), viewer) if b else None
        place = None
        if b and b["kind"] == "desk":
            d = c.execute("SELECT label FROM desks WHERE id = ?", (b["resource_id"],)).fetchone()
            place = {"kind": "desk", "name": d["label"], "name_ar": d["label"]} if d else None
        else:
            rid = b["resource_id"] if b else (int(ident) if kind == "room" and ident.isdigit() else None)
            r = c.execute("SELECT name, name_ar FROM rooms WHERE id = ?", (rid,)).fetchone() if rid else None
            place = {"kind": "room", "id": rid, "name": r["name"], "name_ar": r["name_ar"]} if r else None
        what = EVENTS[a["action"]]
        if a["action"] == "book":
            what = "walkin" if detail.get("source") in ("panel", "card") else "requested" if detail.get("status") == "pending" else what
        ev = {"id": a["id"], "ts": a["ts"], "what": what, "origin": _origin(a, detail, b), "place": place,
              "minutes": detail.get("minutes") if what == "extended" else None}
        if b:
            anon = b["source"] == "panel"  # a walk-in at the door is booked under a stand-in account: no host to show
            ev.update(title=b["title"], host=None if anon else b["host"], host_ar=None if anon else b["host_ar"],
                      start=b["start"], end=b["end"], private=bool(b["private"]))
        out.append(ev)
    return out


def _brief(b: dict | None, viewer: dict) -> dict | None:
    b = mask(b, viewer)
    if not b:
        return None
    anon = b["source"] == "panel"
    return {"id": b["id"], "title": b["title"], "host": None if anon else b["host"], "host_ar": None if anon else b["host_ar"],
            "start": b["start"], "end": b["end"], "status": b["status"], "source": b["source"], "attendees": b["attendees"],
            "private": bool(b.get("private"))}


@app.get("/api/admin/live")
def live(after: int | None = None, user: dict = Depends(manager_up)):
    """Everything the live screen shows, in one call: each room with its state, the meeting in it and the next one,
    and the newest events. Pass ?after=<id of the newest event you have> to get only what happened since."""
    if after is not None and after < 0:
        raise HTTPException(400, "Invalid event id")
    now = int(time.time())
    with db.ro() as c:
        r = db.rules(c)
        online = {p["room_id"] for p in c.execute("SELECT room_id FROM panels WHERE last_seen >= ?", (now - 120,))}
        rooms, counts = [], {}
        for row in c.execute("SELECT r.*, f.name floor, f.name_ar floor_ar FROM rooms r JOIN floors f ON f.id = r.floor_id"
                             " ORDER BY f.building_id, f.level, r.id").fetchall():
            room = room_row(row)
            st = room_state(c, room, now, r)
            counts[st["state"]] = counts.get(st["state"], 0) + 1
            rooms.append({"id": room["id"], "name": room["name"], "name_ar": room["name_ar"], "floor": room["floor"],
                          "floor_ar": room["floor_ar"], "capacity": room["capacity"], "state": st["state"],
                          "current": _brief(st["current"], user), "next": _brief(st["next"], user),
                          "free_until": st["free_until"], "panel_online": room["id"] in online})
        tz = ZoneInfo(c.execute("SELECT tz FROM buildings ORDER BY id LIMIT 1").fetchone()["tz"])
        d0, d1 = day_bounds(tz, now)
        today = c.execute("SELECT COUNT(*) FROM bookings WHERE kind='room' AND start >= ? AND start < ?"
                          " AND status IN ('pending','confirmed','checked_in','ended')", (d0, d1)).fetchone()[0]
        return {"now": now, "rooms": rooms, "counts": counts, "meetings_today": today,
                "events": _events(c, user, after, 100 if after is not None else 40)}


def _addresses() -> list[str]:
    """This machine's addresses on the network, the ones a panel or phone can reach. No traffic is sent to find them."""
    found: list[str] = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("10.255.255.255", 1))  # a UDP socket sends nothing on connect; this only picks the outgoing address
            found.append(s.getsockname()[0])
        finally:
            s.close()
    except OSError:
        pass
    try:
        found += [i[4][0] for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)]
    except OSError:
        pass
    return list(dict.fromkeys(a for a in found if not a.startswith(("127.", "0.", "169.254."))))


@app.get("/api/server")
def server_status(request: Request, user: dict = Depends(manager_up)):
    """What the server page shows. For managers and admins. It carries no passwords, tokens or keys."""
    now = int(time.time())
    path = db.db_path()
    size = sum(f.stat().st_size for f in (path, Path(str(path) + "-wal")) if f.exists())
    with db.ro() as c:
        def one(q, *a):
            return c.execute(q, a).fetchone()[0]

        tz = ZoneInfo(one("SELECT tz FROM buildings ORDER BY id LIMIT 1"))
        d0, d1 = day_bounds(tz, now)
        live_ones = "status NOT IN ('cancelled','rejected')"
        database = {
            "ok": True, "engine": "SQLite " + sqlite3.sqlite_version, "file": path.name, "size_bytes": size,
            "buildings": one("SELECT COUNT(*) FROM buildings"), "floors": one("SELECT COUNT(*) FROM floors"),
            "rooms": one("SELECT COUNT(*) FROM rooms"), "desks": one("SELECT COUNT(*) FROM desks"),
            "people": one("SELECT COUNT(*) FROM users WHERE active = 1"),
            "bookings": one("SELECT COUNT(*) FROM bookings"),
            "bookings_today": one(f"SELECT COUNT(*) FROM bookings WHERE start >= ? AND start < ? AND {live_ones}", d0, d1),
            "rooms_today": one(f"SELECT COUNT(*) FROM bookings WHERE kind='room' AND start >= ? AND start < ? AND {live_ones}", d0, d1),
            "in_progress": one("SELECT COUNT(*) FROM bookings WHERE kind='room' AND status='checked_in' AND start <= ?"
                               ' AND "end" > ?', now, now),
            "audit_entries": one("SELECT COUNT(*) FROM audit"), "last_change": one("SELECT MAX(ts) FROM audit"),
        }
        panels = db.rows(c.execute(
            "SELECT p.room_id, r.name room, r.name_ar room_ar, f.name floor, f.name_ar floor_ar, p.last_seen, p.version"
            " FROM panels p JOIN rooms r ON r.id = p.room_id JOIN floors f ON f.id = r.floor_id"
            " ORDER BY p.last_seen IS NULL, p.last_seen DESC, p.id"))
        rooms = {r["id"]: (r["name"], r["name_ar"]) for r in c.execute("SELECT id, name, name_ar FROM rooms")}
    for p in panels:
        p["online"] = bool(p["last_seen"] and now - p["last_seen"] < 120)
    with DEVICES_LOCK:
        seen = [{"address": k[0], "kind": k[1], **v} for k, v in DEVICES.items() if now - v["last"] <= 3600]
    seen.sort(key=lambda d: -d["last"])
    for d in seen:
        d["active"] = now - d["last"] <= 120
        name = rooms.get(d.pop("room")) if d["kind"] in ("panel", "ipad_panel") else None
        d["room"], d["room_ar"] = name or (None, None)
    port = (request.scope.get("server") or (None, None))[1] or request.url.port or (443 if _is_https(request) else 80)
    return {
        "status": "ok", "now": now, "started": STARTED, "uptime": now - STARTED, "version": app.version, "build": BUILD,
        "mode": "demo" if hd.DEMO else "production", "python": sys.version.split()[0], "timezone": str(tz),
        "scheduler": {"last_run": LAST_SWEEP or None, "ok": bool(LAST_SWEEP and now - LAST_SWEEP < 120) or now - STARTED < 120},
        "security": {"sign_in_required": not hd.DEMO, "panel_code_required": bool(hd.PANEL_TOKEN),
                     "sends_outside": bool(ft.INTEGRATIONS)},
        "database": database, "panels": panels, "panels_online": sum(1 for p in panels if p["online"]),
        "devices": seen[:60], "devices_active": {k: sum(1 for d in seen if d["kind"] == k and d["active"]) for k in DEVICE_KINDS},
        "connect": {"scheme": "https" if _is_https(request) else "http", "port": port, "addresses": _addresses()},
    }


@app.get("/api/qr.svg")
def qr_svg(data: str):
    import qrcode
    import qrcode.image.svg

    if not data or len(data) > 300:
        raise HTTPException(400, "Invalid QR content")
    img = qrcode.make(data, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=2)
    buf = io.BytesIO()
    img.save(buf)
    return Response(buf.getvalue(), media_type="image/svg+xml")


ft.install(app, sys.modules[__name__])
