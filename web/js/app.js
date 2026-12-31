/* App shell: top bar, fold menu, home, settings, guide, footer. */
(function () {
  "use strict";
  var L9 = window.L9, esc = L9.esc;

  var P = {
    mark: '<path d="M12 2 3 7v6c0 5.2 3.7 9.4 9 11 5.3-1.6 9-5.8 9-11V7z"/><path d="M12 8v5"/><circle cx="12" cy="16.3" r="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
    flow: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7l8 9M17 7l-8 9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    note: '<path d="M5 3h14v18H5z"/><path d="M8 7h8M8 11h8M8 15h5"/>'
  };
  L9.icon = function (k) { return '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">' + (P[k] || P.bolt) + "</svg>"; };
  function feat(ic, h, p) { return '<div class="feat rv"><div class="ic">' + L9.icon(ic) + "</div><h4>" + esc(h) + "</h4><p>" + esc(p) + "</p></div>"; }

  var MODS = [
    { r: "search", n: "01", name: "Search", c: "var(--c-search)", ic: "search", t: "Query the index.", p: "Service and leak scope, LeakIX's own field syntax, saved queries and export." },
    { r: "host", n: "02", name: "Host", c: "var(--c-host)", ic: "globe", t: "One IP, everything on it.", p: "Services and leaks LeakIX has on file for a single address." },
    { r: "dorks", n: "03", name: "Catalogue", c: "var(--c-dorks)", ic: "db", t: "Starting queries, catalogued.", p: "Databases left open, leaked configs, dev tools, remote access — scope any entry to a target." },
    { r: "flow", n: "04", name: "Autorunner", c: "var(--c-flow)", ic: "flow", t: "One target, the whole catalogue.", p: "Runs host lookup + every catalogue query against one target, live, with a downloadable report." }
  ];
  L9.MODS = MODS;

  function shell() {
    document.body.insertAdjacentHTML("afterbegin",
      '<header class="top" id="top"><a class="logo" href="#/home"><span class="mark">' + L9.icon("mark") + '</span>∇TLO <b>ToolkitW3B2</b></a><nav class="nav">' +
      MODS.map(function (m) { return '<a href="#/' + m.r + '" data-r="' + m.r + '">' + esc(m.name) + "</a>"; }).join("") +
      '<a href="#/settings" data-r="settings">Settings</a></nav><button class="menu-btn" id="menuBtn">Menu</button></header>' +
      '<div class="fold" id="fold"><div class="fold-p"><button class="x" id="foldX" aria-label="Close">✕</button><div id="foldL"></div></div></div>');
    var top = L9.$("#top");
    window.addEventListener("scroll", function () { top.classList.toggle("solid", window.scrollY > 30); }, { passive: true });
    L9.$("#menuBtn").onclick = openMenu;
    L9.$("#fold").onclick = function (e) { if (e.target.id === "fold" || e.target.closest("#foldX") || e.target.closest("a")) L9.$("#fold").classList.remove("on"); };
    document.body.insertAdjacentHTML("beforeend", footer());
  }
  function openMenu() {
    var items = [["#/home", "Home", "Overview", "var(--gold)"], ["#/flow", "▶ Autorunner", "One target through the whole catalogue", "var(--c-flow)"]]
      .concat(MODS.filter(function (m) { return m.r !== "flow"; }).map(function (m) { return ["#/" + m.r, m.name, m.t, m.c]; }))
      .concat([["#/settings", "Settings", "API key, server bridge, guide", "#aaa"]]);
    L9.$("#foldL").innerHTML = items.map(function (x, i) {
      return '<a href="' + x[0] + '" style="animation-delay:' + i * 0.05 + 's"><i style="background:' + x[3] + '"></i><span>' + esc(x[1]) + "<small>" + esc(x[2]) + "</small></span></a>";
    }).join("") + '<button class="fi2" id="guideBtn" style="animation-delay:' + items.length * 0.05 + 's"><i style="width:10px;height:10px;border-radius:50%;background:var(--ok);flex:none"></i><span>Launch guide<small>Replay the introduction</small></span></button>';
    L9.$("#fold").classList.add("on");
    L9.$("#guideBtn").onclick = function () { L9.$("#fold").classList.remove("on"); L9.guide(); };
  }
  function footer() {
    var acc = [
      ["About", "∇TLO ToolkitW3B2 — L3akIX Edition is an independent, unofficial client for the LeakIX search API. It is not affiliated with, endorsed by, or built from LeakIX's own source — it wraps the public API documented at leakix.net/api-documentation. Everything runs in your browser (or your own local server); your API key stays in local storage."],
      ["Responsible use", "Use only against targets you own or are explicitly authorized to assess. LeakIX itself indexes misconfigurations already exposed on the public Internet — this app only queries that index through your own key. Respect the law and the privacy of individuals; this app refuses to chain personal identifiers (names, e-mails, usernames) across modules."],
      ["Network modes", "<b>Direct</b>: the browser calls leakix.net with your key in the <code>api-key</code> header.<br><b>Local server</b>: <code>node server/server.js</code> proxies the same calls so the key never appears in your browser's network tab on a shared machine."],
      ["Privacy", "No analytics, no account, no telemetry. Your key is sent only to leakix.net (or to your own local server). Nothing is written to disk inside this app."],
      ["Credits", "Built on the public LeakIX API (leakix.net) and the LeakIX l9plugins catalogue (github.com/LeakIX). LeakIX is a trademark of its respective owners; this is a third-party tool."]
    ];
    return '<footer class="foot"><div class="wrap">' + acc.map(function (a) { return "<details><summary>" + a[0] + '<span class="chev"></span></summary><div class="sb">' + a[1] + "</div></details>"; }).join("") +
      '<div class="legal"><span>∇TLO · ToolkitW3B2 v' + L9.version + '</span><span>MIT · VTLO</span><span>Unofficial — not affiliated with LeakIX</span></div></div></footer>';
  }

  /* ------------------------------------------------------------ home */
  L9.route("home", function () {
    var h = '<section class="hero"><canvas class="radar" data-color="#e8a23d"></canvas>' +
      '<div class="kicker rv">∇TLO · ToolkitW3B2 — L3akIX Edition</div><h1 class="rv">One key.<br>The whole index.</h1>' +
      '<p class="sub rv">Search LeakIX\'s service and leak index, look up a single host, browse a catalogue of starting queries, or let the autorunner walk one authorized target through all of it and hand you a report.</p>' +
      '<div class="ctas rv"><a class="btn" href="#/flow">▶ Run the autorunner</a><a class="btn ghost" href="#/search">Open Search</a><a class="btn ghost" href="#/settings">Add your API key</a></div>' +
      '<div class="device"><div class="scr"><div class="lg">∇TLO</div><div class="sweep"></div>' +
      [60, 68, 76, 84].map(function (t, i) { return '<i style="top:' + t + "%;right:" + (14 + i * 10) + "%;animation-delay:" + i * 0.3 + 's"></i>'; }).join("") + "</div></div>" +
      '<span class="hint">scroll ↓</span></section>' +

      '<section class="wrap">' + setupBanner() + "</section>" +

      '<section class="wrap"><div class="stats">' +
      stat(window.L9_CATALOG.reduce(function (a, c) { return a + c.items.length; }, 0), "", "Catalogued starting queries") +
      stat(window.L9_CATALOG.length, "", "Categories: databases, secrets, dev tools, remote access…") +
      stat(4, "", "Modules: Search · Host · Catalogue · Autorunner") + "</div></section>" +

      '<section class="band light"><div class="wrap"><h2 class="big rv">Query syntax, without memorizing it</h2>' +
      '<p class="lead rv">LeakIX speaks a field syntax — <code>plugin:</code>, <code>geoip.country_name:</code>, <code>network.organization_name:</code>, <code>certificate.domains:</code> and more. This app keeps a catalogue of working starting points and a scope helper that wraps any of them around one IP or domain.</p>' +
      '<div class="feats">' + feat("search", "Two scopes", "Service results (what\u2019s running) and leak results (what\u2019s been found exposed), side by side.") +
      feat("db", "Grounded catalogue", "Verified plugin ids from LeakIX's own l9plugins repo, plus field-based starting queries to refine yourself.") +
      feat("flow", "One target, everything", "The autorunner scopes the whole catalogue to one host and reports hit counts live.") + "</div></div></section>" +

      '<section class="wrap" style="padding-bottom:20px"><div class="kicker">Modules</div><div class="mods">' + MODS.map(function (m) {
        return '<a class="mod rv" href="#/' + m.r + '" style="--mc:' + m.c + '"><div class="n">' + m.n + " · " + esc(m.name) + "</div><h3>" + esc(m.t) + '</h3><div class="big" style="margin-top:14px;color:' + m.c + '">' + L9.icon(m.ic) + '</div><span class="go">→</span></a>';
      }).join("") + "</div></section>";
    L9.setView(h, "var(--c-home)");
    L9.fxMount(L9.view());
    if (!L9.store.get("onboarded", false)) L9.guide();
  });
  function setupBanner() {
    if (L9.needsServer()) return '<div class="banner bad rv">' + L9.icon("gear") + ' leakix.net sends no CORS header, so this page (served from somewhere other than leakix.net) can\u2019t reach it directly. Run <code>node server/server.js</code> and set its address in <a href="#/settings" style="text-decoration:underline">Settings</a> first.</div>';
    if (!L9.hasKey()) return '<div class="banner warn rv">' + L9.icon("key") + ' No API key yet — LeakIX requires one for search and host lookups. Get a free researcher key at <a href="https://leakix.net/plans" target="_blank" style="text-decoration:underline">leakix.net/plans</a> and add it in <a href="#/settings" style="text-decoration:underline">Settings →</a></div>';
    return '<div class="banner ok rv">' + L9.icon("key") + " Bridge connected and API key set — ready to query.</div>";
  }
  function stat(n, unit, label) { return '<div class="stat rv"><b><span data-count="' + n + '">0</span>' + (unit ? "<small>" + unit + "</small>" : "") + "</b><span>" + label + "</span></div>"; }

  /* ------------------------------------------------------------ settings */
  L9.route("settings", function () {
    var apiKey = L9.getCfg("apiKey", ""), server = L9.getCfg("server", "");
    var h = '<div class="page"><div class="kicker rv">Settings</div><h1 class="rv">Your key, your machine</h1>' +
      '<p class="sub rv">Nothing here is sent anywhere but leakix.net (or your own local server below). Nothing is written to a file this app ships.</p>' +
      (L9.needsServer() ? '<div class="banner bad rv" style="margin-top:16px">leakix.net sends no CORS header — set the server address below first, and run <code>node server/server.js</code>, or nothing below it will be reachable.</div>' : "") +
      '<div class="card rv" style="margin-top:26px"><h4>1 · Local server bridge</h4><p class="mut" style="font-size:13px;margin-top:6px">Run <code>node server/server.js</code>, then point this at it — e.g. <code>http://localhost:8787</code>. It proxies every LeakIX call so the browser\u2019s CORS block doesn\u2019t apply, and your key never shows in the network tab.</p>' +
      '<div class="row"><input id="srv" placeholder="http://localhost:8787" value="' + esc(server) + '"><button class="btn ok" id="saveSrv">Save</button></div></div>' +
      '<div class="card rv" style="margin-top:14px"><h4>2 · LeakIX API key</h4><p class="mut" style="font-size:13px;margin-top:6px">Get a free researcher key at <a href="https://leakix.net/plans" target="_blank" style="color:var(--gold2)">leakix.net/plans</a>. LeakIX requires it for search and host lookups. Stored in this browser\u2019s local storage only — sent as a header with each request, never written to a file.</p>' +
      '<div class="row"><input id="k" type="password" placeholder="api-key" value="' + esc(apiKey) + '"><button class="btn" id="showK">Show</button><button class="btn ok" id="saveK">Save</button>' + (apiKey ? '<button class="btn ghost" id="clrK">Clear</button>' : "") + "</div></div>" +
      '<div class="card rv" style="margin-top:14px"><h4>Guide</h4><div class="row"><button class="btn ghost" id="guideBtn2">Replay the introduction</button></div></div></div>';
    L9.setView(h); L9.fxMount(L9.view());
    var kI = L9.$("#k");
    L9.$("#showK").onclick = function () { kI.type = kI.type === "password" ? "text" : "password"; };
    L9.$("#saveK").onclick = function () { L9.cfg.apiKey = kI.value.trim(); L9.saveCfg(); L9.toast("Key saved locally"); };
    var clr = L9.$("#clrK"); if (clr) clr.onclick = function () { L9.cfg.apiKey = ""; L9.saveCfg(); location.hash = "#/settings"; nav(); };
    L9.$("#saveSrv").onclick = function () { L9.cfg.server = L9.$("#srv").value.trim(); L9.saveCfg(); L9.toast("Server setting saved"); };
    L9.$("#guideBtn2").onclick = function () { L9.guide(); };
    function nav() { window.dispatchEvent(new Event("hashchange")); }
  });

  /* ------------------------------------------------------------ guide */
  L9.guide = function () {
    var slides = [
      ["Welcome to ToolkitW3B2", "An independent client for the LeakIX API: search, host lookup, a catalogue of starting queries, and an autorunner that walks one target through all of it."],
      ["Add your key", "A free LeakIX researcher key unlocks the whole index. It stays in this browser (or is proxied by your own local server) — never written to a file."],
      ["For authorized targets only", "LeakIX indexes what's already exposed online. Query it only for systems you own or are authorized to assess, and never to profile a private person."]
    ];
    var i = 0;
    var el = document.createElement("div"); el.className = "guide";
    function render() {
      el.innerHTML = '<div class="box"><h3>' + esc(slides[i][0]) + "</h3><p>" + esc(slides[i][1]) + '</p><div class="dots">' +
        slides.map(function (_, j) { return '<i class="' + (j === i ? "on" : "") + '"></i>'; }).join("") +
        '</div><div class="row" style="justify-content:center;margin-top:18px"><button class="btn ghost" id="gSkip">Skip</button><button class="btn" id="gNext">' + (i === slides.length - 1 ? "Start" : "Next") + "</button></div></div>";
      L9.$("#gSkip", el).onclick = close;
      L9.$("#gNext", el).onclick = function () { if (i === slides.length - 1) close(); else { i++; render(); } };
    }
    function close() { L9.store.set("onboarded", true); el.remove(); }
    render(); document.body.appendChild(el);
  };

  shell();
  L9.boot();
})();
