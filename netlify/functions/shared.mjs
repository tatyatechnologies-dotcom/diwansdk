// The browser preview on Netlify has no Diwan server behind it. This one small function lets its screens share what is
// done at a door panel (walk in, check in, extend, end), so a booking made on one device shows on the others and on the
// dashboard's Live screen. It keeps one small record for the current day and takes numbers only: no names, no free text.
// A real installation never uses this file; there the Diwan server and its database do this work.
import { getStore } from "@netlify/blobs";

const DAY = 86400, MUSCAT = 4 * 3600;
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const ids = (a) => (Array.isArray(a) ? a.filter((v) => int(v, -500, 1e7)).slice(-20) : []);
const json = (body, status) => new Response(JSON.stringify(body), {
  status: status || 200, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const store = getStore({ name: "preview", consistency: "strong" });
  const now = Math.floor(Date.now() / 1000), day = Math.floor((now + MUSCAT) / DAY);
  const ts = (v) => int(v, now - DAY, now + DAY);
  let s = await store.get("state", { type: "json" });
  if (!s || s.day !== day) s = { day, n: 0, panels: {}, events: [] };

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch (e) { return json({ detail: "Not understood" }, 400); }
    const o = b && b.o, ev = b && b.ev;
    if (!b || !int(b.room, 1, 500) || !o || typeof o !== "object") return json({ detail: "Not understood" }, 400);
    const keep = { checked: ids(o.checked), ended: ids(o.ended), ext: {} };
    if (o.walk && ts(o.walk.start) && ts(o.walk.end) && o.walk.end > o.walk.start && o.walk.end - o.walk.start <= 8 * 3600)
      keep.walk = { start: o.walk.start, end: o.walk.end };
    for (const k of Object.keys(o.ext || {}).slice(0, 20)) if (/^-?\d{1,8}$/.test(k) && ts(o.ext[k])) keep.ext[k] = o.ext[k];
    s.panels[b.room] = keep;
    if (ev && ["walkin", "checked_in", "extended", "ended"].includes(ev.what)) {
      s.events.push({ n: ++s.n, ts: now, room: b.room, what: ev.what, via: ev.via === "ipad_panel" ? "ipad_panel" : "panel",
        bid: int(ev.bid, -500, 1e7) ? ev.bid : 0, minutes: int(ev.minutes, 0, 240) ? ev.minutes : 0,
        start: ts(ev.start) ? ev.start : 0, end: ts(ev.end) ? ev.end : 0 });
      s.events = s.events.slice(-40);
    }
    await store.setJSON("state", s);
  } else if (req.method !== "GET") return json({ detail: "Not allowed" }, 405);

  return json({ now, panels: s.panels, events: s.events });
};

export const config = { path: "/shared/state" };
