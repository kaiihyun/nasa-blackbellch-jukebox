/* navigation.js: landing, mode picker, Exit */
(function () {
  "use strict";
  var D = window.DANIG;
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;
  var MAIN = !!document.getElementById("modeLoc");   /* false on the Sweep page */
  var say = D.tell;
  var L = D.keyText;

  /* ---------- 4c. Main page: landing, mode picker, Exit ---------- */
  if (MAIN) (function nav() {
    var leaveHome, goHome, chooseMode;
    var t1 = $("pTitle"), t2 = $("pTitle2");
    function mirror() { t2.textContent = t1.textContent; }          /* the player title mirrors the carousel title */
    new MutationObserver(mirror).observe(t1, { childList: true, characterData: true, subtree: true });
    mirror();

    var swapping = false;
    function swap(fn) {                                             /* current screen blurs out, the switch happens, the next one blurs in (CSS does the fading) */
      if (swapping) return;
      if (window.DANIG.reducedMotion()) { fn(); return; }
      swapping = true; body.classList.add("out");
      setTimeout(function () { fn(); void body.offsetWidth; body.classList.remove("out"); swapping = false; }, 240);
    }
    leaveHome = function () {                                       /* landing -> mode picker */
      if (!body.classList.contains("home")) return;
      if (D.sfx) D.sfx.go();
      swap(function () {
        body.classList.remove("home"); body.classList.add("modes");
        $("modeLoc").focus();
        say("Choose a mode. Press " + L("modeLocation") + " for Location mark, " + L("modeSweep") + " for Sweep. Left and right arrow keys move between them.");
      });
    };
    goHome = function () {
      if (D.sfx) D.sfx.back();
      swap(function () {
        body.classList.remove("modes"); body.classList.add("home");
        $("homeStart").focus();
        say("DANIG. The world, through sound. Press " + L("start") + "/Space to start.");
      });
    };
    function goModes() {       
     if (D.sfx) D.sfx.back();                                     /* carousel -> mode picker */
      swap(function () {
        body.classList.add("modes");
        $("modeLoc").focus();
        say("Choose a mode. Press " + L("modeLocation") + " for Location mark, " + L("modeSweep") + " for Sweep.");
      });
    }
    chooseMode = function (m) {
      if (D.sfx) D.sfx.go();
      swap(function () {
        if (window.spotSetMode) window.spotSetMode(m);
        body.classList.remove("modes");
        $("start").focus();
        say((m === "sweep" ? "Sweep mode. " : "Location mark mode. ") + t1.textContent + ". Press " + L("start") + " to play. Use the left and right arrow keys to change dataset.");
      });
    };
    function go(d) {
      var s = $("preset");
      s.selectedIndex = (s.selectedIndex + d + s.options.length) % s.options.length;
      s.dispatchEvent(new Event("change"));
    }
    $("homeStart").addEventListener("click", leaveHome);
    $("exitBtn").addEventListener("click", function () {            /* one Exit button, top left: back one screen (same as Esc) */
      var c = body.classList;
      if (c.contains("home")) return;
      if (c.contains("modes")) goHome();
      else if (c.contains("playing") || c.contains("form")) { if (window.spotBack) window.spotBack(); }
      else goModes();
    });
    $("modeLoc").addEventListener("click", function () { chooseMode("location"); });
    $("modeSweep").addEventListener("click", function () { chooseMode("sweep"); });
    $("prev").addEventListener("click", function () { go(-1); });
    $("next").addEventListener("click", function () { go(1); });
    ["prev", "next"].forEach(function (id) { $(id).addEventListener("mousedown", function (e) { e.preventDefault(); }); });
    $("homeStart").focus();
    say("DANIG. The world, through sound. Press " + L("start") + "/Space to start.");
    D.nav = { leaveHome: leaveHome, goHome: goHome, chooseMode: chooseMode };
  })();
})();
