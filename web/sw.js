/* Minimal offline shell cache — app assets only, never API responses (those must stay live). */
var CACHE = "l9w3b2-v1";
var SHELL = ["./", "index.html", "css/app.css", "js/core.js", "js/zip.js", "js/fx.js", "js/app.js",
  "js/mod-search.js", "js/mod-host.js", "js/mod-dorks.js", "js/mod-flow.js", "js/data/dorks.js", "manifest.webmanifest"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (u.hostname === "leakix.net" || u.pathname.indexOf("/bridge/") >= 0) return; // never cache live API calls
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
});
