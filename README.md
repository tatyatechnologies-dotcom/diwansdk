# Diwan

Workplace booking for meeting rooms, desks and door panels, on your own servers in Oman, in English and Arabic. Rebuilt from the Majlis product page, with more features, an Apple-style interface and the Diwan palette: main green #0A786B, pale sage #EEF1F0, teal #187373, gold #D0B26C and maroon #560F12, the same as Diwan for iPhone.

## Run it

Needs Python 3.11 or newer. The Python that ships with macOS (3.9) is too old; install a current one from python.org or with `brew install python@3.13`.

```bash
./run.sh            # http://localhost:8000
./run.sh --reset    # wipe and reseed the demo data
.venv/bin/python -m pytest -q tests
```

The first `./run.sh` finds the newest Python on the machine, makes `.venv` and installs the libraries. If port 8000 is busy it takes the next free one and prints the address.

The demo database seeds itself on first start (3 floors, 19 rooms, 72 desks, 10 people, two weeks of history). Switch persona (staff, manager, admin) from the avatar at the top right.

| URL | What |
|---|---|
| `/` | Opens the screen named in the `LANDING` file (`app`, `dashboard` or `panel`); with no such file, the showcase |
| `/showcase` | Showcase: every device, panel states, demo videos (built from `showcase/`) |
| `/app` | Staff app: home, rooms, desks, people, bookings, visitors |
| `/panel`, `/panel/<room>` | Door panel for a 10-inch landscape tablet |
| `/console` | Admin console |
| `/guide` | Product guide |
| `/api/docs` | API reference |

## Showcase site

`python3 showcase/build.py` builds `dist/`, a static site with the device showcase, screenshots and videos. It deploys to Netlify as is: import this repo in Netlify and it reads `netlify.toml` (build `python3 showcase/build.py`, publish `dist`). Any static host works too. The app serves the same page at `/` and adds links into the live app. Tested at iPad Pro 13-inch (1032 x 1376 and 1376 x 1032), phone and desktop widths.

## Preview on Netlify

Netlify hosts files only, so it cannot run the Diwan server. `python3 scripts/build_static.py` (run after `showcase/build.py`, and by `netlify.toml`) adds a browser-only preview to `dist/`: the staff app at `/app`, the dashboard at `/console` and every door panel at `/panel/<room>`. They answer from data recorded at build time, one recording for each quarter hour of a working day, shown at today's date.

- The door panel is fully usable: walk in, check in, extend and end early are kept for as long as the tab stays open.
- The staff app and the dashboard can be browsed, but saving is refused with a message, because there is no server to save to.
- Rooms stay open round the clock in the preview, so it never shows "Closed".
- The home page follows the `LANDING` file, and the website is at `/showcase`.

For real use, run the server with `./run.sh` on your own machine.

## Stack

Python 3.11+, FastAPI, SQLite (standard library), Jinja templates, plain JavaScript with no build step. System fonts only, nothing loaded from outside. Strict CSP, no inline scripts.

```
diwan/
  main.py        API, pages, auto-release scheduler
  db.py          schema, triggers, hash-chained audit log, demo seed
  templates/     one template per screen
  static/css     ios.css (design system), panel.css, home.css
  static/js      core.js (i18n, API, sheets), plan.js (floor plan), one file per app
  static/video   demo recordings (MP4)
tests/           API and rule tests
```

## Beyond Majlis

- Quick book: the smallest free room, starting now, in one tap
- Recurring bookings (daily or weekly), favourite rooms, catering and AV requests
- Find a colleague: who is at which desk, who is in a meeting
- Visitor invites with a reception code
- Report a problem from the app, the door panel or by voice
- Reports: utilisation, no-shows, room fit, weekday by hour heatmap, a right-sizing suggestion, CSV export
- Printable QR stickers for every room and desk
- Audit log verified as a hash chain in the console
- Arabic or Western numerals per person, light and dark mode

## Not built yet

Sign-in through the organisation's own directory (OpenID Connect or LDAP; today production uses Diwan's own accounts), PostgreSQL, offline installer bundle, SIEM forwarding. These are marked "Planned" on the product page.

## Features added in December 2026

All of these run on the Diwan server with no outside connection, except the calendar connectors, which are off unless you switch them on.

| Feature | How it works |
| --- | --- |
| Private meetings | A booking marked private shows only its time on door panels, boards, the floor plan and people search. |
| PIN on a booking | An optional 4 to 8 digit PIN. The door panel asks for it before check-in, extend or end. Five wrong tries lock that booking for ten minutes. |
| Two-step sign-in | Any authenticator app (TOTP). The rule `require_admin_2fa` closes the console to managers and admins until they set it up. `scripts/set_password.py EMAIL --reset-2fa` helps someone who lost their phone. |
| Room access groups | A room can be limited to one or more groups. Others do not see it in search and cannot book it. Console, Setup. |
| Staff directory | Import a CSV from your directory in the console, or run `scripts/directory_sync.py people.csv --deactivate` from cron. People removed from the directory are signed out and switched off. A live LDAP connection is not built. |
| Card check-in (with the Delta app) | `POST /api/panel/{room}/card`. The person's card checks them in, or books the free room for 30 minutes. Diwan stores only a hash of each card number. Register cards with `PUT /api/admin/users/{id}/card`. |
| Notices and boards | Post a notice to every door panel. `/board/{floor}` is a read-only screen of all rooms on a floor for a lobby or corridor; it uses the panel token. |
| Nearby rooms | A busy panel lists up to three free rooms on the same floor, nearest first, and can book one. |
| Branding and themes | Organisation name, logo, three panel themes (sage, ivory, graphite) and your own wording for any label, in both languages. |
| Locations | Site, building, floor, zone, room. `GET /api/locations`. |
| Wayfinding | `GET /api/wayfinding/room/{id}` gives a route on the floor plan from the floor entrance and directions in both languages. The staff app shows it under Directions. The route is a simple corridor path, not a surveyed one. |
| QR booking | Scanning a room's QR sticker with no booking offers to book the room for 30 minutes. |
| Occupancy sensors | `POST /api/sensors/{room}` with `X-Sensor-Token` (`DIWAN_SENSOR_TOKEN`). Rules `sensor_auto_checkin` and `sensor_release_min` check in on presence and end a meeting when the room has been empty. |
| Analytics export | `GET /api/admin/report.csv?days=90`: one row per room per day. |
| Several organisations | `DIWAN_TENANTS=hq:diwan.hq.example,annex:diwan.annex.example` gives each organisation its own database file, chosen by host name. A room marked shared can be requested by another organisation and always waits for the owner's approval. |
| Calendar connectors (optional) | `DIWAN_INTEGRATIONS=webhook` sends each room booking, signed, to an address on your own network. `graph` mirrors bookings to Microsoft 365 room calendars; it needs outbound access and an app registration you own, and has not been tested against a live tenant. Google Workspace and the Teams and Outlook add-ins are not built. |

`sdk/` holds client libraries for Python and JavaScript and the OpenAPI description. `android/` holds the Diwan Delta door panel app.

## Running Diwan in production

| Setting | What it does |
| --- | --- |
| `DIWAN_DEMO=0` | Production mode: every page and API call needs a signed-in session; the persona picker and staff list are off; the door panel API stays closed until `DIWAN_PANEL_TOKEN` is set. The default (`1`) is the demo. |
| `DIWAN_DOCS=1` | Serve the API reference at `/api/docs`. On in demo mode, off in production unless set. |
| `DIWAN_PANEL_TOKEN=...` | Door panels must send this token (`X-Panel-Token`). Give each panel its setup link once: `/panel/<room>#token=...`. |
| `DIWAN_TRUSTED_PROXIES=10.0.0.5` | Addresses of your own reverse proxies, comma separated. Only these may set `X-Forwarded-For`; from anyone else it is ignored. |
| `DIWAN_RATE_LIMITS=0` | Turns rate limiting off. Only for load tests. |
| `DIWAN_LOG_LEVEL=INFO` | Log level. Every API request is logged with a request ID that also appears in error replies. |

**Sign-in:** an administrator sets each person's password with `python3 scripts/set_password.py name@example.com` (at least 12 characters, stored as a scrypt hash; setting it signs that person out everywhere). People sign in at `/signin`. The browser gets a random session token in an HttpOnly cookie that lasts 12 hours; the database keeps only its SHA-256, so a stolen backup cannot be used to sign in. Sign-in, sign-out and password changes are written to the audit log.

**Limits built in:** sign-in 10 a minute per address and 10 tries per account every 15 minutes, writes 60 a minute, exports 6 a minute and reads 600 a minute per address; door panels 30 actions and 120 reads a minute per room and address. Put a request size cap on the reverse proxy too (for example `client_max_body_size 64k` in nginx). Request bodies are capped at 64 KB. Over a limit, the reply is `429` with `Retry-After`.

**Double submits:** a repeated booking, visitor or issue request within 10 seconds (or with the same `Idempotency-Key`) returns the first result instead of creating a second record.

**Uptime monitoring:** point the monitor at `/api/health`. It answers `200` when the database responds and `503` when it does not.

**Backups:** run `python3 scripts/backup.py backup /path/to/backups` daily from cron, and `python3 scripts/backup.py drill /path/to/backups` monthly. The drill restores the backup into a scratch copy and compares every table, so it proves the backup can actually be restored.

**Tests:** `python3 -m pytest tests` covers rate limits, size limits, double submits, pagination, error replies, sign-in in production mode, forged cookies, password sign-in and sign-out, per-account lockout, forwarded-address spoofing, CSV formula injection, object-level access, admin-only routes, a real 20-user concurrent booking race, and a full backup and restore.
