/* ∇TLO ToolkitW3B2 — L3akIX Edition — core: storage, LeakIX API client, router, UI helpers.
   Vanilla JS, no build step. Runs as:
     - "direct" : browser fetches leakix.net directly (works if the request isn't CORS-blocked)
     - "server" : served by server/server.js (Node, zero deps), which proxies /bridge/leakix/*
   Your API key never leaves Settings' local storage except as a header sent straight to
   leakix.net (direct mode) or to your own local server (server mode), which forwards it and
   keeps nothing. It is never written to any file this app ships.
   For authorized security research, bug bounty and education only. */
(function () {
  "use strict";
  var L9 = (window.L9 = window.L9 || {});
  L9.version = "1.1.0";

  /* ------------------------------------------------------------ storage */
  var PREFIX = "l9w3b2_";
  L9.store = {
    get: function (k, d) { try { var v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} }
  };
  L9.cfg = L9.store.get("cfg", {});
  L9.saveCfg = function () { L9.store.set("cfg", L9.cfg); };
  function cfg(k, d) { return L9.cfg[k] == null || L9.cfg[k] === "" ? d : L9.cfg[k]; }
  L9.getCfg = cfg;

  /* ------------------------------------------------------------ helpers */
  L9.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  L9.$ = function (sel, root) { return (root || document).querySelector(sel); };
  L9.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  L9.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  L9.fmtDate = function (s) { try { return new Date(s).toLocaleString(); } catch (e) { return s || ""; } };
  L9.toast = function (m) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = m;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 1800);
    setTimeout(function () { t.remove(); }, 2300);
  };

  /* ------------------------------------------------------------ router */
  var routes = {}, cur = null;
  L9.route = function (name, fn) { routes[name] = fn; };
  L9.view = function () { return L9.$("#view"); };
  L9.setView = function (html, accent) {
    var v = L9.view(); if (!v) return;
    v.innerHTML = html;
    document.documentElement.style.setProperty("--ac", accent || "var(--gold)");
    window.scrollTo(0, 0);
  };
  function nav() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "") || "home";
    var r = h.split("/")[0];
    cur = routes[r] ? r : "home";
    L9.$$(".nav a, .fold-p a").forEach(function (a) { a.classList.toggle("on", a.dataset.r === cur); });
    (routes[cur] || routes.home)(h);
  }
  window.addEventListener("hashchange", nav);
  L9.boot = function () { nav(); };

  /* ------------------------------------------------------------ fx: reveal + count-up (shared look w/ VTLO apps) */
  L9.fxMount = function (root) {
    var els = L9.$$(".rv", root);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); }
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
      els.forEach(function (e) { io.observe(e); });
    }
    L9.$$("[data-count]", root).forEach(function (e) {
      var n = +e.dataset.count, t0 = null, d = 900;
      function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / d); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  };

  /* ------------------------------------------------------------ bridge mode
     leakix.net sends no Access-Control-Allow-Origin header (verified), so a browser
     calling it directly from any other origin is blocked by CORS before this app's code
     ever runs — "direct" mode only works if this app itself is served from leakix.net.
     The Android shell (android/) sidesteps this: CORS is a JS-engine rule, not an OS one, so
     its native Java bridge (window.L9Native) can call leakix.net directly — no local server
     needed there. Everywhere else in a browser, the local server (server/server.js) is required. */
  L9.serverBase = function () { var s = cfg("server", ""); return s ? s.replace(/\/+$/, "") : ""; };
  L9.mode = function () {
    if (window.L9Native) return "android";
    if (L9.serverBase()) return "server";
    return location.hostname === "leakix.net" ? "direct" : "blocked";
  };
  L9.needsServer = function () { return L9.mode() === "blocked"; };

  /* Android native bridge RPC (mirrors the shape of a fetch Response: {status, contentType, body}) */
  var nativePending = {}, nativeSeq = 0;
  window.__l9Native = function (id, b64) {
    var p = nativePending[id]; if (!p) return; delete nativePending[id];
    try { p.resolve(JSON.parse(decodeURIComponent(escape(atob(b64))))); } catch (e) { p.reject(e); }
  };
  function nativeFetch(url, headers) {
    return new Promise(function (resolve, reject) {
      var id = "n" + (++nativeSeq);
      nativePending[id] = { resolve: resolve, reject: reject };
      var args = btoa(unescape(encodeURIComponent(JSON.stringify({ url: url, headers: headers || {} }))));
      try { window.L9Native.call(id, "http", args); } catch (e) { delete nativePending[id]; reject(e); }
      setTimeout(function () { if (nativePending[id]) { delete nativePending[id]; reject(new Error("native call timed out")); } }, 25000);
    });
  }

  /* ------------------------------------------------------------ LeakIX API client
     Docs: https://leakix.net/api-documentation — GET only, header `api-key` (optional,
     but a free researcher key unlocks the whole index), `Accept: application/json`. */
  function apiKey() { return cfg("apiKey", ""); }
  L9.hasKey = function () { return !!apiKey(); };

  function rawFetch(path, qs) {
    var qsStr = qs ? "?" + Object.keys(qs).filter(function (k) { return qs[k] != null && qs[k] !== ""; }).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(qs[k]); }).join("&") : "";
    var mode = L9.mode();
    if (mode === "blocked") {
      var eb = new Error("This app can't reach leakix.net directly from here — LeakIX's API sends no CORS header, so the browser blocks it. Set the local server address in Settings and run `node server/server.js` first.");
      eb.code = "NOBRIDGE";
      return Promise.reject(eb);
    }
    if (mode === "android") {
      return nativeFetch("https://leakix.net" + path + qsStr, apiKey() ? { "api-key": apiKey() } : {})
        .then(handleShape);
    }
    if (mode === "server") {
      return fetch(L9.serverBase() + "/bridge/leakix" + path + qsStr, { headers: apiKey() ? { "x-l9-key": apiKey() } : {} })
        .then(handle, function () { throw new Error("Couldn't reach the local server at " + L9.serverBase() + " — is `node server/server.js` running?"); });
    }
    return fetch("https://leakix.net" + path + qsStr, { headers: Object.assign({ Accept: "application/json" }, apiKey() ? { "api-key": apiKey() } : {}) })
      .then(handle);
  }
  /** Shared handling for both a fetch Response and the Android bridge's {status, contentType, body} shape. */
  function handleShape(shape) {
    if (shape.error) throw new Error(shape.error);
    var status = shape.status, ct = shape.contentType || "";
    if (status === 401 || status === 403) {
      var j = null; try { j = JSON.parse(shape.body); } catch (e) {}
      var e2 = new Error((j && j.error) || "LeakIX refused the request (" + status + "). Check your API key in Settings.");
      e2.code = status; throw e2;
    }
    if (status === 429) { var e3 = new Error("Rate limited by LeakIX (429). Slow down, or use a key with a higher plan."); e3.code = 429; throw e3; }
    if (status < 200 || status >= 300) throw new Error("LeakIX HTTP " + status + (shape.body ? ": " + String(shape.body).slice(0, 200) : ""));
    if (ct.indexOf("json") < 0) throw new Error("LeakIX returned a non-JSON response — this usually means the request needs a valid api-key header. Add yours in Settings.");
    try { return JSON.parse(shape.body); } catch (e) { return []; }
  }
  function handle(r) {
    return r.text().then(function (body) {
      return handleShape({ status: r.status, contentType: r.headers.get("content-type") || "", body: body });
    });
  }

  /** GET https://leakix.net/host/{ip} → {Services:[...], Leaks:[...]} */
  L9.host = function (ip) { return rawFetch("/host/" + encodeURIComponent(ip)); };
  /** GET https://leakix.net/search?q=...&scope=service|leak */
  L9.search = function (q, scope, page) { return rawFetch("/search", { q: q, scope: scope || "service", page: page || 0 }); };

  L9.CATEGORIES = window.L9_CATALOG || [];
})();
