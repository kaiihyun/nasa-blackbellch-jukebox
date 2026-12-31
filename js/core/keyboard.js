/* keyboard.js: the single keyboard dispatcher */
(function () {
  "use strict";
  var D = window.DANIG;
  var UI = (window.CONFIG && window.CONFIG.ui) || {};
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;
  var MAIN = !!document.getElementById("modeLoc");   /* false on the Sweep page */
  var say = D.tell;
  var about = D.sheets.about, sets = D.sheets.sets;

  /* ---------- 3. Keyboard ---------- */
  function usable(el) {
    if (el.hidden || el.disabled || el.closest("[inert]")) return false;
    if (!el.getClientRects().length) return false;
    return getComputedStyle(el).visibility !== "hidden";
  }
  /* Enter, Space, Escape and the arrows keep their normal meaning on a focused control, so those keys are left alone there */
  function nativeKey(e) { return (e.key === "Enter" || e.key === " ") && /^(BUTTON|A|SUMMARY)$/.test(e.target.tagName); }
  function claim(e) { e.preventDefault(); e.stopImmediatePropagation(); }

  document.addEventListener("keydown", function (e) {
    var k = e.key;
    if (body.classList.contains("intro")) {                     /* the opening animation owns the keyboard until it is done */
      if (!(e.ctrlKey || e.metaKey || e.altKey) && !/^F\d+$/.test(k)) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (about.open || sets.open) {                              /* a sheet owns the keyboard while open (Esc closes it natively) */
      if ((e.target.id === "glassAmt" || e.target.id === "volume") && /^(Arrow|Home$|End$|Page)/.test(k)) { e.stopImmediatePropagation(); return; }
      if (D.is(e, "settings")) { e.preventDefault(); (about.open ? about : sets).close(); }
      else if (D.is(e, "textSize") && UI.showTextSize !== false && !(e.ctrlKey || e.metaKey || e.altKey)) D.sheets.nextSize();
      else if (sets.open && (k === "ArrowLeft" || k === "ArrowRight")) { e.preventDefault(); $(k === "ArrowRight" ? "kNext" : "kBack").click(); }
      e.stopImmediatePropagation(); return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, tag = tg.tagName;
    if (tag === "SELECT" || tag === "TEXTAREA" || (tag === "INPUT" && tg.type !== "range" && tg.type !== "checkbox" && tg.type !== "file")) {   /* typing */
      var ld = $("load");                                       /* Enter in a settings field loads, like any form */
      if (MAIN && k === "Enter" && tag === "INPUT" && ld && usable(ld)) { claim(e); ld.click(); }
      return;
    }

    if (D.is(e, "settings")) { e.preventDefault(); D.sheets.open(sets); return; }
    if (D.is(e, "about")) { e.preventDefault(); D.sheets.open(about); return; }
    if (D.is(e, "textSize") && UI.showTextSize !== false) { D.sheets.nextSize(); return; }

    var cl = body.classList, playing = cl.contains("playing");
    if (MAIN && cl.contains("home")) {   
      if (D.is(e, "svs") && $("svsCard")) { e.preventDefault(); e.stopImmediatePropagation(); $("svsCard").click(); return; }
      /* landing: only Start is live */
      if ((D.is(e, "start") || k === " ") && tag !== "BUTTON") { e.preventDefault(); D.nav.leaveHome(); }
      e.stopImmediatePropagation(); return;
    }
    if (MAIN && cl.contains("modes")) {                         /* mode picker */
      if (D.is(e, "exit")) D.nav.goHome();
      else if (D.is(e, "modeLocation")) D.nav.chooseMode("location");
      else if (D.is(e, "modeSweep")) D.nav.chooseMode("sweep");
      else if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); $("modeLoc").focus(); }
      else if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); $("modeSweep").focus(); }
      e.stopImmediatePropagation(); return;
    }

    /* the one dispatcher: a visible, enabled button with data-act="name" is clicked by its key */
    if (!nativeKey(e)) {
      var els = document.querySelectorAll("[data-act]");
      for (var n = 0; n < els.length; n++) {
        var el = els[n], act = el.getAttribute("data-act"), idx = +el.getAttribute("data-i") || 0;
        if (!D.is(e, act, idx) || !usable(el)) continue;
        if (e.shiftKey && (act === "instrument" || act === "scene")) {           /* Shift + the key = the one before */
          var back = act === "instrument" ? window.spotPrevInstrument : window.spotPrevScene;
          if (back) { claim(e); back(); return; }
        }
        claim(e); el.click(); return;
      }
    }

    if (k === " " && !playing && !nativeKey(e)) {               /* Space starts a track too, like Enter */
      var go = $("start");
      if (go && usable(go)) { claim(e); go.click(); return; }
    }
    if (!MAIN) return;                                          /* the Sweep page handles its own player keys (sweepmode/sweep.js) */
    if (!playing) {                                             /* playlist: 1 to 6 jump to a dataset */
      if (cl.contains("form")) return;
      var num = parseInt(k, 10), cards = document.querySelectorAll(".cf");
      if (num >= 1 && num <= cards.length && !cards[num - 1].classList.contains("on")) cards[num - 1].click();
      return;
    }
    if (D.is(e, "silence")) { if (cl.contains("running")) $("play").click(); else say("Already silent."); }
    else if (D.is(e, "pan")) { if (window.spotTogglePan) window.spotTogglePan(); }
    else if (D.is(e, "focusMap")) { $("map").focus(); say("Map focused. Arrow keys move the listening spot."); }
    else if (D.is(e, "nextPlace")) { if (window.spotNextPlace) window.spotNextPlace(e.shiftKey ? -1 : 1); }
    else if (D.is(e, "restart")) { $("seek").value = 0; $("seek").dispatchEvent(new Event("input")); say("Back at the start."); }
    else if (D.is(e, "slower")) { if (window.spotStepSpeed && window.spotStepSpeed(-1)) say("Speed " + $("rate").selectedOptions[0].text + ". Playback restarted."); }
    else if (D.is(e, "faster")) { if (window.spotStepSpeed && window.spotStepSpeed(1)) say("Speed " + $("rate").selectedOptions[0].text + ". Playback restarted."); }
    else if (D.is(e, "volumeDown") || D.is(e, "volumeUp") || k === "+") {
      var v = $("volume"); v.value = Math.max(0, Math.min(1, +v.value + (D.is(e, "volumeDown") ? -0.1 : 0.1)));
      v.dispatchEvent(new Event("input")); say("Volume " + Math.round(v.value * 100) + " percent.");
    }
  }, true);
})();
