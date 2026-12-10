# @diwan/sdk (JavaScript)

JavaScript client for the Diwan booking API. Plain ES modules with JSDoc and a hand-written `index.d.ts`. No dependencies, no telemetry. Works in Node 18 or newer (global `fetch`) and in browsers. It talks only to the base URL you give it. See `../README.md` for sign-in, panels, errors, idempotency and rate limits in more detail.

## Install

```bash
npm install ./sdk/js
```

or import `sdk/js/src/index.js` directly.

## Quick start

```js
import { Client, Conflict } from '@diwan/sdk';

const c = new Client('https://diwan.example.internal', { timeout: 15 });
await c.signIn('name@example.org', 'password');

const start = new Date(Date.now() + 3600e3); // rooms book only inside working hours (7 to 22 by default)
const end = new Date(start.getTime() + 30 * 60e3);
const rooms = await c.rooms.search(start, end, { capacity: 4, equipment: ['screen'] });
try {
  await c.bookings.create(rooms[0].id, start, end, { title: '1:1', private: true });
} catch (e) {
  if (e instanceof Conflict) console.log('Taken:', e.detail, e.requestId);
  else throw e;
}
```

Timestamps are unix seconds or `Date` objects. A number that looks like milliseconds (`Date.now()`) is refused with a `TypeError` so it cannot book a time thousands of years away.

`timeout` is in seconds (default 15). To trust your own CA in Node, start Node with `NODE_EXTRA_CA_CERTS=/path/to/ca.pem`, or pass your own `fetch` in the options.

## Cookies

In Node, cookies are not automatic. The client reads `diwan_sid` from the `Set-Cookie` header after `signIn`, keeps it in memory for the life of the `Client` object and sends it back on each request. `signOut()` forgets it. `client.signedIn` tells you whether it holds one. In a browser the browser keeps the HttpOnly cookie; the page must be served from the Diwan server itself (the server sends no CORS headers).

## Methods

The same as the Python SDK, in camelCase, with options objects for optional arguments:

```js
c.me(); c.meta(); c.health();
c.signIn(email, password, code); c.signOut(); c.switchPersona(3); c.setPreferences({ lang: 'ar' });
c.rooms.search(start, end, { capacity, equipment, building }); c.rooms.toggleFavourite(roomId);
c.bookings.create(resourceId, start, end, { kind, title, attendees, services, repeat, count, private, idempotencyKey });
c.bookings.mine(); c.bookings.checkIn(id); c.bookings.cancel(id); c.bookings.extend(id, 15); c.bookings.end(id);
c.bookings.checkInAt('room', roomId);
c.quickbook(30, 2);
c.floors.live(floorId, { at, until });
c.people.search('sara', { limit, offset });
c.visitors.list(); c.visitors.invite(name, company, arrive);
c.issues.report(roomId, 'screen', 'HDMI is loose');
c.admin.overview(); c.admin.report(14); c.admin.exportCsv(); c.admin.panels();
c.admin.approvals.list(); c.admin.approvals.decide(id, 'approve');
c.admin.rules.get(); c.admin.rules.put({ soon_min: 10 });
c.admin.rooms.create(floorId, name, capacity); c.admin.rooms.update(id, { capacity: 8 });
c.admin.desks.update(id, { active: false });
c.admin.issues.list(); c.admin.issues.resolve(id); c.admin.visitors.arrive(id);
c.admin.audit({ limit, before });
for await (const row of c.admin.iterAudit({ pageSize: 500 })) console.log(row.id, row.action);
c.twoStep.setup(); c.twoStep.enable(code); c.twoStep.disable(code);
c.brand(); c.brandLogo(); c.locations(); c.wayfinding(roomId);
c.qrSvg(data);                       // a QR code as SVG text
c.shared.rooms(start, end); c.shared.book(organisation, roomId, start, end, title, attendees);
c.admin.groups.list(); c.admin.groups.create(name); c.admin.groups.delete(id);
c.admin.groups.setUsers(id, [3, 4]); c.admin.groups.setRooms(id, [7]);
c.admin.users.setCard(userId, '04A1B2C3', 'nfc'); c.admin.users.clearCard(userId);
c.admin.directory.importPeople(people, { deactivateMissing: false });
c.admin.notices.list(); c.admin.notices.create(title, starts, ends, { floorId }); c.admin.notices.delete(id);
c.admin.brand.put(orgName, orgNameAr, 'sage', logoBase64); c.admin.strings.put(en, ar);
c.admin.sites.create(name, nameAr, buildingIds); c.admin.rooms.place(roomId, { zone, shared });
c.admin.reportCsv(30);
c.admin.integrations.get(); c.admin.integrations.put({ webhook, graph });
c.request('GET', '/api/anything', { params, json, idempotencyKey });
```

## Door panel

```js
import { PanelClient } from '@diwan/sdk';
const p = new PanelClient('https://diwan.example.internal', 4, 'panel-token');
await p.state(); await p.walkin(30); await p.checkin(); await p.extend(15); await p.end();
await p.card('04A1B2C3D4', 'nfc'); await p.logo(); await p.board(1);
```

## Occupancy sensor

```js
import { SensorClient } from '@diwan/sdk';
await new SensorClient('https://diwan.example.internal', 'sensor-token').report(4, true);
```

## Errors

`DiwanError` (`status`, `detail`, `requestId`, `body`) and its subclasses `BadRequest` (400, 422), `AuthError` (401), `Forbidden` (403), `NotFound` (404), `Conflict` (409), `RateLimited` (429, with `retryAfter`) and `NetworkError` (could not connect or timed out). `client.lastResponse` holds the last reply's status, headers, `requestId` and `replayed` flag.

## Tests

```bash
cd sdk/js && node --test test/*.test.js
```

The test starts the real app from the repo's `.venv` (`.venv/bin/uvicorn diwan.main:app`) against a temporary database.
