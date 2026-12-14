/* Small fills for old Android WebViews (Chrome 44), written in plain ES5. They run before the panel script.
   Language features (async, arrow functions, spread) are handled by the build; these cover the browser itself. */
(function () {
  "use strict";
  var EP = Element.prototype;

  function nodes(args) {
    var f = document.createDocumentFragment();
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (a === null || a === undefined) continue;
      f.appendChild(a.nodeType ? a : document.createTextNode(String(a)));
    }
    return f;
  }
  if (!EP.append) EP.append = function () { this.appendChild(nodes(arguments)); };
  if (!EP.prepend) EP.prepend = function () { this.insertBefore(nodes(arguments), this.firstChild); };
  if (!EP.replaceChildren) EP.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.appendChild(nodes(arguments));
  };
  if (!EP.remove) EP.remove = function () { if (this.parentNode) this.parentNode.removeChild(this); };
  if (!EP.scrollTo) EP.scrollTo = function (a, b) {
    if (a && typeof a === "object") { if (a.top !== undefined) this.scrollTop = a.top; if (a.left !== undefined) this.scrollLeft = a.left; }
    else { this.scrollLeft = a || 0; this.scrollTop = b || 0; }
  };
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;

  /* ?calm=1 keeps the panel still, for a chip that cannot run the moving scenes smoothly. */
  var mm = window.matchMedia, still = /[?&]calm=1/.test(location.search);
  window.matchMedia = function (q) {
    if (still && /prefers-reduced-motion/.test(q)) return { matches: true, media: q, addEventListener: function () {}, removeEventListener: function () {}, addListener: function () {}, removeListener: function () {} };
    var r = mm.call(window, q);
    if (!r.addEventListener) { r.addEventListener = function (t, fn) { r.addListener(fn); }; r.removeEventListener = function (t, fn) { r.removeListener(fn); }; }
    return r;
  };

  /* Requests. The old WebView hands fetch() calls to the Delta app as blob: addresses, which the app's own
     filter refuses, so requests go through XMLHttpRequest. Only what the panel uses is covered: method, headers,
     a text body, a signal to give up, and ok / status / headers.get / json / text on the answer. */
  if (!window.AbortController) {
    window.AbortController = function () {
      var hooks = [], s = this.signal = { aborted: false, _on: function (fn) { hooks.push(fn); } };
      this.abort = function () { if (s.aborted) return; s.aborted = true; for (var i = 0; i < hooks.length; i++) hooks[i](); };
    };
  }
  window.fetch = function (url, init) {
    init = init || {};
    return new Promise(function (ok, fail) {
      var x = new XMLHttpRequest(), done = false;
      x.open(init.method || "GET", url, true);
      var hs = init.headers || {};
      for (var k in hs) if (Object.prototype.hasOwnProperty.call(hs, k)) x.setRequestHeader(k, hs[k]);
      x.onload = function () {
        done = true;
        var body = x.responseText;
        ok({
          ok: x.status >= 200 && x.status < 300, status: x.status,
          headers: { get: function (n) { return x.getResponseHeader(n); } },
          text: function () { return Promise.resolve(body); },
          json: function () { return new Promise(function (res) { res(JSON.parse(body)); }); }
        });
      };
      x.onerror = x.ontimeout = function () { done = true; fail(new TypeError("Network request failed")); };
      var sig = init.signal;
      if (sig && sig._on) sig._on(function () { if (done) return; done = true; try { x.abort(); } catch (e) { /* already over */ } var e2 = new Error("Aborted"); e2.name = "AbortError"; fail(e2); });
      x.send(init.body === undefined ? null : init.body);
    });
  };

  /* Pointer events, made from touch and mouse events. */
  if (!window.PointerEvent) {
    var lastTouch = 0;
    var send = function (type, src, x, y) {
      var e = document.createEvent("Event");
      e.initEvent(type, true, true);
      e.clientX = x; e.clientY = y; e.pointerType = "touch";
      src.target.dispatchEvent(e);
    };
    document.addEventListener("touchstart", function (ev) { lastTouch = Date.now(); var t = ev.changedTouches[0]; send("pointerdown", ev, t.clientX, t.clientY); }, true);
    var lift = function (ev) { lastTouch = Date.now(); var t = (ev.changedTouches && ev.changedTouches[0]) || { clientX: 0, clientY: 0 }; send("pointerup", ev, t.clientX, t.clientY); };
    document.addEventListener("touchend", lift, true);
    // this WebView sometimes ends a plain tap with touchcancel in place of touchend; the finger is up either way
    document.addEventListener("touchcancel", lift, true);
    document.addEventListener("mousedown", function (ev) { if (Date.now() - lastTouch > 800) send("pointerdown", ev, ev.clientX, ev.clientY); }, true);
    document.addEventListener("mouseup", function (ev) { if (Date.now() - lastTouch > 800) send("pointerup", ev, ev.clientX, ev.clientY); }, true);
  }

  /* The picture behind the panel is set through a style variable, which this engine does not have.
     The same picture is put on two plain layers instead. */
  var setProp = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function (name, value) {
    if (name === "--scene-img") {
      var ids = ["lg-scene", "lg-scene-amb"];
      for (var i = 0; i < ids.length; i++) { var el = document.getElementById(ids[i]); if (el) el.style.backgroundImage = value; }
      return;
    }
    if (name === "--d") { this.animationDelay = value; return; }   // each part's turn in the walk-in
    if (String(name).indexOf("--") === 0) return;
    return setProp.apply(this, arguments);
  };
  var remProp = CSSStyleDeclaration.prototype.removeProperty;
  CSSStyleDeclaration.prototype.removeProperty = function (name) {
    if (name === "--d") { this.animationDelay = ""; return ""; }
    if (String(name).indexOf("--") === 0) return "";
    return remProp.apply(this, arguments);
  };
})();
