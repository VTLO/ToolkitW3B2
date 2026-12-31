/* Minimal, dependency-free ZIP writer (store method, no compression) — enough to bundle a
   handful of text files (JSON + Markdown reports) into one downloadable .zip in the browser. */
(function () {
  "use strict";
  var L9 = window.L9;
  var CRC_TABLE = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function u16(n) { return [n & 0xFF, (n >> 8) & 0xFF]; }
  function u32(n) { return [n & 0xFF, (n >> 8) & 0xFF, (n >> 16) & 0xFF, (n >>> 24) & 0xFF]; }
  function strBytes(s) { return Array.prototype.map.call(unescape(encodeURIComponent(s)), function (c) { return c.charCodeAt(0); }); }

  /** files: [{name, text}] → Blob (application/zip) */
  L9.zip = function (files) {
    var chunks = [], central = [], offset = 0, now = new Date();
    var dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    var dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    files.forEach(function (f) {
      var nameB = strBytes(f.name), dataB = strBytes(f.text), crc = crc32(dataB), size = dataB.length;
      var local = [].concat(u32(0x04034b50), u16(20), u16(0), u16(0), u16(dt), u16(dd), u32(crc), u32(size), u32(size), u16(nameB.length), u16(0), nameB, dataB);
      chunks.push(local);
      central.push([].concat(u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(dt), u16(dd), u32(crc), u32(size), u32(size), u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), nameB));
      offset += local.length;
    });
    var centralStart = offset, centralSize = 0;
    central.forEach(function (c) { centralSize += c.length; });
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(centralSize), u32(centralStart), u16(0));
    var all = [].concat.apply([], chunks.concat(central, [end]));
    return new Blob([new Uint8Array(all)], { type: "application/zip" });
  };
  L9.download = function (blob, name) {
    var a = document.createElement("a"); var url = URL.createObjectURL(blob);
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1000);
  };
})();
