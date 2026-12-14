/* Preview mode, for a static host with no Diwan server behind it (scripts/build_static.py adds this file to each page).
   Every call to /api is answered in the browser from data recorded when the site was built: one recording for each
   quarter hour of a working day, moved to today's date. The door panel also keeps what you do on it (walk in, check in,
   extend, end early) for as long as the tab stays open. Elsewhere, saving is refused with a plain message.
   The real server never loads this file. */
(() => {
  const real = window.fetch.bind(window);
  const MUSCAT = 4 * 3600, DAY = 86400;
  const read = (u) => real(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error("preview data missing"))));
  const basep = read("/demo/base.json"), slots = {};
  const nowS = () => Math.floor(Date.now() / 1000);
  const mem = {
    get(k, d) { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* kept for this page only */ } },
  };
  // recorded times are moved by whole days, so the recording made for 10:15 reads as 10:15 today
  function shift(x, by, now) {
    if (Array.isArray(x)) return x.map((v) => shift(v, by, now));
    if (x && typeof x === "object") {
      const o = {};
      for (const k in x) o[k] = k === "now" && typeof x[k] === "number" ? now : shift(x[k], by, now);
      return o;
    }
    return typeof x === "number" && x > 1.2e9 && x < 3e9 ? x + by : x;
  }
  async function recorded(path, query) {
    const base = await basep, now = nowS();
    const today = Math.floor((now + MUSCAT) / DAY) * DAY - MUSCAT, i = Math.floor((now - today) / 900);
    const by = today - base.day;
    if (!slots[i]) slots[i] = read(`/demo/t/${i}.json`);
    const slot = await slots[i];
    for (const src of [slot, base.data]) for (const key of [path + query, path]) if (key in src) return shift(src[key], by, now);
    return undefined;
  }
  const reply = (body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: { "content-type": "application/json" } });
  const refuse = () => reply({ detail: document.documentElement.lang === "ar"
    ? "هذه نسخة للعرض. لا تُحفظ التغييرات هنا."
    : "This is a preview. Changes are not saved here." }, 403);

  // The door panel: what was done on this panel, laid over the recording.
  function panelView(d, id) {
    const all = mem.get("demo-panel", {}), o = all[id] || {}, now = nowS();
    d.today = d.today || [];
    let c = d.current;
    if (c && (o.ended || []).includes(c.id)) { d.today = d.today.filter((b) => b.id !== c.id); c = null; }
    if (c) {
      if (o.ext && o.ext[c.id]) c.end = o.ext[c.id];
      if ((o.checked || []).includes(c.id)) { c.status = "checked_in"; c.checked_in_at = c.checked_in_at || now; }
      if (c.status === "checked_in" && d.state === "checkin") d.state = "busy";
      d.today = d.today.map((b) => (b.id === c.id ? { ...b, end: c.end, status: c.status } : b));
    } else if (o.walk && now < o.walk.end && d.state !== "closed") {
      c = { id: -id, kind: "room", resource_id: id, user_id: 0, title: "Walk-in", start: o.walk.start, end: o.walk.end, status: "checked_in",
        attendees: 1, private: 0, source: "panel", checked_in_at: o.walk.start, host: o.walk.host, host_ar: o.walk.host_ar, pin_required: false };
      d.today = [...d.today, c].sort((a, b) => a.start - b.start);
    }
    if (c) { d.current = c; if (c.status === "checked_in") d.state = "busy"; d.free_until = null; }
    else if (d.current) {
      d.current = null;
      const soon = d.next && d.next.start - now <= ((d.rules && d.rules.soon_min) || 15) * 60;
      d.state = soon ? "soon" : "free"; d.free_until = d.next ? d.next.start : (d.day ? d.day[1] : null);
    }
    return d;
  }
  async function panelAct(id, action, q) {
    const d = panelView(await recorded(`/api/panel/${id}`, ""), id);
    const all = mem.get("demo-panel", {}), o = all[id] || (all[id] = {}), now = nowS(), c = d.current;
    const limit = d.next ? d.next.start : (d.day ? d.day[1] : now + DAY);
    const mins = Math.max(5, Math.min(240, Number(q.get("minutes")) || 30));
    if (action === "walkin") {
      if (c || d.state === "closed") return reply({ detail: "The room is not free" }, 409);
      const me = (await recorded("/api/me", "")) || {};
      o.walk = { start: now, end: Math.min(now + mins * 60, limit), host: me.name || "", host_ar: me.name_ar || "" };
    } else if (!c) return reply({ detail: "Nothing to change" }, 409);
    else if (action === "checkin") (o.checked = o.checked || []).push(c.id);
    else if (action === "extend") {
      const end = Math.min(c.end + mins * 60, limit);
      if (end <= c.end) return reply({ detail: "The next meeting starts then" }, 409);
      if (c.id < 0) o.walk.end = end; else (o.ext = o.ext || {})[c.id] = end;
    } else if (action === "end") { if (c.id < 0) delete o.walk; else (o.ended = o.ended || []).push(c.id); }
    mem.set("demo-panel", all);
    return reply(panelView(await recorded(`/api/panel/${id}`, ""), id));
  }

  // QR codes are pictures the server draws on request; the build drew one for each room and desk, so point at those.
  const qr = (v) => {
    if (typeof v !== "string" || !v.startsWith("/api/qr.svg")) return v;
    let m = null;
    try { v = decodeURIComponent(v); m = v.match(/\/c\/(room|desk)\/(\d+)/); } catch (e) { /* leave it as it is */ }
    const pg = v.match(/\/(app|panel)$/);
    if (pg) return `/demo/qr/${pg[1]}.svg`;
    return m ? `/demo/qr/${m[1]}-${m[2]}.svg` : v;
  };
  const srcProp = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"), setAttr = Element.prototype.setAttribute;
  Object.defineProperty(HTMLImageElement.prototype, "src", { ...srcProp, set(v) { srcProp.set.call(this, qr(v)); } });
  Element.prototype.setAttribute = function (k, v) { return setAttr.call(this, k, k === "src" && this.tagName === "IMG" ? qr(v) : v); };

  window.fetch = async (input, init) => {
    const u = new URL(typeof input === "string" ? input : input.url, location.origin);
    if (u.origin !== location.origin || !u.pathname.startsWith("/api/")) return real(input, init);
    const path = u.pathname, method = ((init && init.method) || "GET").toUpperCase();
    try {
      const pm = path.match(/^\/api\/panel\/(\d+)(?:\/(\w+))?$/);
      if (pm && method === "POST") return pm[2] === "issue" ? reply({ ok: true }) : panelAct(Number(pm[1]), pm[2], u.searchParams);
      if (path === "/api/me") {
        const me = { ...(await recorded(path, "")), ...mem.get("demo-me", {}) };
        if (method === "POST") {
          const b = JSON.parse((init && init.body) || "{}"), keep = mem.get("demo-me", {});
          for (const k of ["lang", "numerals"]) if (b[k]) keep[k] = me[k] = b[k];
          mem.set("demo-me", keep);
        }
        return reply(me);
      }
      if (path === "/api/signout") return reply({ ok: true });
      if (method !== "GET") return refuse();
      let d = await recorded(path, u.search);
      if (d === undefined) return reply({ detail: "Not in this preview" }, 404);
      if (pm) d = panelView(d, Number(pm[1]));
      if (path === "/api/server") {   // the recording is up to a quarter hour old; the page should read as running now
        const n = nowS();
        d.uptime = n - d.started; d.scheduler.last_run = n - (n % 30); d.scheduler.ok = true;
        d.devices.forEach((v, i) => { v.last = n - ((i * 7) % 50); });
        d.panels.forEach((p) => { if (p.online) p.last_seen = n - ((p.room_id * 5) % 40); });
      }
      const q = (u.searchParams.get("q") || "").trim().toLowerCase();
      if (path === "/api/people" && q && Array.isArray(d)) d = d.filter((p) => `${p.name} ${p.name_ar} ${p.dept}`.toLowerCase().includes(q));
      return reply(d);
    } catch (e) { return reply({ detail: "Preview data could not be read" }, 503); }
  };
})();
