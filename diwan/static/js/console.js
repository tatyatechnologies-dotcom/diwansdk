/* Diwan admin console. */
(async function () {
  "use strict";
  await I.boot();
  const { h, t, api, icon, esc } = I;
  const view = document.getElementById("view");
  const S = { floor: I.store.get("cfloor", 1), sel: null };
  const isAdmin = () => I.user && I.user.role === "admin";

  const head = (title, sub, right) => h("div", { class: "page-head row" },
    h("div", { style: "flex:1;min-width:0" }, h("h1", { class: "t-large" }, title), sub ? h("div", { class: "t-foot" }, sub) : null), right || null);
  const wrap = (...k) => h("div", { class: "wrap" }, ...k);
  const btn = (cls, label, fn) => h("button", { class: cls, type: "button", onclick: fn }, label);

  /* Words for the live screen, in both languages. Kept here so the shared runtime stays as it is. */
  const LT = {
    en: {
      live: "Live", server: "Server", in_use_now: "In use now", free_now: "Free now", starting_soon: "Starting soon", meetings_today: "Meetings today",
      live_sub: "Every room as it is right now. One database behind the door panels, the iPad, the phone and this dashboard.",
      as_it_happens: "As it happens", no_events: "Nothing yet. Book a room from any screen and it shows here.", is_new: "New",
      opens: "Opens", panel_off: "Panel offline", of_rooms: "of {n} rooms", live_on: "Live", desk: "Desk", by: "by",
      ev_booked: "Booked", ev_requested: "Requested, waiting for approval", ev_walkin: "Walk-in", ev_checked_in: "Checked in", ev_extended: "Extended",
      ev_ended: "Ended", ev_cancelled: "Cancelled", ev_released: "Released, nobody checked in", ev_approved: "Approved", ev_declined: "Declined",
      o_panel: "Door panel", o_ipad_panel: "iPad door panel", o_ipad: "iPad", o_phone: "Phone", o_tablet: "Tablet", o_computer: "Computer",
      o_dashboard: "Dashboard", o_app: "Staff app", o_system: "Automatic", o_sensor: "Room sensor", o_card: "Staff card",
    },
    ar: {
      live: "مباشر", server: "الخادم", in_use_now: "مشغولة الآن", free_now: "متاحة الآن", starting_soon: "تبدأ قريبًا", meetings_today: "اجتماعات اليوم",
      live_sub: "كل قاعة كما هي الآن. قاعدة بيانات واحدة خلف شاشات الأبواب والآيباد والهاتف ولوحة الإدارة.",
      as_it_happens: "الأحداث لحظة بلحظة", no_events: "لا أحداث بعد. احجز قاعة من أي شاشة وستظهر هنا.", is_new: "جديد",
      opens: "تفتح", panel_off: "الشاشة غير متصلة", of_rooms: "من {n} قاعة", live_on: "مباشر", desk: "مكتب", by: "من",
      ev_booked: "تم الحجز", ev_requested: "طلب بانتظار الموافقة", ev_walkin: "حجز فوري", ev_checked_in: "تسجيل حضور", ev_extended: "تمديد",
      ev_ended: "انتهى الاجتماع", ev_cancelled: "أُلغي الحجز", ev_released: "أُلغي لعدم الحضور", ev_approved: "تمت الموافقة", ev_declined: "رُفض الطلب",
      o_panel: "شاشة الباب", o_ipad_panel: "شاشة الباب (آيباد)", o_ipad: "آيباد", o_phone: "الهاتف", o_tablet: "جهاز لوحي", o_computer: "حاسوب",
      o_dashboard: "لوحة الإدارة", o_app: "تطبيق الموظفين", o_system: "تلقائي", o_sensor: "حساس القاعة", o_card: "بطاقة الموظف",
    },
  };
  const lt = (k) => (LT[I.lang] && LT[I.lang][k]) || LT.en[k] || k;
  document.querySelectorAll("[data-lt]").forEach((el) => { el.textContent = lt(el.dataset.lt); });

  const routes = { live, overview, floorplan, approvals, rules, panels, issues, reports, visitors, qr, audit, setup };
  async function route() {
    const tab = (location.hash || "#live").slice(1);
    document.querySelectorAll("[data-tab]").forEach((a) => (a.dataset.tab === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    if (I.user && I.user.role === "staff") {
      view.replaceChildren(wrap(head(t("console")), h("div", { class: "group" }, h("div", { class: "empty", html: icon("shield") + "The console is for managers and admins. Switch persona from the avatar at the top." }))));
      return;
    }
    view.innerHTML = '<div class="wrap"><div class="page-head"><div class="skel" style="height:40px;width:40%"></div></div><div class="skel" style="height:200px"></div></div>';
    clearInterval(S.liveTimer);
    try { await (routes[tab] || live)(); } catch (e) { view.replaceChildren(wrap(h("div", { class: "empty" }, e.message))); }
    counts();
  }
  window.addEventListener("hashchange", route);

  // Only the views people read. Editors and forms are left alone, so nothing half-entered is lost.
  const LIVE = ["overview", "approvals", "panels", "issues", "visitors", "audit"];
  async function refresh() {
    if (I.user && I.user.role === "staff") return;
    const tab = (location.hash || "#live").slice(1);
    if (!LIVE.includes(tab)) return counts();
    view.style.minHeight = view.offsetHeight + "px";
    view.dataset.quiet = "1";
    try { await routes[tab](); await counts(); }
    finally {
      setTimeout(() => { view.style.minHeight = ""; delete view.dataset.quiet; }, 600);
      if (tab !== (location.hash || "#live").slice(1)) route();
    }
  }

  async function counts() {
    try {
      const o = await api("/api/admin/overview");
      const set = (k, v) => { const el = document.getElementById("c-" + k); if (el) el.textContent = v ? I.n(v) : ""; };
      set("approvals", o.pending); set("issues", o.issues); set("panels", o.panels_offline);
    } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------------------ live: every room now, and events as they happen
  async function live() {
    const first = await api("/api/admin/live");
    let skew = first.now - Date.now() / 1000, lastId = first.events.length ? first.events[0].id : 0, prev = {};
    const now = () => Date.now() / 1000 + skew;
    const titleOf = (b) => b.private && !b.title && !b.host ? t("private_meeting") : b.title === "Walk-in" ? t("walkin") : b.title === "Quick booking" ? t("quick") : (b.title || "");
    const hostOf = (b) => (I.lang === "ar" && b.host_ar) || b.host || "";

    const clock = h("span", { class: "num" });
    const pill = h("span", { class: "lv-pill" }, h("i", { class: "lv-pulse" }), h("span", {}, lt("live_on")));
    const k = {};
    const kpi = (key, label) => h("div", { class: "kpi" }, h("div", { class: "kpi-l" }, label), k[key] = h("div", { class: "kpi-v", "data-counted": "1" }, "0"), k[key + "_s"] = h("div", { class: "t-cap" }, ""));
    const board = h("div", { class: "lv-board" });
    const feed = h("div", { class: "group lv-feed", role: "log", "aria-live": "polite" });
    const root = wrap(head(lt("live"), lt("live_sub"), h("div", { class: "lv-status" }, pill, clock)),
      h("div", { class: "kpis" }, kpi("use", lt("in_use_now")), kpi("free", lt("free_now")), kpi("soon", lt("starting_soon")), kpi("today", lt("meetings_today"))),
      h("div", { class: "grid2 lv-grid" }, h("div", {}, h("div", { class: "group-title" }, t("rooms")), board), h("div", {}, h("div", { class: "group-title" }, lt("as_it_happens")), feed)));
    const set = (el, v) => { if (el.textContent !== v) el.textContent = v; };

    function card(r) {
      const cur = r.current, nxt = r.next, st = r.state, n = now();
      const el = h("div", { class: `lv-room st-${st}`, "data-room": r.id });
      el.append(h("div", { class: "lv-top" }, h("div", { class: "lv-name" }, I.name(r)), h("span", { class: "lv-state" }, I.stateLabel(st))));
      if (cur) {
        const left = Math.max(0, cur.end - n), part = Math.min(1, Math.max(0, (n - cur.start) / (cur.end - cur.start)));
        const who = hostOf(cur) || (cur.source === "panel" ? lt("o_panel") : "");
        el.append(h("div", { class: "lv-meet" }, titleOf(cur) || who || I.stateLabel(st)),
          h("div", { class: "lv-sub" }, [titleOf(cur) ? who : "", I.range(cur.start, cur.end)].filter(Boolean).join(" · ")),
          h("div", { class: "lv-left" }, h("div", { class: "bar" }, h("i", { style: `width:${Math.round(part * 100)}%` })), h("span", { class: "num" }, `${I.dur(left)} ${t("time_left")}`)));
      } else if (st === "closed") {
        el.append(h("div", { class: "lv-meet lv-quiet" }, `${lt("opens")} ${I.n(I.meta.rules.hours_start, { minimumIntegerDigits: 2 })}:${I.n(0, { minimumIntegerDigits: 2 })}`));
      } else {
        el.append(h("div", { class: "lv-meet lv-quiet" }, r.free_until ? `${t("free_until")} ${I.time(r.free_until)}` : t("free_all_day")));
      }
      if (nxt) el.append(h("div", { class: "lv-next" }, h("b", {}, t("next")), " " + [`${I.day(nxt.start) === t("today") ? "" : I.day(nxt.start) + " "}${I.time(nxt.start)}`, titleOf(nxt), hostOf(nxt)].filter(Boolean).join(" · ")));
      el.append(h("div", { class: "lv-foot" }, h("span", {}, `${I.name(r, "floor")} · ${I.n(r.capacity)} ${t("seats")}`), r.panel_online ? null : h("span", { class: "lv-off" }, lt("panel_off"))));
      return el;
    }

    function event(e, fresh) {
      const what = lt("ev_" + e.what) + (e.what === "extended" && e.minutes ? ` · +${I.n(e.minutes)} ${t("minutes")}` : "");
      const place = e.place ? (e.place.kind === "desk" ? `${lt("desk")} ${e.place.name}` : I.name(e.place)) : "";
      const about = [e.start && e.title !== undefined && e.what !== "walkin" ? titleOf(e) : "", hostOf(e), e.start ? `${I.day(e.start) === t("today") ? "" : I.day(e.start) + " "}${I.range(e.start, e.end)}` : ""].filter(Boolean).join(" · ");
      const tone = { booked: "soon", requested: "soon", approved: "soon", walkin: "busy", checked_in: "busy", extended: "busy" }[e.what] || "free";
      const el = h("div", { class: "cell lv-ev" + (fresh ? " is-new" : ""), "data-ev": e.id }, h("i", { class: `dot st-${tone}` }),
        h("div", { class: "cell-main" }, h("div", { class: "t-head" }, place ? `${what} · ${place}` : what), about ? h("div", { class: "cell-sub" }, about) : null),
        h("div", { class: "lv-side" }, h("span", { class: "badge lv-origin o-" + e.origin }, lt("o_" + e.origin)),
          h("span", { class: "t-cap num" }, `${I.day(e.ts) === t("today") ? "" : I.day(e.ts) + " "}${new Intl.DateTimeFormat(I.locale(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: I.tz }).format(e.ts * 1000)}`)));
      if (fresh) { el.querySelector(".lv-side").prepend(h("span", { class: "badge gold lv-newtag" }, lt("is_new"))); setTimeout(() => { el.classList.remove("is-new"); const b = el.querySelector(".lv-newtag"); if (b) b.remove(); }, 9000); }
      return el;
    }

    function paint(d, firstTime) {
      const c = d.counts, total = d.rooms.length, inUse = (c.busy || 0) + (c.checkin || 0);
      set(k.use, I.n(inUse)); set(k.use_s, lt("of_rooms").replace("{n}", I.n(total)));
      set(k.free, I.n(c.free || 0)); set(k.free_s, c.closed ? `${I.n(c.closed)} ${t("closed").toLowerCase()}` : "");
      set(k.soon, I.n((c.soon || 0) + (c.prep || 0))); set(k.today, I.n(d.meetings_today));
      const cards = d.rooms.map((r) => {
        const el = card(r), sig = `${r.state}|${r.current ? r.current.id + ":" + r.current.end : ""}|${r.next ? r.next.id : ""}`;
        if (!firstTime && prev[r.id] !== undefined && prev[r.id] !== sig) el.classList.add("lv-flash");
        prev[r.id] = sig;
        return el;
      });
      board.replaceChildren(...cards);
      if (firstTime) feed.replaceChildren(...d.events.map((e) => event(e, false)));
      else [...d.events].reverse().forEach((e) => { if (!feed.querySelector(`[data-ev="${e.id}"]`)) feed.prepend(event(e, true)); });
      const empty = feed.querySelector(".empty");
      if (feed.querySelector(".lv-ev")) { if (empty) empty.remove(); } else if (!empty) feed.append(h("div", { class: "empty", html: icon("clock") + esc(lt("no_events")) }));
      while (feed.children.length > 60) feed.lastChild.remove();
      if (d.events.length) lastId = Math.max(lastId, d.events[0].id);
    }

    paint(first, true);
    view.replaceChildren(root);
    let busy = false, ticks = 0;
    const tick = async () => {
      if (!root.isConnected) return clearInterval(S.liveTimer);
      set(clock, new Intl.DateTimeFormat(I.locale(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: I.tz }).format(now() * 1000));
      if (busy || ++ticks % 2) return;
      busy = true;
      try {
        const d = await api(`/api/admin/live?after=${lastId}`, { timeout: 6000 });
        skew = d.now - Date.now() / 1000;
        if (root.isConnected) paint(d, false);
        pill.classList.remove("is-lost"); set(pill.lastChild, lt("live_on"));
      } catch (e) { pill.classList.add("is-lost"); set(pill.lastChild, t("offline")); }
      busy = false;
    };
    tick();
    S.liveTimer = setInterval(tick, 1000);
  }

  // ------------------------------------------------------------------ overview
  async function overview() {
    const [o, rep] = await Promise.all([api("/api/admin/overview"), api("/api/admin/report?days=14")]);
    const pct = (v) => I.n(v, { style: "percent", maximumFractionDigits: 0 });
    const kpi = (l, v, sub, col) => h("div", { class: "kpi" }, h("div", { class: "kpi-l" }, l), h("div", { class: "kpi-v", style: col ? `color:${col}` : "" }, v), sub ? h("div", { class: "t-cap" }, sub) : null);
    const inUse = (o.rooms.busy || 0) + (o.rooms.checkin || 0);
    const avgUtil = rep.rooms.reduce((a, r) => a + r.utilisation, 0) / (rep.rooms.length || 1);
    const w = wrap(head(t("overview"), new Intl.DateTimeFormat(I.locale(), { dateStyle: "full", timeZone: I.tz }).format(Date.now()),
      h("a", { class: "btn btn-tint btn-sm", href: "/api/admin/export.csv" }, t("export"))));
    w.append(h("div", { class: "kpis" },
      kpi("Rooms in use now", `${I.n(inUse)} / ${I.n(o.rooms_total)}`, `${I.n(o.rooms.free || 0)} ${t("free").toLowerCase()}`),
      kpi("Desks taken now", `${I.n(o.desks.taken)} / ${I.n(o.desks.total)}`, pct(o.desks.taken / (o.desks.total || 1))),
      kpi(t("no_show_rate") + " · 14d", pct(o.no_show_rate), `${I.n(o.bookings_14d)} bookings`, o.no_show_rate > .15 ? "var(--orange)" : ""),
      kpi("Hours handed back", I.n(o.released_saved_hours), "Released by auto-release · 14d", "var(--green)")));
    w.append(h("div", { class: "kpis", style: "margin-top:12px" },
      kpi(t("approvals"), I.n(o.pending), null, o.pending ? "var(--orange)" : ""),
      kpi(t("issues"), I.n(o.issues), "open", o.issues ? "var(--red)" : ""),
      kpi("Panels offline", I.n(o.panels_offline), null, o.panels_offline ? "var(--red)" : "var(--green)"),
      kpi(t("utilisation") + " · avg", pct(avgUtil), "working hours, 14d")));

    const grid = h("div", { class: "grid2", style: "margin-top:4px" });
    const l = h("div"), r = h("div");
    grid.append(l, r);
    l.append(h("div", { class: "group-title" }, "Busiest hours · 14d"), heatmap(rep));
    const states = ["free", "soon", "checkin", "busy", "prep", "closed"];
    const g = h("div", { class: "group" });
    states.forEach((s) => g.append(h("div", { class: "cell" }, h("i", { class: `dot st-${s}` }), h("div", { class: "cell-main" }, I.stateLabel(s)), h("span", { class: "cell-val num" }, I.n(o.rooms[s] || 0)))));
    r.append(h("div", { class: "group-title" }, "Rooms right now"), g);
    const top = [...rep.rooms].sort((a, b) => b.utilisation - a.utilisation).slice(0, 5);
    const tg = h("div", { class: "group" });
    top.forEach((x) => tg.append(h("div", { class: "cell" }, h("div", { class: "cell-main" }, h("div", { class: "t-head" }, I.name(x)), h("div", { class: "cell-sub" }, x.floor)),
      h("div", { class: "bar", style: "width:90px" }, h("i", { style: `width:${Math.min(100, x.utilisation * 100)}%` })), h("span", { class: "cell-val num", style: "width:44px;text-align:end" }, pct(x.utilisation)))));
    r.append(h("div", { class: "group-title" }, "Most used rooms"), tg);
    w.append(grid);
    view.replaceChildren(w);
  }

  function heatmap(rep) {
    const [a, z] = rep.hours;
    const max = Math.max(1, ...rep.heatmap.flat());
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const cw = 30, ch = 24, lx = 38, W = lx + (z - a) * cw, H = 7 * ch + 22;
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="plan" role="img" aria-label="Bookings by weekday and hour">`;
    for (let d = 0; d < 7; d++) {
      svg += `<text x="0" y="${d * ch + 16}" class="rmeta" style="font-size:11px">${days[d]}</text>`;
      for (let hr = a; hr < z; hr++) {
        const v = rep.heatmap[d][hr] / max;
        svg += `<rect x="${lx + (hr - a) * cw}" y="${d * ch}" width="${cw - 3}" height="${ch - 3}" rx="5" fill="var(--tint)" fill-opacity="${v ? 0.12 + v * 0.88 : 0.05}"><title>${days[d]} ${hr}:00 · ${rep.heatmap[d][hr]}</title></rect>`;
      }
    }
    for (let hr = a; hr < z; hr += 2) svg += `<text x="${lx + (hr - a) * cw}" y="${H - 4}" class="rmeta" style="font-size:10px">${hr}</text>`;
    return h("div", { class: "plan-wrap", html: svg + "</svg>" });
  }

  // ------------------------------------------------------------------ floor plan editor
  async function floorplan() {
    const data = await api(`/api/floors/${S.floor}/live`);
    const floorSeg = I.seg(I.meta.floors.map((f) => [f.id, I.name(f)]), S.floor, (v) => { S.floor = v; I.store.set("cfloor", v); S.sel = null; floorplan(); });
    const w = wrap(head(t("floorplan"), "Drag to move, drag the corner to resize, click to edit. Changes save and are audited.", floorSeg));
    const grid = h("div", { class: "grid2" });
    const pw = h("div", { class: "plan-wrap" });
    const insp = h("div");
    grid.append(pw, insp);
    w.append(grid);
    view.replaceChildren(w);
    const draw = () => Plan.render(pw, data, {
      mode: "edit", selected: S.sel,
      onMove: async (kind, obj) => {
        try {
          if (kind === "room") await api(`/api/admin/rooms/${obj.id}`, { method: "PUT", body: { x: obj.x, y: obj.y, w: obj.w, h: obj.h } });
          else await api(`/api/admin/desks/${obj.id}`, { method: "PUT", body: { x: obj.x, y: obj.y } });
          I.toast(t("saved"));
        } catch (e) { I.toast(e.message, true); floorplan(); }
      },
      onSelect: (kind, obj) => { S.sel = (kind === "room" ? "r" : "d") + obj.id; draw(); inspector(kind, obj); },
    });
    draw();
    inspector(null);

    function inspector(kind, obj) {
      insp.innerHTML = "";
      if (!kind) {
        insp.append(h("div", { class: "group-title", style: "margin-top:0" }, "Inspector"), h("div", { class: "group" }, h("div", { class: "empty" }, "Select a room or desk.")));
        if (isAdmin()) insp.append(h("button", { class: "btn btn-tint btn-block", type: "button", style: "margin-top:14px", onclick: addRoom }, "+ New room"));
        return;
      }
      if (kind === "desk") {
        const sw = h("label", { class: "switch" }, h("input", { type: "checkbox", checked: !!obj.active }), h("span"));
        sw.querySelector("input").onchange = async (e) => { await api(`/api/admin/desks/${obj.id}`, { method: "PUT", body: { active: e.target.checked } }); I.toast(t("saved")); };
        insp.append(h("div", { class: "group-title", style: "margin-top:0" }, "Desk " + obj.label),
          h("div", { class: "group" }, h("div", { class: "cell" }, h("div", { class: "cell-main" }, "Zone"), h("span", { class: "cell-val" }, obj.zone)),
            h("div", { class: "cell" }, h("div", { class: "cell-main" }, "Features"), h("span", { class: "cell-val" }, obj.features.map(t).join(", ") || "-")),
            h("div", { class: "cell" }, h("div", { class: "cell-main" }, "Bookable"), sw)));
        return;
      }
      const name = h("input", { class: "input", value: obj.name });
      const nameAr = h("input", { class: "input", value: obj.name_ar, dir: "rtl" });
      const cap = h("input", { class: "input", type: "number", min: 1, max: 500, value: obj.capacity });
      const eq = new Set(obj.equipment);
      const chips = h("div", { class: "chips" }, ...I.meta.equipment.map((e) => {
        const c = h("button", { class: "chip", type: "button", "aria-pressed": String(eq.has(e)) }, t(e));
        c.onclick = () => { eq.has(e) ? eq.delete(e) : eq.add(e); c.setAttribute("aria-pressed", String(eq.has(e))); };
        return c;
      }));
      const appr = h("label", { class: "switch" }, h("input", { type: "checkbox", checked: !!obj.requires_approval }), h("span"));
      const act = h("label", { class: "switch" }, h("input", { type: "checkbox", checked: !!obj.active }), h("span"));
      let lang = obj.panel_lang;
      insp.append(h("div", { class: "group-title", style: "margin-top:0" }, I.name(obj)),
        h("div", { class: "group", style: "padding:12px" }, h("div", { class: "stack" },
          h("div", { class: "field" }, h("label", {}, "Name"), name), h("div", { class: "field" }, h("label", {}, "الاسم بالعربية"), nameAr),
          h("div", { class: "field" }, h("label", {}, "Seats"), cap), h("div", { class: "field" }, h("label", {}, t("equipment")), chips))),
        h("div", { class: "group", style: "margin-top:12px" },
          h("div", { class: "cell" }, h("div", { class: "cell-main" }, t("needs_approval")), appr),
          h("div", { class: "cell" }, h("div", { class: "cell-main" }, "Bookable"), act),
          h("div", { class: "cell" }, h("div", { class: "cell-main" }, "Panel language"), I.seg([["en", "English"], ["ar", "العربية"]], lang, (v) => { lang = v; }))),
        h("div", { class: "row", style: "margin-top:14px" },
          btn("btn btn-fill", t("save"), async () => {
            try {
              const r = await api(`/api/admin/rooms/${obj.id}`, { method: "PUT", body: { name: name.value, name_ar: nameAr.value, capacity: Number(cap.value), equipment: [...eq], requires_approval: appr.querySelector("input").checked, active: act.querySelector("input").checked, panel_lang: lang } });
              Object.assign(obj, r); draw(); I.toast(t("saved"));
            } catch (e) { I.toast(e.message, true); }
          }),
          h("a", { class: "btn btn-gray", href: `/panel/${obj.id}`, target: "_blank" }, t("panel"))),
        !isAdmin() ? h("p", { class: "group-foot" }, "Managers can view. Only admins can save changes.") : null);
    }
    async function addRoom() {
      const name = h("input", { class: "input", placeholder: "Room name" });
      const cap = h("input", { class: "input", type: "number", value: 6, min: 1 });
      const sh = I.sheet("New room", h("div", { class: "stack" }, name, cap), {
        action: t("save"), onAction: async () => {
          try { await api("/api/admin/rooms", { method: "POST", body: { floor_id: S.floor, name: name.value, capacity: Number(cap.value), x: 440, y: 460, w: 200, h: 130 } }); sh.close(); I.toast(t("saved")); floorplan(); }
          catch (e) { I.toast(e.message, true); }
        },
      });
    }
  }

  // ------------------------------------------------------------------ approvals
  async function approvals() {
    const list = await api("/api/admin/approvals");
    const w = wrap(head(t("approvals"), "Large rooms need a manager's yes. Booking holds the slot until decided."));
    const g = h("div", { class: "group" });
    list.forEach((b) => g.append(h("div", { class: "cell" }, h("span", { class: "avatar lg" }, I.initials(b.host)),
      h("div", { class: "cell-main" }, h("div", { class: "t-head" }, `${b.title || "Booking"} · ${b.room}`), h("div", { class: "cell-sub" }, `${b.host} · ${b.dept} · ${I.day(b.start)} ${I.range(b.start, b.end)} · ${I.n(b.attendees)}/${I.n(b.capacity)}`)),
      btn("btn btn-fill btn-xs", t("approve"), () => decide(b.id, "approve")), btn("btn btn-danger btn-xs", t("reject"), () => decide(b.id, "reject")))));
    if (!list.length) g.append(h("div", { class: "empty", html: icon("check") + "Nothing waiting." }));
    w.append(g);
    view.replaceChildren(w);
  }
  async function decide(id, d) { try { await api(`/api/admin/approvals/${id}/${d}`, { method: "POST" }); I.toast(t("saved")); route(); } catch (e) { I.toast(e.message, true); } }

  // ------------------------------------------------------------------ rules
  async function rules() {
    const r = await api("/api/admin/rules");
    const defs = [
      ["checkin_window_min", "Check-in window", "minutes after start before a booking is released", 0, 60, 5],
      ["soon_min", "\"Next meeting soon\" threshold", "minutes before a booking", 5, 60, 5],
      ["max_duration_min", "Longest booking", "minutes", 30, 600, 30],
      ["advance_days", "Book ahead up to", "days", 1, 180, 1],
      ["hours_start", "Building opens", "hour", 0, 23, 1],
      ["hours_end", "Building closes", "hour", 1, 24, 1],
      ["approval_capacity", "Approval needed from", "seats", 2, 100, 1],
    ];
    const vals = { ...r };
    const w = wrap(head(t("rules"), "Every change is written to the audit log."));
    const g = h("div", { class: "group" });
    defs.forEach(([k, label, unit, min, max, step]) => {
      const v = h("span", { class: "num t-head", style: "min-width:44px;text-align:center" }, I.n(vals[k]));
      g.append(h("div", { class: "cell" }, h("div", { class: "cell-main" }, h("div", {}, label), h("div", { class: "cell-sub" }, unit)), v,
        h("div", { class: "stepper" },
          h("button", { type: "button", onclick: () => { vals[k] = Math.max(min, vals[k] - step); v.textContent = I.n(vals[k]); } }, "−"),
          h("button", { type: "button", onclick: () => { vals[k] = Math.min(max, vals[k] + step); v.textContent = I.n(vals[k]); } }, "+"))));
    });
    const desk = h("label", { class: "switch" }, h("input", { type: "checkbox", checked: !!vals.desk_checkin_required }), h("span"));
    desk.querySelector("input").onchange = (e) => { vals.desk_checkin_required = e.target.checked ? 1 : 0; };
    g.append(h("div", { class: "cell" }, h("div", { class: "cell-main" }, h("div", {}, "Desks need check-in"), h("div", { class: "cell-sub" }, "Unclaimed desks are released too")), desk));
    w.append(g, h("div", { class: "row", style: "margin-top:16px" }, btn("btn btn-fill", t("save"), async () => {
      try { await api("/api/admin/rules", { method: "PUT", body: vals }); I.toast(t("saved")); } catch (e) { I.toast(e.message, true); }
    }), !isAdmin() ? h("span", { class: "t-foot" }, "Only admins can change rules.") : null));
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ panels
  async function panels() {
    const list = await api("/api/admin/panels");
    const on = list.filter((p) => p.online).length;
    const w = wrap(head(t("panels"), `${I.n(on)} / ${I.n(list.length)} ${t("online").toLowerCase()}. A panel counts as offline after two minutes without a check-in.`));
    const tb = h("table", { class: "table" }, h("thead", {}, h("tr", {}, ...["Panel", t("floor"), "Status", t("battery"), t("language"), "Last seen", ""].map((x) => h("th", {}, x)))));
    const body = h("tbody");
    list.forEach((p) => body.append(h("tr", {},
      h("td", { class: "t-head" }, p.room), h("td", {}, p.floor),
      h("td", {}, h("span", { class: "badge " + (p.online ? "green" : "red") }, p.online ? t("online") : t("offline"))),
      h("td", {}, h("div", { class: "row" }, h("div", { class: "bar", style: "width:60px" }, h("i", { style: `width:${p.battery}%;background:${p.battery < 30 ? "var(--red)" : "var(--green)"}` })), h("span", { class: "num t-foot" }, I.n(p.battery) + "%"))),
      h("td", {}, p.panel_lang === "ar" ? "العربية" : "English"),
      h("td", { class: "num t-foot" }, p.last_seen ? `${I.day(p.last_seen)} ${I.time(p.last_seen)}` : "never"),
      h("td", {}, h("a", { class: "btn btn-tint btn-xs", href: `/panel/${p.room_id}`, target: "_blank" }, "Open")))));
    tb.append(body);
    w.append(h("div", { class: "table-wrap" }, tb));
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ issues
  async function issues() {
    const list = await api("/api/admin/issues");
    const w = wrap(head(t("issues"), "Reported from the staff app and door panels."));
    const g = h("div", { class: "group" });
    const col = { screen: "var(--indigo)", video: "var(--indigo)", cleaning: "var(--teal)", temperature: "var(--orange)", furniture: "var(--gray)", other: "var(--gray)" };
    list.forEach((i) => g.append(h("div", { class: "cell has-icon" }, h("span", { class: "icon-tile", style: `background:${col[i.kind]}`, html: icon("wrench") }),
      h("div", { class: "cell-main" }, h("div", { class: "t-head" }, `${i.room || "-"} · ${i.kind}`), h("div", { class: "cell-sub" }, `${i.note || ""} · ${i.reporter || "Door panel"} · ${I.day(i.created_at)} ${I.time(i.created_at)}`)),
      i.status === "open" ? btn("btn btn-tint btn-xs", t("resolve"), async () => { await api(`/api/admin/issues/${i.id}/resolve`, { method: "POST" }); I.toast(t("resolved")); route(); }) : h("span", { class: "badge green" }, t("resolved")))));
    if (!list.length) g.append(h("div", { class: "empty" }, "No issues."));
    w.append(g);
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ reports
  async function reports() {
    let days = 14;
    const w = wrap();
    const out = h("div");
    const seg = I.seg([[7, "7d"], [14, "14d"], [30, "30d"]], days, (v) => { days = v; load(); });
    w.append(head(t("reports"), "Utilisation is booked-and-used time against working hours on weekdays. Fit is people booked against seats.", h("div", { class: "row" }, seg, h("a", { class: "btn btn-tint btn-sm", href: "/api/admin/export.csv" }, t("export")),
      h("a", { class: "btn btn-gray btn-sm", href: "/api/admin/report.csv?days=90" }, "Analytics CSV"))), out);
    view.replaceChildren(w);
    async function load() {
      const rep = await api(`/api/admin/report?days=${days}`);
      const pct = (v) => I.n(v, { style: "percent", maximumFractionDigits: 0 });
      const tb = h("table", { class: "table" }, h("thead", {}, h("tr", {}, ...["Room", t("floor"), "Seats", t("utilisation"), "Bookings", t("no_show"), "Avg people", "Fit"].map((x) => h("th", {}, x)))));
      const body = h("tbody");
      rep.rooms.forEach((r) => body.append(h("tr", {}, h("td", { class: "t-head" }, I.name(r)), h("td", {}, r.floor), h("td", { class: "num" }, I.n(r.capacity)),
        h("td", {}, h("div", { class: "row" }, h("div", { class: "bar", style: "width:90px" }, h("i", { style: `width:${Math.min(100, r.utilisation * 100)}%` })), h("span", { class: "num t-foot" }, pct(r.utilisation)))),
        h("td", { class: "num" }, I.n(r.bookings)), h("td", { class: "num" }, h("span", { class: "badge " + (r.bookings && r.no_shows / r.bookings > .2 ? "red" : "") }, I.n(r.no_shows))),
        h("td", { class: "num" }, I.n(r.avg_attendees)), h("td", {}, h("span", { class: "badge " + (r.fit < .35 ? "orange" : "green") }, pct(r.fit))))));
      tb.append(body);
      const small = rep.rooms.filter((r) => r.fit < .35 && r.capacity >= 8).map((r) => I.name(r));
      out.replaceChildren(h("div", { class: "group-title", style: "margin-top:0" }, "Busiest hours"), heatmap(rep),
        small.length ? h("div", { class: "card", style: "margin-top:16px" }, h("div", { class: "t-head" }, "Suggestion"), h("div", { class: "t-sub muted", style: "margin-top:4px" }, `${small.join(", ")} usually hold far fewer people than they seat. Splitting one into two focus rooms could cut waiting for small meetings.`)) : null,
        h("div", { class: "group-title" }, "By room"), h("div", { class: "table-wrap" }, tb));
    }
    load();
  }

  // ------------------------------------------------------------------ visitors
  async function visitors() {
    const list = await api("/api/visitors");
    const w = wrap(head(t("visitors"), "Reception view. Visitors show their four-letter code."));
    const g = h("div", { class: "group" });
    list.forEach((v) => g.append(h("div", { class: "cell" }, h("span", { class: "avatar lg", style: "background:var(--pink)" }, I.initials(v.name)),
      h("div", { class: "cell-main" }, h("div", { class: "t-head" }, `${v.name} · ${v.company || "-"}`), h("div", { class: "cell-sub" }, `Host ${v.host} · ${I.day(v.arrive)} ${I.time(v.arrive)} · code ${v.code}`)),
      v.status === "arrived" ? h("span", { class: "badge green" }, "arrived") : btn("btn btn-fill btn-xs", "Mark arrived", async () => { await api(`/api/admin/visitors/${v.id}/arrive`, { method: "POST" }); route(); }))));
    w.append(g);
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ QR stickers
  async function qr() {
    const data = await api(`/api/floors/${S.floor}/live`);
    const floorSeg = I.seg(I.meta.floors.map((f) => [f.id, I.name(f)]), S.floor, (v) => { S.floor = v; I.store.set("cfloor", v); qr(); });
    const w = wrap(head(t("qr"), "Print and stick one beside each room and desk. Scanning opens check-in for the person's own booking.", h("div", { class: "row" }, floorSeg, btn("btn btn-tint btn-sm", t("print"), () => window.print()))));
    const grid = h("div", { style: "display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px" });
    const card = (label, sub, url) => h("div", { class: "card", style: "text-align:center;padding:12px" }, h("img", { src: `/api/qr.svg?data=${encodeURIComponent(url)}`, alt: "QR for " + label, width: 120, height: 120, style: "margin:0 auto;background:#fff;border-radius:8px", loading: "lazy" }),
      h("div", { class: "t-head", style: "margin-top:8px" }, label), h("div", { class: "t-cap" }, sub));
    data.rooms.forEach((r) => grid.append(card(I.name(r), t("scan_to_checkin"), `${location.origin}/c/room/${r.id}`)));
    data.desks.forEach((d) => grid.append(card(d.label, t("scan_to_checkin"), `${location.origin}/c/desk/${d.id}`)));
    w.append(grid);
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ setup: branding, notices, groups, directory
  async function setup() {
    const w = wrap(head(t("setup"), "Branding, notices, room access groups and the staff directory. Every change is written to the audit log."));
    const field = (label, el) => h("div", { class: "field", style: "margin-bottom:12px" }, h("label", {}, label), el);
    const input = (val, attrs) => h("input", { class: "input", value: val || "", ...(attrs || {}) });
    const say = (fn) => async () => { try { await fn(); I.toast(t("saved")); route(); } catch (e) { I.toast(e.message, true); } };
    const now = Math.floor(Date.now() / 1000);

    // branding
    const b = await api("/api/brand");
    const org = input(b.org_name, { maxlength: 60 }), orgAr = input(b.org_name_ar, { maxlength: 60, dir: "rtl" });
    let theme = b.theme, logo;
    const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp" });
    file.onchange = () => {
      const f = file.files[0];
      if (!f) return;
      if (f.size > 40000) { I.toast("Use an image under 40 KB.", true); file.value = ""; return; }
      const rd = new FileReader(); rd.onload = () => { logo = String(rd.result).split(",")[1]; }; rd.readAsDataURL(f);
    };
    if (isAdmin()) w.append(h("div", { class: "group-title" }, "Branding"), h("div", { class: "card" },
      field("Organisation name", org), field("Organisation name (Arabic)", orgAr),
      field("Door panel theme", I.seg([["sage", "Sage"], ["ivory", "Ivory"], ["graphite", "Graphite"]], theme, (v) => { theme = v; })),
      field(b.logo ? "Replace the logo (PNG, JPEG or WebP, under 40 KB)" : "Logo (PNG, JPEG or WebP, under 40 KB)", file),
      h("div", { class: "row" }, btn("btn btn-fill btn-sm", t("save"), say(() => api("/api/admin/brand", { method: "PUT", body: { org_name: org.value, org_name_ar: orgAr.value, theme, ...(logo ? { logo } : {}) } }))),
        b.logo ? btn("btn btn-gray btn-sm", "Remove logo", say(() => api("/api/admin/brand", { method: "PUT", body: { org_name: org.value, org_name_ar: orgAr.value, theme, logo: "" } }))) : null)));

    // notices
    const notices = await api("/api/admin/notices");
    const nt = input("", { maxlength: 80, placeholder: "Title" }), ntAr = input("", { maxlength: 80, placeholder: "Title (Arabic)", dir: "rtl" });
    const nb = input("", { maxlength: 300, placeholder: "Details (optional)" });
    let hours = 24;
    const ng = h("div", { class: "group" });
    notices.filter((n) => n.ends > now).forEach((n) => ng.append(h("div", { class: "cell" },
      h("div", { class: "cell-main" }, h("div", { class: "t-head" }, n.title), h("div", { class: "cell-sub" }, `${n.body || ""} · ${t("until")} ${I.day(n.ends)} ${I.time(n.ends)}`)),
      btn("btn btn-danger btn-xs", "Remove", say(() => api(`/api/admin/notices/${n.id}`, { method: "DELETE" }))))));
    w.append(h("div", { class: "group-title" }, "Notices on door panels and boards"), ng.children.length ? ng : null, h("div", { class: "card", style: "margin-top:8px" },
      field("New notice", nt), field("", ntAr), field("", nb),
      field("Show for", I.seg([[4, "4 h"], [24, "1 day"], [168, "1 week"]], hours, (v) => { hours = v; })),
      btn("btn btn-fill btn-sm", "Post notice", say(() => api("/api/admin/notices", { method: "POST", body: { title: nt.value, title_ar: ntAr.value, body: nb.value, starts: now - 60, ends: now + hours * 3600 } })))),
      h("p", { class: "group-foot" }, "Board for a lobby or corridor screen: " + I.meta.floors.map((f) => `${location.origin}/board/${f.id}`).join("  ")));

    if (!isAdmin()) { view.replaceChildren(w); return; }

    // groups
    const [groups, people, rooms] = await Promise.all([api("/api/admin/groups"), api("/api/people?limit=200"),
      Promise.all(I.meta.floors.map((f) => api(`/api/floors/${f.id}/live`))).then((fl) => fl.flatMap((f) => f.rooms))]);
    w.append(h("div", { class: "group-title" }, "Room access groups"));
    groups.forEach((g) => {
      const pick = (items, chosen, label) => { const set = new Set(chosen); return [set, h("div", { class: "chips", style: "max-height:132px;overflow:auto" }, ...items.map((it) => {
        const c = h("button", { class: "chip", type: "button", "aria-pressed": String(set.has(it.id)) }, label(it));
        c.onclick = () => { set.has(it.id) ? set.delete(it.id) : set.add(it.id); c.setAttribute("aria-pressed", String(set.has(it.id))); };
        return c; }))]; };
      const [rs, rEl] = pick(rooms, g.rooms, (r) => I.name(r)), [us, uEl] = pick(people, g.users, (p) => I.name(p));
      w.append(h("div", { class: "card", style: "margin-bottom:8px" }, h("div", { class: "t-head" }, g.name),
        field("Rooms only this group may book", rEl), field("People in the group", uEl),
        h("div", { class: "row" }, btn("btn btn-fill btn-sm", t("save"), say(async () => {
          await api(`/api/admin/groups/${g.id}/rooms`, { method: "PUT", body: { ids: [...rs] } });
          await api(`/api/admin/groups/${g.id}/users`, { method: "PUT", body: { ids: [...us] } }); })),
          btn("btn btn-danger btn-sm", "Delete group", say(() => api(`/api/admin/groups/${g.id}`, { method: "DELETE" }))))));
    });
    const gn = input("", { maxlength: 60, placeholder: "New group name" });
    w.append(h("div", { class: "card" }, field("", gn), btn("btn btn-fill btn-sm", "Add group", say(() => api("/api/admin/groups", { method: "POST", body: { name: gn.value } })))),
      h("p", { class: "group-foot" }, "A room with no group is open to everyone. Admins can always book."));

    // directory
    const csv = h("input", { type: "file", accept: ".csv,text/csv" });
    const off = h("label", { class: "switch" }, h("input", { type: "checkbox" }), h("span"));
    w.append(h("div", { class: "group-title" }, "Staff directory"), h("div", { class: "card" },
      h("p", { class: "t-foot", style: "margin-top:0" }, "Upload a CSV exported from your directory. Columns: external_id, email, name, name_ar, dept, role, groups (separated by ;). Up to 500 people per file; for more, use scripts/directory_sync.py on the server."),
      field("CSV file", csv), h("div", { class: "row", style: "margin-bottom:12px" }, off, h("span", { class: "t-foot" }, "Switch off directory accounts that are not in this file")),
      btn("btn btn-fill btn-sm", "Import", async () => {
        const f = csv.files[0];
        if (!f) return;
        const rows = (await f.text()).split(/\r?\n/).filter((l) => l.trim()).map((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim()));
        const cols = rows.shift().map((c) => c.toLowerCase());
        const peopleIn = rows.map((r) => { const o = {}; cols.forEach((c, i) => { if (r[i]) o[c] = c === "groups" ? r[i].split(";").map((x) => x.trim()).filter(Boolean) : r[i]; }); return o; });
        try { const res = await api("/api/admin/directory/import", { method: "POST", body: { people: peopleIn, deactivate_missing: off.querySelector("input").checked } });
          I.toast(`${res.created} new, ${res.updated} updated, ${res.deactivated} switched off`); } catch (e) { I.toast(e.message, true); }
      })));

    // connectors
    const ig = await api("/api/admin/integrations");
    w.append(h("div", { class: "group-title" }, "Calendar connectors"), h("div", { class: "card" }, h("p", { class: "t-foot", style: "margin:0" },
      ig.enabled.length ? `On: ${ig.enabled.join(", ")}. Waiting to send: ${ig.waiting}.` : "Off. Diwan sends nothing outside this server. A connector can only be switched on in the server's own settings (DIWAN_INTEGRATIONS).")));
    view.replaceChildren(w);
  }

  // ------------------------------------------------------------------ audit
  async function audit() {
    const a = await api("/api/admin/audit?limit=300");
    const w = wrap(head(t("audit"), "Append-only. The database rejects any edit or delete, and each entry carries the hash of the one before."));
    w.append(h("div", { class: "card", style: "margin-bottom:14px" }, h("div", { class: "row" },
      h("span", { class: "icon-tile", style: `background:${a.verify.ok ? "var(--green)" : "var(--red)"}`, html: icon("shield") }),
      h("div", {}, h("div", { class: "t-head" }, a.verify.ok ? t("chain_ok") : `${t("chain_bad")} #${a.verify.broken_at}`), h("div", { class: "t-cap" }, `${I.n(a.verify.checked)} ${t("entries")}`)))));
    const tb = h("table", { class: "table" }, h("thead", {}, h("tr", {}, ...["#", "Time", "Actor", "Action", "Entity", "Detail", "Hash"].map((x) => h("th", {}, x)))));
    const body = h("tbody");
    a.rows.forEach((r) => body.append(h("tr", {}, h("td", { class: "num t-foot" }, r.id), h("td", { class: "num t-foot", style: "white-space:nowrap" }, `${I.day(r.ts)} ${I.time(r.ts)}`),
      h("td", {}, r.actor), h("td", {}, h("span", { class: "badge tint" }, r.action)), h("td", { class: "t-foot" }, r.entity),
      h("td", { class: "t-cap", style: "max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", title: r.detail }, r.detail),
      h("td", { style: "font:12px var(--mono);color:var(--label2)" }, r.hash.slice(0, 10)))));
    tb.append(body);
    w.append(h("div", { class: "table-wrap" }, tb));
    view.replaceChildren(w);
  }

  route();
  I.live(refresh);
})();
