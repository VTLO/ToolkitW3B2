#!/usr/bin/env node
/* ToolkitW3B2 — optional local bridge server (zero dependencies).
   Serves the web/ app and proxies LeakIX API calls so your API key never appears in the
   browser's network tab. The key still comes from the browser (sent once per request as the
   `x-l9-key` header, straight from Settings) — this server never stores it on disk. */
"use strict";
var http = require("http"), https = require("https"), fs = require("fs"), path = require("path"), url = require("url");

var ROOT = path.join(__dirname, "..", "web");
var argv = process.argv.slice(2);
var portFlag = argv.indexOf("--port");
var PORT = (portFlag >= 0 && argv[portFlag + 1]) ? +argv[portFlag + 1] : (process.env.PORT || 8787);
var MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".ttf": "font/ttf" };

function serveStatic(req, res, pathname) {
  var p = path.join(ROOT, pathname === "/" ? "index.html" : pathname);
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end("forbidden"); }
  fs.readFile(p, function (err, data) {
    if (err) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    res.end(data);
  });
}

function proxyLeakix(req, res, pathname, query) {
  var opts = {
    hostname: "leakix.net", path: pathname.replace(/^\/bridge\/leakix/, "") + (query ? "?" + query : ""),
    method: "GET", headers: { Accept: "application/json" }
  };
  var key = req.headers["x-l9-key"];
  if (key) opts.headers["api-key"] = key;
  var preq = https.request(opts, function (pres) {
    // LeakIX redirects to /auth/login (not a clean 401) when no/invalid api-key is sent — turn
    // that into a clear JSON error instead of forwarding a redirect the client can't use.
    if (pres.statusCode >= 300 && pres.statusCode < 400 && /\/auth\/login/.test(pres.headers.location || "")) {
      pres.resume();
      res.writeHead(401, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "LeakIX requires a valid api-key header for this request — add yours in Settings (leakix.net/plans for a free researcher key)." }));
    }
    res.writeHead(pres.statusCode, { "Content-Type": pres.headers["content-type"] || "application/json" });
    pres.pipe(res);
  });
  preq.on("error", function (e) { res.writeHead(502); res.end(JSON.stringify({ error: String(e.message || e) })); });
  preq.end();
}

var server = http.createServer(function (req, res) {
  var u = url.parse(req.url);
  if (u.pathname.indexOf("/bridge/leakix") === 0) return proxyLeakix(req, res, u.pathname, u.query);
  if (u.pathname === "/bridge/ping") { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ l9: true })); }
  serveStatic(req, res, u.pathname);
});
server.listen(PORT, function () { console.log("ToolkitW3B2 bridge running: http://localhost:" + PORT); });
