/* Catalogue module — curated LeakIX query starting points, optionally scoped to a target. */
(function () {
  "use strict";
  var L9 = window.L9, esc = L9.esc;

  L9.route("dorks", function () {
    var target = L9.store.get("catTarget", "");
    var h = '<div class="page"><div class="kicker rv">03 · Catalogue</div><h1 class="rv">Starting queries</h1>' +
      '<p class="sub rv">Verified plugin ids come straight from LeakIX\u2019s public <code>l9plugins</code> repository; the rest are field-based starting queries — always glance at a few hits before trusting a count. Add a target below to scope every entry to it.</p>' +
      '<div class="row rv"><input id="t" placeholder="Optional: IP or domain to scope every query to" value="' + esc(target) + '"><button class="btn ghost" id="clearT">Clear</button><a class="btn" href="#/flow">▶ Or run the autorunner on this target</a></div>' +
      '<div id="cats" style="margin-top:20px"></div></div>';
    L9.setView(h); L9.fxMount(L9.view());
    L9.$("#t").addEventListener("input", function () { L9.store.set("catTarget", this.value.trim()); renderCats(); });
    L9.$("#clearT").onclick = function () { L9.$("#t").value = ""; L9.store.set("catTarget", ""); renderCats(); };
    renderCats();
    function renderCats() {
      var t = L9.$("#t").value.trim();
      L9.$("#cats").innerHTML = window.L9_CATALOG.map(function (cat) {
        return '<div class="rv" style="margin-top:22px"><h3>' + esc(cat.cat) + "</h3><div class=\"grid cards\" style=\"margin-top:10px\">" +
          cat.items.map(function (it) {
            var q = window.L9_scopedQuery(it.q, t);
            return '<div class="card"><h4>' + esc(it.n) + '</h4><code style="display:block;margin-top:8px;font-size:12px">' + esc(q) + '</code>' +
              '<div class="row" style="margin-top:10px"><a class="btn ghost" style="padding:7px 14px;font-size:12px" href="#" data-q="' + esc(q) + '">Run in Search</a><span class="mut" style="font-size:12px">' + esc(it.note) + "</span></div></div>";
          }).join("") + "</div></div>";
      }).join("");
      L9.fxMount(L9.$("#cats"));
      L9.$$("[data-q]", L9.$("#cats")).forEach(function (a) {
        a.onclick = function (e) { e.preventDefault(); L9.store.set("lastQ", this.dataset.q); location.hash = "#/search"; };
      });
    }
  });
})();
