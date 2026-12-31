/* fit.js: scales sheets and forms that would be cut off */
(function () {
  "use strict";
  var D = window.DANIG;
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;

  /* ---------- 5. Fit: nothing on this site scrolls, so a sheet or form that is too big is scaled down ---------- */
  (function fit() {
    var pending = 0;
    function fitDialog(d) {
      d.style.transform = ""; d.style.animation = "";
      if (!d.open) return;
      var vw = window.innerWidth, vh = window.innerHeight, m = 16, w = d.offsetWidth, h = Math.max(d.offsetHeight, d.scrollHeight),
          k = Math.min(1, (vw - 2 * m) / w, (vh - 2 * m) / h);
      if (k >= 0.999) return;
      var cx = d.offsetLeft + w / 2, cy = d.offsetTop + h / 2;
      d.style.animation = "none";
      d.style.transform = "translate(" + (vw / 2 - cx) + "px," + (vh / 2 - cy) + "px) scale(" + k + ")";
    }
    function fitForm() {
      var s = document.querySelector(".src"), main = $("main"), mid = document.querySelector(".mid");
      if (!s || !main || !mid) return;
      s.style.transform = ""; s.style.animation = "";
      var b = body.classList;
      if (!b.contains("form") || b.contains("playing")) return;
      var top = mid.getBoundingClientRect().top - main.getBoundingClientRect().top,
          k = Math.min(1, (main.clientHeight - top - 8) / s.offsetHeight);
      if (k >= 0.999) return;
      s.style.animation = "none"; s.style.transform = "scale(" + Math.max(0.4, k) + ")";
    }
    function run() { [].forEach.call(document.querySelectorAll("dialog"), fitDialog); fitForm(); }
    function schedule() { if (pending) return; pending = requestAnimationFrame(function () { pending = 0; run(); }); }
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    new MutationObserver(function () { if (!body.classList.contains("playing") || document.querySelector("dialog[open]")) schedule(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    new MutationObserver(schedule).observe(body, { attributes: true, attributeFilter: ["class"] });
    [].forEach.call(document.querySelectorAll("dialog"), function (d) {
      new MutationObserver(schedule).observe(d, { attributes: true, attributeFilter: ["open"], childList: true, characterData: true, subtree: true });
    });
    var src = document.querySelector(".src");
    if (src) new MutationObserver(schedule).observe(src, { childList: true, characterData: true, subtree: true });
    schedule();
  })();
})();
