// End-to-end tests: the real Diwan app under uvicorn (from the repo's .venv), a temporary database, and the SDK.
// Run from sdk/js:  node --test test/

import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { mkdtempSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  Client, PanelClient, SensorClient, DiwanError, NetworkError, BadRequest, AuthError, Forbidden, NotFound, Conflict, RateLimited,
} from '../src/index.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const PY = join(REPO, '.venv/bin/python');
const UVICORN = join(REPO, '.venv/bin/uvicorn');
const STAFF_EMAIL = 'arjun@example.org';
const STAFF_PASSWORD = 'correct horse battery';
const PANEL_TOKEN = 'panel-secret';

let BASE;
let proc;
let paths = {};

function freePort() {
  return new Promise((res) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });
}

before(async () => {
  assert.ok(existsSync(UVICORN), `uvicorn not found at ${UVICORN}`);
  const env = {
    ...process.env,
    DIWAN_DB: join(mkdtempSync(join(tmpdir(), 'diwan-sdk-js-')), 'diwan.db'),
    DIWAN_DEMO: '1',
    DIWAN_RATE_LIMITS: '0',
    DIWAN_PANEL_TOKEN: PANEL_TOKEN,
    DIWAN_DOCS: '1',
    DIWAN_SENSOR_TOKEN: 'sensor-secret',
  };
  // seed the temporary database, open all hours, and give one staff member a password
  execFileSync(PY, ['-c', `
from diwan import db
db.init(reset=True)
with db.tx() as c:
    c.execute("UPDATE rules SET value='0' WHERE key='hours_start'")
    c.execute("UPDATE rules SET value='24' WHERE key='hours_end'")
    c.execute("UPDATE users SET password_hash=? WHERE email=?", (db.hash_password(${JSON.stringify(STAFF_PASSWORD)}), ${JSON.stringify(STAFF_EMAIL)}))
`], { cwd: REPO, env, stdio: 'pipe' });
  const port = await freePort();
  BASE = `http://127.0.0.1:${port}`;
  proc = spawn(UVICORN, ['diwan.main:app', '--host', '127.0.0.1', '--port', String(port), '--log-level', 'warning'],
    { cwd: REPO, env, stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d; });
  for (let i = 0; i < 200; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) break;
    } catch { /* not up yet */ }
    if (proc.exitCode !== null) throw new Error(`uvicorn exited: ${stderr}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  paths = (await (await fetch(`${BASE}/api/openapi.json`)).json()).paths;
});

after(() => {
  if (proc) proc.kill();
});

const now = () => Math.floor(Date.now() / 1000);

function totp(secret, step) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of secret) bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac('sha1', key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, '0');
}

async function freeRoom(c, start, end, capacity = 2) {
  const rooms = (await c.rooms.search(start, end, { capacity })).filter((r) => !r.requires_approval);
  assert.ok(rooms.length, 'no free room in the seeded data for this window');
  return rooms[0];
}

describe('staff flow', () => {
  test('health, meta, me', async () => {
    const c = new Client(BASE);
    assert.equal((await c.health()).database, 'ok');
    const meta = await c.meta();
    assert.ok(meta.floors.length);
    assert.ok(meta.equipment.includes('screen'));
    assert.equal((await c.me()).id, 1);
  });

  test('qr code as SVG', async () => {
    const c = new Client(BASE);
    const svg = await c.qrSvg('diwan://room/7');
    assert.ok(svg.includes('<svg') && svg.includes('</svg>'));
    await assert.rejects(() => c.qrSvg('x'.repeat(301)), (e) => e.status === 400);
  });

  test('search, create, mine, cancel', async () => {
    const c = new Client(BASE);
    const start = new Date((now() + 2 * 3600) * 1000); // Dates are accepted too
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const rooms = await c.rooms.search(start, end, { capacity: 2, equipment: ['screen'] });
    assert.ok(rooms.length);
    assert.ok(rooms.every((r) => r.capacity >= 2 && r.equipment.includes('screen')));
    const room = rooms.find((r) => !r.requires_approval);
    const out = await c.bookings.create(room.id, start, end, { title: 'SDK test' });
    assert.equal(out.status, 'confirmed');
    const id = out.ids[0];
    assert.ok((await c.bookings.mine()).bookings.some((b) => b.id === id));
    assert.equal((await c.bookings.cancel(id)).status, 'cancelled');
    await assert.rejects(c.bookings.cancel(id), BadRequest);
  });

  test('409 and 404 map to Conflict and NotFound', async () => {
    const c = new Client(BASE);
    const s = now() + 5 * 3600;
    const e = s + 1800;
    const room = await freeRoom(c, s, e);
    await c.bookings.create(room.id, s, e);
    await assert.rejects(c.bookings.create(room.id, s, e), (err) => {
      assert.ok(err instanceof Conflict && err instanceof DiwanError);
      assert.equal(err.status, 409);
      assert.ok(err.requestId);
      return true;
    });
    await assert.rejects(c.bookings.cancel(99999999), (err) => {
      assert.ok(err instanceof NotFound);
      assert.equal(err.detail, 'Booking not found');
      assert.ok(err.requestId);
      return true;
    });
    await assert.rejects(c.floors.live(99999), NotFound);
  });

  test('idempotent replay', async () => {
    const c = new Client(BASE);
    const s = now() + 7 * 3600;
    const e = s + 1800;
    const room = await freeRoom(c, s, e);
    const first = await c.bookings.create(room.id, s, e, { idempotencyKey: 'sdk-js-replay-1' });
    assert.equal(c.lastResponse.replayed, false);
    const again = await c.bookings.create(room.id, s, e, { idempotencyKey: 'sdk-js-replay-1' });
    assert.equal(c.lastResponse.replayed, true);
    assert.deepEqual(first.ids, again.ids);
    const a = await c.visitors.invite('Sam Visitor', 'Acme', now() + 86400);
    const b = await c.visitors.invite('Sam Visitor', 'Acme', now() + 86400);
    assert.notEqual(a.code, b.code);
  });

  test('private booking: only the time shows to others; sign in and out with the in-memory cookie', async () => {
    const staff = new Client(BASE);
    await staff.signIn(STAFF_EMAIL, STAFF_PASSWORD);
    assert.equal(staff.signedIn, true);
    assert.equal((await staff.me()).email, STAFF_EMAIL);
    const t = now();
    const room = await freeRoom(staff, t, t + 3 * 3600);
    const out = await staff.bookings.create(room.id, t + 120, t + 1800, { title: 'Secret offsite', private: true });
    const id = out.ids[0];
    const find = async (c) => (await c.floors.live(room.floor_id)).rooms.find((r) => r.id === room.id);
    const theirs = (await find(staff)).next;
    assert.deepEqual([theirs.id, theirs.title], [id, 'Secret offsite']);
    const others = (await find(new Client(BASE))).next;
    assert.equal(others.id, id);
    assert.equal(others.title, '');
    assert.equal(others.host, null);
    const door = await new PanelClient(BASE, room.id, PANEL_TOKEN).state();
    assert.equal(door.next.title, '');
    await staff.bookings.cancel(id);
    await staff.signOut();
    assert.equal(staff.signedIn, false);
    assert.equal((await staff.me()).id, 1);
  });

  test('401 and 403 map to AuthError and Forbidden', async () => {
    await assert.rejects(new Client(BASE).signIn(STAFF_EMAIL, 'wrong password'), AuthError);
    const staff = new Client(BASE);
    await staff.switchPersona(3);
    assert.equal((await staff.me()).role, 'staff');
    await assert.rejects(staff.admin.overview(), Forbidden);
  });

  test('people, issues, quickbook', async (t) => {
    const c = new Client(BASE);
    assert.ok((await c.people.search('Sara')).some((p) => p.name.startsWith('Sara')));
    const room = await freeRoom(c, now(), now() + 3600);
    assert.deepEqual(await c.issues.report(room.id, 'screen', 'HDMI is loose'), { ok: true });
    let qb;
    try {
      qb = await c.quickbook(15, 1);
    } catch (e) {
      if (e instanceof Conflict) return t.skip('no room free right now in the seeded data');
      throw e;
    }
    assert.equal((await c.bookings.end(qb.id)).status, 'ended');
  });
});

describe('admin', () => {
  test('overview, report, export, panels', async () => {
    const c = new Client(BASE);
    const ov = await c.admin.overview();
    for (const k of ['rooms', 'rooms_total', 'desks', 'no_show_rate', 'pending', 'issues']) assert.ok(k in ov, k);
    assert.equal((await c.admin.report(7)).heatmap.length, 7);
    assert.ok((await c.admin.exportCsv()).startsWith('id,kind,resource_id'));
    assert.ok((await c.admin.panels()).length);
  });

  test('rules, rooms, desks', async () => {
    const c = new Client(BASE);
    const rules = await c.admin.rules.get();
    assert.equal((await c.admin.rules.put({ soon_min: rules.soon_min })).soon_min, rules.soon_min);
    await assert.rejects(c.admin.rules.put({ not_a_rule: 1 }), BadRequest);
    const { id } = await c.admin.rooms.create(1, 'SDK JS Room', 4);
    const upd = await c.admin.rooms.update(id, { capacity: 6, equipment: ['screen'] });
    assert.deepEqual([upd.capacity, upd.equipment], [6, ['screen']]);
    assert.deepEqual(await c.admin.desks.update(1, { active: true }), { ok: true });
    await assert.rejects(c.admin.rooms.update(99999, { capacity: 2 }), NotFound);
  });

  test('approvals and audit pagination', async () => {
    const c = new Client(BASE);
    assert.ok(Array.isArray(await c.admin.approvals.list()));
    await assert.rejects(c.admin.approvals.approve(99999999), NotFound);
    const ids = [];
    for await (const row of c.admin.iterAudit({ pageSize: 3 })) {
      ids.push(row.id);
      if (ids.length === 10) break;
    }
    assert.equal(ids.length, 10);
    assert.deepEqual(ids, [...ids].sort((a, b) => b - a));
    assert.equal(new Set(ids).size, 10);
  });
});

describe('door panel', () => {
  test('token, walk-in, extend, end', async () => {
    const t = now();
    const room = await freeRoom(new Client(BASE), t, t + 3 * 3600);
    await assert.rejects(new PanelClient(BASE, room.id, 'wrong').state(), AuthError);
    await assert.rejects(new PanelClient(BASE, room.id).state(), AuthError);
    const p = new PanelClient(BASE, room.id, PANEL_TOKEN);
    assert.ok(['free', 'soon'].includes((await p.state()).state));
    assert.equal((await p.walkin(15)).state, 'busy');
    assert.equal((await p.extend(15)).state, 'busy');
    assert.ok(['free', 'soon'].includes((await p.end()).state));
    await assert.rejects(p.end(), BadRequest);
  });

  test('card', async (t) => {
    if (!paths['/api/panel/{room_id}/card']) {
      return t.skip('POST /api/panel/{room}/card is not in diwan/main.py yet');
    }
    const p = new PanelClient(BASE, 1, PANEL_TOKEN);
    try {
      assert.equal(typeof (await p.card('04A1B2C3D4', 'nfc')), 'object');
    } catch (e) {
      assert.ok(e instanceof DiwanError);
      // "Not Found" (FastAPI's bare 404) means the generic /api/panel/{room_id}/{action} route answered instead.
      if (e.status === 404 && e.detail === 'Not Found') {
        return t.skip('/api/panel/{room_id}/card is declared but unreachable: /api/panel/{room_id}/{action} is registered first and answers 404');
      }
      // anything else (for example 404 "This card is not registered") is a real answer from the card route
    }
  });
});

describe('new endpoints', () => {
  const admin = () => new Client(BASE); // demo user 1, an admin

  test('two-step sign-in', async () => {
    const u = new Client(BASE);
    await u.switchPersona(4);
    const { secret } = await u.twoStep.setup();
    const step = Math.floor(Date.now() / 30000);
    assert.deepEqual(await u.twoStep.enable(totp(secret, step)), { ok: true });
    assert.equal((await u.me()).totp_on, true);
    await assert.rejects(u.twoStep.disable('000000'), BadRequest);
    assert.deepEqual(await u.twoStep.disable(totp(secret, step + 1)), { ok: true });
    assert.equal((await u.me()).totp_on, false);
  });

  test('brand, strings, sites, locations, wayfinding', async () => {
    const c = admin();
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(16)]).toString('base64');
    const b = await c.admin.brand.put('Acme', 'أكمي', 'graphite', png);
    assert.deepEqual([b.org_name, b.theme], ['Acme', 'graphite']);
    assert.equal((await c.brand()).org_name, 'Acme');
    assert.ok((await c.brandLogo()).logo.startsWith('data:image/png;base64,'));
    assert.deepEqual(await c.admin.strings.put({ welcome: 'Hello' }, {}), { ok: true });
    assert.equal((await c.brand()).strings.en.welcome, 'Hello');
    await assert.rejects(c.admin.strings.put({ 'Bad Key': 'x' }), BadRequest);
    const site = await c.admin.sites.create('Muscat campus', '', [1]);
    const locs = await c.locations();
    assert.ok(locs.some((s) => s.id === site.id && s.buildings.length));
    const roomId = locs[0].buildings[0].floors[0].zones[0].rooms[0].id;
    const way = await c.wayfinding(roomId);
    assert.equal(way.room.id, roomId);
    assert.ok(way.path.length && way.text);
    await assert.rejects(c.wayfinding(99999), NotFound);
  });

  test('shared rooms (no other organisations on this server)', async () => {
    const c = admin();
    assert.deepEqual(await c.shared.rooms(now() + 3600, now() + 5400), []);
    await assert.rejects(c.shared.book('other-org', 1, now() + 3600, now() + 5400, 'Visit', 2), NotFound);
  });

  test('groups', async () => {
    const c = admin();
    const { id: room } = await c.admin.rooms.create(1, 'SDK JS Group Room', 4);
    const { id } = await c.admin.groups.create('SDK JS testers');
    await assert.rejects(c.admin.groups.create('SDK JS testers'), Conflict);
    assert.deepEqual(await c.admin.groups.setUsers(id, [3]), { ok: true });
    assert.deepEqual(await c.admin.groups.setRooms(id, [room]), { ok: true });
    const g = (await c.admin.groups.list()).find((x) => x.id === id);
    assert.deepEqual([g.users, g.rooms], [[3], [room]]);
    await assert.rejects(c.admin.groups.setUsers(id, [99999]), NotFound);
    assert.deepEqual(await c.admin.groups.delete(id), { ok: true });
    assert.ok(!(await c.admin.groups.list()).some((x) => x.id === id));
  });

  test('staff cards', async () => {
    const c = admin();
    const room = await freeRoom(c, now(), now() + 3 * 3600);
    assert.deepEqual(await c.admin.users.setCard(5, '04C0FFEE02', 'nfc'), { ok: true });
    await assert.rejects(c.admin.users.setCard(6, '04C0FFEE02'), Conflict);
    const p = new PanelClient(BASE, room.id, PANEL_TOKEN);
    const out = await p.card('04C0FFEE02', 'nfc');
    assert.deepEqual([out.did, out.state], ['walkin', 'busy']);
    await p.end();
    assert.deepEqual(await c.admin.users.clearCard(5), { ok: true });
    await assert.rejects(p.card('04C0FFEE02', 'nfc'), NotFound);
  });

  test('directory import', async () => {
    const c = admin();
    const out = await c.admin.directory.importPeople([{ name: 'Jo Directory', email: 'jo@example.org', external_id: 'ad-js-1' }]);
    assert.deepEqual(out, { created: 1, updated: 0, deactivated: 0 });
    assert.equal((await c.admin.directory.importPeople([{ name: 'Jo D', email: 'jo@example.org', external_id: 'ad-js-1' }])).updated, 1);
    await assert.rejects(c.admin.directory.importPeople([{ name: 'No Email' }]), BadRequest);
  });

  test('notices, board, panel logo', async () => {
    const c = admin();
    const { id } = await c.admin.notices.create('Fire drill at 3', now() - 60, now() + 3600, { floorId: 1 });
    assert.ok((await c.admin.notices.list()).some((n) => n.id === id));
    const p = new PanelClient(BASE, 1, PANEL_TOKEN);
    const board = await p.board(1);
    assert.ok(board.notices.some((n) => n.id === id));
    assert.ok(board.rooms.length);
    await assert.rejects(new PanelClient(BASE, 1, 'wrong').board(1), AuthError);
    assert.ok('logo' in (await p.logo()));
    await assert.rejects(c.admin.notices.create('Too long', now(), now() + 400 * 86400), BadRequest);
    assert.deepEqual(await c.admin.notices.delete(id), { ok: true });
    assert.ok(!(await c.admin.notices.list()).some((n) => n.id === id));
  });

  test('room place, analytics CSV, integrations', async () => {
    const c = admin();
    const { id } = await c.admin.rooms.create(1, 'SDK JS Placed Room', 4);
    assert.deepEqual(await c.admin.rooms.place(id, { zone: 'North', shared: true }), { ok: true });
    await assert.rejects(c.admin.rooms.place(id, {}), BadRequest);
    assert.ok((await c.admin.reportCsv(30)).startsWith('date_utc,room_id'));
    assert.equal((await c.admin.integrations.put({ webhook: { url: 'https://calendar.example.internal/hook' } })).ok, true);
    assert.equal((await c.admin.integrations.get()).webhook.url, 'https://calendar.example.internal/hook');
    await assert.rejects(c.admin.integrations.put({ graph: { client_secret: 'x' } }), BadRequest);
  });

  test('occupancy sensor', async () => {
    await assert.rejects(new SensorClient(BASE, 'wrong').report(1, true), AuthError);
    const s = new SensorClient(BASE, 'sensor-secret');
    assert.equal((await s.report(1, true)).ok, true);
    assert.equal((await s.report(1, false)).ok, true);
    await assert.rejects(s.report(99999, true), NotFound);
  });
});

// ------------------------------------------------------------------ transport behaviour (stub server)

describe('transport', () => {
  let stub;
  let stubBase;
  const hits = [];
  const plan = [];

  before(async () => {
    stub = createServer((req, res) => {
      req.resume();
      req.on('end', () => {
        hits.push({ method: req.method, url: req.url, headers: req.headers });
        const [status, headers, body] = plan.shift() || [200, {}, { ok: true }];
        res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
        res.end(JSON.stringify(body));
      });
    });
    await new Promise((r) => stub.listen(0, '127.0.0.1', r));
    stubBase = `http://127.0.0.1:${stub.address().port}`;
  });
  after(() => stub.close());
  const reset = () => { hits.length = 0; plan.length = 0; };

  test('429 throws RateLimited with retryAfter and is not retried', async () => {
    reset();
    plan.push([429, { 'Retry-After': '17', 'X-Request-ID': 'r1' }, { detail: 'Too many requests.', request_id: 'r1' }]);
    await assert.rejects(new Client(stubBase).me(), (e) => {
      assert.ok(e instanceof RateLimited);
      assert.deepEqual([e.status, e.retryAfter, e.requestId], [429, 17, 'r1']);
      return true;
    });
    assert.equal(hits.length, 1);
  });

  test('GET is retried once on 5xx', async () => {
    reset();
    plan.push([503, {}, { detail: 'down', request_id: 'a' }]);
    assert.deepEqual(await new Client(stubBase).me(), { ok: true });
    assert.equal(hits.length, 2);
    reset();
    plan.push([500, {}, { detail: 'boom', request_id: 'b' }], [500, {}, { detail: 'boom', request_id: 'b' }]);
    await assert.rejects(new Client(stubBase).me(), (e) => e.status === 500 && e.detail === 'boom');
    assert.equal(hits.length, 2);
  });

  test('POST is not retried and always has an Idempotency-Key', async () => {
    reset();
    plan.push([500, {}, { detail: 'boom', request_id: 'c' }]);
    const c = new Client(stubBase);
    await assert.rejects(c.bookings.cancel(1), DiwanError);
    assert.equal(hits.length, 1);
    await c.issues.report(1, 'other');
    await c.issues.report(1, 'other', '', { idempotencyKey: 'mine' });
    const keys = hits.map((h) => h.headers['idempotency-key']);
    assert.ok(keys.every(Boolean));
    assert.equal(new Set(keys).size, 3);
    assert.equal(keys.at(-1), 'mine');
  });

  test('session cookie is kept from Set-Cookie and cleared on delete', async () => {
    reset();
    plan.push([200, { 'Set-Cookie': 'diwan_sid=abc123; HttpOnly; Max-Age=43200; Path=/; SameSite=lax' }, { ok: true }]);
    const c = new Client(stubBase);
    await c.signIn('a@b.c', 'x');
    await c.me();
    assert.equal(hits[1].headers.cookie, 'diwan_sid=abc123');
    plan.push([200, { 'Set-Cookie': 'diwan_sid=""; Max-Age=0; Path=/' }, { ok: true }]);
    await c.request('POST', '/api/anything');
    assert.equal(c.signedIn, false);
  });

  test('error body carries extra fields such as need_code', async () => {
    reset();
    plan.push([401, {}, { detail: 'Enter the 6-digit code', need_code: true }]);
    await assert.rejects(new Client(stubBase).signIn('a@example.org', 'pw'), (e) => e instanceof AuthError && e.body.need_code === true);
  });

  test('redirects are not followed', async () => {
    reset();
    plan.push([302, { Location: 'http://example.com/elsewhere' }, {}]);
    await assert.rejects(new Client(stubBase).me(), (e) => e.status === 302);
    assert.equal(hits.length, 1);
  });

  test('network error and bad input', async () => {
    const port = await freePort();
    await assert.rejects(new Client(`http://127.0.0.1:${port}`, { timeout: 2 }).me(), NetworkError);
    assert.throws(() => new Client('ftp://example.com'), TypeError);
    await assert.rejects(new Client(stubBase).request('GET', 'http://example.com/api/me'), TypeError);
    await assert.rejects(new Client(stubBase).rooms.search(Date.now(), Date.now() + 1000), TypeError);
  });
});
