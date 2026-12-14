/* Standalone demo: the door panel with no server and no network. Plain ES5, placed between core.js and panel.js in the
   bundle that goes inside the Delta app. It answers the calls the panel makes with a sample day kept on the panel itself
   (localStorage): one room, a meeting every two hours, walk-in, check-in, extend and end early all working.
   Nothing here is sent anywhere. It is for showing the panel where there is no Diwan server to reach. */
(function () {
  "use strict";
  var I = window.I, KEY = "diwan-standalone-v1", CLOCK = "diwan-standalone-clock";
  var MUSCAT = 4 * 3600, WINDOW = 600, SOON = 900;

  /* A panel with no battery clock starts at 1970 when it has no network. It then carries on from the last time it
     knew, or from the day this file was built, so the clock on the screen is at least in the right year. */
  var realNow = Date.now, built = __BUILT__, skew = 0;
  (function () {
    var saved = 0;
    try { saved = Number(localStorage.getItem(CLOCK)) || 0; } catch (e) { /* storage off */ }
    if (realNow() < built - 86400000) skew = Math.max(saved + 60000, built) - realNow();
    Date.now = function () { return realNow() + skew; };
    setInterval(function () { try { localStorage.setItem(CLOCK, String(Date.now())); } catch (e) { /* storage off */ } }, 30000);
  })();
  function now() { return Math.floor(Date.now() / 1000); }

  var ROOM = { id: 1, name: "Sur", name_ar: "صور", capacity: 4, equipment: ["screen", "whiteboard"], panel_lang: "en",
    floor: "Level 3", floor_ar: "الطابق ٣" };
  var NEARBY = [
    { id: 2, name: "Sohar", name_ar: "صحار", capacity: 8 },
    { id: 3, name: "Nizwa", name_ar: "نزوى", capacity: 12 }
  ];
  var SAMPLE = [
    ["Roadmap", "Omar Farouk", "عمر فاروق"],
    ["Interview", "Sara Haddad", "سارة حداد"],
    ["Design review", "Meera Iyer", "ميرا آير"],
    ["Weekly sync", "Khalid Al Balushi", "خالد البلوشي"]
  ];

  function dayStart(t) { return Math.floor((t + MUSCAT) / 86400) * 86400 - MUSCAT; }
  function load() {
    var d = null, t = now(), d0 = dayStart(t);
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* storage off or empty */ }
    if (!d || d.day !== d0) {
      // a new day: a 45 minute meeting at half past every even hour; the ones already over are marked ended
      d = { day: d0, next: 1, bookings: [] };
      for (var h = 0; h < 24; h += 2) {
        var s = SAMPLE[(h / 2) % SAMPLE.length], start = d0 + h * 3600 + 1800, end = start + 2700;
        d.bookings.push({ id: d.next++, title: s[0], host: s[1], host_ar: s[2], start: start, end: end,
          status: end <= t ? "ended" : start + WINDOW < t ? "released" : "confirmed", "private": false, pin_required: false });
      }
    }
    return d;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage off: the day lasts until the page reloads */ } mem = d; }
  var mem = null;
  function data() { var t = dayStart(now()); if (!mem || mem.day !== t) mem = load(); return mem; }

  function view() {
    var d = data(), t = now(), cur = null, next = null, changed = false, i, b;
    d.bookings.sort(function (a, c) { return a.start - c.start; });
    for (i = 0; i < d.bookings.length; i++) {
      b = d.bookings[i];
      if (b.status === "confirmed" && t > b.start + WINDOW) { b.status = "released"; changed = true; }   // nobody checked in
      if (b.status === "checked_in" && t >= b.end) { b.status = "ended"; changed = true; }
      if ((b.status === "confirmed" || b.status === "checked_in") && b.start <= t && t < b.end) cur = b;
      else if (b.status === "confirmed" && b.start > t && !next) next = b;
    }
    if (changed) save(d);
    var state = cur ? (cur.status === "checked_in" ? "busy" : "checkin") : (next && next.start - t <= SOON ? "soon" : "free");
    return {
      room: ROOM, state: state, current: cur, next: next, free_until: next ? next.start : null, notices: [],
      nearby: state === "busy" ? NEARBY : [], brand: { org_name: "", org_name_ar: "", theme: "sage", logo: false, v: 0 }, restricted: false,
      today: d.bookings.filter(function (x) { return x.status !== "released"; }),
      now: t, tz: "Asia/Muscat", day: [d.day, d.day + 86400],
      rules: { hours_start: 0, hours_end: 24, checkin_window_min: 10, soon_min: 15 }
    };
  }
  function fail(msg) { var e = new Error(msg); e.status = 400; throw e; }

  function act(roomId, what, q) {
    var d = data(), t = now(), v = view(), minutes = Number((/minutes=(\d+)/.exec(q) || [])[1]) || 15;
    if (roomId !== ROOM.id) { if (what === "walkin") return {}; fail("This panel shows one room."); }
    if (what === "walkin") {
      if (v.current) fail("The room is in use.");
      var end = t + minutes * 60;
      if (v.next && end > v.next.start) end = v.next.start;
      if (end - t < 300) fail("The next meeting starts too soon.");
      d.bookings.push({ id: d.next++, title: "Walk-in", host: "", host_ar: "", start: t, end: end, status: "checked_in", "private": false, pin_required: false });
    } else if (what === "checkin") {
      if (!v.current) fail("There is no meeting to check in to.");
      v.current.status = "checked_in";
    } else if (what === "extend") {
      if (!v.current) fail("There is no meeting to extend.");
      var to = v.current.end + minutes * 60;
      if (v.next && to > v.next.start) to = v.next.start;
      if (to <= v.current.end) fail("The room is booked right after this meeting.");
      v.current.end = to;
    } else if (what === "end") {
      if (!v.current) fail("There is no meeting to end.");
      v.current.end = t; v.current.status = "ended";
    } else if (what === "issue") {
      return {};
    } else fail("Not available in the standalone demo.");
    save(d);
    return view();
  }

  I.api = function (url, opts) {
    return new Promise(function (ok) {
      var path = url.split("?")[0], q = url.split("?")[1] || "", m;
      if (path === "/api/me") return ok({ id: 0, name: "", lang: "en", numerals: "latn", demo: false });
      if (path === "/api/meta") return ok({ buildings: [{ tz: "Asia/Muscat" }], strings: { en: {}, ar: {} } });
      if ((m = /^\/api\/panel\/(\d+)$/.exec(path))) return ok(view());
      if ((m = /^\/api\/panel\/(\d+)\/logo$/.exec(path))) return ok({ logo: null, strings: { en: {}, ar: {} } });
      if ((m = /^\/api\/panel\/(\d+)\/([a-z]+)$/.exec(path)) && opts && opts.method === "POST") return ok(act(Number(m[1]), m[2], q));
      ok({});
    });
  };
})();
