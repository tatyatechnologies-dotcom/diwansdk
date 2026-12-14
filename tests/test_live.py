"""The dashboard's live screen (/api/admin/live) and the server page (/server, /api/server)."""
import os
import tempfile
import time

if "DIWAN_DB" not in os.environ:
    os.environ["DIWAN_DB"] = os.path.join(tempfile.mkdtemp(), "t.db")

import pytest
from fastapi.testclient import TestClient

from diwan import db, main
from diwan import hardening as hd

IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
IPAD = "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
OLD_PANEL = "Mozilla/5.0 (Linux; Android 6.0.1; wv) AppleWebKit/537.36 Chrome/44.0.2403.119 Safari/537.36"
MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15"


@pytest.fixture(scope="module")
def client():
    db.init(reset=True)
    with db.tx() as c:  # keep building hours open so tests pass at any time of day
        c.execute("UPDATE rules SET value='0' WHERE key='hours_start'")
        c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")
    with TestClient(main.app) as c:
        yield c


@pytest.fixture(autouse=True)
def calm():
    hd.reset_limits(); hd.recent.clear(); hd.cache.clear()
    saved = hd.RATE_LIMITS_ON, hd.DEMO, hd.PANEL_TOKEN
    hd.RATE_LIMITS_ON = False
    with main.DEVICES_LOCK:
        main.DEVICES.clear()
    yield
    hd.RATE_LIMITS_ON, hd.DEMO, hd.PANEL_TOKEN = saved


def login(client, uid):
    client.cookies.clear()
    with db.tx() as c:
        client.cookies.set("diwan_sid", db.new_session(c, uid))


def someone(role):
    with db.ro() as c:
        return c.execute("SELECT id FROM users WHERE role = ? AND active = 1 ORDER BY id LIMIT 1", (role,)).fetchone()["id"]


def slot(days):
    s = int(time.time()) + days * 86400
    return s - s % 3600


def free_room(client, start, end):
    rooms = client.get(f"/api/rooms/search?start={start}&end={end}&capacity=1").json()
    return next(r for r in rooms if not r["requires_approval"])


def newest(client, after=None):
    return client.get("/api/admin/live" + (f"?after={after}" if after is not None else "")).json()


def test_device_kinds():
    k = main.device_kind
    assert k("/api/panel/1", OLD_PANEL) == "panel"
    assert k("/api/panel/1/walkin", IPAD) == "ipad_panel"
    assert k("/api/bookings", IPHONE) == "phone"
    assert k("/api/bookings", IPAD) == "ipad"
    assert k("/api/bookings", MAC, "http://10.0.0.5:8791/app") == "computer"
    assert k("/api/bookings/7/cancel", MAC, "http://10.0.0.5:8791/console") == "dashboard"
    assert k("/api/admin/live", MAC) == "dashboard"
    assert k("/api/bookings", OLD_PANEL) == "tablet"


def test_live_lists_every_room_with_its_state(client):
    login(client, someone("admin"))
    d = newest(client)
    with db.ro() as c:
        assert len(d["rooms"]) == c.execute("SELECT COUNT(*) FROM rooms").fetchone()[0]
    assert sum(d["counts"].values()) == len(d["rooms"])
    room = d["rooms"][0]
    assert {"id", "name", "name_ar", "floor", "floor_ar", "capacity", "state", "current", "next", "free_until", "panel_online"} <= set(room)
    assert room["state"] in ("free", "soon", "checkin", "busy", "prep", "closed")
    assert isinstance(d["meetings_today"], int) and abs(d["now"] - time.time()) < 5


def test_live_is_for_managers_and_admins(client):
    login(client, someone("staff"))
    assert client.get("/api/admin/live").status_code == 403
    assert client.get("/api/server").status_code == 403
    login(client, someone("manager"))
    assert client.get("/api/admin/live").status_code == 200
    assert client.get("/api/server").status_code == 200
    assert client.get("/api/admin/live?after=-1").status_code == 400


def test_a_booking_from_a_phone_shows_as_a_new_event(client):
    login(client, someone("admin"))
    before = newest(client)
    last = before["events"][0]["id"] if before["events"] else 0
    assert newest(client, last)["events"] == []
    s = slot(2)
    room = free_room(client, s, s + 1800)
    r = client.post("/api/bookings", json={"kind": "room", "resource_id": room["id"], "start": s, "end": s + 1800, "title": "Budget review"},
                    headers={"User-Agent": IPHONE})
    assert r.status_code == 200, r.text
    fresh = newest(client, last)["events"]
    assert len(fresh) == 1
    ev = fresh[0]
    assert ev["what"] == "booked" and ev["origin"] == "phone" and ev["title"] == "Budget review"
    assert ev["place"]["id"] == room["id"] and ev["start"] == s and ev["end"] == s + 1800 and ev["host"]
    # cancelled from the dashboard: the feed says so, and says where from
    bid = r.json()["ids"][0]
    assert client.post(f"/api/bookings/{bid}/cancel", headers={"User-Agent": MAC, "Referer": "http://testserver/console"}).status_code == 200
    ev = newest(client, ev["id"])["events"][0]
    assert ev["what"] == "cancelled" and ev["origin"] == "dashboard" and ev["place"]["id"] == room["id"]


def test_a_walk_in_at_the_door_shows_in_the_room_and_in_the_feed(client):
    login(client, someone("admin"))
    last = (newest(client)["events"] or [{"id": 0}])[0]["id"]
    room = next(r for r in newest(client)["rooms"] if r["state"] == "free")
    r = client.post(f"/api/panel/{room['id']}/walkin?minutes=15", headers={"User-Agent": OLD_PANEL})
    assert r.status_code == 200, r.text
    d = newest(client, last)
    now_room = next(x for x in d["rooms"] if x["id"] == room["id"])
    assert now_room["state"] == "busy" and now_room["current"]["source"] == "panel" and now_room["current"]["host"] is None
    assert now_room["panel_online"] is True
    assert [(e["what"], e["origin"]) for e in d["events"]] == [("walkin", "panel")]  # one event for one walk-in
    # extended and ended from an iPad used as the door panel
    last = d["events"][0]["id"]
    assert client.post(f"/api/panel/{room['id']}/extend?minutes=15", headers={"User-Agent": IPAD}).status_code == 200
    assert client.post(f"/api/panel/{room['id']}/end", headers={"User-Agent": IPAD}).status_code == 200
    d = newest(client, last)
    assert [(e["what"], e["origin"], e["place"]["id"]) for e in d["events"]] == [
        ("ended", "ipad_panel", room["id"]), ("extended", "ipad_panel", room["id"])]
    assert d["events"][1]["minutes"] == 15 and d["events"][0]["title"] == "Walk-in"
    assert next(x for x in d["rooms"] if x["id"] == room["id"])["state"] != "busy"


def test_a_private_meeting_keeps_its_title_and_host_out_of_the_feed(client):
    owner, other = someone("admin"), someone("manager")
    login(client, owner)
    last = (newest(client)["events"] or [{"id": 0}])[0]["id"]
    s = slot(3)
    room = free_room(client, s, s + 1800)
    r = client.post("/api/bookings", json={"kind": "room", "resource_id": room["id"], "start": s, "end": s + 1800,
                                           "title": "Sensitive", "private": True})
    assert r.status_code == 200, r.text
    mine = newest(client, last)["events"][0]
    assert mine["title"] == "Sensitive" and mine["host"]
    login(client, other)
    theirs = newest(client, last)["events"][0]
    assert theirs["private"] and theirs["title"] == "" and theirs["host"] is None and theirs["start"] == s


def test_server_page_reports_the_server_without_secrets(client):
    hd.PANEL_TOKEN = "panel-secret-for-this-test"
    login(client, someone("admin"))
    client.get("/api/panel/1", headers={"User-Agent": OLD_PANEL, "X-Panel-Token": hd.PANEL_TOKEN})
    client.get("/api/me", headers={"User-Agent": IPHONE})
    r = client.get("/api/server", headers={"User-Agent": MAC})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["status"] == "ok" and d["version"] == main.app.version and d["started"] == main.STARTED and d["uptime"] >= 0
    with db.ro() as c:
        assert d["database"]["rooms"] == c.execute("SELECT COUNT(*) FROM rooms").fetchone()[0]
        assert d["database"]["bookings"] == c.execute("SELECT COUNT(*) FROM bookings").fetchone()[0]
    assert d["database"]["ok"] and d["database"]["size_bytes"] > 0 and "/" not in d["database"]["file"]
    assert d["database"]["bookings_today"] >= d["database"]["rooms_today"] >= 0
    first = next(p for p in d["panels"] if p["room_id"] == 1)
    assert first["online"] and abs(first["last_seen"] - d["now"]) < 5 and d["panels_online"] >= 1
    kinds = {x["kind"] for x in d["devices"]}
    assert {"panel", "phone", "dashboard"} <= kinds
    assert d["devices_active"]["panel"] == 1 and d["devices_active"]["phone"] == 1
    assert next(x for x in d["devices"] if x["kind"] == "panel")["room"]
    assert d["connect"]["port"] and isinstance(d["connect"]["addresses"], list)
    assert d["security"] == {"sign_in_required": False, "panel_code_required": True, "sends_outside": False}
    body = r.text.lower()
    for secret in (hd.PANEL_TOKEN, "password", "token", "totp", "card_hash", "@", "diwan_sid"):
        assert secret not in body


def test_server_page_needs_sign_in_outside_the_demo(client):
    hd.DEMO = False
    client.cookies.clear()
    assert client.get("/api/server").status_code == 401
    assert client.get("/api/admin/live").status_code == 401
    r = client.get("/server", follow_redirects=False)
    assert r.status_code == 303 and r.headers["location"] == "/signin?next=/server"
    login(client, someone("staff"))
    assert client.get("/api/server").status_code == 403
    login(client, someone("admin"))
    page = client.get("/server")
    assert page.status_code == 200 and "/static/js/server.js" in page.text and "http" not in page.text.replace("http-equiv", "")
    assert client.get("/api/server").json()["security"]["sign_in_required"] is True
