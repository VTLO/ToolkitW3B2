/* Search module — LeakIX /search?q=...&scope=service|leak */
(function () {
  "use strict";
  var L9 = window.L9, esc = L9.esc;

  function resultCard(r) {
    var title = (r.ip || "?") + (r.port ? ":" + r.port : "") + (r.hostname ? " · " + esc(r.hostname) : "");
    var geo = r.geoip ? [r.geoip.city, r.geoip.region, r.geoip.country_name || r.geoip.country].filter(Boolean).join(", ") : "";
    var meta = [];
    if (r.plugin) meta.push('<span class="chip">plugin: ' + esc(r.plugin) + "</span>");
    if (r.software && r.software.name) meta.push('<span class="chip">' + esc(r.software.name) + (r.software.version ? " " + esc(r.software.version) : "") + "</span>");
    if (r.network && r.network.organization_name) meta.push('<span class="chip">' + esc(r.network.organization_name) + "</span>");
    if (geo) meta.push('<span class="chip">' + esc(geo) + "</span>");
    if (r.scheme) meta.push('<span class="chip">' + esc(r.scheme) + "</span>");
    return '<div class="card rv"><h4>' + title + "</h4>" +
      '<div class="kv"><b>time</b><span>' + esc(L9.fmtDate(r.time || r.date)) + "</span></div>" +
      '<div class="meta">' + meta.join("") + "</div>" +
      (r.data ? "<pre>" + esc(String(r.data).slice(0, 1200)) + "</pre>" : "") + "</div>";
  }

  L9.route("search", function () {
    var q = L9.store.get("lastQ", "+plugin:\"dotenv_http\""), scope = L9.store.get("lastScope", "service");
    var h = '<div class="page"><div class="kicker rv">01 · Search</div><h1 class="rv">Query the index</h1>' +
      '<p class="sub rv">LeakIX field syntax: <code>plugin:</code>, <code>ip:</code>, <code>geoip.country_name:</code>, <code>network.organization_name:</code>, <code>certificate.domains:</code>, <code>software.name:</code>… Prefix a clause with <code>+</code> to require it, <code>-</code> to exclude it.</p>' +
      '<div class="row rv"><input id="q" placeholder="+plugin:&quot;dotenv_http&quot;" value="' + esc(q) + '">' +
      '<select id="scope" style="max-width:140px"><option value="service"' + (scope === "service" ? " selected" : "") + '>service</option><option value="leak"' + (scope === "leak" ? " selected" : "") + ">leak</option></select>" +
      '<button class="btn" id="go">Search</button></div>' +
      '<div id="res" style="margin-top:20px"></div></div>';
    L9.setView(h); L9.fxMount(L9.view());
    L9.$("#go").onclick = run;
    L9.$("#q").addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });
    function run() {
      var qv = L9.$("#q").value.trim(), sv = L9.$("#scope").value;
      L9.store.set("lastQ", qv); L9.store.set("lastScope", sv);
      var res = L9.$("#res");
      res.innerHTML = '<div class="banner warn scanfx">Querying leakix.net (' + esc(sv) + ")…</div>";
      L9.search(qv, sv, 0).then(function (list) {
        list = Array.isArray(list) ? list : [];
        if (!list.length) { res.innerHTML = '<div class="banner warn">No results — check the field names, or that your key has access to this scope.</div>'; return; }
        res.innerHTML = '<div class="row" style="margin-bottom:10px"><span class="pill on">' + list.length + " results</span><button class=\"btn ghost\" id=\"expJ\">Export JSON</button><button class=\"btn ghost\" id=\"expM\">Export Markdown</button></div>" +
          list.map(resultCard).join("");
        L9.fxMount(res);
        L9.$("#expJ").onclick = function () { L9.download(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }), "leakix-search.json"); };
        L9.$("#expM").onclick = function () {
          var md = "# LeakIX search — `" + qv + "` (" + sv + ")\n\n" + list.map(function (r) { return "- **" + (r.ip || "?") + (r.port ? ":" + r.port : "") + "** — " + (r.plugin || r.software && r.software.name || "") + " — " + (r.time || r.date || ""); }).join("\n");
          L9.download(new Blob([md], { type: "text/markdown" }), "leakix-search.md");
        };
      }).catch(function (e) { res.innerHTML = '<div class="banner bad">' + esc(e.message) + "</div>"; });
    }
  });
  L9.searchResultCard = resultCard;
})();
