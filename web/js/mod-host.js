/* Host module — LeakIX /host/{ip} → {Services:[...], Leaks:[...]} */
(function () {
  "use strict";
  var L9 = window.L9, esc = L9.esc;

  L9.route("host", function () {
    var last = L9.store.get("lastHost", "");
    var h = '<div class="page"><div class="kicker rv">02 · Host</div><h1 class="rv">One IP, everything on file</h1>' +
      '<p class="sub rv">Looks up <code>leakix.net/host/&#123;ip&#125;</code> — every service and leak LeakIX has indexed for that address.</p>' +
      '<div class="row rv"><input id="ip" placeholder="203.0.113.10" value="' + esc(last) + '"><button class="btn" id="go">Look up</button></div>' +
      '<div id="res" style="margin-top:20px"></div></div>';
    L9.setView(h); L9.fxMount(L9.view());
    L9.$("#go").onclick = run;
    L9.$("#ip").addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });
    function run() {
      var ip = L9.$("#ip").value.trim(); if (!ip) return;
      L9.store.set("lastHost", ip);
      var res = L9.$("#res");
      res.innerHTML = '<div class="banner warn scanfx">Looking up ' + esc(ip) + "…</div>";
      L9.host(ip).then(function (j) {
        var services = (j && j.Services) || [], leaks = (j && j.Leaks) || [];
        if (!services.length && !leaks.length) { res.innerHTML = '<div class="banner ok">Nothing on file for ' + esc(ip) + " — clean, or not indexed.</div>"; return; }
        res.innerHTML = '<div class="row" style="margin-bottom:10px"><span class="pill on">' + services.length + ' services</span><span class="pill on">' + leaks.length + ' leaks</span><button class="btn ghost" id="expJ">Export JSON</button></div>' +
          (services.length ? "<h3>Services</h3>" + services.map(window.L9.searchResultCard).join("") : "") +
          (leaks.length ? '<h3 style="margin-top:18px">Leaks</h3>' + leaks.map(window.L9.searchResultCard).join("") : "");
        L9.fxMount(res);
        L9.$("#expJ").onclick = function () { L9.download(new Blob([JSON.stringify(j, null, 2)], { type: "application/json" }), "leakix-host-" + ip + ".json"); };
      }).catch(function (e) { res.innerHTML = '<div class="banner bad">' + esc(e.message) + "</div>"; });
    }
  });
})();
