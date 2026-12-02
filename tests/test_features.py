"""Features added in December 2026: two-step sign-in, PINs, groups, cards, directory import, notices,
nearby rooms, branding, locations, wayfinding, sensors, analytics export and the optional connectors."""
import base64
import json
import os
import tempfile
import time

if "DIWAN_DB" not in os.environ:
    os.environ["DIWAN_DB"] = os.path.join(tempfile.mkdtemp(), "t.db")

import pytest
from fastapi.testclient import TestClient

from diwan import db, features as ft, main
from diwan import hardening as hd


@pytest.fixture(scope="module")
def client():
    db.init(reset=True)
    with db.tx() as c:
        c.execute("UPDATE rules SET value='0' WHERE key='hours_start'")
        c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")
    with TestClient(main.app, raise_server_exceptions=False) as c:
        yield c


@pytest.fixture(autouse=True)
def clean():
    saved = hd.RATE_LIMITS_ON, hd.DEMO, hd.PANEL_TOKEN, ft.SENSOR_TOKEN, set(ft.INTEGRATIONS)
    hd.RATE_LIMITS_ON = False
    hd.reset_limits(); hd.recent.clear(); hd.cache.clear(); ft.PIN_TRIES.reset(); ft.CODE_TRIES.reset()
    try:  # every test starts with all rooms free right now
        now = int(time.time())
        with db.tx() as c:
            c.execute("UPDATE bookings SET status='cancelled' WHERE kind='room' AND status IN ('pending','confirmed','checked_in')"
                      ' AND start < ? AND "end" > ?', (now + 7200, now - 60))
    except Exception:
        pass
    yield
    hd.RATE_LIMITS_ON, hd.DEMO, hd.PANEL_TOKEN, ft.SENSOR_TOKEN = saved[:4]
    ft.INTEGRATIONS.clear(); ft.INTEGRATIONS.update(saved[4])


def login(client, uid):
    with db.tx() as c:
        client.cookies.set("diwan_sid", db.new_session(c, uid))


def ids(role, n=2):
    with db.ro() as c:
        return [r[0] for r in c.execute("SELECT id FROM users WHERE role = ? ORDER BY id LIMIT ?", (role, n))]


def empty_room(skip=()):
    """A room with nothing booked for the next two hours."""
    now = int(time.time())
    with db.ro() as c:
        marks = ",".join("?" * len(skip)) or "0"
        return c.execute(
            f"SELECT id FROM rooms WHERE requires_approval=0 AND active=1 AND id NOT IN ({marks}) AND id NOT IN"
            " (SELECT room_id FROM room_groups) AND id NOT IN (SELECT resource_id FROM bookings WHERE kind='room'"
            ' AND status IN (\'pending\',\'confirmed\',\'checked_in\') AND start < ? AND "end" > ?) ORDER BY id DESC LIMIT 1',
            (*skip, now + 7200, now - 60)).fetchone()["id"]


def book_now(client, room, **extra):
    now = int(time.time()); s = now - now % 60
    r = client.post("/api/bookings", json={"kind": "room", "resource_id": room, "start": s, "end": s + 1800, **extra})
    assert r.status_code == 200, r.text
    return r.json()["ids"][0]


# ---------------------------------------------------------------- two-step sign-in

def test_totp_matches_the_published_test_vector():
    # RFC 6238 appendix B, SHA-1, time 59 s: 94287082 (8 digits), so the 6-digit code is 287082
    secret = base64.b32encode(b"12345678901234567890").decode()
    assert ft.totp_at(secret, 59 // 30) == "287082"


def test_admin_two_step_sign_in(client):
    hd.DEMO = False
    admin = ids("admin", 1)[0]
    with db.tx() as c:
        email = c.execute("SELECT email FROM users WHERE id=?", (admin,)).fetchone()[0]
        c.execute("UPDATE users SET password_hash=?, totp_on=0, totp_secret=NULL WHERE id=?", (db.hash_password("a long admin pass"), admin))
        c.execute("UPDATE rules SET value='1' WHERE key='require_admin_2fa'")
    try:
        client.cookies.clear()
        assert client.post("/api/signin", json={"email": email, "password": "a long admin pass"}).status_code == 200
        assert client.get("/api/admin/overview").status_code == 403           # console is closed until 2FA is set up
        secret = client.post("/api/me/2fa/setup").json()["secret"]
        assert client.post("/api/me/2fa/enable", json={"code": "000000"}).status_code == 400
        step = int(time.time() // 30)
        assert client.post("/api/me/2fa/enable", json={"code": ft.totp_at(secret, step)}).status_code == 200
        assert client.get("/api/admin/overview").status_code == 200
        me = client.get("/api/me").json()
        assert me["totp_on"] is True and "totp_secret" not in me and "card_hash" not in me
        client.cookies.clear()
        r = client.post("/api/signin", json={"email": email, "password": "a long admin pass"})
        assert r.status_code == 401 and r.json()["need_code"] is True          # password alone is no longer enough
        used = client.post("/api/signin", json={"email": email, "password": "a long admin pass", "code": ft.totp_at(secret, step)})
        assert used.status_code == 401                                          # a code works once
        ok = client.post("/api/signin", json={"email": email, "password": "a long admin pass", "code": ft.totp_at(secret, step + 1)})
        assert ok.status_code == 200
    finally:
        with db.tx() as c:
            c.execute("UPDATE rules SET value='0' WHERE key='require_admin_2fa'")
            c.execute("UPDATE users SET totp_on=0, totp_secret=NULL WHERE id=?", (admin,))


def test_deactivated_person_is_signed_out(client):
    hd.DEMO = False
    staff = ids("staff", 3)[2]
    login(client, staff)
    assert client.get("/api/me").status_code == 200
    with db.tx() as c:
        c.execute("UPDATE users SET active=0 WHERE id=?", (staff,))
    assert client.get("/api/me").status_code == 401
    with db.tx() as c:
        c.execute("UPDATE users SET active=1 WHERE id=?", (staff,))


# ---------------------------------------------------------------- PINs, groups, cards

def test_pin_protected_booking(client):
    login(client, ids("staff")[0])
    room = empty_room()
    bid = book_now(client, room, title="Board", pin="4821")
    with db.ro() as c:
        assert "4821" not in c.execute("SELECT pin_hash FROM booking_pins WHERE booking_id=?", (bid,)).fetchone()[0]
    assert client.get(f"/api/panel/{room}").json()["current"]["pin_required"] is True
    assert client.post(f"/api/panel/{room}/end").status_code == 403
    assert client.post(f"/api/panel/{room}/end?pin=0000").status_code == 403
    assert client.post(f"/api/panel/{room}/checkin?pin=4821").status_code == 200
    assert client.post(f"/api/panel/{room}/end?pin=4821").status_code == 200


def test_wrong_pins_lock_the_booking_for_a_while(client):
    hd.RATE_LIMITS_ON = True
    login(client, ids("staff")[0])
    room = empty_room()
    book_now(client, room, pin="1357")
    hd.RATE_LIMITS_ON = True
    codes = []
    for i in range(7):
        hd.reset_limits()
        codes.append(client.post(f"/api/panel/{room}/end?pin=99{i:02d}").status_code)
    assert codes[:5] == [403] * 5 and codes[5] == 429
    hd.reset_limits()
    assert client.post(f"/api/panel/{room}/end?pin=1357").status_code == 429   # even the right PIN waits
    ft.PIN_TRIES.reset(); hd.reset_limits()
    assert client.post(f"/api/panel/{room}/end?pin=1357").status_code == 200


def test_group_based_room_access(client):
    a, b = ids("staff")
    room = empty_room()
    login(client, ids("admin", 1)[0])
    gid = client.post("/api/admin/groups", json={"name": "Operations"}).json()["id"]
    assert client.put(f"/api/admin/groups/{gid}/users", json={"ids": [a]}).status_code == 200
    assert client.put(f"/api/admin/groups/{gid}/rooms", json={"ids": [room]}).status_code == 200
    now = int(time.time()); s = now - now % 3600 + 4 * 86400
    body = {"kind": "room", "resource_id": room, "start": s, "end": s + 1800}
    try:
        login(client, b)
        assert room not in [r["id"] for r in client.get(f"/api/rooms/search?start={s}&end={s + 1800}").json()]
        assert client.post("/api/bookings", json=body).status_code == 403
        assert client.post(f"/api/panel/{room}/walkin").status_code == 403      # nobody walks in to a restricted room
        login(client, a)
        assert room in [r["id"] for r in client.get(f"/api/rooms/search?start={s}&end={s + 1800}").json()]
        assert client.post("/api/bookings", json=body).status_code == 200
    finally:
        login(client, ids("admin", 1)[0])
        assert client.delete(f"/api/admin/groups/{gid}").status_code == 200
    with db.ro() as c:
        assert not c.execute("SELECT 1 FROM room_groups WHERE group_id=?", (gid,)).fetchone()


def test_card_check_in_and_walk_in(client):
    staff = ids("staff")[1]
    login(client, ids("admin", 1)[0])
    assert client.put(f"/api/admin/users/{staff}/card", json={"card": "04:a2:5b:1c:9f", "tech": "nfc"}).status_code == 200
    other = ids("staff")[0]
    assert client.put(f"/api/admin/users/{other}/card", json={"card": "04A25B1C9F"}).status_code == 409
    with db.ro() as c:
        stored = c.execute("SELECT card_hash FROM users WHERE id=?", (staff,)).fetchone()[0]
    assert "04A25B1C9F" not in stored and len(stored) == 64                     # only a hash is kept
    room = empty_room()
    assert client.post(f"/api/panel/{room}/card", json={"card": "DEADBEEF", "tech": "nfc"}).status_code == 404
    r = client.post(f"/api/panel/{room}/card", json={"card": "04A25B1C9F", "tech": "nfc"})
    assert r.status_code == 200 and r.json()["did"] == "walkin" and r.json()["state"] == "busy"
    with db.ro() as c:
        b = c.execute("SELECT user_id, source FROM bookings WHERE resource_id=? AND status='checked_in' ORDER BY id DESC", (room,)).fetchone()
    assert b["user_id"] == staff and b["source"] == "card"
    # a confirmed booking is checked in by its owner's card
    room2 = empty_room(skip=(room,))
    login(client, staff)
    book_now(client, room2)
    assert client.get(f"/api/panel/{room2}").json()["state"] == "checkin"
    r = client.post(f"/api/panel/{room2}/card", json={"card": "04a25b1c9f", "tech": "nfc"})
    assert r.status_code == 200 and r.json()["did"] == "checkin" and r.json()["state"] == "busy"


# ---------------------------------------------------------------- directory

def test_directory_import(client):
    login(client, ids("admin", 1)[0])
    people = [{"external_id": "E100", "email": "Salim@example.om", "name": "Salim", "dept": "Signals", "groups": ["Signals"]},
              {"external_id": "E101", "email": "maryam@example.om", "name": "Maryam", "role": "manager"}]
    assert client.post("/api/admin/directory/import", json={"people": people}).json() == {"created": 2, "updated": 0, "deactivated": 0}
    people[0]["dept"] = "Logistics"
    r = client.post("/api/admin/directory/import", json={"people": people[:1], "deactivate_missing": True}).json()
    assert r == {"created": 0, "updated": 1, "deactivated": 1}
    with db.ro() as c:
        assert c.execute("SELECT dept FROM users WHERE external_id='E100'").fetchone()[0] == "Logistics"
        assert c.execute("SELECT active FROM users WHERE external_id='E101'").fetchone()[0] == 0
        assert c.execute("SELECT COUNT(*) FROM users WHERE external_id IS NULL AND active=0").fetchone()[0] == 0  # local accounts untouched
    assert client.post("/api/admin/directory/import", json={"people": [{"email": "bad", "name": "x"}]}).status_code == 400
    login(client, ids("staff")[0])
    assert client.post("/api/admin/directory/import", json={"people": []}).status_code == 403


# ---------------------------------------------------------------- panel content

def test_notices_show_on_the_panel_and_board(client):
    login(client, ids("manager", 1)[0])
    now = int(time.time())
    nid = client.post("/api/admin/notices", json={"title": "Fire drill at 11:00", "title_ar": "تمرين إخلاء الساعة ١١", "starts": now - 60, "ends": now + 3600}).json()["id"]
    client.post("/api/admin/notices", json={"title": "Old", "starts": now - 7200, "ends": now - 3600})
    room = empty_room()
    titles = [n["title"] for n in client.get(f"/api/panel/{room}").json()["notices"]]
    assert titles == ["Fire drill at 11:00"]
    with db.ro() as c:
        floor = c.execute("SELECT floor_id FROM rooms WHERE id=?", (room,)).fetchone()[0]
    board = client.get(f"/api/board/{floor}").json()
    assert board["notices"][0]["title"] == "Fire drill at 11:00" and len(board["rooms"]) > 1
    assert client.get(f"/board/{floor}").status_code == 200
    assert client.delete(f"/api/admin/notices/{nid}").status_code == 200


def test_board_hides_private_meetings_and_needs_the_panel_token(client):
    login(client, ids("staff")[0])
    room = empty_room()
    book_now(client, room, title="Sensitive topic", private=True)
    with db.ro() as c:
        floor = c.execute("SELECT floor_id FROM rooms WHERE id=?", (room,)).fetchone()[0]
    assert "Sensitive topic" not in client.get(f"/api/board/{floor}").text
    hd.PANEL_TOKEN = "tok"
    assert client.get(f"/api/board/{floor}").status_code == 401
    assert client.get(f"/api/board/{floor}", headers={"X-Panel-Token": "tok"}).status_code == 200


def test_busy_panel_offers_nearby_free_rooms(client):
    login(client, ids("staff")[0])
    room = empty_room()
    assert client.get(f"/api/panel/{room}").json()["nearby"] == []              # a free room needs no suggestion
    client.post(f"/api/panel/{room}/walkin")
    near = client.get(f"/api/panel/{room}").json()["nearby"]
    assert 1 <= len(near) <= 3 and all(n["id"] != room for n in near)
    assert near == sorted(near, key=lambda n: n["distance"])


def test_branding_theme_and_custom_wording(client):
    login(client, ids("admin", 1)[0])
    png = base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"\x00" * 32).decode()
    r = client.put("/api/admin/brand", json={"org_name": "Signals Directorate", "theme": "ivory", "logo": png})
    assert r.status_code == 200 and r.json()["theme"] == "ivory" and r.json()["logo"] is True
    assert client.put("/api/admin/brand", json={"theme": "neon"}).status_code == 422
    assert client.put("/api/admin/brand", json={"theme": "sage", "logo": base64.b64encode(b"<svg onload=alert(1)>").decode()}).status_code == 400
    room = empty_room()
    assert client.get(f"/api/panel/{room}").json()["brand"]["org_name"] == "Signals Directorate"
    assert client.get(f"/api/panel/{room}/logo").json()["logo"].startswith("data:image/png;base64,")
    assert client.put("/api/admin/strings", json={"en": {"walkin": "Use now"}, "ar": {"walkin": "استخدم الآن"}}).status_code == 200
    assert client.put("/api/admin/strings", json={"en": {"<script>": "x"}}).status_code == 400
    hd.cache.clear()
    assert client.get("/api/meta").json()["strings"]["en"]["walkin"] == "Use now"


# ---------------------------------------------------------------- places

def test_locations_tree_and_wayfinding(client):
    login(client, ids("admin", 1)[0])
    room = empty_room()
    with db.ro() as c:
        buildings = [r[0] for r in c.execute("SELECT id FROM buildings")]
    assert client.post("/api/admin/sites", json={"name": "Main site", "building_ids": buildings}).status_code == 200
    assert client.put(f"/api/admin/rooms/{room}/place", json={"zone": "East wing"}).status_code == 200
    tree = client.get("/api/locations").json()
    site = next(s for s in tree if s["name"] == "Main site")
    zones = [z["name"] for b in site["buildings"] for f in b["floors"] for z in f["zones"]]
    assert "East wing" in zones and len(site["buildings"]) == len(buildings)
    way = client.get(f"/api/wayfinding/room/{room}").json()
    assert len(way["path"]) == 4 and "East wing" in way["text"] and way["text_ar"]
    assert way["path"][-1][0] == way["room"]["x"] + way["room"]["w"] // 2
    assert client.get("/api/wayfinding/room/99999").status_code == 404


# ---------------------------------------------------------------- sensors

def test_sensor_needs_its_own_token(client):
    ft.SENSOR_TOKEN = ""
    assert client.post("/api/sensors/1", json={"occupied": True}).status_code == 401   # closed when no token is set
    ft.SENSOR_TOKEN = "s3ns0r"
    assert client.post("/api/sensors/1", json={"occupied": True}).status_code == 401
    assert client.post("/api/sensors/1", json={"occupied": True}, headers={"X-Sensor-Token": "s3ns0r"}).status_code == 200


def test_sensor_checks_in_and_releases_an_empty_room(client):
    ft.SENSOR_TOKEN = "s3ns0r"
    h = {"X-Sensor-Token": "s3ns0r"}
    login(client, ids("staff")[0])
    room = empty_room()
    bid = book_now(client, room)
    with db.tx() as c:
        c.execute("UPDATE rules SET value='1' WHERE key='sensor_auto_checkin'")
        c.execute("UPDATE rules SET value='5' WHERE key='sensor_release_min'")
    try:
        assert client.post(f"/api/sensors/{room}", json={"occupied": True}, headers=h).json()["did"] == "checkin"
        assert client.post(f"/api/sensors/{room}", json={"occupied": False}, headers=h).status_code == 200
        main.sweep()
        with db.ro() as c:
            assert c.execute("SELECT status FROM bookings WHERE id=?", (bid,)).fetchone()[0] == "checked_in"   # only just empty
        with db.tx() as c:  # pretend the room has been empty, and the meeting running, for six minutes
            c.execute("UPDATE rooms SET empty_since = empty_since - 360 WHERE id=?", (room,))
            c.execute("UPDATE bookings SET start = start - 600 WHERE id=?", (bid,))
        main.sweep()
        with db.ro() as c:
            assert c.execute("SELECT status FROM bookings WHERE id=?", (bid,)).fetchone()[0] == "ended"
            assert c.execute("SELECT 1 FROM audit WHERE action='sensor_release' AND entity=?", (f"booking:{bid}",)).fetchone()
    finally:
        with db.tx() as c:
            c.execute("UPDATE rules SET value='0' WHERE key IN ('sensor_auto_checkin','sensor_release_min')")


# ---------------------------------------------------------------- exports and connectors

def test_analytics_export(client):
    login(client, ids("manager", 1)[0])
    r = client.get("/api/admin/report.csv?days=30")
    lines = r.text.strip().splitlines()
    assert r.status_code == 200 and lines[0].startswith("date_utc,room_id,room,floor,bookings") and len(lines) > 1
    login(client, ids("staff")[0])
    assert client.get("/api/admin/report.csv").status_code == 403


def test_connectors_are_off_unless_enabled(client):
    ft.INTEGRATIONS.clear()
    login(client, ids("staff")[0])
    book_now(client, empty_room())
    with db.ro() as c:
        assert c.execute("SELECT COUNT(*) FROM outbox").fetchone()[0] == 0
    assert ft.drain_outbox() == 0


def test_webhook_connector_queues_signs_and_hides_private_details(client, monkeypatch):
    ft.INTEGRATIONS.add("webhook")
    sent = []
    monkeypatch.setattr(ft, "_post", lambda url, body, headers, method="POST": sent.append((url, body, headers)) or {})
    login(client, ids("admin", 1)[0])
    assert client.put("/api/admin/integrations", json={"webhook": {"url": "http://bridge.internal/diwan"}}).status_code == 200
    assert client.put("/api/admin/integrations", json={"graph": {"client_secret": "x"}}).status_code == 400   # secrets stay in the environment
    login(client, ids("staff")[0])
    bid = book_now(client, empty_room(), title="Quiet matter", private=True)
    assert ft.drain_outbox() >= 1
    url, body, headers = next(x for x in sent if x[1]["booking"]["id"] == bid)
    assert url == "http://bridge.internal/diwan" and body["op"] == "create"
    assert body["title"] == "" and body["host"] is None and len(headers["X-Diwan-Signature"]) == 64
    # a bridge that is down does not lose the booking; the push is retried
    monkeypatch.setattr(ft, "_post", lambda *a, **k: (_ for _ in ()).throw(OSError("down")))
    bid2 = book_now(client, empty_room())
    ft.drain_outbox()
    with db.ro() as c:
        row = c.execute("SELECT tries, done_at FROM outbox WHERE booking_id=?", (bid2,)).fetchone()
        assert row["tries"] == 1 and row["done_at"] is None
        assert c.execute("SELECT status FROM bookings WHERE id=?", (bid2,)).fetchone()[0] == "confirmed"


# ---------------------------------------------------------------- several organisations

def test_two_organisations_are_kept_apart_and_can_share_a_room(tmp_path, monkeypatch):
    monkeypatch.setattr(ft, "TENANT_DIR", tmp_path)
    monkeypatch.setitem(ft.TENANTS, "hq", "hq.test")
    monkeypatch.setitem(ft.TENANTS, "annex", "annex.test")
    from fastapi import FastAPI
    ft.init_tenants()
    # a fresh app picks up the organisation middleware (it is only installed when organisations are configured)
    import importlib
    app2 = importlib.reload(main).app
    try:
        with TestClient(app2, raise_server_exceptions=False) as tc:
            assert tc.get("/api/health", headers={"Host": "elsewhere.test"}).status_code == 404
            hq, annex = {"Host": "hq.test"}, {"Host": "annex.test"}
            now = int(time.time()); s = now - now % 3600 + 3 * 86400
            for name in ("hq", "annex"):
                tok = db.CURRENT_DB.set(ft.tenant_path(name))
                with db.tx() as c:
                    c.execute("UPDATE rules SET value='0' WHERE key='hours_start'"); c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")
                    if name == "annex":
                        c.execute("UPDATE rooms SET shared=1, name='Annex Shared Room' WHERE id=2")
                db.CURRENT_DB.reset(tok)
            # a booking made at hq does not exist at the annex
            r = tc.post("/api/bookings", json={"kind": "room", "resource_id": 1, "start": s, "end": s + 1800, "title": "HQ only"}, headers=hq)
            assert r.status_code == 200, r.text
            assert "HQ only" in tc.get("/api/bookings/mine", headers=hq).text
            assert "HQ only" not in tc.get("/api/bookings/mine", headers=annex).text
            # hq can see and request the room the annex shares, and it waits for the annex to approve
            shared = tc.get(f"/api/shared/rooms?start={s}&end={s + 1800}", headers=hq).json()
            assert [(x["organisation"], x["name"]) for x in shared] == [("annex", "Annex Shared Room")]
            assert tc.post("/api/shared/bookings", json={"organisation": "annex", "room_id": 1, "start": s, "end": s + 1800}, headers=hq).status_code == 404
            ask = tc.post("/api/shared/bookings", json={"organisation": "annex", "room_id": 2, "start": s, "end": s + 1800, "title": "Joint"}, headers=hq)
            assert ask.status_code == 200 and ask.json()["status"] == "pending"
            pend = tc.get("/api/admin/approvals", headers=annex).json()
            assert any(b["title"] == "Joint" for b in pend)
            assert tc.get(f"/api/shared/rooms?start={s}&end={s + 1800}", headers=hq).json() == []   # now taken
    finally:
        monkeypatch.undo()
        importlib.reload(main)


def test_rooms_cannot_be_booked_outside_working_hours(client):
    login(client, ids("staff")[0])
    with db.tx() as c:
        c.execute("UPDATE rules SET value='8' WHERE key='hours_start'"); c.execute("UPDATE rules SET value='18' WHERE key='hours_end'")
        tz = main.tz_of_floor(c, c.execute("SELECT floor_id FROM rooms WHERE id=1").fetchone()[0])
    try:
        from datetime import datetime, timedelta
        day = (datetime.now(tz) + timedelta(days=6)).replace(minute=0, second=0, microsecond=0)
        at = lambda h: int(day.replace(hour=h).timestamp())  # noqa: E731
        book = lambda s, e: client.post("/api/bookings", json={"kind": "room", "resource_id": 1, "start": s, "end": e}).status_code  # noqa: E731
        assert book(at(3), at(4)) == 400            # middle of the night
        assert book(at(17), at(19)) == 400          # runs past closing
        assert book(at(8), at(9)) == 200            # first hour of the day
        assert book(at(17), at(18)) == 200          # ends exactly at closing
    finally:
        with db.tx() as c:
            c.execute("UPDATE rules SET value='0' WHERE key='hours_start'"); c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")


def test_static_links_carry_a_version_stamp(client):
    html = client.get("/app").text
    assert "/static/js/core.js?v=" in html and "/static/css/ios.css?v=" in html


def test_door_panel_works_in_production_without_a_person_signed_in(client):
    hd.DEMO, hd.PANEL_TOKEN = False, "tok"
    client.cookies.clear()
    h = {"X-Panel-Token": "tok"}
    assert client.get("/panel/1").status_code == 200 and client.get("/board/1").status_code == 200   # the pages themselves load
    assert client.get("/api/panel/1", headers=h).status_code == 200
    assert client.post("/api/panel/1/issue", json={"kind": "screen"}).status_code == 401
    assert client.post("/api/panel/1/issue", json={"kind": "screen"}, headers=h).status_code == 200
    with db.ro() as c:
        assert c.execute("SELECT note FROM issues ORDER BY id DESC LIMIT 1").fetchone()[0] == "From door panel"
