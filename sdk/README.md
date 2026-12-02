# Diwan SDK

Two small client libraries for the Diwan booking API, with the same methods and the same behaviour:

| Package | Folder | Needs |
| --- | --- | --- |
| `diwan_sdk` (Python) | `python/` | Python 3.9 or newer, standard library only |
| `@diwan/sdk` (JavaScript) | `js/` | Node 18 or newer, or any modern browser; no dependencies |

Both include `Client`, `PanelClient` (door panels and lobby boards) and `SensorClient` (occupancy sensors). `openapi/` holds the API description (`openapi.json`) and the script that writes it.

## The SDK only talks to the server you give it

Diwan runs on your own network. The SDK sends requests to the base URL you pass in and nowhere else:

- no telemetry, no analytics, no update checks, no calls to any other host
- redirects are never followed, so a misconfigured proxy cannot send your session somewhere else
- the Python client ignores `HTTP_PROXY` and similar settings unless you pass `use_env_proxy=True`
- a path that looks like a full URL (`http://...`) is refused

## Quick start

Python:

```python
from diwan_sdk import Client
import time

c = Client("https://diwan.example.internal")
c.sign_in("name@example.org", "password")
now = int(time.time())
room = c.rooms.search(now + 3600, now + 5400, capacity=4)[0]
c.bookings.create(room["id"], now + 3600, now + 5400, title="Planning")
```

JavaScript:

```js
import { Client } from '@diwan/sdk';

const c = new Client('https://diwan.example.internal');
await c.signIn('name@example.org', 'password');
const now = Math.floor(Date.now() / 1000);
const [room] = await c.rooms.search(now + 3600, now + 5400, { capacity: 4 });
await c.bookings.create(room.id, now + 3600, now + 5400, { title: 'Planning' });
```

Timestamps are unix seconds. Both SDKs also accept a `datetime` (Python) or a `Date` (JavaScript).

## Signing in

**Production** (`DIWAN_DEMO=0`): every call needs a session. `sign_in(email, password)` posts to `/api/signin`; the server sets an HttpOnly cookie called `diwan_sid` that lasts 12 hours. The Python client keeps it in memory. In Node the JavaScript client reads it from the `Set-Cookie` header, keeps it in memory and sends it back. In a browser the browser keeps it and scripts never see it. `sign_out()` ends the session on the server and forgets the cookie. If two-step sign-in is on for the account, pass the 6-digit code as the third argument; without it you get an `AuthError` whose `body.need_code` is true.

Passwords are set by an administrator on the server (`scripts/set_password.py`). The SDK never stores them.

**Demo** (`DIWAN_DEMO=1`, the default): calls without a session act as user 1, an admin. `switch_persona(user_id)` (`switchPersona` in JavaScript) acts as another seeded person. Password sign-in also works if a password has been set.

## Door panels

A door panel is a device, not a person. Use `PanelClient(base_url, room_id, token)`. The token is the server's `DIWAN_PANEL_TOKEN` and goes in the `X-Panel-Token` header. In production the panel API stays closed until that token is set; in the demo with no token set, it is open.

```python
from diwan_sdk import PanelClient
p = PanelClient("https://diwan.example.internal", room_id=4, token="...")
p.state()          # free, soon, checkin, busy, prep or closed, plus today's meetings
p.walkin(30)       # take the room now
p.card("04A1B2C3D4", "nfc")      # a staff card held to the panel
p.board(1)                       # what a lobby screen shows for floor 1 (same token)
```

## Occupancy sensors

A presence sensor, or the building system that reads it, reports with `SensorClient(base_url, token).report(room_id, occupied)`. The token is the server's `DIWAN_SENSOR_TOKEN`, sent in the `X-Sensor-Token` header. With no token set on the server, every report is refused.

## Two-step sign-in

`two_step.setup()` (`twoStep` in JavaScript) returns a secret and an `otpauth://` link to show as a QR code. `two_step.enable(code)` turns it on with the first code from the authenticator app; `two_step.disable(code)` turns it off. After that, `sign_in` needs the code as its third argument.

## Working hours

Rooms can only be booked inside working hours (`hours_start` to `hours_end` in the building's time zone; 7 to 22 by default). Outside them the server answers `BadRequest`. An admin can change the hours with `admin.rules.put({"hours_start": 6, "hours_end": 23})`.

## Shared rooms

On a server that hosts several organisations (`DIWAN_TENANTS`), `shared.rooms(start, end)` lists rooms the other organisations share, and `shared.book(organisation, room_id, start, end, title, attendees)` asks for one; the request always waits for that organisation's approval. On a server with one organisation the list is empty and booking answers `NotFound`.

## Private meetings

Pass `private=True` (Python) or `{ private: true }` (JavaScript) to `bookings.create`. Door panels, floor plans and the people finder then show only the meeting's time to everyone except the person who booked it: the title is empty and the host is `null`. It applies to rooms only.

## Errors

Every error reply becomes an exception with `status`, `detail` (the server's plain-English message) and `request_id` (`requestId` in JavaScript), which matches the request ID in the server log. Quote it when you report a problem.

| Status | Class |
| --- | --- |
| 400, 422 | `BadRequest` |
| 401 | `AuthError` |
| 403 | `Forbidden` |
| 404 | `NotFound` |
| 409 | `Conflict` |
| 429 | `RateLimited` (with `retry_after` / `retryAfter` in seconds) |
| anything else | `DiwanError` |
| server not reachable or timed out | `NetworkError` (`status` 0) |

All of them are subclasses of `DiwanError`. `body` holds the parsed error reply for any extra fields.

## Idempotency and retries

- Every POST and PUT carries an `Idempotency-Key` header. The SDK makes a fresh uuid4 for each call unless you pass `idempotency_key=` (`idempotencyKey` in JavaScript). If you need to retry a booking yourself after a timeout, pass the same key again: the server returns the first result (for 10 minutes) instead of making a second booking, and `last_response.replayed` is true. The server honours the key on `/api/bookings`, `/api/visitors`, `/api/quickbook` and `/api/issues`.
- A GET is retried once after a 5xx reply or a network error. POST and PUT are never retried by the SDK.

## Rate limits

The server limits each address: sign-in 10 a minute (and 10 tries per account every 15 minutes), writes 60 a minute, CSV export 6 a minute, reads 600 a minute, and per panel 30 actions and 120 reads a minute. Over a limit you get `RateLimited`. The SDK does not wait and retry on its own; wait `retry_after` seconds before trying again.

## Tests

From the repo root:

```bash
.venv/bin/python -m pytest sdk/python/tests -q
cd sdk/js && node --test test/*.test.js
```

Both start the real app with uvicorn against a temporary database (`DIWAN_DEMO=1`, `DIWAN_RATE_LIMITS=0`) and also check retries, rate limit handling and redirects against a small local stub server.

## OpenAPI

```bash
.venv/bin/python sdk/openapi/export_openapi.py
```

writes `sdk/openapi/openapi.json` by calling `app.openapi()`, so it works even when the server has its docs switched off.
