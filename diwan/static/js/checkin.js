(async function () {
  "use strict";
  await I.boot();
  const el = document.getElementById("ci");
  const msg = document.getElementById("ci-msg");
  try {
    const b = await I.api(`/api/checkin/${el.dataset.kind}/${el.dataset.rid}`, { method: "POST" });
    msg.textContent = `${I.t("checked_in_ok")} · ${I.range(b.start, b.end)}`;
    msg.style.color = "var(--green)";
  } catch (e) {
    msg.textContent = e.message;
    // QR booking: no booking here, so offer to take the room now if it is free
    if (e.status === 404 && el.dataset.kind === "room") {
      const b = I.h("button", { class: "btn btn-fill btn-pill", type: "button", style: "margin:0 0 12px" }, I.t("book_here_now"));
      b.onclick = async () => {
        const now = Math.floor(Date.now() / 1000), s = now - (now % 60);
        try {
          const r = await I.api("/api/bookings", { method: "POST", body: { kind: "room", resource_id: Number(el.dataset.rid), start: s, end: s + 1800, title: "Quick booking" } });
          if (r.status === "confirmed") await I.api(`/api/bookings/${r.ids[0]}/checkin`, { method: "POST" });
          msg.textContent = r.status === "pending" ? I.t("sent_approval") : `${I.t("booked_ok")} · ${I.range(s, s + 1800)}`;
          msg.style.color = "var(--green)"; b.remove();
        } catch (err) { msg.textContent = err.message; }
      };
      msg.after(b);
    }
  }
})();
