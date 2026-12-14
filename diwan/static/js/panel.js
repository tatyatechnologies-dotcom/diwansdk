/* Door panel. Polls every 2 s; if the network drops it keeps the last known state, dims it and says when. */
(async function () {
  "use strict";
  const roomId = Number(document.getElementById("pn").dataset.room);
  await I.boot();
  const { h, t, api } = I;
  const $ = (id) => document.getElementById(id);
  let last = null, lastOk = 0, langSet = false, brandV = null, noticeAt = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let touch = null, focusId = null;
  $("pn").addEventListener("pointerdown", (e) => { touch = { x: e.clientX, y: e.clientY, at: Date.now() }; });
  window.diwanRefresh = () => { wake(); poll(); };

  /* Screen saver. After IDLE seconds with no touch the panel shows the calm scene; the first tap only wakes it.
     ?idle=seconds changes the wait (0 turns it off); ?ambient=1 opens it at once for a preview. */
  const qs = new URLSearchParams(location.search);
  const IDLE = qs.has("idle") ? Number(qs.get("idle")) : 40;
  /* ?demo=1: a swipe left or right with two fingers shows the panel in the next colour: burgundy (in use), green (free),
     gold (next meeting soon). It is for showing the colours to people and changes the look only: the real state comes
     back after 30 seconds, the action buttons are hidden meanwhile, and the light ring and the server are told nothing.
     One finger keeps its usual meaning, so nobody changes the colour by accident. */
  const DEMO = qs.get("demo") === "1", ORDER = ["busy", "free", "soon"];
  let preview = null, previewTimer = 0;
  const shown = (d) => (preview ? Object.assign({}, d, { state: preview }) : d);
  function step(dir) {
    const real = last ? last.state : "free", at = ORDER.indexOf(preview || real);
    // from a state outside the three (closed, waiting for check-in) the first swipe lands on the first or the last of them
    const next = at < 0 ? ORDER[dir > 0 ? 0 : ORDER.length - 1] : ORDER[(at + dir + ORDER.length) % ORDER.length];
    preview = next === real ? null : next;
    clearTimeout(previewTimer);
    if (preview) previewTimer = setTimeout(() => { preview = null; if (last) render(last, false); }, 30000);
    if (last) render(last, false);
  }
  // The photograph behind the panel: ?scene=ridge or ?scene=room holds one picture, ?scene=0 gives the flat colour.
  // With no ?scene the picture changes every 10 seconds (?every=seconds), going round Omani forts and Omani land in turn.
  const SCENE = qs.get("scene") === "0" ? "" : (qs.get("scene") === "room" ? "room" : qs.get("scene") === "ridge" ? "ridge" : "tour");
  if (SCENE === "tour") {
    const TOUR = [1, 2, 3, 4, 5, 6, 8, 7].map((n) => `/static/img/place-${n}.webp`), EVERY = Math.max(3, Number(qs.get("every")) || 10);
    let at = Math.floor(Date.now() / (EVERY * 1000)) % TOUR.length;
    const show = () => { $("pn").style.setProperty("--scene-img", `url("${TOUR[at]}")`); new Image().src = TOUR[(at + 1) % TOUR.length]; };
    $("pn").classList.add("scene"); show();
    // the next picture is fetched ahead and decoded before the swap, so it fades in whole
    setInterval(() => { at = (at + 1) % TOUR.length; const im = new Image(); im.onload = im.onerror = show; im.src = TOUR[at]; }, EVERY * 1000);
  } else if (SCENE) { $("pn").classList.add("scene"); $("pn").style.setProperty("--scene-img", `url("/static/img/scene-${SCENE}.webp")`); }
  let lastTouch = Date.now(), asleep = false, entered = false;
  function sleep() {
    if (asleep || document.querySelector(".pn-sheet")) return;
    asleep = true; $("pn").classList.add("asleep"); $("pn-amb").setAttribute("aria-hidden", "false");
    if (last) ambient(last, false);
  }
  function wake() {
    lastTouch = Date.now();
    if (!asleep) return;
    doors();
    asleep = false; $("pn").classList.remove("asleep"); $("pn-amb").setAttribute("aria-hidden", "true");
  }
  // The land behind the door changes on every entrance: eight places in Oman, forts and landscapes, go round in turn, and the next one is fetched ahead so it never pops in.
  const SCENES = 8;
  let scene = 0;
  try { scene = Number(localStorage.getItem("pn-scene")) || 0; } catch (e) { /* storage may be off */ }
  scene = scene % SCENES || Math.floor(Math.random() * SCENES);
  const sceneUrl = (n) => `/static/img/place-${(n % SCENES) + 1}.webp`;
  new Image().src = sceneUrl(scene);
  // The doorway: a door of light stands in the land. It is dark at first, then shows a tunnel of light in the room's colour.
  // The view moves through it, and the panel's parts come out of the far end of the tunnel one after another.
  function doors() {
    if (calm || document.querySelector(".pn-gate")) return false;
    const pn = $("pn"), land = h("div", { class: "land" });
    land.style.backgroundImage = `url(${sceneUrl(scene)})`;
    scene = (scene + 1) % SCENES; new Image().src = sceneUrl(scene);
    try { localStorage.setItem("pn-scene", String(scene)); } catch (e) { /* storage may be off */ }
    // the doorway is cut out of the land, so what shows through it is the room itself
    const W = pn.clientWidth, H = pn.clientHeight, u = innerHeight / 100, cx = W / 2, cy = H * 0.53;
    const w = 20 * u, hh = 34 * u, r = 2 * u, x = cx - w / 2, y = cy - hh / 2;
    land.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${hh - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - hh}a${r} ${r} 0 0 1 ${r} ${-r}Z")`;
    const stage = h("div", { class: "pn-gate", "aria-hidden": "true" },
      h("div", { class: "view" }, land, h("i", { class: "pool" }), h("div", { class: "door" })));
    // the tunnel behind the opening: frames of light that keep coming from its far end
    const room = h("i", { class: "pn-void", style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` });
    for (let i = 0; i < 7; i++) room.append(h("b", { style: `--i:${i}` }));
    // each part of the panel starts small at the far end of the tunnel and grows out of it, a beat after the one before
    const parts = [".pn-top", "#pn-state", "#pn-room", "#pn-detail", "#pn-count", "#pn-meet", "#pn-nearby", "#pn-actions", ".pn-side"]
      .map((q) => pn.querySelector(q)).filter((el) => el && !el.hidden && el.offsetParent);
    parts.forEach((el, i) => {
      let ox = 0, oy = 0;
      for (let n = el; n && n !== pn; n = n.offsetParent) { ox += n.offsetLeft; oy += n.offsetTop; }
      el.style.transformOrigin = `${cx - ox}px ${cy - oy}px`; el.style.setProperty("--d", `${1.2 + i * 0.06}s`); el.classList.add("come");
    });
    pn.prepend(room); pn.append(stage); pn.dataset.enter = "1";
    setTimeout(() => {
      stage.remove(); room.remove(); delete pn.dataset.enter;
      parts.forEach((el) => { el.style.transformOrigin = ""; el.style.removeProperty("--d"); el.classList.remove("come"); });
    }, 3100);
    return true;
  }
  // A short full-panel confirmation after a booking action: a tick draws itself, with one line under it.
  function celebrate(title, sub) {
    document.querySelectorAll(".pn-done").forEach((n) => n.remove());
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.innerHTML = '<circle cx="50" cy="50" r="44" pathLength="100"/><path d="M30 52 L44 66 L71 36" pathLength="100"/>';
    const box = h("div", { class: "pn-done", "aria-hidden": "true" }, svg, h("b", {}, title), sub ? h("span", {}, sub) : null);
    $("pn").append(box);
    setTimeout(() => box.remove(), 2000);
  }
  // While asleep a touch wakes the panel without pressing what sits underneath.
  let swallow = false, two = null;
  document.addEventListener("pointerdown", (e) => {
    if (!asleep) { lastTouch = Date.now(); return; }
    e.preventDefault(); swallow = true;
  }, true);
  // two fingers on the glass are a colour swipe (demo mode), so lifting them does not wake a sleeping panel
  document.addEventListener("pointerup", () => { if (two) { swallow = false; return; } if (swallow) wake(); }, true);
  if (DEMO) {
    const mid = (e) => (e.touches[0].clientX + e.touches[1].clientX) / 2;
    document.addEventListener("touchstart", (e) => { if (e.touches.length === 2) two = { from: mid(e), to: null }; }, true);
    // the move is claimed, so the browser does not turn two fingers into a scroll or a zoom and cut the gesture short
    document.addEventListener("touchmove", (e) => { if (two && e.touches.length === 2) { two.to = mid(e); if (e.cancelable) e.preventDefault(); } }, { capture: true, passive: false });
    const lift = (e) => {
      if (!two || e.touches.length) return;
      const dx = two.to === null ? 0 : two.to - two.from;
      two = null; lastTouch = Date.now();
      if (Math.abs(dx) > 70 && !document.querySelector(".pn-sheet")) step(dx < 0 ? 1 : -1);
    };
    document.addEventListener("touchend", lift, true);
    document.addEventListener("touchcancel", lift, true);
  }
  document.addEventListener("click", (e) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);
  document.addEventListener("keydown", () => wake(), true);
  setInterval(() => { if (IDLE > 0 && !asleep && Date.now() - lastTouch > IDLE * 1000) sleep(); }, 1000);
  // a slow drift of a few pixels keeps a still image from marking the screen
  setInterval(() => { const r = () => Math.round(Math.random() * 24 - 12); $("pn-amb-in").style.translate = `${r()}px ${r()}px`; }, 60000);
  // A panel opens on the screen saver, so the host and the room's state are the first thing anyone sees; a tap walks in.
  if (IDLE > 0 || qs.get("ambient") === "1") { $("pn").classList.add("boot"); sleep(); setTimeout(() => $("pn").classList.remove("boot"), 400); }

  function clock() { $("pn-clock").textContent = I.time(Date.now() / 1000); }
  setInterval(clock, 1000); clock();

  async function poll() {
    try {
      const d = await api(`/api/panel/${roomId}`);
      last = d; lastOk = Date.now();
      if (!entered) { entered = true; if (!asleep) setTimeout(() => { if (!asleep && last) { ambient(last, false); doors(); } }, 60); }
      if (!langSet && !new URLSearchParams(location.search).get("lang")) { I.setLang(d.room.panel_lang, { local: true }); langSet = true; }
      render(d, false);
    } catch (e) {
      if (last) render(last, true);
    }
  }
  const qp = new URLSearchParams(location.search).get("lang");
  if (qp) I.setLang(qp, { local: true });

  async function brandLoad(v) {
    brandV = v;
    try {
      const b = await api(`/api/panel/${roomId}/logo`);
      I.wording(b.strings);
      const img = $("pn-logo");
      img.hidden = !b.logo; if (b.logo) img.src = b.logo;
      I.setLang(I.lang, { local: true });
    } catch (e) { brandV = null; }
  }

  function render(d, stale) {
    if (d.tz) I.tz = d.tz;   // a panel has no signed-in person, so the building's time zone comes with the room state
    // the Delta app drives the light ring from the room state
    try { if (window.DiwanDevice) window.DiwanDevice.setState(stale ? "offline" : d.state); } catch (e) { /* not on a Delta */ }
    d = shown(d);
    if (d.brand) {
      document.body.dataset.theme = d.brand.theme;
      $("pn-org").textContent = I.lang === "ar" && d.brand.org_name_ar ? d.brand.org_name_ar : d.brand.org_name;
      if (brandV !== d.brand.v) brandLoad(d.brand.v);
    }
    const nb = $("pn-notice"), ns = d.notices || [];
    nb.hidden = !ns.length;
    if (ns.length) {
      const n = ns[Math.floor(Date.now() / 8000) % ns.length];   // several notices take turns, 8 s each
      nb.replaceChildren(h("div", { class: "t" }, I.lang === "ar" && n.title_ar ? n.title_ar : n.title),
        h("div", { class: "m" }, I.lang === "ar" && n.body_ar ? n.body_ar : n.body));
    }
    const near = $("pn-nearby"), nr = stale ? [] : d.nearby || [];
    near.hidden = !nr.length;
    if (nr.length) near.replaceChildren(h("span", {}, t("free_nearby") + ":"), ...nr.map((r) => h("button", { type: "button", onclick: () => bookNearby(r) },
      `${I.name(r)} · ${I.n(r.capacity)}`)));
    const pn = $("pn");
    const was = pn.dataset.state, wasColour = getComputedStyle(pn).backgroundColor;
    pn.className = "pn st-" + d.state + (SCENE ? " scene" : "") + (stale ? " stale" : "") + (asleep ? " asleep" : "");
    pn.dataset.state = d.state;
    if (was && was !== d.state && !stale) { wipe(pn, wasColour); flip($("pn-room")); }
    $("pn-room").textContent = I.name(d.room);
    $("pn-floor").textContent = I.name(d.room, "floor");
    $("pn-state").textContent = I.stateLabel(d.state) + (preview ? " · " + t("preview") : "");
    $("pn-cap").textContent = `${I.n(d.room.capacity)} ${t("seats")}`;
    $("pn-eq").textContent = d.room.equipment.map(t).join(" · ");
    const det = $("pn-detail");
    const cur = d.current, nx = d.next;
    const label = (b) => (b.private ? t("private_meeting") : b.title || "Meeting");
    if (cur) det.textContent = [label(cur), cur.private ? null : I.name(cur, "host")].filter(Boolean).join(" · ");
    else if (d.state === "closed") det.textContent = "";
    else if (nx) det.textContent = `${t("next")}: ${label(nx)} · ${I.time(nx.start)}`;
    else det.textContent = t("free_all_day");

    countdown(d, stale);
    ambient(d, stale);
    const acts = $("pn-actions"); acts.innerHTML = "";
    if (!stale && !preview) {
      if ((d.state === "free" || d.state === "soon") && !d.restricted) acts.append(btn(t("walkin"), walkin));
      if ((d.state === "free" || d.state === "soon") && d.restricted) acts.append(h("span", { style: "opacity:.85;font-size:18px" }, t("restricted_room")));
      if (d.state === "checkin") acts.append(btn(t("checkin"), () => act("checkin")));
      if (d.state === "busy") { acts.append(btn(t("extend"), extendSheet)); acts.append(btn(t("end_early"), () => act("end"), "ghost")); }
    }
    const off = $("pn-offline");
    off.hidden = !stale;
    if (stale) off.textContent = `${t("connection_lost")} ${t("last_updated")} ${I.time(lastOk / 1000)}.`;

    // today list
    const list = $("pn-list"); list.innerHTML = "";
    const items = d.today.filter((b) => b.status !== "pending");
    list.parentElement.classList.toggle("open-day", !items.length);
    if (!items.length) {
      // an open day: say how long the room is free and what is in it, so the card is not an empty box
      const left = d.day[1] - d.now, open = d.state === "free" && left > 0 && d.now >= d.day[0];
      list.append(h("div", { class: "pn-empty" },
        open ? h("div", { class: "k" }, t("free_for")) : null,
        open ? h("b", { class: "num" }, dur(left)) : null,
        h("div", { class: "s" }, open ? `${t("until")} ${I.time(d.day[1])}` : t("free_all_day")),
        h("div", { class: "chips" }, h("span", {}, `${I.n(d.room.capacity)} ${t("seats")}`), ...d.room.equipment.map((e) => h("span", {}, t(e))))));
    }
    items.forEach((b) => {
      const s = b.status === "checked_in" ? "busy" : b.end <= d.now || b.status === "ended" ? "closed" : b.start <= d.now ? "checkin" : "free";
      const now = b.start <= d.now && b.end > d.now;
      list.append(h("div", { class: `pn-item st-${s}${b.end <= d.now ? " past" : ""}${now ? " now" : ""}` },
        h("div", { class: "tm num" }, I.time(b.start), h("span", {}, I.time(b.end))),
        h("div", { class: "ev" }, h("div", { class: "t" }, label(b)), b.private ? null : h("div", { class: "m" }, I.name(b, "host")))));
    });
    const live = items.find((b) => b.end > d.now);
    if (live && live.id !== focusId) {   // bring the current or next meeting to the middle of the list
      focusId = live.id;
      const el = list.children[items.indexOf(live)];
      list.scrollTo({ top: el.offsetTop - (list.clientHeight - el.offsetHeight) / 2, behavior: calm ? "auto" : "smooth" });
    }
    wheel();
    // timeline
    const [a, z] = d.day, span = z - a;
    const tl = $("pn-tl"); tl.innerHTML = "";
    items.forEach((b) => {
      const l = Math.max(0, (b.start - a) / span) * 100, w = Math.max(0.6, (Math.min(b.end, z) - Math.max(b.start, a)) / span * 100);
      const s = b.status === "checked_in" ? "var(--s-busy)" : b.end <= d.now ? "var(--gray)" : "var(--tint)";
      // "left" comes first for engines without inset-inline-start; where both are read, the second one wins
      tl.append(h("div", { class: "blk", style: `left:${l}%;inset-inline-start:${l}%;width:${w}%;--st:${s}` }));
    });
    if (d.now > a && d.now < z) tl.append(h("div", { class: "now", style: `left:${(d.now - a) / span * 100}%;inset-inline-start:${(d.now - a) / span * 100}%` }));
    const sc = $("pn-scale"); sc.innerHTML = "";
    for (let hr = d.rules.hours_start; hr <= d.rules.hours_end; hr += 3) sc.append(h("span", {}, I.n(hr)));
    const qr = $("pn-qr");
    const target = `${location.origin}/c/room/${roomId}`;
    if (qr.dataset.src !== target) { qr.src = `/api/qr.svg?data=${encodeURIComponent(target)}`; qr.dataset.src = target; }
  }

  /* The new state colour is already in place. The old colour sits on top and opens up from the point last touched. */
  function wipe(st, colour) {
    if (calm) return;
    const r = st.getBoundingClientRect();
    const near = touch && Date.now() - touch.at < 4000;
    const x = near ? touch.x - r.left : r.width / 2, y = near ? touch.y - r.top : r.height;
    const max = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const w = h("div", { class: "pn-wipe", style: `background:${colour};--x:${x}px;--y:${y}px;--max:${Math.ceil(max)}px` });
    st.prepend(w);
    const done = () => w.remove();
    w.addEventListener("animationend", done);
    setTimeout(done, 900);   // never leave the old colour behind
  }
  /* Ring and big number: how long the meeting has left, or how long the room stays free. */
  function dur(sec) {
    const m = Math.max(1, Math.round(sec / 60)), hr = Math.floor(m / 60), mm = m % 60;
    return hr ? `${I.n(hr)} ${t("hour")}${mm ? ` ${I.n(mm)} ${t("minutes")}` : ""}` : `${I.n(mm)} ${t("minutes")}`;
  }
  function countdown(d, stale) {
    const box = $("pn-count"), cur = d.current, nx = d.next;
    let frac = null, left = 0, sub = "";
    if (cur && (d.state === "busy" || d.state === "checkin")) {
      left = cur.end - d.now; frac = Math.min(1, Math.max(0, (d.now - cur.start) / (cur.end - cur.start)));
      sub = `${t("time_left")} · ${t("until")} ${I.time(cur.end)}`;
    } else if (nx && (d.state === "free" || d.state === "soon")) {
      left = nx.start - d.now; frac = 1 - Math.min(1, left / 14400);   // a four-hour dial that fills as the next meeting nears
      sub = `${t("free_for")} · ${t("until")} ${I.time(nx.start)}`;
    }
    // a meeting in the room gets the full card; the small dial is for the wait until the next one
    const meet = $("pn-meet"), on = !stale && !!cur && (d.state === "busy" || d.state === "checkin") && left > 0;
    meet.hidden = !on; $("pn").classList.toggle("meeting", on);
    if (on) {
      const m = Math.max(1, Math.round(left / 60)), host = cur.private ? "" : I.name(cur, "host") || "";
      $("pn-meet-left").textContent = m < 100 ? I.n(m) : dur(left);
      $("pn-meet-left").classList.toggle("long", m >= 100);
      $("pn-meet-unit").textContent = m < 100 ? `${t("minutes")} ${t("time_left")}` : t("time_left");
      $("pn-meet-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`;
      $("pn-meet-kick").textContent = d.state === "busy" ? t("in_progress") : I.stateLabel(d.state);
      $("pn-meet-title").textContent = cur.private ? t("private_meeting") : cur.title || "Meeting";
      $("pn-meet-who").hidden = !host;
      $("pn-meet-host").textContent = host;
      const words = host.trim().split(/\s+/).filter(Boolean);
      $("pn-meet-av").textContent = /[\u0600-\u06FF]/.test(host) ? (words[0] || "").slice(0, 1) : words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
      $("pn-meet-from").textContent = I.time(cur.start);
      $("pn-meet-to").textContent = I.time(cur.end);
      $("pn-meet-fill").style.width = `${(frac * 100).toFixed(2)}%`;
      const nxt = $("pn-meet-next");
      nxt.hidden = !nx;
      if (nx) nxt.textContent = `${t("next")}: ${nx.private ? t("private_meeting") : nx.title || "Meeting"} · ${I.time(nx.start)}`;
      box.hidden = true; return;
    }
    box.hidden = stale || frac === null || left <= 0;
    if (box.hidden) return;
    $("pn-left").textContent = dur(left);
    $("pn-left-sub").textContent = sub;
    $("pn-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`;
  }
  function ambient(d, stale) {
    d = shown(d);
    const cur = d.current, nx = d.next, label = (b) => (b.private ? t("private_meeting") : b.title || "Meeting");
    $("pn-amb-clock").textContent = I.time(Date.now() / 1000);
    $("pn-amb-room").textContent = [I.name(d.room), I.name(d.room, "floor")].filter(Boolean).join(" · ");
    let kicker, title, sub = "", hint, left = 0, frac = null, ringSub = "";
    if (cur && (d.state === "busy" || d.state === "checkin")) {
      kicker = d.state === "busy" ? t("in_progress") : t("checkin_s");
      title = label(cur);
      sub = [cur.private ? null : I.name(cur, "host"), I.range(cur.start, cur.end)].filter(Boolean).join(" · ");
      left = cur.end - d.now; frac = Math.min(1, Math.max(0, (d.now - cur.start) / (cur.end - cur.start)));
      ringSub = t("time_left"); hint = t("tap_for_options");
    } else if (d.state === "free" || d.state === "soon") {
      kicker = d.state === "soon" ? t("soon") : t("available_now");
      title = I.name(d.room);
      if (nx) { left = nx.start - d.now; frac = 1 - Math.min(1, left / 14400); ringSub = t("free_for"); sub = `${t("next")}: ${label(nx)} · ${I.time(nx.start)}`; }
      else sub = t("free_all_day");
      hint = d.restricted ? t("tap_for_options") : t("tap_to_book");
    } else {
      kicker = I.stateLabel(d.state); title = I.name(d.room); hint = t("tap_for_options");
    }
    if (stale) { sub = `${t("connection_lost")}`; frac = null; }
    $("pn-amb-kicker").textContent = kicker;
    $("pn-amb-title").textContent = title;
    $("pn-amb-sub").textContent = sub;
    $("pn-amb-hint").textContent = hint;
    const box = $("pn-amb-ringbox");
    box.hidden = frac === null || left <= 0;
    if (!box.hidden) { $("pn-amb-left").textContent = dur(left); $("pn-amb-left-sub").textContent = ringSub; $("pn-amb-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`; }
  }
  function flip(el) { if (calm) return; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }
  /* A long day list turns like a drum: the middle row faces you, the rows above and below lean away. */
  function wheel() {
    const list = $("pn-list"), rows = [...list.children];
    const on = !calm && list.scrollHeight > list.clientHeight + 4;
    const half = list.clientHeight / 2, mid = list.scrollTop + half;
    rows.forEach((el) => {
      if (!on) { el.style.transform = ""; return; }
      const k = Math.max(-1, Math.min(1, (el.offsetTop + el.offsetHeight / 2 - mid) / half));
      el.style.transform = `rotateX(${(-k * 34).toFixed(1)}deg) scale(${(1 - Math.abs(k) * 0.07).toFixed(3)})`;
    });
  }
  let ticking = false;
  $("pn-list").addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; wheel(); }); } }, { passive: true });

  function btn(label, fn, cls) { return h("button", { type: "button", class: cls || "", onclick: fn }, label); }

  async function act(a, minutes, pin) {
    if (a !== "walkin" && !pin && last && last.current && last.current.pin_required) return pinPad((p) => act(a, minutes, p));
    const q = new URLSearchParams();
    if (minutes) q.set("minutes", minutes);
    if (pin) q.set("pin", pin);
    try { const d = await api(`/api/panel/${roomId}/${a}${q.size ? "?" + q : ""}`, { method: "POST" }); last = d; render(d, false);
      const c = d.current;
      if (a === "walkin" && c) celebrate(t("booked_ok"), `${I.name(d.room)} · ${t("until")} ${I.time(c.end)}`);
      else if (a === "checkin" && c) celebrate(t("in_progress"), `${I.name(d.room)} · ${t("until")} ${I.time(c.end)}`);
      else if (a === "extend" && c) celebrate(`${t("until")} ${I.time(c.end)}`, I.name(d.room));
    }
    catch (e) { I.toast(e.message, true); }
  }
  function bookNearby(r) {
    chooser(I.name(r), [[30, t("book_for_30")]], async () => {
      try { await api(`/api/panel/${r.id}/walkin?minutes=30`, { method: "POST" }); I.toast(`${t("booked_ok")} · ${I.name(r)}`); poll(); }
      catch (e) { I.toast(e.message, true); }
    });
  }
  // Sheets grow out of the spot that was pressed and shrink back to it, so it is clear where they came from.
  let pressAt = null;
  document.addEventListener("pointerdown", (e) => { pressAt = { x: e.clientX, y: e.clientY }; }, true);
  function openSheet(wrap, box) {
    wrap.append(box); wrap.onclick = (e) => { if (e.target === wrap) closeSheet(wrap); };
    document.body.append(wrap);
    // offsetLeft and offsetTop ignore the opening scale, so the origin is the pressed spot in the card's own space
    if (pressAt) box.style.transformOrigin = `${pressAt.x - box.offsetLeft}px ${pressAt.y - box.offsetTop}px`;
  }
  function closeSheet(wrap, then) {
    if (wrap.classList.contains("out")) return;
    wrap.classList.add("out");
    setTimeout(() => { wrap.remove(); if (then) then(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200);
  }
  function pinPad(done) {
    let pin = "";
    const dots = h("div", { class: "pn-pin", "aria-live": "polite" });
    const wrap = h("div", { class: "pn-sheet", role: "dialog", "aria-label": t("pin_title") });
    const key = (label, fn, cls) => h("button", { type: "button", class: cls || "", onclick: fn }, label);
    const draw = () => dots.replaceChildren(...[...pin].map(() => h("i")));
    const box = h("div", {}, h("h2", {}, t("pin_title")), dots,
      h("div", { class: "grid" }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(I.n(n), () => { if (pin.length < 8) { pin += n; draw(); } })),
        key("⌫", () => { pin = pin.slice(0, -1); draw(); }), key(I.n(0), () => { if (pin.length < 8) { pin += "0"; draw(); } }),
        key(t("ok"), () => { if (pin.length >= 4) closeSheet(wrap, () => done(pin)); }, "pri")),
      h("button", { type: "button", class: "cancel", onclick: () => closeSheet(wrap) }, t("cancel")));
    openSheet(wrap, box);
  }

  // options: [value, label] or [value, big, small, note] for a tile with a large figure
  function chooser(title, options, fn, sub) {
    const wrap = h("div", { class: "pn-sheet", role: "dialog", "aria-label": title });
    const tile = ([v, big, small, note]) => h("button", { type: "button", class: small ? "pri opt" : "pri", onclick: () => closeSheet(wrap, () => fn(v)) },
      ...(small ? [h("b", {}, big), h("span", {}, small), note ? h("small", {}, note) : ""] : [big]));
    const box = h("div", {}, h("h2", {}, title), sub ? h("p", { class: "sub" }, sub) : "",
      h("div", { class: "grid" + (options.length < 3 ? " few" : "") }, ...options.map(tile)),
      h("button", { type: "button", class: "cancel", onclick: () => closeSheet(wrap) }, t("cancel")));
    openSheet(wrap, box);
  }
  function walkin() {
    const until = last && last.free_until, now = Date.now() / 1000;
    const opts = [15, 30, 60].filter((m) => !until || now + m * 60 <= until + 60);
    if (!opts.length) return act("walkin", 15);
    chooser(t("walkin"), opts.map((m) => [m, I.n(m), t("minutes"), `${t("until")} ${I.time(now + m * 60)}`]), (m) => act("walkin", m),
      last && last.room ? I.name(last.room) : "");
  }
  function extendSheet() { chooser(t("extend"), [15, 30, 60].map((m) => [m, `+${I.n(m)}`, t("minutes")]), (m) => act("extend", m)); }

  // Back: from the panel to the screen saver (the host, or the picture), without waiting for the idle time
  $("pn-back").onclick = () => sleep();

  $("pn-issue").onclick = () => chooser(t("report_issue"), [["screen", t("screen")], ["video", t("video")], ["cleaning", t("cleaning")], ["temperature", t("temperature")], ["furniture", t("furniture")], ["other", t("other")]],
    async (kind) => { try { await api(`/api/panel/${roomId}/issue`, { method: "POST", body: { kind } }); I.toast(t("issue_sent")); } catch (e) { I.toast(e.message, true); } });

  poll(); setInterval(poll, 2000);
})();
