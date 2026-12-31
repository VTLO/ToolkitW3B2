/* Hero radar sweep — small canvas fx, no dependency. */
(function () {
  "use strict";
  function mount() {
    var c = document.querySelector("canvas.radar"); if (!c) return;
    var ctx = c.getContext("2d"), color = c.dataset.color || "#e8a23d", t = 0, raf;
    function size() { c.width = c.offsetWidth * devicePixelRatio; c.height = c.offsetHeight * devicePixelRatio; }
    function draw() {
      if (!document.body.contains(c)) { cancelAnimationFrame(raf); return; }
      var w = c.width, h = c.height, cx = w * 0.72, cy = h * 0.32, r = Math.min(w, h) * 0.38;
      ctx.clearRect(0, 0, w, h);
      for (var i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, r * i / 3, 0, Math.PI * 2); ctx.strokeStyle = color + "22"; ctx.lineWidth = 1; ctx.stroke(); }
      var grad = ctx.createConicGradient ? ctx.createConicGradient(t, cx, cy) : null;
      if (grad) { grad.addColorStop(0, color + "55"); grad.addColorStop(0.08, color + "00"); grad.addColorStop(1, color + "00"); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill(); }
      t += 0.012; raf = requestAnimationFrame(draw);
    }
    size(); window.addEventListener("resize", size);
    draw();
  }
  window.addEventListener("hashchange", function () { setTimeout(mount, 30); });
  document.addEventListener("DOMContentLoaded", function () { setTimeout(mount, 30); });
})();
