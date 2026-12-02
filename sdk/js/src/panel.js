// Client for a door panel: a device fixed to one room, identified by the X-Panel-Token header.

import { Transport } from './transport.js';

export class PanelClient {
  /**
   * @param {string} baseUrl
   * @param {number} roomId
   * @param {string} [token]
   * @param {{timeout?: number, fetch?: typeof fetch}} [opts]
   */
  constructor(baseUrl, roomId, token, opts = {}) {
    const headers = token ? { 'X-Panel-Token': token } : {};
    this._t = new Transport(baseUrl, { ...opts, headers, cookies: false });
    this.roomId = roomId;
    this._base = `/api/panel/${encodeURIComponent(String(roomId))}`;
  }

  get lastResponse() { return this._t.lastResponse; }

  /** The room's state, current and next meeting, and today's schedule. Private meetings show only times. */
  async state() { return (await this._t.request('GET', this._base)).data; }

  async _action(action, minutes, json, pin) {
    const params = { minutes, pin };
    return (await this._t.request('POST', `${this._base}/${action}`, { params, json })).data;
  }

  walkin(minutes = 30) { return this._action('walkin', minutes); }
  // pin: only for servers with meeting PINs, when the current meeting was booked with one
  checkin(pin) { return this._action('checkin', undefined, undefined, pin); }
  extend(minutes = 30, pin) { return this._action('extend', minutes, undefined, pin); }
  end(pin) { return this._action('end', undefined, undefined, pin); }
  /** A staff card held to the panel: checks that person in, or books the free room for 30 minutes. tech: 'nfc' or 'rfid'. */
  card(cardHex, tech = 'nfc') { return this._action('card', undefined, { card: cardHex, tech }); }
  async logo() { return (await this._t.request('GET', `${this._base}/logo`)).data; }
  /** What a lobby screen shows for a floor (same token). Private meetings show only their times. */
  async board(floorId) { return (await this._t.request('GET', `/api/board/${encodeURIComponent(String(floorId))}`)).data; }
}
