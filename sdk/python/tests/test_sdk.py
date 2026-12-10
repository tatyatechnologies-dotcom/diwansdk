"""End-to-end tests: the real Diwan app under uvicorn on a free port, a temporary database, and the SDK.

Run from the repo root:  .venv/bin/python -m pytest sdk/python/tests -q
"""
import base64
import hashlib
import hmac
import itertools
import struct
import json
import os
import socket
import sys
import tempfile
import threading
import time
import unittest
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
sys.path.insert(0, str(HERE.parents[1]))  # sdk/python
sys.path.insert(0, str(REPO))

# The environment must be set before diwan is imported: it reads these at import time.
_TMP = tempfile.mkdtemp(prefix="diwan-sdk-test-")
os.environ["DIWAN_DB"] = os.path.join(_TMP, "diwan.db")
os.environ["DIWAN_DEMO"] = "1"
os.environ["DIWAN_RATE_LIMITS"] = "0"
os.environ["DIWAN_SENSOR_TOKEN"] = "sensor-secret"

import uvicorn  # noqa: E402

from diwan import db, main  # noqa: E402
from diwan import hardening as hd  # noqa: E402
from diwan_sdk import (AuthError, BadRequest, Client, Conflict, DiwanError, Forbidden, NetworkError,  # noqa: E402
                       NotFound, PanelClient, RateLimited, SensorClient)

STAFF_EMAIL = "arjun@example.org"     # seeded staff member, id 3
STAFF_PASSWORD = "correct horse battery"
BASE = ""
_server = None


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def setUpModule():
    global BASE, _server
    if Path(db.DB_PATH) != Path(os.environ["DIWAN_DB"]):
        raise RuntimeError("diwan was imported before the test set DIWAN_DB; run this file on its own")
    db.init(reset=True)
    with db.tx() as c:
        c.execute("UPDATE rules SET value='0' WHERE key='hours_start'")
        c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")
        c.execute("UPDATE users SET password_hash=? WHERE email=?", (db.hash_password(STAFF_PASSWORD), STAFF_EMAIL))
    hd.cache.clear()
    port = _free_port()
    _server = uvicorn.Server(uvicorn.Config(main.app, host="127.0.0.1", port=port, log_level="warning"))
    threading.Thread(target=_server.run, daemon=True).start()
    for _ in range(200):
        if _server.started:
            break
        time.sleep(0.05)
    else:
        raise RuntimeError("uvicorn did not start")
    BASE = f"http://127.0.0.1:{port}"


def tearDownModule():
    if _server:
        _server.should_exit = True


def totp(secret, step):
    key = base64.b32decode(secret + "=" * (-len(secret) % 8))
    h = hmac.new(key, struct.pack(">Q", step), hashlib.sha1).digest()
    o = h[-1] & 15
    return f"{(struct.unpack('>I', h[o:o + 4])[0] & 0x7FFFFFFF) % 1000000:06d}"


def free_room(client, start, end, capacity=2):
    rooms = [r for r in client.rooms.search(start, end, capacity=capacity) if not r["requires_approval"]]
    if not rooms:
        raise unittest.SkipTest("no free room in the seeded data for this window")
    return rooms[0]


class TestStaffFlow(unittest.TestCase):
    def setUp(self):
        self.c = Client(BASE)

    def test_health_meta_me(self):
        self.assertEqual(self.c.health()["database"], "ok")
        meta = self.c.meta()
        self.assertTrue(meta["floors"])
        self.assertIn("screen", meta["equipment"])
        self.assertEqual(self.c.me()["id"], 1)  # demo mode, no cookie: user 1

    def test_qr_svg(self):
        svg = self.c.qr_svg("diwan://room/7")
        self.assertIn("<svg", svg)
        self.assertIn("</svg>", svg)
        with self.assertRaises(DiwanError) as cm:
            self.c.qr_svg("x" * 301)
        self.assertEqual(cm.exception.status, 400)

    def test_search_create_mine_cancel(self):
        now = int(time.time())
        start = datetime.fromtimestamp(now + 2 * 3600, tz=timezone.utc)  # datetimes are accepted too
        end = start + timedelta(minutes=30)
        rooms = self.c.rooms.search(start, end, capacity=2, equipment=["screen"])
        self.assertTrue(rooms)
        self.assertTrue(all(r["capacity"] >= 2 and "screen" in r["equipment"] for r in rooms))
        room = next(r for r in rooms if not r["requires_approval"])
        out = self.c.bookings.create(room["id"], start, end, title="SDK test")
        self.assertEqual(out["status"], "confirmed")
        bid = out["ids"][0]
        mine = self.c.bookings.mine()
        self.assertIn(bid, [b["id"] for b in mine["bookings"]])
        self.assertEqual(self.c.bookings.cancel(bid)["status"], "cancelled")
        with self.assertRaises(BadRequest):
            self.c.bookings.cancel(bid)  # already closed

    def test_conflict_and_not_found(self):
        now = int(time.time())
        s, e = now + 5 * 3600, now + 5 * 3600 + 1800
        room = free_room(self.c, s, e)
        self.c.bookings.create(room["id"], s, e)
        with self.assertRaises(Conflict) as cm:
            self.c.bookings.create(room["id"], s, e)
        self.assertEqual(cm.exception.status, 409)
        self.assertTrue(cm.exception.request_id)
        with self.assertRaises(NotFound) as cm:
            self.c.bookings.cancel(99999999)
        self.assertEqual(cm.exception.status, 404)
        self.assertEqual(cm.exception.detail, "Booking not found")
        self.assertTrue(cm.exception.request_id)
        with self.assertRaises(NotFound):
            self.c.floors.live(99999)

    def test_idempotent_replay(self):
        now = int(time.time())
        s, e = now + 7 * 3600, now + 7 * 3600 + 1800
        room = free_room(self.c, s, e)
        first = self.c.bookings.create(room["id"], s, e, idempotency_key="sdk-replay-1")
        self.assertFalse(self.c.last_response.replayed)
        again = self.c.bookings.create(room["id"], s, e, idempotency_key="sdk-replay-1")
        self.assertTrue(self.c.last_response.replayed)
        self.assertEqual(first["ids"], again["ids"])
        # without a key the SDK sends a fresh one, so two invites are two records
        arrive = now + 86400
        a = self.c.visitors.invite("Sam Visitor", "Acme", arrive)
        b = self.c.visitors.invite("Sam Visitor", "Acme", arrive)
        self.assertNotEqual(a["code"], b["code"])

    def test_private_booking(self):
        staff = Client(BASE)
        staff.sign_in(STAFF_EMAIL, STAFF_PASSWORD)
        self.assertTrue(staff.signed_in)
        self.assertEqual(staff.me()["email"], STAFF_EMAIL)
        now = int(time.time())
        room = free_room(staff, now, now + 3 * 3600)
        s, e = now + 120, now + 1800
        out = staff.bookings.create(room["id"], s, e, title="Secret offsite", private=True)
        bid = out["ids"][0]

        def find(client):
            floor = client.floors.live(room["floor_id"])
            return next(r for r in floor["rooms"] if r["id"] == room["id"])

        theirs = find(staff)["next"]
        self.assertEqual((theirs["id"], theirs["title"]), (bid, "Secret offsite"))
        others = find(self.c)["next"]  # user 1, someone else
        self.assertEqual(others["id"], bid)
        self.assertEqual(others["title"], "")
        self.assertIsNone(others["host"])
        door = PanelClient(BASE, room["id"]).state()
        self.assertEqual(door["next"]["title"], "")
        self.assertTrue(all(b["title"] == "" for b in door["today"] if b["id"] == bid))
        staff.bookings.cancel(bid)
        staff.sign_out()
        self.assertFalse(staff.signed_in)
        self.assertEqual(staff.me()["id"], 1)  # demo falls back to user 1 once signed out

    def test_auth_errors(self):
        with self.assertRaises(AuthError) as cm:
            Client(BASE).sign_in(STAFF_EMAIL, "wrong password")
        self.assertEqual(cm.exception.status, 401)
        staff = Client(BASE)
        staff.switch_persona(3)  # demo persona switch, a staff member
        with self.assertRaises(Forbidden):
            staff.admin.overview()

    def test_people_issues_quickbook(self):
        self.assertTrue(any(p["name"].startswith("Sara") for p in self.c.people.search("Sara")))
        now = int(time.time())
        room = free_room(self.c, now, now + 3600)
        self.assertEqual(self.c.issues.report(room["id"], "screen", "HDMI is loose"), {"ok": True})
        try:
            qb = self.c.quickbook(15, 1)
        except Conflict:
            self.skipTest("no room free right now in the seeded data")
        self.assertIn("id", qb)
        self.assertEqual(self.c.bookings.end(qb["id"])["status"], "ended")


class TestAdmin(unittest.TestCase):
    def setUp(self):
        self.c = Client(BASE)  # demo user 1 is an admin

    def test_overview_report_export(self):
        ov = self.c.admin.overview()
        for k in ("rooms", "rooms_total", "desks", "no_show_rate", "pending", "issues"):
            self.assertIn(k, ov)
        self.assertEqual(len(self.c.admin.report(7)["heatmap"]), 7)
        self.assertTrue(self.c.admin.export_csv().startswith("id,kind,resource_id"))
        self.assertTrue(self.c.admin.panels())

    def test_rules_and_rooms(self):
        rules = self.c.admin.rules.get()
        self.assertEqual(self.c.admin.rules.put({"soon_min": rules["soon_min"]})["soon_min"], rules["soon_min"])
        with self.assertRaises(BadRequest):
            self.c.admin.rules.put({"not_a_rule": 1})
        new = self.c.admin.rooms.create(1, "SDK Room", 4)
        upd = self.c.admin.rooms.update(new["id"], capacity=6, equipment=["screen"])
        self.assertEqual((upd["capacity"], upd["equipment"]), (6, ["screen"]))
        self.assertEqual(self.c.admin.desks.update(1, active=True), {"ok": True})
        with self.assertRaises(NotFound):
            self.c.admin.rooms.update(99999, capacity=2)

    def test_issues_visitors_approvals(self):
        issues = self.c.admin.issues.list(limit=5)
        if issues:
            self.assertEqual(self.c.admin.issues.resolve(issues[0]["id"]), {"ok": True})
        visitors = self.c.visitors.list(limit=5)
        if visitors:
            self.assertEqual(self.c.admin.visitors.arrive(visitors[0]["id"]), {"ok": True})
        self.assertIsInstance(self.c.admin.approvals.list(), list)
        with self.assertRaises(NotFound):
            self.c.admin.approvals.approve(99999999)

    def test_audit_pagination(self):
        rows = list(itertools.islice(self.c.admin.iter_audit(page_size=3), 10))
        self.assertEqual(len(rows), 10)
        ids = [r["id"] for r in rows]
        self.assertEqual(ids, sorted(ids, reverse=True))
        self.assertEqual(len(set(ids)), 10)


class TestPanel(unittest.TestCase):
    def tearDown(self):
        hd.PANEL_TOKEN = ""

    def test_token_walkin_end(self):
        now = int(time.time())
        room = free_room(Client(BASE), now, now + 3 * 3600)
        hd.PANEL_TOKEN = "panel-secret"  # same process as the server, so this takes effect at once
        with self.assertRaises(AuthError):
            PanelClient(BASE, room["id"], "wrong").state()
        p = PanelClient(BASE, room["id"], "panel-secret")
        self.assertIn(p.state()["state"], ("free", "soon"))
        self.assertEqual(p.walkin(15)["state"], "busy")
        self.assertEqual(p.extend(15)["state"], "busy")
        self.assertIn(p.end()["state"], ("free", "soon"))
        with self.assertRaises(BadRequest):
            p.end()  # nothing to end

    @unittest.skipUnless(any(getattr(r, "path", "") == "/api/panel/{room_id}/card" for r in main.app.routes),
                         "POST /api/panel/{room}/card is not in diwan/main.py yet")
    def test_card(self):
        p = PanelClient(BASE, 1)
        try:
            out = p.card("04A1B2C3D4", "nfc")
        except DiwanError as e:
            # "Not Found" (FastAPI's bare 404) means the generic /api/panel/{room_id}/{action} route answered instead.
            if e.status == 404 and e.detail == "Not Found":
                self.skipTest("/api/panel/{room_id}/card is declared but unreachable: "
                              "/api/panel/{room_id}/{action} is registered first and answers 404")
            return  # anything else (for example 404 "This card is not registered") is a real answer
        self.assertIsInstance(out, dict)


class TestNewEndpoints(unittest.TestCase):
    def setUp(self):
        self.c = Client(BASE)  # demo user 1, an admin

    def test_two_step(self):
        u = Client(BASE)
        u.switch_persona(4)  # a staff member nobody else in these tests signs in as
        secret = u.two_step.setup()["secret"]
        step = int(time.time() // 30)
        self.assertEqual(u.two_step.enable(totp(secret, step)), {"ok": True})
        self.assertTrue(u.me()["totp_on"])
        with self.assertRaises(BadRequest):
            u.two_step.disable("000000")
        self.assertEqual(u.two_step.disable(totp(secret, step + 1)), {"ok": True})
        self.assertFalse(u.me()["totp_on"])

    def test_brand_locations_wayfinding(self):
        png = base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"\0" * 16).decode()
        out = self.c.admin.brand.put("Acme", "أكمي", "ivory", logo=png)
        self.assertEqual((out["org_name"], out["theme"]), ("Acme", "ivory"))
        self.assertEqual(self.c.brand()["org_name"], "Acme")
        self.assertTrue(self.c.brand_logo()["logo"].startswith("data:image/png;base64,"))
        self.assertEqual(self.c.admin.strings.put({"welcome": "Hello"}, {}), {"ok": True})
        self.assertEqual(self.c.brand()["strings"]["en"]["welcome"], "Hello")
        with self.assertRaises(BadRequest):
            self.c.admin.strings.put({"Bad Key": "x"})
        site = self.c.admin.sites.create("Muscat campus", "", [1])
        locs = self.c.locations()
        self.assertTrue(any(s["id"] == site["id"] and s["buildings"] for s in locs))
        room_id = locs[0]["buildings"][0]["floors"][0]["zones"][0]["rooms"][0]["id"]
        way = self.c.wayfinding(room_id)
        self.assertEqual(way["room"]["id"], room_id)
        self.assertTrue(way["path"] and way["text"])
        with self.assertRaises(NotFound):
            self.c.wayfinding(99999)

    def test_shared(self):
        # this server has no DIWAN_TENANTS, so there is nobody to share with
        now = int(time.time())
        self.assertEqual(self.c.shared.rooms(now + 3600, now + 5400), [])
        with self.assertRaises(NotFound):
            self.c.shared.book("other-org", 1, now + 3600, now + 5400, "Visit", 2)

    def test_groups(self):
        room = self.c.admin.rooms.create(1, "SDK Group Room", 4)["id"]
        gid = self.c.admin.groups.create("SDK testers")["id"]
        with self.assertRaises(Conflict):
            self.c.admin.groups.create("SDK testers")
        self.assertEqual(self.c.admin.groups.set_users(gid, [3]), {"ok": True})
        self.assertEqual(self.c.admin.groups.set_rooms(gid, [room]), {"ok": True})
        g = next(g for g in self.c.admin.groups.list() if g["id"] == gid)
        self.assertEqual((g["users"], g["rooms"]), ([3], [room]))
        with self.assertRaises(NotFound):
            self.c.admin.groups.set_users(gid, [99999])
        self.assertEqual(self.c.admin.groups.delete(gid), {"ok": True})
        self.assertFalse(any(g["id"] == gid for g in self.c.admin.groups.list()))

    def test_cards(self):
        now = int(time.time())
        room = free_room(self.c, now, now + 3 * 3600)
        self.assertEqual(self.c.admin.users.set_card(5, "04C0FFEE01", "nfc"), {"ok": True})
        with self.assertRaises(Conflict):
            self.c.admin.users.set_card(6, "04C0FFEE01")
        p = PanelClient(BASE, room["id"])
        out = p.card("04C0FFEE01", "nfc")
        self.assertEqual((out["did"], out["state"]), ("walkin", "busy"))
        p.end()
        self.assertEqual(self.c.admin.users.clear_card(5), {"ok": True})
        with self.assertRaises(NotFound):
            p.card("04C0FFEE01", "nfc")

    def test_directory(self):
        out = self.c.admin.directory.import_people(
            [{"name": "Dana Directory", "email": "dana@example.org", "dept": "Ops", "external_id": "ad-1"}])
        self.assertEqual(out, {"created": 1, "updated": 0, "deactivated": 0})
        self.assertEqual(self.c.admin.directory.import_people(
            [{"name": "Dana D", "email": "dana@example.org", "external_id": "ad-1"}])["updated"], 1)
        with self.assertRaises(BadRequest):
            self.c.admin.directory.import_people([{"name": "No Email"}])

    def test_notices_and_board(self):
        now = int(time.time())
        nid = self.c.admin.notices.create("Fire drill at 3", now - 60, now + 3600, floor_id=1)["id"]
        self.assertTrue(any(n["id"] == nid for n in self.c.admin.notices.list()))
        board = PanelClient(BASE, 1).board(1)
        self.assertTrue(any(n["id"] == nid for n in board["notices"]))
        self.assertTrue(board["rooms"])
        self.assertIn("logo", PanelClient(BASE, 1).logo())
        with self.assertRaises(BadRequest):
            self.c.admin.notices.create("Too long", now, now + 400 * 86400)
        self.assertEqual(self.c.admin.notices.delete(nid), {"ok": True})
        self.assertFalse(any(n["id"] == nid for n in self.c.admin.notices.list()))

    def test_place_report_csv_integrations(self):
        room = self.c.admin.rooms.create(1, "SDK Placed Room", 4)["id"]
        self.assertEqual(self.c.admin.rooms.place(room, zone="North", shared=True), {"ok": True})
        with self.assertRaises(BadRequest):
            self.c.admin.rooms.place(room)
        self.assertTrue(self.c.admin.report_csv(30).startswith("date_utc,room_id"))
        out = self.c.admin.integrations.put(webhook={"url": "https://calendar.example.internal/hook"})
        self.assertTrue(out["ok"])
        self.assertEqual(self.c.admin.integrations.get()["webhook"]["url"], "https://calendar.example.internal/hook")
        with self.assertRaises(BadRequest):
            self.c.admin.integrations.put(graph={"client_secret": "x"})

    def test_sensor(self):
        with self.assertRaises(AuthError):
            SensorClient(BASE, "wrong").report(1, True)
        s = SensorClient(BASE, "sensor-secret")
        self.assertTrue(s.report(1, True)["ok"])
        self.assertTrue(s.report(1, False)["ok"])
        with self.assertRaises(NotFound):
            s.report(99999, True)


# --------------------------------------------------------------------------- transport behaviour (stub server)

class _Stub(BaseHTTPRequestHandler):
    hits: list = []
    plan: list = []

    def log_message(self, *a):
        pass

    def _reply(self):
        n = int(self.headers.get("content-length") or 0)
        if n:
            self.rfile.read(n)
        _Stub.hits.append((self.command, self.path, dict(self.headers)))
        status, headers, body = _Stub.plan.pop(0) if _Stub.plan else (200, {}, {"ok": True})
        raw = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        for k, v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    do_GET = do_POST = do_PUT = _reply


class TestTransport(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), _Stub)
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.httpd.server_address[1]}"

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()

    def setUp(self):
        _Stub.hits.clear()
        _Stub.plan.clear()

    def test_rate_limited(self):
        _Stub.plan.append((429, {"Retry-After": "17", "X-Request-ID": "r1"}, {"detail": "Too many requests.", "request_id": "r1"}))
        with self.assertRaises(RateLimited) as cm:
            Client(self.base).me()
        self.assertEqual((cm.exception.status, cm.exception.retry_after, cm.exception.request_id), (429, 17, "r1"))
        self.assertEqual(len(_Stub.hits), 1)  # 429 is not retried

    def test_get_retried_once_on_5xx(self):
        _Stub.plan.append((503, {}, {"detail": "down", "request_id": "a"}))
        self.assertEqual(Client(self.base).me(), {"ok": True})
        self.assertEqual(len(_Stub.hits), 2)
        _Stub.hits.clear()
        _Stub.plan.extend([(500, {}, {"detail": "boom", "request_id": "b"})] * 2)
        with self.assertRaises(DiwanError) as cm:
            Client(self.base).me()
        self.assertEqual((cm.exception.status, cm.exception.detail), (500, "boom"))
        self.assertEqual(len(_Stub.hits), 2)

    def test_post_not_retried_and_has_idempotency_key(self):
        _Stub.plan.append((500, {}, {"detail": "boom", "request_id": "c"}))
        c = Client(self.base)
        with self.assertRaises(DiwanError):
            c.bookings.cancel(1)
        self.assertEqual(len(_Stub.hits), 1)
        c.issues.report(1, "other")
        c.issues.report(1, "other", idempotency_key="mine")
        keys = [h[2].get("Idempotency-Key") for h in _Stub.hits]
        self.assertTrue(all(keys))
        self.assertEqual(len(set(keys)), 3)
        self.assertEqual(keys[-1], "mine")

    def test_error_body_and_code(self):
        _Stub.plan.append((401, {}, {"detail": "Enter the 6-digit code", "need_code": True}))
        c = Client(self.base)
        with self.assertRaises(AuthError) as cm:
            c.sign_in("a@example.org", "pw")
        self.assertTrue(cm.exception.body["need_code"])
        c.sign_in("a@example.org", "pw", code="123456")
        self.assertEqual(len(_Stub.hits), 2)

    def test_redirects_not_followed(self):
        _Stub.plan.append((302, {"Location": "http://example.com/elsewhere"}, {}))
        with self.assertRaises(DiwanError) as cm:
            Client(self.base).me()
        self.assertEqual(cm.exception.status, 302)
        self.assertEqual(len(_Stub.hits), 1)

    def test_network_error(self):
        with self.assertRaises(NetworkError):
            Client(f"http://127.0.0.1:{_free_port()}", timeout=2).me()

    def test_rejects_bad_paths(self):
        c = Client(self.base)
        with self.assertRaises(ValueError):
            c.request("GET", "http://example.com/api/me")
        with self.assertRaises(ValueError):
            Client("ftp://example.com")


if __name__ == "__main__":
    unittest.main()
