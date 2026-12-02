// Client for an occupancy sensor, or the building system that reads one. Uses the X-Sensor-Token header.

import { Transport } from './transport.js';

export class SensorClient {
  /**
   * @param {string} baseUrl
   * @param {string} token
   * @param {{timeout?: number, fetch?: typeof fetch}} [opts]
   */
  constructor(baseUrl, token, opts = {}) {
    this._t = new Transport(baseUrl, { ...opts, headers: { 'X-Sensor-Token': token }, cookies: false });
  }

  get lastResponse() { return this._t.lastResponse; }

  /** Say whether the room is occupied now. Returns { ok, did } where did is 'checkin' or null. */
  async report(roomId, occupied) {
    return (await this._t.request('POST', `/api/sensors/${encodeURIComponent(String(roomId))}`,
      { json: { occupied: Boolean(occupied) } })).data;
  }
}
