/* sweep-bridge.js: opens the Sweep player over the carousel */
(function () {
  "use strict";
  var D = window.DANIG;
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;
  var MAIN = !!document.getElementById("modeLoc");   /* false on the Sweep page */
  var say = D.tell;

  /* ---------- 4b. Main page: the Sweep player lives in sweepmode/sweep.html, opened on top of the carousel ---------- */
  if (MAIN) (function bridge() {
    var C = window.CONFIG, EJP = (window.EJ && window.EJ.PRESETS) || [], DIR = "sweepmode/";
    var FALLBACK = ["#5aa9ee", "#6366f1", "#a855f7"], UP = "__upload__";
    function base(u) { return String(u || "").split("/").pop(); }

    /* carousel entries: a track reuses the colors of the Location dataset that has the same video file */
    EJP.forEach(function (p) {
      var twin = C.presets.filter(function (q) { return base(q.videoUrl) && base(q.videoUrl) === base(p.video); })[0];
      var colors = (twin && twin.theme && twin.theme.colors) || FALLBACK;
      C.presets.push({ name: p.name, description: p.blurb || "", theme: { colors: colors, fixed: true }, thumb: p.video || "", sweep: true, trackId: p.id });
    });

    var frame = null, win = null, busy = false, shown = false;
    var st = document.createElement("style");
    st.textContent = "#jukeboxFrame{position:fixed;inset:0;width:100%;height:100dvh;border:0;z-index:50;background:#02050b;visibility:hidden;opacity:0;transition:opacity .35s ease}" +
      "#jukeboxFrame.on{visibility:visible;opacity:1}html.calm #jukeboxFrame{transition:none}";
    document.head.appendChild(st);

    /* while the player is loading or open, the carousel underneath must not react to the keyboard */
    document.addEventListener("keydown", function (e) {
      if (!busy && !shown) return;
      if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (win) win.focus();
    }, true);

    function fail(msg) {
      var dead = !(win && win.EJ);
      busy = false; shown = false;
      if (frame) frame.classList.remove("on");
      if (dead && frame) { frame.remove(); frame = null; win = null; }
      window.focus(); $("start").focus();
      say(msg || "The Earth Jukebox did not open. Check that the sweepmode folder sits next to index.html.");
    }
    function show() { shown = true; frame.classList.add("on"); win.focus(); var pl = win.document.getElementById("play"); if (pl) pl.focus(); }
    function hide() { shown = false; busy = false; frame.classList.remove("on"); window.focus(); $("start").focus(); say("Back to the playlist. " + $("pTitle").textContent + "."); }
    function watch() {                                       /* the jukebox adds "playing" to its body when its player opens, and removes it on Exit */
      var b = win.document.body;
      new MutationObserver(function () {
        var p = b.classList.contains("playing");
        if (p && !shown) show(); else if (!p && shown) hide();
      }).observe(b, { attributes: true, attributeFilter: ["class"] });
    }
    function index(id) {                                     /* the track's place in the jukebox's own playlist, or -1 until every legend picture is read */
      var E = win.EJ; if (!E || !E.MAPS || !E.PRESETS || !E.isReady || !E.isReady()) return -1;
      var T = E.PRESETS.filter(function (p) { return E.MAPS[p.map]; });
      for (var i = 0; i < T.length; i++) if (T[i].id === id) return i;
      return -1;
    }
    function drive(id, t0) {                                 /* uses the jukebox's own controls: Start, the number key, Play. The upload card opens the player empty. */
      var d = win.document, E = win.EJ, up = id === UP, i;
      if (up) i = (E && E.isReady && E.isReady() && E.openCustom) ? 0 : -1; else i = index(id);
      if (i < 0) { if (Date.now() - t0 > 20000) fail(); else setTimeout(function () { drive(id, t0); }, 100); return; }
      if (d.body.classList.contains("home")) d.getElementById("homeStart").click();
      if (up) {
        var f = window.spotSweepFiles && window.spotSweepFiles();
        if (!f) return fail("Upload a video and a legend first.");
        E.openCustom(f.video, f.legend); wait(Date.now()); return;
      }
      d.body.dispatchEvent(new win.KeyboardEvent("keydown", { key: String(i + 1), bubbles: true }));
      setTimeout(function () { d.getElementById("start").click(); wait(Date.now()); }, 260);
    }
    function wait(t0) {                                      /* the player opens only after the video is fully loaded */
      setTimeout(function () {
        if (shown || !busy) return;
        var E = win && win.EJ;
        if (E && E.loading && Date.now() - t0 < 120000) return wait(t0);
        if (E && E.loadError) return fail(E.loadError);
        if (Date.now() - t0 < 1500) return wait(t0);
        hide();                                              /* cancelled with Esc */
      }, 400);
    }
    function open(id) {
      if (busy) return; busy = true;
      var t0 = Date.now();
      if (frame) { frame.classList.add("on"); frame.focus(); return drive(id, t0); }
      frame = document.createElement("iframe");
      frame.id = "jukeboxFrame"; frame.title = "Earth Jukebox player"; frame.setAttribute("allow", "autoplay");
      frame.addEventListener("load", function () { win = frame.contentWindow; watch(); drive(id, t0); });
      frame.src = DIR + "sweep.html";
      frame.classList.add("on");
      body.appendChild(frame);
      frame.focus();
    }
    function current() { var it = window.spotCurrent && window.spotCurrent(); return it && it.sweep && (it.trackId !== UP || window.spotSweepFiles()) ? it.trackId : null; }

    /* Play on a Sweep track: click, or the Start key on the playlist */
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#start")) return;
      var id = current(); if (!id) return;
      e.preventDefault(); e.stopImmediatePropagation(); open(id);
    }, true);
  })();
})();
