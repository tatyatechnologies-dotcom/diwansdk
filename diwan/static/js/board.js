/* Lobby or corridor board: every room on one floor, with notices. Read only. Polls every 10 s. */
(async function () {
  "use strict";
  const floorId = Number(document.getElementById("bd").dataset.floor);
  await I.boot();
  const { h, t } = I;
  const $ = (id) => document.getElementById(id);
  const qp = new URLSearchParams(location.search).get("lang");
  if (qp) I.setLang(qp, { local: true });
  let logoV = null;
  const seen = {};   // room id -> last state, so a card turns over only when its room changes
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the board uses the same device token as a door panel
  async function get(url) {
    const headers = {};
    try {
      const m = location.hash.match(/token=([^&]+)/);
      if (m) { localStorage.setItem("diwan_panel_token", decodeURIComponent(m[1])); history.replaceState(null, "", location.pathname + location.search); }
      const tok = localStorage.getItem("diwan_panel_token");
      if (tok) headers["X-Panel-Token"] = tok;
    } catch (e) { /* storage blocked */ }
    const r = await fetch(url, { headers, credentials: "same-origin" });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }

  function line(r) {
    const label = (b) => (b.private ? t("private_meeting") : b.title || "Meeting");
    if (r.current) return `${label(r.current)} · ${t("until")} ${I.time(r.current.end)}`;
    if (r.state === "closed") return "";
    if (r.next) return `${t("free_until")} ${I.time(r.next.start)}`;
    return t("free_all_day");
  }

  async function poll() {
    let d;
    try { d = await get(`/api/board/${floorId}`); } catch (e) { $("bd").style.opacity = ".55"; return; }
    $("bd").style.opacity = "";
    if (d.tz) I.tz = d.tz;
    document.body.dataset.theme = d.brand.theme;
    const org = I.lang === "ar" && d.brand.org_name_ar ? d.brand.org_name_ar : d.brand.org_name;
    $("bd-title").textContent = [org, I.name(d.floor)].filter(Boolean).join(" · ");
    if (d.brand.logo && logoV !== d.brand.v) {
      logoV = d.brand.v;
      get(`/api/panel/${d.rooms.length ? d.rooms[0].id : 0}/logo`).then((b) => { I.wording(b.strings); if (b.logo) { $("bd-logo").src = b.logo; $("bd-logo").hidden = false; } }).catch(() => { logoV = null; });
    }
    $("bd-notices").replaceChildren(...d.notices.map((n) => h("div", { class: "pn-notice" },
      h("div", { class: "t" }, I.lang === "ar" && n.title_ar ? n.title_ar : n.title), h("div", { class: "m" }, I.lang === "ar" && n.body_ar ? n.body_ar : n.body))));
    $("bd-grid").replaceChildren(...d.rooms.map((r) => h("div", { class: `bd-room st-${r.state}${!calm && seen[r.id] && seen[r.id] !== r.state ? " flip" : ""}` },
      h("h2", {}, I.name(r)), h("div", { class: "s" }, I.stateLabel(r.state)), h("div", { class: "m num" }, line(r)),
      h("div", { class: "m" }, `${I.n(r.capacity)} ${t("seats")}${r.zone ? " · " + r.zone : ""}`))));
    d.rooms.forEach((r) => { seen[r.id] = r.state; });
  }
  setInterval(() => { $("bd-clock").textContent = I.time(Date.now() / 1000); }, 1000);
  poll(); setInterval(poll, 10000);
})();
