/* Diwan server page: the state of the server itself, refreshed every two seconds. */
(async function () {
  "use strict";
  await I.boot();
  const { h, api } = I;
  const root = document.getElementById("sv");

  const L = {
    en: {
      title: "Server", dashboard: "Dashboard", eyebrow: "Diwan server", running: "Running", unreachable: "Not reachable", since: "Running since", up: "Up for",
      version: "Version", build: "Build", mode: "Mode", demo: "Demonstration", production: "Production", tz: "Time zone", engine: "Database engine", runtime: "Runtime",
      rooms: "Rooms", desks: "Desks", people: "People", today: "Bookings today", now: "Meetings in progress", stored: "Bookings stored", audit: "Audit entries", size: "Database size",
      rooms_s: "{f} floors, {b} buildings", today_s: "{n} for rooms", now_s: "checked in right now", stored_s: "in {file}", audit_s: "last change {t}", size_s: "one file on this machine",
      connect: "Connect a device", connect_lead: "Devices on the same network open this address. Nothing is fetched from outside this server.",
      no_addr: "This machine has no network address yet. Connect it to the network to reach it from other devices.", also: "Also reachable at",
      p_book: "Door panel with the host", p_book_s: "Opens one panel straight away, for an iPad", p_panel: "Door panel", p_panel_s: "Pick the room once; the panel stays on it", p_app: "Staff app", p_app_s: "iPad and phone", p_dash: "Dashboard", p_dash_s: "Managers and admins",
      qr: "Scan for the staff app", qr_panel: "Scan on the iPad for the door panel", panels: "Door panels", panels_n: "{a} of {b} online", never: "never seen", online: "Online", offline: "Offline",
      devices: "Connected devices", devices_lead: "Seen in the last hour. Counted as connected when heard from within two minutes.", none: "No device has connected since the server started.",
      requests: "requests", request: "request", k_panel: "Door panels", k_ipad_panel: "iPad door panels", k_ipad: "iPads", k_phone: "Phones", k_tablet: "Tablets", k_computer: "Computers", k_dashboard: "Dashboards",
      d_panel: "Door panel", d_ipad_panel: "iPad door panel", d_ipad: "iPad", d_phone: "Phone", d_tablet: "Tablet", d_computer: "Computer", d_dashboard: "Dashboard", this_machine: "this machine",
      services: "Services", s_db: "Database", s_db_ok: "Answering", s_sched: "Auto-release scheduler", s_sched_s: "Frees rooms nobody checked into. Last run {t}", s_signin: "Sign-in",
      s_signin_on: "Required for every screen", s_signin_off: "Open for the demonstration", s_panel: "Door panel pairing code", s_panel_on: "Required", s_panel_off: "Not set",
      s_out: "Data leaving this server", s_out_no: "None", s_out_yes: "Calendar connector on", ok: "OK", check: "Check", waiting: "starting",
      foot: "This page updates by itself every two seconds.", updated: "Updated", ago_s: "{n} s ago", ago_m: "{n} min ago", ago_h: "{n} h ago", just: "just now",
      denied: "The server page is for managers and admins.", d: "d", hh: "h", mm: "min", ss: "s", kb: "KB", mb: "MB",
    },
    ar: {
      title: "الخادم", dashboard: "لوحة الإدارة", eyebrow: "خادم ديوان", running: "يعمل", unreachable: "تعذّر الوصول", since: "يعمل منذ", up: "مدة التشغيل",
      version: "الإصدار", build: "البناء", mode: "الوضع", demo: "عرض تجريبي", production: "تشغيل فعلي", tz: "المنطقة الزمنية", engine: "محرك قاعدة البيانات", runtime: "بيئة التشغيل",
      rooms: "القاعات", desks: "المكاتب", people: "الأشخاص", today: "حجوزات اليوم", now: "اجتماعات منعقدة الآن", stored: "الحجوزات المحفوظة", audit: "سجلات التدقيق", size: "حجم قاعدة البيانات",
      rooms_s: "{f} طوابق، {b} مبانٍ", today_s: "{n} للقاعات", now_s: "تم تسجيل الحضور الآن", stored_s: "في {file}", audit_s: "آخر تغيير {t}", size_s: "ملف واحد على هذا الجهاز",
      connect: "ربط جهاز", connect_lead: "تفتح الأجهزة على الشبكة نفسها هذا العنوان. لا يُجلب شيء من خارج هذا الخادم.",
      no_addr: "لا يوجد عنوان شبكة لهذا الجهاز بعد. صِله بالشبكة للوصول إليه من الأجهزة الأخرى.", also: "متاح أيضًا على",
      p_book: "شاشة الباب مع المضيف", p_book_s: "تفتح شاشة واحدة مباشرة، للآيباد", p_panel: "شاشة الباب", p_panel_s: "اختر القاعة مرة واحدة وتبقى الشاشة عليها", p_app: "تطبيق الموظفين", p_app_s: "الآيباد والهاتف", p_dash: "لوحة الإدارة", p_dash_s: "للمديرين والمسؤولين",
      qr: "امسح لفتح تطبيق الموظفين", qr_panel: "امسح من الآيباد لفتح شاشة الباب", panels: "شاشات الأبواب", panels_n: "{a} من {b} متصلة", never: "لم تتصل بعد", online: "متصلة", offline: "غير متصلة",
      devices: "الأجهزة المتصلة", devices_lead: "شوهدت خلال الساعة الأخيرة. يُعدّ الجهاز متصلًا إذا وصل منه طلب خلال دقيقتين.", none: "لم يتصل أي جهاز منذ تشغيل الخادم.",
      requests: "طلب", request: "طلب", k_panel: "شاشات الأبواب", k_ipad_panel: "شاشات أبواب آيباد", k_ipad: "أجهزة آيباد", k_phone: "هواتف", k_tablet: "أجهزة لوحية", k_computer: "حواسيب", k_dashboard: "لوحات إدارة",
      d_panel: "شاشة باب", d_ipad_panel: "شاشة باب (آيباد)", d_ipad: "آيباد", d_phone: "هاتف", d_tablet: "جهاز لوحي", d_computer: "حاسوب", d_dashboard: "لوحة إدارة", this_machine: "هذا الجهاز",
      services: "الخدمات", s_db: "قاعدة البيانات", s_db_ok: "تستجيب", s_sched: "مجدول الإلغاء التلقائي", s_sched_s: "يحرر القاعات التي لم يُسجَّل الحضور فيها. آخر تشغيل {t}", s_signin: "تسجيل الدخول",
      s_signin_on: "مطلوب لكل شاشة", s_signin_off: "مفتوح للعرض التجريبي", s_panel: "رمز ربط شاشات الأبواب", s_panel_on: "مطلوب", s_panel_off: "غير مضبوط",
      s_out: "بيانات تغادر هذا الخادم", s_out_no: "لا شيء", s_out_yes: "رابط التقويم مفعّل", ok: "سليم", check: "تحقق", waiting: "قيد البدء",
      foot: "تتحدث هذه الصفحة تلقائيًا كل ثانيتين.", updated: "آخر تحديث", ago_s: "قبل {n} ث", ago_m: "قبل {n} د", ago_h: "قبل {n} س", just: "الآن",
      denied: "صفحة الخادم للمديرين والمسؤولين.", d: "ي", hh: "س", mm: "د", ss: "ث", kb: "ك.ب", mb: "م.ب",
    },
  };
  const t = (k, vars) => { let s = (L[I.lang] && L[I.lang][k]) || L.en[k] || k; for (const [a, b] of Object.entries(vars || {})) s = s.replace("{" + a + "}", b); return s; };
  document.title = t("title") + " · Diwan";
  document.getElementById("sv-dash").textContent = t("dashboard");
  const brand = I.meta && I.meta.brand;
  document.getElementById("sv-org").textContent = (brand && (I.lang === "ar" ? brand.org_name_ar || brand.org_name : brand.org_name)) || t("title");

  let skew = 0, data = null, lost = false;
  const now = () => Date.now() / 1000 + skew;
  const fmt = (ts, o) => new Intl.DateTimeFormat(I.locale(), { timeZone: I.tz, hour12: false, ...o }).format(ts * 1000);
  const clockT = (ts) => fmt(ts, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const ago = (ts) => { const s = Math.max(0, Math.round(now() - ts)); return s < 3 ? t("just") : s < 90 ? t("ago_s", { n: I.n(s) }) : s < 5400 ? t("ago_m", { n: I.n(Math.round(s / 60)) }) : t("ago_h", { n: I.n(Math.round(s / 3600)) }); };
  const two = (v) => I.n(v, { minimumIntegerDigits: 2 });
  const upFor = (s) => { s = Math.max(0, Math.floor(s)); const d = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60); return (d ? `${I.n(d)} ${t("d")} ` : "") + `${two(hh)} ${t("hh")} ${two(mm)} ${t("mm")} ${two(s % 60)} ${t("ss")}`; };
  const bytes = (b) => b >= 1048576 ? `${I.n(b / 1048576, { maximumFractionDigits: 1 })} ${t("mb")}` : `${I.n(Math.max(1, Math.round(b / 1024)))} ${t("kb")}`;
  const set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };

  // ---- the page is built once; after that only the text inside it changes
  const el = {};
  const fact = (key, label) => h("div", { class: "sv-fact" }, h("dt", {}, label), el[key] = h("dd", {}, " "));
  const fig = (key, label, lead) => h("div", { class: "sv-fig" + (lead ? " is-lead" : "") }, h("div", { class: "l" }, label), el[key] = h("div", { class: "v" }, " "), el[key + "_s"] = h("div", { class: "s" }, " "));
  const card = (title, sideKey, ...kids) => h("section", { class: "sv-card" }, h("div", { class: "sv-h" }, h("h2", {}, title), sideKey ? el[sideKey] = h("span", {}, "") : null), ...kids);

  function build() {
    root.replaceChildren(
      h("section", { class: "sv-hero" },
        h("div", {}, h("div", { class: "sv-eyebrow" }, t("eyebrow")),
          h("div", { class: "sv-state" }, el.lamp = h("i", { class: "sv-lamp" }), el.state = h("h1", {}, t("running"))),
          el.since = h("div", { class: "sv-since" }, " "), el.up = h("div", { class: "sv-up num" }, " ")),
        h("dl", { class: "sv-facts" }, fact("version", t("version")), fact("mode", t("mode")), fact("build", t("build")), fact("tz", t("tz")), fact("engine", t("engine")), fact("runtime", t("runtime")))),
      h("div", { class: "sv-figs" }, fig("today", t("today"), true), fig("in_progress", t("now")), fig("rooms", t("rooms")), fig("desks", t("desks")),
        fig("people", t("people")), fig("bookings", t("stored")), fig("audit", t("audit")), fig("size", t("size"))),
      h("div", { class: "sv-cols" },
        card(t("connect"), null, h("p", { class: "sv-lead" }, t("connect_lead")), el.connect = h("div", {})),
        card(t("services"), null, el.services = h("div", { class: "sv-rows" }))),
      h("div", { class: "sv-cols" },
        card(t("panels"), "panels_n", el.panels = h("div", { class: "sv-rows" })),
        card(t("devices"), null, h("p", { class: "sv-lead" }, t("devices_lead")), el.kinds = h("div", { class: "sv-kinds" }), el.devices = h("div", { class: "sv-rows" }))),
      h("div", { class: "sv-foot" }, h("span", {}, t("foot")), el.updated = h("span", { class: "num" }, "")));
  }

  const bump = (key, v) => { const e = el[key]; if (e.textContent === v) return; const had = e.textContent.trim(); e.textContent = v; if (had) { e.classList.remove("is-bump"); void e.offsetWidth; e.classList.add("is-bump"); } };
  const row = (dot, main, sub, right) => h("div", { class: "sv-row" }, dot ? h("i", { class: "sv-dot " + dot }) : null, h("div", { class: "m" }, h("b", {}, main), sub ? h("span", {}, sub) : null), right ? h("div", { class: "r" }, right) : null);
  let connectKey = "";

  function paint(d) {
    const db = d.database;
    set(el.version, d.version); set(el.build, d.build); set(el.mode, t(d.mode)); set(el.tz, d.timezone); set(el.engine, db.engine); set(el.runtime, "Python " + d.python);
    set(el.since, `${t("since")} ${fmt(d.started, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${clockT(d.started)}`);
    bump("today", I.n(db.bookings_today)); set(el.today_s, t("today_s", { n: I.n(db.rooms_today) }));
    bump("in_progress", I.n(db.in_progress)); set(el.in_progress_s, t("now_s"));
    bump("rooms", I.n(db.rooms)); set(el.rooms_s, t("rooms_s", { f: I.n(db.floors), b: I.n(db.buildings) }));
    bump("desks", I.n(db.desks)); bump("people", I.n(db.people));
    bump("bookings", I.n(db.bookings)); set(el.bookings_s, t("stored_s", { file: db.file }));
    bump("audit", I.n(db.audit_entries));
    bump("size", bytes(db.size_bytes)); set(el.size_s, t("size_s"));

    // addresses: rebuilt only when they change, so the QR image does not reload every two seconds
    const c = d.connect, key = JSON.stringify(c);
    if (key !== connectKey) {
      connectKey = key;
      const urls = c.addresses.map((a) => `${c.scheme}://${a}${(c.scheme === "http" && c.port === 80) || (c.scheme === "https" && c.port === 443) ? "" : ":" + c.port}`);
      if (!urls.length) el.connect.replaceChildren(h("div", { class: "sv-empty" }, t("no_addr")));
      else el.connect.replaceChildren(
        h("div", { class: "sv-connect" },
          h("div", {}, h("span", { class: "sv-addr" }, urls[0]), ...urls.slice(1).map((u) => h("span", { class: "sv-addr" }, u)),
            h("div", { class: "sv-paths" },
              row(null, t("p_book"), t("p_book_s"), "/book"), row(null, t("p_panel"), t("p_panel_s"), "/panel"), row(null, t("p_app"), t("p_app_s"), "/app"), row(null, t("p_dash"), t("p_dash_s"), "/console"))),
          h("div", { class: "sv-qrs" },
            h("div", { class: "sv-qr" }, h("img", { src: "/api/qr.svg?data=" + encodeURIComponent(urls[0] + "/app"), alt: t("qr"), width: 128, height: 128 }), h("span", {}, t("qr"))),
            h("div", { class: "sv-qr" }, h("img", { src: "/api/qr.svg?data=" + encodeURIComponent(urls[0] + "/book"), alt: t("qr_panel"), width: 128, height: 128 }), h("span", {}, t("qr_panel"))))));
    }

    const sc = d.scheduler, se = d.security;
    const tag = (cls, txt) => h("span", { class: "sv-tag " + cls }, txt);
    el.services.replaceChildren(
      row("on", t("s_db"), `${t("s_db_ok")} · ${db.engine}`, tag("ok", t("ok"))),
      row(sc.ok ? "on" : "off", t("s_sched"), t("s_sched_s", { t: sc.last_run ? ago(sc.last_run) : t("waiting") }), tag(sc.ok ? "ok" : "warn", sc.ok ? t("ok") : t("check"))),
      row(null, t("s_signin"), se.sign_in_required ? t("s_signin_on") : t("s_signin_off"), tag(se.sign_in_required ? "ok" : "gold", t(d.mode))),
      row(null, t("s_panel"), null, tag(se.panel_code_required ? "ok" : "", se.panel_code_required ? t("s_panel_on") : t("s_panel_off"))),
      row(null, t("s_out"), null, tag(se.sends_outside ? "gold" : "ok", se.sends_outside ? t("s_out_yes") : t("s_out_no"))));

    set(el.panels_n, t("panels_n", { a: I.n(d.panels_online), b: I.n(d.panels.length) }));
    el.panels.replaceChildren(...d.panels.map((p) => row(p.online ? "on" : "off", I.name(p, "room"), I.name(p, "floor"),
      p.last_seen ? h("span", {}, tag(p.online ? "ok" : "warn", t(p.online ? "online" : "offline")), h("div", { class: "num", style: "margin-top:3px", "data-ago": p.last_seen }, ago(p.last_seen))) : t("never"))));

    const act = d.devices_active;
    el.kinds.replaceChildren(...Object.keys(act).filter((k) => act[k]).map((k) => h("span", { class: "sv-kind" }, h("b", {}, I.n(act[k])), t("k_" + k))));
    el.devices.replaceChildren(...(d.devices.length ? d.devices.map((v) => row(v.active ? "on" : "", t("d_" + v.kind) + (v.room ? " · " + I.name(v, "room") : ""),
      h("span", {}, h("span", { class: "sv-mono" }, v.address), /^(127\.|::1)/.test(v.address) ? ` · ${t("this_machine")}` : "", ` · ${I.n(v.requests)} ${t(v.requests === 1 ? "request" : "requests")}`),
      h("span", { class: "num", "data-ago": v.last }, ago(v.last)))) : [h("div", { class: "sv-empty" }, t("none"))]));
  }

  function second() {
    if (!data) return;
    set(el.up, `${t("up")} ${upFor(lost ? data.uptime : now() - data.started)}`);
    set(el.audit_s, t("audit_s", { t: data.database.last_change ? ago(data.database.last_change) : "" }));
    root.querySelectorAll("[data-ago]").forEach((e) => set(e, ago(Number(e.dataset.ago))));
  }

  async function load() {
    try {
      const d = await api("/api/server", { timeout: 6000 });
      skew = d.now - Date.now() / 1000;
      if (!data) build();
      data = d; lost = false;
      paint(d);
      el.lamp.classList.remove("is-down"); set(el.state, t("running")); set(el.updated, `${t("updated")} ${clockT(d.now)}`);
    } catch (e) {
      if (e.status === 403) { root.replaceChildren(h("p", { class: "sv-note" }, t("denied"))); return false; }
      if (data) { lost = true; el.lamp.classList.add("is-down"); set(el.state, t("unreachable")); }
      else root.replaceChildren(h("p", { class: "sv-note" }, e.message));
    }
    second();
    return true;
  }

  if (await load() === false) return;
  let busy = false, n = 0;
  setInterval(async () => { second(); if (busy || ++n % 2) return; busy = true; await load(); busy = false; }, 1000);
})();
