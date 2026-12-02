/* Diwan orbs: glossy spheres in the brand colours that gather around a point, move out of the way of a finger
   or cursor, keep the momentum of a flick, knock into each other and drift back. A tap sends them flying.
   Drawn on a 2D canvas with light and shadow, so it needs no 3D library and nothing from outside the server.

   const o = DiwanOrbs(canvas, { anchor: (w, h) => ({ x: w / 2, y: h / 2 }), size: 1 });
   o.start(); o.stop(); */
(function () {
  "use strict";
  const PALETTE = ["#0A786B", "#560F12", "#D0B26C", "#F7F3EA", "#187373", "#7a1d24", "#e3c98b", "#0A786B", "#D0B26C", "#560F12", "#F7F3EA", "#187373", "#D0B26C", "#0A786B"];

  function shade(hex, f) {   // f > 0 lightens towards white, f < 0 darkens towards black
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return "rgb(" + c.map((v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))).join(",") + ")";
  }

  window.DiwanOrbs = function (canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext("2d");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, running = false, wanted = false;
    const balls = [];
    const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, down: false };

    function anchor() { return opts.anchor ? opts.anchor(w, h) : { x: w / 2, y: h / 2 }; }
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!balls.length) seed();
      if (calm) draw();
    }
    function seed() {
      const a = anchor(), unit = Math.min(w, h) * 0.055 * (opts.size || 1);
      (opts.colors || PALETTE).forEach((col, i) => {
        const r = unit * (0.7 + ((i * 37) % 10) / 10 * 1.3);
        const ang = i * 2.4, dist = unit * 2.5 + (i % 4) * unit;
        balls.push({ x: a.x + Math.cos(ang) * dist, y: a.y + Math.sin(ang) * dist, vx: 0, vy: 0, r, col,
          hi: shade(col, 0.55), lo: shade(col, -0.55) });
      });
      balls.sort((p, q) => p.r - q.r);   // small ones behind, large ones in front
    }

    function step(dt) {
      const a = anchor();
      const k = 0.0016 * dt, damp = Math.pow(0.935, dt);
      for (const b of balls) {
        b.vx += (a.x - b.x) * k; b.vy += (a.y - b.y) * k;          // drawn back to the cluster
        const dx = b.x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy) || 1, reach = b.r + 90;
        if (d < reach) {                                             // moves out of the finger's way
          const push = (1 - d / reach) * 1.6 * dt;
          b.vx += dx / d * push + ptr.vx * 0.04 * dt; b.vy += dy / d * push + ptr.vy * 0.04 * dt;
        }
        b.vx *= damp; b.vy *= damp;
        b.x += b.vx * dt; b.y += b.vy * dt;
      }
      for (let i = 0; i < balls.length; i++) {                       // spheres knock into each other
        for (let j = i + 1; j < balls.length; j++) {
          const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, min = p.r + q.r, d = Math.hypot(dx, dy);
          if (d > 0 && d < min) {
            const nx = dx / d, ny = dy / d, over = (min - d) / 2;
            p.x -= nx * over; p.y -= ny * over; q.x += nx * over; q.y += ny * over;
            const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
            if (rel < 0) {
              const mp = p.r * p.r, mq = q.r * q.r, j2 = -(1.55) * rel / (1 / mp + 1 / mq);
              p.vx -= j2 * nx / mp; p.vy -= j2 * ny / mp; q.vx += j2 * nx / mq; q.vy += j2 * ny / mq;
            }
          }
        }
      }
      ptr.vx *= 0.8; ptr.vy *= 0.8;
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const b of balls) {
        // soft contact shadow
        const sh = ctx.createRadialGradient(b.x + b.r * 0.25, b.y + b.r * 1.05, 0, b.x + b.r * 0.25, b.y + b.r * 1.05, b.r * 1.1);
        sh.addColorStop(0, "rgba(0,0,0,.22)"); sh.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(b.x + b.r * 0.25, b.y + b.r * 1.05, b.r * 1.1, b.r * 0.45, 0, 0, 7); ctx.fill();
        // the sphere, lit from the top left
        const g = ctx.createRadialGradient(b.x - b.r * 0.38, b.y - b.r * 0.42, b.r * 0.05, b.x, b.y, b.r * 1.08);
        g.addColorStop(0, b.hi); g.addColorStop(0.42, b.col); g.addColorStop(1, b.lo);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        // light bouncing back up into the lower edge
        const rim = ctx.createRadialGradient(b.x + b.r * 0.2, b.y + b.r * 0.75, 0, b.x + b.r * 0.2, b.y + b.r * 0.75, b.r * 0.7);
        rim.addColorStop(0, "rgba(255,255,255,.16)"); rim.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        // specular highlight
        const sp = ctx.createRadialGradient(b.x - b.r * 0.4, b.y - b.r * 0.48, 0, b.x - b.r * 0.4, b.y - b.r * 0.48, b.r * 0.32);
        sp.addColorStop(0, "rgba(255,255,255,.75)"); sp.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = sp; ctx.beginPath(); ctx.arc(b.x - b.r * 0.4, b.y - b.r * 0.48, b.r * 0.32, 0, 7); ctx.fill();
      }
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(3, (now - (last || now)) / 16.67 || 1);
      last = now;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    }

    function local(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function onMove(e) {
      const p = local(e), now = performance.now(), gap = Math.max(8, now - ptr.t);
      if (ptr.t) { ptr.vx = (p.x - ptr.x) / gap * 16; ptr.vy = (p.y - ptr.y) / gap * 16; }
      ptr.x = p.x; ptr.y = p.y; ptr.t = now;
    }
    function onDown(e) {                                             // a tap sends nearby spheres flying
      const p = local(e);
      ptr.x = p.x; ptr.y = p.y; ptr.t = performance.now();
      for (const b of balls) {
        const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1, reach = 320;
        if (d < reach) { const f = (1 - d / reach) * 26; b.vx += dx / d * f; b.vy += dy / d * f; }
      }
    }
    function onLeave() { ptr.x = ptr.y = -9999; ptr.t = 0; }

    const ro = new ResizeObserver(resize);
    // pause while the screen is hidden or off, and carry on when it comes back
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (wanted && !running && !calm) { running = true; last = 0; raf = requestAnimationFrame(frame); }
    });
    return {
      start() {
        if (wanted) return;
        wanted = true;
        resize(); ro.observe(canvas);
        if (calm) { draw(); return; }
        window.addEventListener("pointermove", onMove, true);
        window.addEventListener("pointerdown", onDown, true);
        window.addEventListener("pointerleave", onLeave, true);
        if (!document.hidden) { running = true; last = 0; raf = requestAnimationFrame(frame); }
      },
      stop() {
        wanted = false; running = false; cancelAnimationFrame(raf); ro.disconnect();
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerdown", onDown, true);
        window.removeEventListener("pointerleave", onLeave, true);
      },
    };
  };
})();
