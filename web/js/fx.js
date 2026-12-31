/* FX engine — scroll-driven scenes, procedural SVG artwork, hero radar, count-up numerals,
   ripple click feedback and reveal-on-scroll. Ported and reshaped from VTLO's ✓T+|ext /
   Toolkit_W3B1 FX engine for ToolkitW3B2's own layout, palette and LeakIX-flavoured art. All
   artwork is procedural SVG (no image assets, no LeakIX source reused). */
(function () {
  "use strict";
  var L9 = window.L9;
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (x, a, b) { return Math.min(b == null ? 1 : b, Math.max(a || 0, x)); };
  var sm = function (x) { return x * x * (3 - 2 * x); };
  var rnd = function (i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ------------------------------------------------------------ procedural artwork */
  function svg(w, h, body, bg) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs><radialGradient id="v" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="' + (bg || "#15110a") + '"/><stop offset="1" stop-color="#000"/></radialGradient></defs>' +
      '<rect width="100%" height="100%" fill="url(#v)"/>' + body + "</svg>";
  }
  var ART = {
    radar: function (c) {
      var b = "", cx = 800, cy = 450;
      for (var r = 80; r <= 640; r += 80) b += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-opacity="' + (0.5 - r / 1600) + '" stroke-width="1.2"/>';
      for (var a = 0; a < 360; a += 30) { var t = a * Math.PI / 180; b += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(t) * 640) + '" y2="' + (cy + Math.sin(t) * 640) + '" stroke="' + c + '" stroke-opacity=".12"/>'; }
      b += '<path d="M' + cx + "," + cy + " L" + (cx + 640) + "," + cy + " A640,640 0 0,0 " + (cx + 640 * Math.cos(-0.7)) + "," + (cy + 640 * Math.sin(-0.7)) + ' Z" fill="' + c + '" fill-opacity=".22"/>';
      for (var i = 0; i < 26; i++) { var ang = rnd(i) * 6.28, rr = 60 + rnd(i + 40) * 560; b += '<circle cx="' + (cx + Math.cos(ang) * rr) + '" cy="' + (cy + Math.sin(ang) * rr) + '" r="' + (3 + rnd(i + 3) * 6) + '" fill="' + c + '" fill-opacity="' + (0.4 + rnd(i + 8) * 0.6) + '"/>'; }
      return svg(1600, 900, b);
    },
    circuit: function (c) {
      var b = "";
      for (var i = 0; i < 70; i++) {
        var x = Math.round(rnd(i) * 32) * 50, y = Math.round(rnd(i + 50) * 18) * 50, x2 = x + (rnd(i + 3) > 0.5 ? 1 : -1) * Math.round(2 + rnd(i + 7) * 6) * 50, y2 = y + Math.round((rnd(i + 11) - 0.5) * 6) * 50;
        b += '<path d="M' + x + "," + y + " H" + x2 + " V" + y2 + '" fill="none" stroke="' + c + '" stroke-opacity="' + (0.2 + rnd(i + 13) * 0.6) + '" stroke-width="2.4"/><circle cx="' + x2 + '" cy="' + y2 + '" r="6" fill="none" stroke="' + c + '" stroke-width="2.4"/><circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#fff" fill-opacity=".8"/>';
      }
      return svg(1600, 900, b + '<rect x="620" y="300" width="360" height="300" rx="18" fill="#0b0c0f" stroke="' + c + '" stroke-width="3"/><text x="800" y="470" text-anchor="middle" font-family="monospace" font-size="60" fill="' + c + '">L9</text>');
    },
    terminal: function (c) {
      var lines = ["$ l9 host 185.220.101.4", "[+] Services  2  nginx, mongodb", "[+] Leaks     1  mongo_open", "$ l9 search 'plugin:dotenv_http'", "[+] 212 hits across 94 hosts",
        "$ l9 catalogue --scope leak", "+certificate.domains:\"target\"", "[\u2713] scoped \u00b7 6 categories queued", "$ l9 flow --target example.com", "[+] autorunner: 38/38 queries done", "[+] report.zip ready", "$ _"];
      var bb = '<rect x="160" y="110" width="1280" height="680" rx="20" fill="#07080a" stroke="#2a2d35" stroke-width="2"/><circle cx="210" cy="150" r="9" fill="#e3573a"/><circle cx="240" cy="150" r="9" fill="#ffb81c"/><circle cx="270" cy="150" r="9" fill="#1abc9c"/>';
      lines.forEach(function (l, i) { bb += '<text x="220" y="' + (230 + i * 46) + '" font-family="monospace" font-size="30" fill="' + (l[0] === "$" ? "#fff" : c) + '" fill-opacity="' + (l[0] === "$" ? 0.95 : 0.8) + '">' + l.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</text>"; });
      return svg(1600, 900, bb);
    },
    graph: function (c) {
      var n = [], b = "";
      for (var i = 0; i < 34; i++) n.push([120 + rnd(i) * 1360, 90 + rnd(i + 70) * 720]);
      n.forEach(function (p, i) { n.forEach(function (q, j) { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 300) b += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + c + '" stroke-opacity=".3" stroke-width="1.6"/>'; }); });
      n.forEach(function (p, i) { b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (5 + rnd(i + 3) * 12) + '" fill="' + (i % 4 ? "#fff" : c) + '" fill-opacity="' + (0.5 + rnd(i) * 0.5) + '"/>'; });
      return svg(1600, 900, b);
    },
    fingerprint: function (c) {
      var b = "";
      for (var r = 30; r < 420; r += 22) b += '<path d="M' + (800 - r) + "," + (470 + r * 0.25) + " A" + r + "," + r * 1.25 + " 0 1,1 " + (800 + r) + "," + (470 + r * 0.25) + '" fill="none" stroke="' + c + '" stroke-width="5" stroke-opacity="' + (0.25 + rnd(r) * 0.6) + '" stroke-dasharray="' + (40 + rnd(r + 1) * 200) + " " + (8 + rnd(r + 2) * 30) + '"/>';
      return svg(1600, 900, b + '<rect x="0" y="455" width="1600" height="4" fill="' + c + '"/>');
    },
    grid: function (c) {
      var b = "";
      for (var x = 40; x < 1600; x += 80) b += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="900" stroke="' + c + '" stroke-opacity=".08"/>';
      for (var y = 40; y < 900; y += 80) b += '<line x1="0" y1="' + y + '" x2="1600" y2="' + y + '" stroke="' + c + '" stroke-opacity=".08"/>';
      for (var k = 0; k < 24; k++) { var px = 80 + rnd(k) * 1440, py = 80 + rnd(k + 9) * 740; b += '<rect x="' + (px - 26) + '" y="' + (py - 18) + '" width="52" height="36" rx="5" fill="none" stroke="' + c + '" stroke-width="2" stroke-opacity="' + (0.35 + rnd(k + 2) * 0.5) + '"/>'; }
      return svg(1600, 900, b);
    }
  };
  var cache = {};
  L9.art = function (kind, color) {
    var k = kind + color;
    if (!cache[k]) cache[k] = "url('data:image/svg+xml;charset=utf-8," + encodeURIComponent((ART[kind] || ART.circuit)(color)).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29") + "')";
    return cache[k];
  };

  /* ------------------------------------------------------------ scroll-driven scenes */
  function mk(L) { L.innerHTML = '<div class="tl"></div>'; return L.firstChild; }
  function tiles(tl, img, cols, rows) {
    var h = "";
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++)
      h += '<i class="t" style="left:' + c * 100 / cols + "%;top:" + r * 100 / rows + "%;width:" + (100 / cols + 0.2) + "%;height:" + (100 / rows + 0.2) + "%;background-image:" + img + ";background-size:" + cols * 100 + "% " + rows * 100 + "%;background-position:" + (cols > 1 ? c * 100 / (cols - 1) : 0) + "% " + (rows > 1 ? r * 100 / (rows - 1) : 0) + '%"></i>';
    tl.innerHTML = h; return [].slice.call(tl.children);
  }
  var KINDS = {
    puzzle: { name: "Puzzle", build: function (L, img) { return { ts: tiles(mk(L), img, 9, 6) }; },
      upd: function (S, a) { S.ts.forEach(function (t, i) { var d = rnd(i + 3) * 0.5, k = sm(clamp((a - d * 0.55) / 0.5)), q = 1 - k;
        t.style.transform = "translate3d(" + (rnd(i) - 0.5) * 900 * q + "px," + (rnd(i + 99) - 0.5) * 600 * q + "px," + (rnd(i + 17) - 0.5) * 400 * q + "px) rotate(" + (rnd(i + 7) - 0.5) * 260 * q + "deg) scale(" + (0.55 + 0.45 * k) + ")";
        t.style.opacity = k; }); } },
    scan: { name: "Scanner", build: function (L, img) { L.innerHTML = '<div class="im" style="background-image:' + img + '"></div><div class="ln"></div>'; return { L: L }; },
      upd: function (S, a) { S.L.style.setProperty("--r", (a * 100).toFixed(1) + "%"); } },
    grow: { name: "Reveal", build: function (L, img) { L.innerHTML = '<div class="im" style="background-image:' + img + '"></div>'; return { im: L.firstChild }; },
      upd: function (S, a) { S.im.style.transform = "scale(" + (1.12 - a * 0.12) + ")"; S.im.style.opacity = 0.4 + a * 0.6; S.im.style.filter = "saturate(" + (0.4 + a * 0.7) + ")"; } }
  };

  var scenes = [], raf = 0, io = null, bound = false;
  function fit(f) {
    var tl = f.L.firstChild; if (!tl || !tl.classList || !tl.classList.contains("tl")) return;
    var w = f.L.clientWidth, h = f.L.clientHeight, W = w, H2 = w / f.ar;
    if (H2 < h) { H2 = h; W = h * f.ar; }
    tl.style.width = W + "px"; tl.style.height = H2 + "px"; tl.style.left = (w - W) / 2 + "px"; tl.style.top = (h - H2) / 2 + "px";
  }
  function progress(f) {
    if (RM) return 1;
    var r = f.el.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh - r.top) / (vh + r.height)), q = 1 - Math.abs(p - 0.5) * 2;
    return sm(clamp(q * 2.2));
  }
  function tick(force) {
    raf = 0;
    scenes = scenes.filter(function (f) { return document.body.contains(f.el); });
    scenes.forEach(function (f) {
      if (!f.vis && !force) return;
      var a = progress(f);
      if (force || Math.abs(a - f.last) > 0.002) { f.last = a; f.k.upd(f.S, a); }
    });
  }
  function bind() {
    if (bound) return; bound = true;
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { tick(); }); }, { passive: true });
    window.addEventListener("resize", function () { scenes.forEach(fit); tick(true); });
    if ("IntersectionObserver" in window) io = new IntersectionObserver(function (es) { es.forEach(function (e) { scenes.forEach(function (s) { if (s.el === e.target) s.vis = e.isIntersecting; }); }); }, { rootMargin: "150px" });
  }

  /** Scene markup: a scroll-reactive visual band with overlay text. */
  L9.scene = function (kind, art, color, kicker, title, sub, extra) {
    var k = KINDS[kind] || KINDS.scan;
    return '<section class="scene" data-fx="' + kind + '" data-art="' + art + '" data-color="' + color + '" style="--ac:' + color + '"><div class="fxl"></div>' +
      '<div class="scene-txt rv">' + (kicker ? '<div class="kicker">' + kicker + "</div>" : "") + "<h2>" + title + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + (extra || "") + "</div>" +
      '<span class="fxn corner">FX \u2014 ' + k.name + "</span></section>";
  };

  /** Extend core.js's L9.fxMount (reveal + count-up) with scene mounting + hero radar. */
  var baseMount = L9.fxMount;
  L9.fxMount = function (root) {
    if (baseMount) baseMount(root);
    root = root || document;
    bind();
    L9.$$(".scene:not([data-on])", root).forEach(function (el) {
      el.setAttribute("data-on", "1");
      var k = KINDS[el.dataset.fx] || KINDS.scan, L = el.querySelector(".fxl");
      if (!L) return;
      var f = { el: el, L: L, k: k, S: k.build(L, L9.art(el.dataset.art || "radar", el.dataset.color || "#e8a23d")), vis: true, last: -1, ar: 16 / 9 };
      scenes.push(f); if (io) io.observe(el); fit(f); f.last = progress(f); k.upd(f.S, f.last);
    });
    L9.$$("canvas.radar:not([data-on])", root).forEach(radar);
    tick(true);
  };

  /* ------------------------------------------------------------ hero / guide radar canvas */
  function radar(cv) {
    cv.setAttribute("data-on", "1");
    var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), blips = [], ang = 0, color = cv.dataset.color || "#e8a23d";
    var labels = ["443/tcp", "mongo_open", "TLS1.3", ".env", "27017/tcp", "A rec", "dotenv_http", "CVE", "S3", "gitconfig"];
    for (var i = 0; i < 18; i++) blips.push({ a: rnd(i) * Math.PI * 2, r: 0.15 + rnd(i + 30) * 0.8, life: 0, label: labels[i % labels.length] });
    function size() { var r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; }
    size(); window.addEventListener("resize", size);
    var lastT = performance.now();
    function frame(t) {
      if (!document.body.contains(cv)) return;
      var dt = Math.min(64, t - lastT); lastT = t;
      var w = cv.width, h = cv.height, cx = w * (cv.dataset.cx ? +cv.dataset.cx : 0.72), cy = h * (cv.dataset.cy ? +cv.dataset.cy : 0.32), R = Math.min(w, h) * (cv.dataset.r ? +cv.dataset.r : 0.42);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = dpr;
      for (var k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * k / 4, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255," + (0.1 - k * 0.012) + ")"; ctx.stroke(); }
      if (!RM) ang += dt * 0.0011;
      var grd = ctx.createConicGradient ? ctx.createConicGradient(ang - 0.9, cx, cy) : null;
      if (grd) { grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(0.14, hexA(color, 0.3)); grd.addColorStop(0.1401, "rgba(0,0,0,0)"); ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.strokeStyle = hexA(color, 0.8); ctx.lineWidth = 2 * dpr; ctx.stroke();
      ctx.font = 11 * dpr + "px ui-monospace,monospace";
      blips.forEach(function (b) {
        var d = ((ang - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (d < 0.05) b.life = 1;
        b.life = Math.max(0, b.life - dt * 0.00035);
        if (b.life <= 0) return;
        var x = cx + Math.cos(b.a) * b.r * R, y = cy + Math.sin(b.a) * b.r * R;
        ctx.beginPath(); ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2); ctx.fillStyle = hexA(color, b.life); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, (4 + (1 - b.life) * 22) * dpr, 0, Math.PI * 2); ctx.strokeStyle = hexA(color, b.life * 0.6); ctx.lineWidth = dpr; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255," + b.life * 0.8 + ")"; ctx.fillText(b.label, x + 10 * dpr, y - 8 * dpr);
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

  /* ------------------------------------------------------------ click ripple feedback */
  L9.ripple = function (target) {
    if (RM || !target) return;
    var host = target.offsetParent; if (!host) return;
    var hr = host.getBoundingClientRect(), r = target.getBoundingClientRect();
    for (var i = 0; i < 3; i++) {
      var s = document.createElement("span"); s.className = "ring";
      s.style.cssText = "left:" + (r.left - hr.left + r.width / 2) + "px;top:" + (r.top - hr.top + r.height / 2) + "px;animation-delay:" + i * 140 + "ms";
      host.appendChild(s); (function (x) { setTimeout(function () { x.remove(); }, 1500); })(s);
    }
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".btn,.chip,.mod,.tabs button");
    if (b && b.offsetParent && getComputedStyle(b.offsetParent).position !== "static") L9.ripple(b);
  });
})();
