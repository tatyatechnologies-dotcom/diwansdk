(async function () {
  "use strict";
  await I.boot();
  // spheres gather behind the frosted card; move the cursor or tap to push them
  if (window.DiwanOrbs) DiwanOrbs(document.getElementById("si-orbs"), { size: 1.3, anchor: (w, h) => ({ x: w / 2, y: h * 0.5 }) }).start();
  const form = document.getElementById("signin");
  const msg = document.getElementById("si-msg");
  // Only go back to a page on this site, never to an address someone put in the link.
  const want = new URLSearchParams(location.search).get("next") || "/app";
  const next = /^\/(?![\/\\])[\w\-\/]*$/.test(want) ? want : "/app";
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    msg.textContent = "";
    const email = form.email.value.trim(), password = form.password.value;
    if (!email || !password) { msg.textContent = I.t("signin_missing"); return; }
    const btn = form.querySelector("button");
    btn.disabled = true;
    try {
      const body = { email, password };
      if (form.code.value.trim()) body.code = form.code.value.trim();
      await I.api("/api/signin", { method: "POST", body });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { location.replace(next); return; }
      // the green of the button opens over the page, then the app loads
      const r = btn.getBoundingClientRect();
      const cover = I.h("div", { class: "si-cover", style: `--x:${r.left + r.width / 2}px;--y:${r.top + r.height / 2}px` });
      document.body.append(cover);
      setTimeout(() => location.replace(next), 420);
    } catch (e) {
      btn.disabled = false;
      if (e.data && e.data.need_code) {   // password was right; this account also needs its authenticator code
        const first = document.getElementById("si-code-row").hidden;
        document.getElementById("si-code-row").hidden = false;
        form.code.value = ""; form.code.focus();
        msg.textContent = first ? "" : e.data.detail;
        return;
      }
      msg.textContent = e.status === 401 ? I.t("signin_wrong") : e.message;
      form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
      form.password.value = "";
    }
  });
})();
