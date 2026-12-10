# diwan_sdk (Python)

Python client for the Diwan booking API. Python 3.9 or newer, standard library only, no telemetry. It talks only to the base URL you give it. See `../README.md` for sign-in, panels, errors, idempotency and rate limits in more detail.

## Install

```bash
pip install ./sdk/python
```

or copy the `diwan_sdk` folder next to your code.

## Quick start

```python
from datetime import datetime, timedelta
from diwan_sdk import Client, Conflict

c = Client("https://diwan.example.internal", verify="/etc/ssl/our-ca.pem", timeout=15)
c.sign_in("name@example.org", "password")

start = datetime.now() + timedelta(hours=1)  # rooms book only inside working hours (7 to 22 by default)
end = start + timedelta(minutes=30)
rooms = c.rooms.search(start, end, capacity=4, equipment=["screen"])
try:
    booking = c.bookings.create(rooms[0]["id"], start, end, title="1:1", private=True)
except Conflict as e:
    print("Taken:", e.detail, e.request_id)
```

`verify` is `True` (system CAs), `False` (no check, for a lab only) or a path to your own CA bundle.

## Methods

| Call | API |
| --- | --- |
| `sign_in(email, password, code=None)`, `sign_out()` | `POST /api/signin`, `/api/signout` |
| `switch_persona(user_id)`, `set_preferences(lang=, numerals=)` | `POST /api/me` |
| `health()`, `me()`, `meta()` | `GET /api/health`, `/api/me`, `/api/meta` |
| `rooms.search(start, end, capacity=1, equipment=(), building=None)` | `GET /api/rooms/search` |
| `rooms.toggle_favourite(room_id)` | `POST /api/favourites/{room}` |
| `bookings.create(resource_id, start, end, kind="room", title="", attendees=1, services=(), repeat="none", count=1, private=False)` | `POST /api/bookings` |
| `bookings.mine()` | `GET /api/bookings/mine` |
| `bookings.check_in(id)`, `.cancel(id)`, `.extend(id, minutes)`, `.end(id)` | `POST /api/bookings/{id}/{action}` |
| `bookings.check_in_at(kind, resource_id)` | `POST /api/checkin/{kind}/{id}` (QR sticker) |
| `quickbook(minutes=30, capacity=1)` | `POST /api/quickbook` |
| `floors.live(floor_id, at=None, until=None)` | `GET /api/floors/{id}/live` |
| `people.search(q, limit=100, offset=0)` | `GET /api/people` |
| `visitors.list()`, `visitors.invite(name, company, arrive)` | `/api/visitors` |
| `issues.report(room_id, kind, note)` | `POST /api/issues` |
| `admin.overview()`, `admin.report(days)`, `admin.export_csv()`, `admin.panels()` | `/api/admin/...` |
| `admin.approvals.list()`, `.decide(id, "approve" or "reject")`, `.approve(id)`, `.reject(id)` | `/api/admin/approvals` |
| `admin.rules.get()`, `admin.rules.put({...})` | `/api/admin/rules` |
| `admin.rooms.create(floor_id, name, capacity)`, `admin.rooms.update(id, **fields)` | `/api/admin/rooms` |
| `admin.desks.update(id, **fields)` | `PUT /api/admin/desks/{id}` |
| `admin.issues.list()`, `admin.issues.resolve(id)` | `/api/admin/issues` |
| `admin.visitors.arrive(id)` | `POST /api/admin/visitors/{id}/arrive` |
| `admin.audit(limit, before)`, `admin.iter_audit(page_size=200)` | `GET /api/admin/audit` |
| `two_step.setup()`, `.enable(code)`, `.disable(code)` | `POST /api/me/2fa/...` |
| `brand()`, `brand_logo()`, `locations()`, `wayfinding(room_id)` | `GET /api/brand`, `/api/brand/logo`, `/api/locations`, `/api/wayfinding/room/{id}` |
| `qr_svg(data)` | `GET /api/qr.svg`, returns the SVG as text |
| `shared.rooms(start, end)`, `shared.book(organisation, room_id, start, end, title, attendees)` | `/api/shared/...` |
| `admin.groups.list()`, `.create(name)`, `.delete(id)`, `.set_users(id, ids)`, `.set_rooms(id, ids)` | `/api/admin/groups` |
| `admin.users.set_card(uid, card, tech="nfc")`, `.clear_card(uid)` | `/api/admin/users/{id}/card` |
| `admin.directory.import_people(people, deactivate_missing=False)` | `POST /api/admin/directory/import` |
| `admin.notices.list()`, `.create(title, starts, ends, ...)`, `.delete(id)` | `/api/admin/notices` |
| `admin.brand.put(org_name, org_name_ar, theme, logo=None)`, `admin.strings.put(en, ar)` | `PUT /api/admin/brand`, `/api/admin/strings` |
| `admin.sites.create(name, name_ar, building_ids)`, `admin.rooms.place(room_id, zone=None, shared=None)` | `/api/admin/sites`, `/api/admin/rooms/{id}/place` |
| `admin.report_csv(days=30)` | `GET /api/admin/report.csv` |
| `admin.integrations.get()`, `.put(webhook=None, graph=None)` | `/api/admin/integrations` |
| `request(method, path, params=, json=, idempotency_key=)` | anything else |

Write methods that the server de-duplicates (`bookings.create`, `quickbook`, `visitors.invite`, `issues.report`) take `idempotency_key=`.

```python
for row in c.admin.iter_audit(page_size=500):   # every audit row, newest first
    print(row["id"], row["actor"], row["action"])
```

## Door panel

```python
from diwan_sdk import PanelClient
p = PanelClient("https://diwan.example.internal", room_id=4, token="...")
p.state(); p.walkin(30); p.checkin(); p.extend(15); p.end(); p.card("04A1B2C3D4", "nfc"); p.logo(); p.board(floor_id=1)
```

## Occupancy sensor

```python
from diwan_sdk import SensorClient
SensorClient("https://diwan.example.internal", token="...").report(4, occupied=True)
```

## Errors

`DiwanError(status, detail, request_id)` and its subclasses `BadRequest` (400, 422), `AuthError` (401), `Forbidden` (403), `NotFound` (404), `Conflict` (409), `RateLimited` (429, with `.retry_after`) and `NetworkError` (could not connect). `client.last_response` holds the last reply's status, headers, request ID and `replayed` flag.

## Tests

```bash
.venv/bin/python -m pytest sdk/python/tests -q    # from the repo root
```
