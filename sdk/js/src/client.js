// Client for the Diwan booking API. See README.md for a walk-through.

import { Transport, toTs } from './transport.js';

const seg = (v) => encodeURIComponent(String(v));
const optTs = (v) => (v === undefined || v === null ? undefined : toTs(v));

class Group {
  /** @param {Transport} t */
  constructor(t) {
    this._t = t;
  }
  async _get(path, params) {
    return (await this._t.request('GET', path, { params })).data;
  }
  async _post(path, json, { params, idempotencyKey } = {}) {
    return (await this._t.request('POST', path, { json, params, idempotencyKey })).data;
  }
  async _put(path, json, { idempotencyKey } = {}) {
    return (await this._t.request('PUT', path, { json, idempotencyKey })).data;
  }
  async _delete(path) {
    return (await this._t.request('DELETE', path)).data;
  }
}

// ------------------------------------------------------------------ staff groups

class Rooms extends Group {
  /** Free rooms for [start, end), smallest that fits first, favourites before others. */
  async search(start, end, { capacity = 1, equipment = [], building } = {}) {
    return this._get('/api/rooms/search', {
      start: toTs(start), end: toTs(end), capacity, equipment: [...equipment].join(','), building,
    });
  }
  /** Add or remove a favourite room. */
  toggleFavourite(roomId) {
    return this._post(`/api/favourites/${seg(roomId)}`);
  }
}

class Bookings extends Group {
  /**
   * Book a room or desk. `private: true` (rooms only) shows only the time, never the title or host,
   * to anyone but you.
   */
  async create(resourceId, start, end, {
    kind = 'room', title = '', attendees = 1, services = [], repeat = 'none', count = 1,
    private: isPrivate = false, pin, idempotencyKey,
  } = {}) {
    const json = {
      kind, resource_id: resourceId, start: toTs(start), end: toTs(end), title, attendees,
      services: [...services], repeat, count, private: Boolean(isPrivate),
    };
    if (pin !== undefined && pin !== null) json.pin = pin; // servers with meeting PINs: 4 to 8 digits
    return this._post('/api/bookings', json, { idempotencyKey });
  }
  mine() {
    return this._get('/api/bookings/mine');
  }
  _act(id, action, minutes) {
    return this._post(`/api/bookings/${seg(id)}/${action}`, undefined,
      { params: minutes === undefined ? undefined : { minutes } });
  }
  checkIn(id) { return this._act(id, 'checkin'); }
  cancel(id) { return this._act(id, 'cancel'); }
  extend(id, minutes = 15) { return this._act(id, 'extend', minutes); }
  end(id) { return this._act(id, 'end'); }
  /** QR sticker check-in on a room or desk. */
  checkInAt(kind, resourceId) {
    return this._post(`/api/checkin/${seg(kind)}/${seg(resourceId)}`);
  }
}

class Floors extends Group {
  async live(floorId, { at, until } = {}) {
    return this._get(`/api/floors/${seg(floorId)}/live`, { at: optTs(at), until: optTs(until) });
  }
}

class People extends Group {
  search(q = '', { limit = 100, offset = 0 } = {}) {
    return this._get('/api/people', { q, limit, offset });
  }
}

class Visitors extends Group {
  list({ limit = 100, offset = 0 } = {}) {
    return this._get('/api/visitors', { limit, offset });
  }
  async invite(name, company, arrive, { idempotencyKey } = {}) {
    if (arrive === undefined || arrive === null) throw new TypeError('arrive is required (unix seconds or a Date)');
    return this._post('/api/visitors', { name, company: company || '', arrive: toTs(arrive) }, { idempotencyKey });
  }
}

class Issues extends Group {
  report(roomId, kind, note = '', { idempotencyKey } = {}) {
    return this._post('/api/issues', { room_id: roomId, kind, note }, { idempotencyKey });
  }
}

/** Two-step sign-in (TOTP) for the signed-in person. */
class TwoStep extends Group {
  /** Returns { secret, uri }; show the otpauth:// uri as a QR code in an authenticator app. */
  setup() { return this._post('/api/me/2fa/setup'); }
  enable(code) { return this._post('/api/me/2fa/enable', { code }); }
  disable(code) { return this._post('/api/me/2fa/disable', { code }); }
}

/** Rooms other organisations on the same server share (servers with DIWAN_TENANTS only). */
class Shared extends Group {
  async rooms(start, end) { return this._get('/api/shared/rooms', { start: toTs(start), end: toTs(end) }); }
  /** Always goes to the other organisation for approval. */
  async book(organisation, roomId, start, end, title = '', attendees = 1, { idempotencyKey } = {}) {
    return this._post('/api/shared/bookings', {
      organisation, room_id: roomId, start: toTs(start), end: toTs(end), title, attendees,
    }, { idempotencyKey });
  }
}

// ------------------------------------------------------------------ admin groups

class Approvals extends Group {
  list() { return this._get('/api/admin/approvals'); }
  decide(id, decision) { return this._post(`/api/admin/approvals/${seg(id)}/${seg(decision)}`); }
  approve(id) { return this.decide(id, 'approve'); }
  reject(id) { return this.decide(id, 'reject'); }
}

class Rules extends Group {
  get() { return this._get('/api/admin/rules'); }
  put(changes) { return this._put('/api/admin/rules', { ...changes }); }
}

class AdminRooms extends Group {
  create(floorId, name, capacity, { nameAr = '', x = 400, y = 400, w = 140, h = 110 } = {}) {
    return this._post('/api/admin/rooms', { floor_id: floorId, name, name_ar: nameAr, capacity, x, y, w, h });
  }
  /** Fields use the server's names: name, name_ar, capacity, equipment, x, y, w, h, requires_approval, active, panel_lang. */
  update(roomId, fields) { return this._put(`/api/admin/rooms/${seg(roomId)}`, fields); }
  /** Set the zone, and whether other organisations may ask for the room. Leave a field out to keep it. */
  place(roomId, { zone, shared } = {}) {
    const json = {};
    if (zone !== undefined && zone !== null) json.zone = zone;
    if (shared !== undefined && shared !== null) json.shared = shared;
    return this._put(`/api/admin/rooms/${seg(roomId)}/place`, json);
  }
}

class AdminDesks extends Group {
  /** Fields: x, y, active. */
  update(deskId, fields) { return this._put(`/api/admin/desks/${seg(deskId)}`, fields); }
}

class AdminIssues extends Group {
  list({ limit = 200, offset = 0 } = {}) { return this._get('/api/admin/issues', { limit, offset }); }
  resolve(id) { return this._post(`/api/admin/issues/${seg(id)}/resolve`); }
}

class AdminVisitors extends Group {
  arrive(id) { return this._post(`/api/admin/visitors/${seg(id)}/arrive`); }
}

/** A room linked to groups can only be booked by their members. */
class AdminGroups extends Group {
  list() { return this._get('/api/admin/groups'); }
  create(name) { return this._post('/api/admin/groups', { name }); }
  delete(id) { return this._delete(`/api/admin/groups/${seg(id)}`); }
  /** Replaces the group's members. */
  setUsers(id, userIds) { return this._put(`/api/admin/groups/${seg(id)}/users`, { ids: [...userIds] }); }
  /** Replaces the rooms limited to this group. */
  setRooms(id, roomIds) { return this._put(`/api/admin/groups/${seg(id)}/rooms`, { ids: [...roomIds] }); }
}

class AdminUsers extends Group {
  /** Register a staff card (hex ID; tech 'nfc' or 'rfid'). The server keeps only a keyed hash. */
  setCard(userId, card, tech = 'nfc') { return this._put(`/api/admin/users/${seg(userId)}/card`, { card, tech }); }
  clearCard(userId) { return this._delete(`/api/admin/users/${seg(userId)}/card`); }
}

class AdminDirectory extends Group {
  /** Each person: name, email, and optionally name_ar, role, dept, external_id, groups. */
  importPeople(people, { deactivateMissing = false } = {}) {
    return this._post('/api/admin/directory/import', { people: [...people], deactivate_missing: Boolean(deactivateMissing) });
  }
}

class AdminNotices extends Group {
  list() { return this._get('/api/admin/notices'); }
  /** A notice for door panels and lobby boards, for up to one year. */
  async create(title, starts, ends, { titleAr = '', body = '', bodyAr = '', floorId = null, roomId = null } = {}) {
    return this._post('/api/admin/notices', {
      title, title_ar: titleAr, body, body_ar: bodyAr, starts: toTs(starts), ends: toTs(ends),
      floor_id: floorId, room_id: roomId,
    });
  }
  delete(id) { return this._delete(`/api/admin/notices/${seg(id)}`); }
}

class AdminBrand extends Group {
  /** theme: 'ivory', 'graphite' or 'sage'. logo: base64 PNG, JPEG or WebP; '' removes it; leave it out to keep it. */
  put(orgName = '', orgNameAr = '', theme = 'sage', logo) {
    const json = { org_name: orgName, org_name_ar: orgNameAr, theme };
    if (logo !== undefined && logo !== null) json.logo = logo;
    return this._put('/api/admin/brand', json);
  }
}

class AdminStrings extends Group {
  /** Replace the custom wording. Keys are lowercase words with underscores. */
  put(en = {}, ar = {}) { return this._put('/api/admin/strings', { en, ar }); }
}

class AdminSites extends Group {
  create(name, nameAr = '', buildingIds = []) {
    return this._post('/api/admin/sites', { name, name_ar: nameAr, building_ids: [...buildingIds] });
  }
}

class AdminIntegrations extends Group {
  get() { return this._get('/api/admin/integrations'); }
  /** Calendar connector settings. Secrets belong in the server environment. */
  put({ webhook = null, graph = null } = {}) { return this._put('/api/admin/integrations', { webhook, graph }); }
}

class Admin extends Group {
  constructor(t) {
    super(t);
    this.approvals = new Approvals(t);
    this.rules = new Rules(t);
    this.rooms = new AdminRooms(t);
    this.desks = new AdminDesks(t);
    this.issues = new AdminIssues(t);
    this.visitors = new AdminVisitors(t);
    this.groups = new AdminGroups(t);
    this.users = new AdminUsers(t);
    this.directory = new AdminDirectory(t);
    this.notices = new AdminNotices(t);
    this.brand = new AdminBrand(t);
    this.strings = new AdminStrings(t);
    this.sites = new AdminSites(t);
    this.integrations = new AdminIntegrations(t);
  }
  overview() { return this._get('/api/admin/overview'); }
  report(days = 14) { return this._get('/api/admin/report', { days }); }
  async exportCsv() { return (await this._t.request('GET', '/api/admin/export.csv')).text; }
  /** Per room, per day analytics as CSV text (1 to 366 days). */
  async reportCsv(days = 30) { return (await this._t.request('GET', '/api/admin/report.csv', { params: { days } })).text; }
  panels() { return this._get('/api/admin/panels'); }
  /** One page of the audit log, newest first. */
  audit({ limit = 200, before } = {}) { return this._get('/api/admin/audit', { limit, before }); }
  /** Every audit row, newest first, fetching pages as you go: `for await (const row of c.admin.iterAudit())`. */
  async *iterAudit({ pageSize = 200, before } = {}) {
    for (;;) {
      const page = await this.audit({ limit: pageSize, before });
      yield* page.rows;
      before = page.next_before;
      if (before === null || before === undefined) return;
    }
  }
}

// ------------------------------------------------------------------ the client

export class Client {
  /**
   * Talks to one Diwan server, and only that server.
   * @param {string} baseUrl
   * @param {{timeout?: number, headers?: Record<string,string>, fetch?: typeof fetch}} [opts]
   */
  constructor(baseUrl, opts = {}) {
    this._t = new Transport(baseUrl, opts);
    this.rooms = new Rooms(this._t);
    this.bookings = new Bookings(this._t);
    this.floors = new Floors(this._t);
    this.people = new People(this._t);
    this.visitors = new Visitors(this._t);
    this.issues = new Issues(this._t);
    this.admin = new Admin(this._t);
    this.twoStep = new TwoStep(this._t);
    this.shared = new Shared(this._t);
  }

  get baseUrl() { return this._t.baseUrl; }
  /** The most recent reply: status, headers, requestId, replayed. */
  get lastResponse() { return this._t.lastResponse; }
  /** True when this client holds a session cookie in memory (Node). In a browser the browser holds it. */
  get signedIn() { return this._t.sessionToken !== null; }

  /** Low-level call for anything the SDK has no method for. */
  request(method, path, opts) { return this._t.request(method, path, opts); }

  /** With two-step sign-in on, pass the 6-digit code; without it the AuthError has body.need_code === true. */
  async signIn(email, password, code) {
    const json = { email, password };
    if (code !== undefined && code !== null) json.code = code;
    return (await this._t.request('POST', '/api/signin', { json })).data;
  }
  async signOut() {
    try {
      return (await this._t.request('POST', '/api/signout')).data;
    } finally {
      this._t.clearCookies();
    }
  }
  /** Demo servers only (DIWAN_DEMO=1): act as another seeded person. */
  async switchPersona(userId) {
    return (await this._t.request('POST', '/api/me', { json: { uid: userId } })).data;
  }
  async setPreferences({ lang, numerals } = {}) {
    const json = {};
    if (lang) json.lang = lang;
    if (numerals) json.numerals = numerals;
    return (await this._t.request('POST', '/api/me', { json })).data;
  }
  async health() { return (await this._t.request('GET', '/api/health')).data; }
  async me() { return (await this._t.request('GET', '/api/me')).data; }
  async meta() { return (await this._t.request('GET', '/api/meta')).data; }
  async brand() { return (await this._t.request('GET', '/api/brand')).data; }
  async brandLogo() { return (await this._t.request('GET', '/api/brand/logo')).data; }
  /** A QR code for `data` (1 to 300 characters), as SVG text ready to save or put in a page. */
  async qrSvg(data) { return (await this._t.request('GET', '/api/qr.svg', { params: { data } })).data; }
  /** Site, building, floor, zone and room, as a tree. */
  async locations() { return (await this._t.request('GET', '/api/locations')).data; }
  /** A route from the entrance to the room, with directions in English and Arabic. */
  async wayfinding(roomId) { return (await this._t.request('GET', `/api/wayfinding/room/${seg(roomId)}`)).data; }
  /** Book the smallest free room that fits, starting now, already checked in. */
  async quickbook(minutes = 30, capacity = 1, { idempotencyKey } = {}) {
    return (await this._t.request('POST', '/api/quickbook', { params: { minutes, capacity }, idempotencyKey })).data;
  }
}
