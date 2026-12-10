// Hand-written types for @diwan/sdk. Response shapes follow diwan/main.py; fields the server may add later
// are allowed through the index signatures.

export type Timestamp = number | Date; // unix seconds, or a Date

export interface ClientOptions {
  /** Seconds before a request is abandoned. Default 15. */
  timeout?: number;
  /** Extra headers sent with every request. */
  headers?: Record<string, string>;
  /** A fetch implementation, for example one with a custom TLS agent. Default: globalThis.fetch. */
  fetch?: typeof fetch;
}

export interface RequestOptions {
  params?: Record<string, string | number | boolean | null | undefined>;
  json?: unknown;
  headers?: Record<string, string>;
  idempotencyKey?: string;
}

export interface WriteOptions {
  idempotencyKey?: string;
}

export declare class DiwanResponse {
  readonly status: number;
  readonly headers: Headers;
  readonly text: string;
  readonly requestId: string | null;
  /** True when the server returned a stored result for a repeated Idempotency-Key. */
  readonly replayed: boolean;
  readonly data: any;
}

export declare class DiwanError extends Error {
  constructor(status: number, detail: string, requestId?: string | null);
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number;
  readonly detail: string;
  readonly requestId: string | null;
  /** The parsed JSON error body, for extra fields such as need_code. */
  readonly body: Record<string, unknown> | null;
}
export declare class NetworkError extends DiwanError { constructor(detail: string); }
export declare class BadRequest extends DiwanError {}
export declare class AuthError extends DiwanError {}
export declare class Forbidden extends DiwanError {}
export declare class NotFound extends DiwanError {}
export declare class Conflict extends DiwanError {}
export declare class RateLimited extends DiwanError {
  constructor(status: number, detail: string, requestId?: string | null, retryAfter?: number | null);
  /** Seconds to wait, from the Retry-After header, or null. */
  readonly retryAfter: number | null;
}

export declare function toTs(value: Timestamp): number;
export declare const VERSION: string;

// ------------------------------------------------------------------ shapes

export type Equipment = 'screen' | 'video' | 'whiteboard' | 'phone' | 'accessible' | 'projector';
export type RoomState = 'free' | 'soon' | 'checkin' | 'busy' | 'prep' | 'closed';
export type BookingStatus =
  | 'pending' | 'confirmed' | 'checked_in' | 'ended' | 'released' | 'cancelled' | 'rejected';
export type IssueKind = 'screen' | 'video' | 'cleaning' | 'temperature' | 'furniture' | 'other';

export interface Room {
  id: number; floor_id: number; name: string; name_ar: string; capacity: number;
  equipment: Equipment[]; requires_approval: number; active: number; panel_lang?: string;
  x: number; y: number; w: number; h: number;
  [k: string]: unknown;
}
export interface SearchRoom extends Room {
  floor: string; floor_ar: string; building_id: number; favourite: boolean; score: [number, number];
}
export interface Booking {
  id: number; kind: 'room' | 'desk'; resource_id: number; user_id: number; title: string;
  start: number; end: number; status: BookingStatus; attendees: number; private: number;
  [k: string]: unknown;
}
export interface CreateBookingResult {
  ids: number[]; skipped: { start: number; reason: string }[]; status: BookingStatus;
}
export interface MyBookings {
  bookings: (Booking & { place: string; place_ar: string; floor: string; floor_ar: string; services: string[] })[];
  stats: { total: number; no_shows: number }; now: number; window: number;
}
export interface Me {
  id: number; name: string; name_ar: string; email: string; role: 'staff' | 'manager' | 'admin';
  dept: string; favourites: number[]; demo: boolean; [k: string]: unknown;
}
export type Rules = Record<
  'checkin_window_min' | 'max_duration_min' | 'advance_days' | 'hours_start' | 'hours_end' | 'soon_min'
  | 'approval_capacity' | 'desk_checkin_required', number> & Record<string, number>;
export interface Meta {
  buildings: Record<string, unknown>[]; floors: Record<string, unknown>[];
  users?: { id: number; name: string; name_ar: string; role: string; dept: string }[];
  rules: Rules; equipment: Equipment[]; now: number;
}
export interface RoomLive extends Room {
  state: RoomState; current: Booking | null; next: Booking | null; free_until: number | null; available: boolean;
}
export interface FloorLive {
  floor: Record<string, unknown>; rooms: RoomLive[]; desks: Record<string, unknown>[]; now: number;
}
export interface PanelState {
  room: Room; state: RoomState; current: Booking | null; next: Booking | null; free_until: number | null;
  today: Booking[]; now: number; rules: Rules; tz: string; day: [number, number];
}
export interface AuditPage {
  rows: { id: number; ts: number; actor: string; action: string; entity: string; detail: string; prev_hash: string; hash: string }[];
  next_before: number | null;
  verify: unknown;
}
export type Ok = { ok: true };

// ------------------------------------------------------------------ groups

export interface CreateBookingOptions extends WriteOptions {
  kind?: 'room' | 'desk';
  title?: string;
  attendees?: number;
  services?: string[];
  repeat?: 'none' | 'daily' | 'weekly';
  count?: number;
  /** Rooms only. Panels, floor plans and the people finder show only the time to anyone but you. */
  private?: boolean;
  /** Servers with meeting PINs: 4 to 8 digits asked for at the door. */
  pin?: string;
}

declare class Rooms {
  search(start: Timestamp, end: Timestamp,
    opts?: { capacity?: number; equipment?: Iterable<Equipment | string>; building?: number }): Promise<SearchRoom[]>;
  toggleFavourite(roomId: number): Promise<{ favourites: number[] }>;
}
declare class Bookings {
  create(resourceId: number, start: Timestamp, end: Timestamp, opts?: CreateBookingOptions): Promise<CreateBookingResult>;
  mine(): Promise<MyBookings>;
  checkIn(id: number): Promise<Booking>;
  cancel(id: number): Promise<Booking>;
  extend(id: number, minutes?: number): Promise<Booking>;
  end(id: number): Promise<Booking>;
  checkInAt(kind: 'room' | 'desk', resourceId: number): Promise<Booking>;
}
declare class Floors {
  live(floorId: number, opts?: { at?: Timestamp; until?: Timestamp }): Promise<FloorLive>;
}
declare class People {
  search(q?: string, opts?: { limit?: number; offset?: number }): Promise<Record<string, unknown>[]>;
}
declare class Visitors {
  list(opts?: { limit?: number; offset?: number }): Promise<Record<string, unknown>[]>;
  invite(name: string, company: string, arrive: Timestamp, opts?: WriteOptions): Promise<{ code: string }>;
}
declare class Issues {
  report(roomId: number, kind: IssueKind, note?: string, opts?: WriteOptions): Promise<Ok>;
}
declare class TwoStep {
  setup(): Promise<{ secret: string; uri: string }>;
  enable(code: string): Promise<Ok>;
  disable(code: string): Promise<Ok>;
}
declare class Shared {
  rooms(start: Timestamp, end: Timestamp): Promise<(Record<string, unknown> & { organisation: string; id: number })[]>;
  book(organisation: string, roomId: number, start: Timestamp, end: Timestamp, title?: string, attendees?: number,
    opts?: WriteOptions): Promise<{ id: number; status: 'pending'; organisation: string }>;
}
export interface Brand { org_name: string; org_name_ar: string; theme: 'ivory' | 'graphite' | 'sage'; [k: string]: unknown }
export interface Strings { en: Record<string, string>; ar: Record<string, string> }
export interface Group { id: number; name: string; users: number[]; rooms: number[]; [k: string]: unknown }
export interface Notice {
  id: number; title: string; title_ar: string; body: string; body_ar: string; starts: number; ends: number;
  floor_id?: number | null; room_id?: number | null; [k: string]: unknown;
}
export interface DirectoryPerson {
  name: string; email: string; name_ar?: string; role?: 'staff' | 'manager' | 'admin'; dept?: string;
  external_id?: string; groups?: string[];
}

declare class Admin {
  readonly groups: {
    list(): Promise<Group[]>;
    create(name: string): Promise<{ id: number }>;
    delete(id: number): Promise<Ok>;
    setUsers(id: number, userIds: Iterable<number>): Promise<Ok>;
    setRooms(id: number, roomIds: Iterable<number>): Promise<Ok>;
  };
  readonly users: {
    setCard(userId: number, card: string, tech?: 'nfc' | 'rfid'): Promise<Ok>;
    clearCard(userId: number): Promise<Ok>;
  };
  readonly directory: {
    importPeople(people: Iterable<DirectoryPerson>, opts?: { deactivateMissing?: boolean }):
      Promise<{ created: number; updated: number; deactivated: number }>;
  };
  readonly notices: {
    list(): Promise<Notice[]>;
    create(title: string, starts: Timestamp, ends: Timestamp,
      opts?: { titleAr?: string; body?: string; bodyAr?: string; floorId?: number | null; roomId?: number | null }): Promise<{ id: number }>;
    delete(id: number): Promise<Ok>;
  };
  readonly brand: { put(orgName?: string, orgNameAr?: string, theme?: Brand['theme'], logo?: string): Promise<Brand> };
  readonly strings: { put(en?: Record<string, string>, ar?: Record<string, string>): Promise<Ok> };
  readonly sites: { create(name: string, nameAr?: string, buildingIds?: Iterable<number>): Promise<{ id: number }> };
  readonly integrations: {
    get(): Promise<{ enabled: string[]; webhook: Record<string, unknown>; graph: Record<string, unknown>; waiting: number; failed: Record<string, unknown>[] }>;
    put(settings: { webhook?: Record<string, unknown> | null; graph?: Record<string, unknown> | null }): Promise<{ ok: true; enabled: string[] }>;
  };
  reportCsv(days?: number): Promise<string>;
  readonly approvals: {
    list(): Promise<(Booking & { room: string; capacity: number; host: string; dept: string })[]>;
    decide(id: number, decision: 'approve' | 'reject'): Promise<Ok>;
    approve(id: number): Promise<Ok>;
    reject(id: number): Promise<Ok>;
  };
  readonly rules: { get(): Promise<Rules>; put(changes: Partial<Rules>): Promise<Rules> };
  readonly rooms: {
    create(floorId: number, name: string, capacity: number,
      opts?: { nameAr?: string; x?: number; y?: number; w?: number; h?: number }): Promise<{ id: number }>;
    update(roomId: number, fields: Partial<{
      name: string; name_ar: string; capacity: number; equipment: Equipment[]; x: number; y: number;
      w: number; h: number; requires_approval: boolean; active: boolean; panel_lang: 'en' | 'ar';
    }>): Promise<Room>;
    place(roomId: number, fields: { zone?: string | null; shared?: boolean | null }): Promise<Ok>;
  };
  readonly desks: { update(deskId: number, fields: Partial<{ x: number; y: number; active: boolean }>): Promise<Ok> };
  readonly issues: {
    list(opts?: { limit?: number; offset?: number }): Promise<Record<string, unknown>[]>;
    resolve(id: number): Promise<Ok>;
  };
  readonly visitors: { arrive(id: number): Promise<Ok> };
  overview(): Promise<Record<string, unknown>>;
  report(days?: number): Promise<{ rooms: Record<string, unknown>[]; heatmap: number[][]; days: number; hours: [number, number] }>;
  exportCsv(): Promise<string>;
  panels(): Promise<Record<string, unknown>[]>;
  audit(opts?: { limit?: number; before?: number }): Promise<AuditPage>;
  iterAudit(opts?: { pageSize?: number; before?: number }): AsyncGenerator<AuditPage['rows'][number], void, unknown>;
}

// ------------------------------------------------------------------ clients

export declare class Client {
  constructor(baseUrl: string, opts?: ClientOptions);
  readonly baseUrl: string;
  readonly lastResponse: DiwanResponse | null;
  readonly signedIn: boolean;
  readonly rooms: Rooms;
  readonly bookings: Bookings;
  readonly floors: Floors;
  readonly people: People;
  readonly visitors: Visitors;
  readonly issues: Issues;
  readonly admin: Admin;
  readonly twoStep: TwoStep;
  readonly shared: Shared;
  brand(): Promise<Brand & { strings: Strings }>;
  brandLogo(): Promise<{ logo: string | null; strings: Strings }>;
  /** A QR code for `data` (1 to 300 characters), as SVG text. */
  qrSvg(data: string): Promise<string>;
  locations(): Promise<Record<string, unknown>[]>;
  wayfinding(roomId: number): Promise<{
    room: Record<string, unknown>; floor: Record<string, unknown>; building: Record<string, unknown>;
    path: [number, number][]; text: string; text_ar: string;
  }>;
  request(method: string, path: string, opts?: RequestOptions): Promise<DiwanResponse>;
  signIn(email: string, password: string, code?: string): Promise<Ok>;
  signOut(): Promise<Ok>;
  switchPersona(userId: number): Promise<Ok>;
  setPreferences(prefs: { lang?: 'en' | 'ar'; numerals?: 'latn' | 'arab' }): Promise<Ok>;
  health(): Promise<Record<string, unknown>>;
  me(): Promise<Me>;
  meta(): Promise<Meta>;
  quickbook(minutes?: number, capacity?: number, opts?: WriteOptions): Promise<{ id: number; room: SearchRoom }>;
}

export declare class PanelClient {
  constructor(baseUrl: string, roomId: number, token?: string, opts?: Omit<ClientOptions, 'headers'>);
  readonly roomId: number;
  readonly lastResponse: DiwanResponse | null;
  state(): Promise<PanelState>;
  walkin(minutes?: number): Promise<PanelState>;
  checkin(pin?: string): Promise<PanelState>;
  extend(minutes?: number, pin?: string): Promise<PanelState>;
  end(pin?: string): Promise<PanelState>;
  card(cardHex: string, tech?: 'nfc' | 'rfid'): Promise<PanelState & { did: 'checkin' | 'walkin'; name: string; name_ar: string }>;
  logo(): Promise<{ logo: string | null; strings: Strings }>;
  board(floorId: number): Promise<{ floor: Record<string, unknown>; rooms: Record<string, unknown>[]; notices: Notice[]; brand: Brand; now: number }>;
}

export declare class SensorClient {
  constructor(baseUrl: string, token: string, opts?: Omit<ClientOptions, 'headers'>);
  readonly lastResponse: DiwanResponse | null;
  report(roomId: number, occupied: boolean): Promise<{ ok: true; did: 'checkin' | null }>;
}
