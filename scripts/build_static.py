"""Add a browser-only preview of the app, the dashboard and the door panels to dist/, for a static host such as Netlify.

  python3 showcase/build.py && python3 scripts/build_static.py

A static host cannot run the Diwan server, so this runs it once here, on a throwaway demo database, and records what it
answers: every page, and the data behind them for each quarter hour of one working day. diwan/static/js/demo.js then
answers the pages in the browser from those recordings. Nothing here is used by a real installation.

  dist/app, dist/console, dist/panel, dist/panel/<room>, dist/guide   the pages
  dist/static                                                        the same static files the server uses
  dist/demo/base.json, dist/demo/t/<0-95>.json                       the recordings
  dist/technologies                                                  the Diwan Technologies company site, copied from company-island/
  dist/_redirects                                                    the home page, from the one-word LANDING file
"""
import json
import os
import shutil
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
sys.path.insert(0, str(ROOT))
if not (DIST / "index.html").exists():
    sys.exit("Run python3 showcase/build.py first.")

TZ = ZoneInfo("Asia/Muscat")
# the recorded day: the latest Sunday to Thursday, a working day in Oman, starting at midnight in Muscat
day = datetime.now(TZ).replace(hour=0, minute=0, second=0, microsecond=0)
while day.weekday() in (4, 5):
    day = datetime.fromtimestamp(day.timestamp() - 86400, TZ)
DAY = int(day.timestamp())

# The server reads the clock through time.time(), so moving that moves the whole server through the day.
clock = [float(DAY)]
time.time = lambda: clock[0]
os.environ["DIWAN_DB"] = str(Path(tempfile.mkdtemp()) / "preview.db")
os.environ["DIWAN_DEMO"] = "1"
os.environ["DIWAN_RATE_LIMITS"] = "0"
os.environ["DIWAN_LOG_LEVEL"] = "WARNING"
os.environ.pop("DIWAN_LANDING", None)

from diwan import db  # noqa: E402


class _Clock(datetime):
    @classmethod
    def now(cls, tz=None):
        return datetime.fromtimestamp(clock[0], tz)


db.datetime = _Clock          # the demo seed lays out its bookings around "today"
from diwan import main  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

db.init()                     # make and seed the throwaway database, as of midnight on the recorded day

# The seed only books around the moment it runs. Give the recorded day a full, fixed timetable in every room.
import random  # noqa: E402

rnd = random.Random(7)
TITLES = ["Weekly sync", "Design review", "1:1", "Hiring panel", "Sprint planning", "Client call",
          "Budget review", "Standup", "Workshop", "Roadmap", "Interview", "Retro"]
with db.tx() as c:
    users = [u["id"] for u in c.execute("SELECT id FROM users WHERE active = 1")]
    room_ids = [r["id"] for r in c.execute("SELECT id FROM rooms WHERE active = 1")]
    c.execute("DELETE FROM bookings WHERE kind = 'room' AND \"end\" > ?", (DAY,))
    # a preview can be opened at any hour, so its rooms stay open round the clock rather than showing "Closed" at night
    c.execute("UPDATE rules SET value = '0' WHERE key = 'hours_start'")
    c.execute("UPDATE rules SET value = '24' WHERE key = 'hours_end'")
    for rid in room_ids:
        t = 8 * 60 + rnd.choice([0, 30])
        while t < 19 * 60:
            if rnd.random() < 0.6:
                dur = rnd.choice([30, 60, 60, 90])
                s0 = DAY + t * 60
                c.execute('INSERT INTO bookings (kind, resource_id, user_id, title, start, "end", status, attendees, created_at, source)'
                          " VALUES ('room',?,?,?,?,?,'confirmed',?,?,'app')",
                          (rid, rnd.choice(users), rnd.choice(TITLES), s0, s0 + dur * 60, rnd.randint(2, 6), s0 - 86400))
                t += dur
            t += rnd.choice([0, 30, 30, 60])

client = TestClient(main.app)


def get(url: str):
    r = client.get(url)
    if r.status_code != 200:
        return None
    return r.json() if "json" in r.headers.get("content-type", "") else r.text


meta = get("/api/meta")
floors = [f["id"] for f in meta["floors"]]
rooms = [r["id"] for f in floors for r in get(f"/api/floors/{f}/live")["rooms"]]

# ---- pages
shutil.copytree(ROOT / "diwan" / "static", DIST / "static", dirs_exist_ok=True)
TAG = '<script src="/static/js/core.js'
for url in ["/app", "/console", "/panel", "/guide"] + [f"/panel/{r}" for r in rooms]:
    html = get(url)
    assert html and TAG in html, url
    out = DIST / url.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html.replace(TAG, '<script src="/static/js/demo.js"></script>\n' + TAG, 1), encoding="utf-8")

# ---- recordings
(DIST / "demo" / "t").mkdir(parents=True, exist_ok=True)


def dump(path: Path, obj) -> None:
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def record(urls) -> dict:
    out = {}
    for u in urls:
        d = get(u)
        if d is not None:
            out[u] = d
    return out


def attend(now: int) -> None:
    """People turn up: most meetings that have started are checked in, one in five is left to be released."""
    with db.tx() as c:
        c.execute("UPDATE bookings SET status = 'checked_in', checked_in_at = start"
                  " WHERE status = 'confirmed' AND start <= ? AND \"end\" > ? AND id % 5 != 0", (now, now))
    main.sweep(now)


LIVE = [f"/api/panel/{r}" for r in rooms] + [f"/api/floors/{f}/live" for f in floors] + [
    "/api/bookings/mine", "/api/admin/overview", "/api/admin/panels"]
for i in range(96):
    clock[0] = DAY + i * 900 + 1
    attend(int(clock[0]))
    slot = record(LIVE)
    start = DAY + (i + 1) * 900
    found = get(f"/api/rooms/search?start={start}&end={start + 3600}&capacity=1&equipment=")
    if found is not None:
        slot["/api/rooms/search"] = found
    dump(DIST / "demo" / "t" / f"{i}.json", slot)

clock[0] = DAY + 10 * 3600 + 1      # the rest is recorded as it stands at ten in the morning
base = record(["/api/me", "/api/meta", "/api/brand", "/api/visitors", "/api/people", "/api/people?limit=200",
               "/api/admin/approvals", "/api/admin/audit?limit=300", "/api/admin/groups", "/api/admin/integrations",
               "/api/admin/issues", "/api/admin/notices", "/api/admin/rules",
               "/api/admin/report?days=7", "/api/admin/report?days=14", "/api/admin/report?days=30", "/api/admin/report?days=90"]
              + [f"/api/wayfinding/room/{r}" for r in rooms])
base["/api/admin/report"] = base.get("/api/admin/report?days=14")
dump(DIST / "demo" / "base.json", {"day": DAY, "data": base})

# ---- QR codes: one picture for each room and desk, pointing at this site's own address (Netlify gives it as URL)
from urllib.parse import quote  # noqa: E402

site = os.environ.get("URL", "http://localhost:8000").rstrip("/")
(DIST / "demo" / "qr").mkdir(exist_ok=True)
desks = [d["id"] for f in floors for d in get(f"/api/floors/{f}/live").get("desks", [])]
for kind, ids in (("room", rooms), ("desk", desks)):
    for n in ids:
        svg = client.get("/api/qr.svg?data=" + quote(f"{site}/c/{kind}/{n}", safe=""))
        if svg.status_code == 200:
            (DIST / "demo" / "qr" / f"{kind}-{n}.svg").write_text(svg.text, encoding="utf-8")

# ---- the home page
landing = {"app": "/app", "dashboard": "/console", "panel": "/panel"}.get(
    (ROOT / "LANDING").read_text(encoding="utf-8").strip().lower() if (ROOT / "LANDING").exists() else "")
shutil.copy2(DIST / "index.html", DIST / "showcase.html")
# The Diwan Technologies company site is plain files, so it is copied as it stands and served at /technologies/.
if (ROOT / "company-island").exists():
    shutil.copytree(ROOT / "company-island", DIST / "technologies", dirs_exist_ok=True)

rules = ["/showcase  /showcase.html  200"]
if landing:
    rules.insert(0, f"/  {landing}  302!")    # the "!" makes it win over dist/index.html, which is the website
(DIST / "_redirects").write_text("\n".join(rules) + "\n", encoding="utf-8")

size = sum(f.stat().st_size for f in (DIST / "demo").rglob("*.json"))
print(f"Preview: {len(rooms)} panels, 96 recordings, {size // 1024} KB of data, home page {landing or 'showcase'}")
