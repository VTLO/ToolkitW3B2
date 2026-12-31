/* Autorunner — one target through host lookup + the whole catalogue, live, exported as .zip.
   Scoped to IP or domain only; e-mails, usernames and phone numbers are refused here because
   chaining lookups on a person builds a profile of them, which this app will not help with. */
(function () {
  "use strict";
  var L9 = window.L9, esc = L9.esc;
  var PERSONAL = /@|^[+]?\d[\d\s().-]{6,}$/;

  function flatten() {
    var out = [];
    window.L9_CATALOG.forEach(function (cat) { cat.items.forEach(function (it) { out.push({ cat: cat.cat, n: it.n, q: it.q }); }); });
    return out;
  }

  L9.route("flow", function () {
    var h = '<div class="page"><div class="kicker rv">04 · Autorunner</div><h1 class="rv">One target. Everything, in order.</h1>' +
      '<div class="banner warn rv" id="warnBand" style="margin-top:16px">' + L9.icon("shield") + ' For a target you own or are authorized to assess. LeakIX indexes systems already exposed online — this app only reads that index through your own key.</div>' +
      '<p class="sub rv">Runs a host lookup (IP targets) plus every catalogued query, scoped to the target, across both scopes. Counts hits — it does not chain e-mails, usernames or phone numbers.</p>' +
      '<div class="row rv"><input id="target" placeholder="IP address or domain"><button class="btn" id="go">▶ Run autorunner</button></div>' +
      '<div id="pipe" style="margin-top:22px"></div><div id="rep" style="margin-top:20px"></div></div>';
    L9.setView(h, "var(--c-flow)"); L9.fxMount(L9.view());
    L9.$("#warnBand").classList.add("scanfx");
    setTimeout(function () { var b = L9.$("#warnBand"); if (b) b.classList.remove("scanfx"); }, 3000);
    L9.$("#go").onclick = run;
    L9.$("#target").addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });

    function run() {
      var target = L9.$("#target").value.trim();
      if (!target) return;
      if (PERSONAL.test(target)) { L9.$("#pipe").innerHTML = '<div class="banner bad">E-mail addresses and phone numbers aren\u2019t accepted here: chaining lookups on a person builds a profile of them. Use an IP address or a domain.</div>'; return; }
      var isIp = /^[0-9a-fA-F:.]+$/.test(target) && !/^[a-zA-Z]/.test(target);
      var items = flatten();
      var steps = [];
      if (isIp) steps.push({ label: "Host lookup — " + target, run: function () { return L9.host(target); } });
      items.forEach(function (it) {
        ["service", "leak"].forEach(function (scope) {
          steps.push({ label: it.n + " (" + scope + ")", cat: it.cat, run: function () { return L9.search(window.L9_scopedQuery(it.q, target), scope, 0); } });
        });
      });
      var pipe = L9.$("#pipe");
      pipe.innerHTML = '<div class="pipe-steps">' + steps.map(function (s, i) { return '<div class="pipe-step" id="st' + i + '"><span class="dot"></span><span>' + esc(s.label) + '</span><span class="n" id="stn' + i + '"></span><span class="r" id="str' + i + '"></span></div>'; }).join("") + "</div>";
      L9.$("#go").setAttribute("disabled", "disabled");
      var results = { target: target, started: new Date().toISOString(), host: null, hits: [] };
      var i = 0;
      (function step() {
        if (i >= steps.length) return finish();
        var el = L9.$("#st" + i); el.classList.add("active");
        L9.$("#stn" + i).textContent = i + 1 + "/" + steps.length;
        steps[i].run().then(function (j) {
          var n = steps[i].label.indexOf("Host lookup") === 0 ? ((j.Services || []).length + (j.Leaks || []).length) : (Array.isArray(j) ? j.length : 0);
          if (steps[i].label.indexOf("Host lookup") === 0) results.host = j; else results.hits.push({ query: steps[i].label, category: steps[i].cat, count: n });
          L9.$("#str" + i).textContent = n + (n === 1 ? " hit" : " hits");
          el.classList.remove("active"); el.classList.add("done");
        }).catch(function (e) {
          L9.$("#str" + i).textContent = "error";
          el.classList.remove("active"); el.classList.add("done");
        }).then(function () { i++; return L9.sleep(150); }).then(step);
      })();
      function finish() {
        L9.$("#go").removeAttribute("disabled");
        results.finished = new Date().toISOString();
        var totalHits = results.hits.reduce(function (a, h2) { return a + h2.count; }, 0);
        var hot = results.hits.filter(function (h2) { return h2.count > 0; }).sort(function (a, b) { return b.count - a.count; });
        var rep = L9.$("#rep");
        rep.innerHTML = '<div class="banner ' + (totalHits ? "warn" : "ok") + ' rv">' + totalHits + ' total hits across ' + results.hits.length + ' catalogue queries' + (results.host ? " + host lookup" : "") + '.</div>' +
          (hot.length ? '<div class="grid cards" style="margin-top:14px">' + hot.map(function (h2) { return '<div class="card"><h4>' + esc(h2.query) + '</h4><div class="mut" style="font-size:12px;margin-top:4px">' + esc(h2.category) + '</div><div style="margin-top:8px;font-size:22px;font-weight:700;color:var(--c-flow)">' + h2.count + "</div></div>"; }).join("") + "</div>" : "") +
          '<div class="row" style="margin-top:16px"><button class="btn" id="expZip">⬇ Download .zip report</button></div>';
        L9.fxMount(rep);
        L9.$("#expZip").onclick = function () {
          var md = "# ToolkitW3B2 autorunner — " + target + "\n\nStarted: " + results.started + "  \nFinished: " + results.finished + "\n\nTotal hits: **" + totalHits + "**\n\n| Query | Category | Hits |\n|---|---|---|\n" +
            results.hits.map(function (h2) { return "| `" + h2.query + "` | " + h2.category + " | " + h2.count + " |"; }).join("\n") +
            "\n\n---\nUnofficial LeakIX client. For authorized targets only.\n";
          var blob = L9.zip([
            { name: "report.md", text: md },
            { name: "results.json", text: JSON.stringify(results, null, 2) }
          ]);
          L9.download(blob, "toolkitw3b2-" + target.replace(/[^a-z0-9.-]/gi, "_") + ".zip");
        };
      }
    }
  });
})();
