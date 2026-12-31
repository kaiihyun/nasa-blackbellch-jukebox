/* sheets.js: About and Settings sheets, text size, glass, shortcut list */
(function () {
  "use strict";
  var D = window.DANIG;
  var $ = function (id) { return document.getElementById(id); };
  var MAIN = !!document.getElementById("modeLoc");   /* false on the Sweep page */
  var say = D.tell;

  /* ---------- 2. Setting: sheets, text size, glass, shortcut list ---------- */
  var about = $("about"), sets = $("settings"), lastF = null;
  function openDlg(d) {
    var o = d === about ? sets : about;
    if (o.open) o.close();
    if (!d.open) { lastF = document.activeElement; if (D.sfx) D.sfx.click(); d.showModal(); if (d === sets) { kp = 0; drawKeys(false); } }
  }
  [about, sets].forEach(function (d) {
    d.addEventListener("close", function () { if (D.sfx) D.sfx.back(); if (lastF && document.contains(lastF)) lastF.focus(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });          /* click the dimmed area to close */
  });
  [].forEach.call(document.querySelectorAll("[data-close]"), function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  $("aboutBtn").addEventListener("click", function () { openDlg(about); });
  $("helpBtn").addEventListener("click", function () { openDlg(sets); });

  var SIZES = [["Normal", 100], ["Large", 115], ["Extra large", 130], ["Largest", 150]], si = 0;
  var radios = [].slice.call(document.querySelectorAll("#sizes [role=radio]"));
  function applySize(i, quiet) {
    si = i;
    document.documentElement.style.setProperty("--fs", SIZES[i][1] + "%");
    radios.forEach(function (b, j) { b.setAttribute("aria-checked", j === i); b.tabIndex = j === i ? 0 : -1; });
    try { localStorage.setItem("danigSize", i); } catch (e) {}
     if (!quiet && D.sfx) D.sfx.size(i);
    if (!quiet) say("Text size: " + SIZES[i][0] + ".");
    if (sets.open) drawKeys(true);
  }
  radios.forEach(function (b, j) { b.addEventListener("click", function () { applySize(j); }); });
  try { applySize(Math.max(0, Math.min(3, +localStorage.getItem("danigSize") || 0)), true); } catch (e) { applySize(0, true); }
  window.addEventListener("storage", function (e) { if (e.key === "danigSize" && e.newValue !== null) applySize(Math.max(0, Math.min(3, +e.newValue || 0)), true); });


  
  (function glass() {                                         /* the "Glass opacity" slider sets --glass-alpha */
    var KEY = "danigGlass", root = document.documentElement, sl = $("glassAmt"), out = $("glassVal");
    function show(a) { if (sl) sl.value = Math.round(a * 100); if (out) out.textContent = Math.round(a * 100) + "%"; }
    function apply(a, save) {
      a = Math.max(0, Math.min(1, a));
      root.style.setProperty("--glass-alpha", a); show(a);
      if (save) try { localStorage.setItem(KEY, a); } catch (e) {}
    }
    var saved = NaN; try { saved = parseFloat(localStorage.getItem(KEY)); } catch (e) {}
    if (isFinite(saved)) apply(saved, false); else show(parseFloat(getComputedStyle(root).getPropertyValue("--glass-alpha")) || 0.26);
    if (sl) {
      sl.addEventListener("input", function () { apply(sl.value / 100, true); });
      sl.addEventListener("change", function () { say("Glass opacity " + sl.value + " percent."); });
    }
    window.addEventListener("storage", function (e) { if (e.key === KEY && e.newValue !== null) apply(parseFloat(e.newValue), false); });
  })();

  (function volume() {                                        /* the "Volume" slider (it lives in Settings, next to Glass opacity) */
    var sl = $("volume"), out = $("volVal");
    if (!sl || !out) return;
    function show() { out.textContent = Math.round(sl.value * 100) + "%"; }
    show();
    sl.addEventListener("input", show);
    sl.addEventListener("change", function () { say("Volume " + Math.round(sl.value * 100) + " percent."); });
  })();

  /* the shortcut list in Setting is written from the config, so it can never disagree with the buttons */
  function kbs() { return [].slice.call(arguments).map(function (k) { return "<kbd>" + k + "</kbd>"; }).join(" "); }
  var L = D.keyText;
  function both(a, b) { return kbs(L(a), L(b)); }
  var PAGES = MAIN ? [
    ["Menu", [[both("prev", "next"), "Previous or next dataset"], [kbs(L("start")), "Start, then open the player"],
      [kbs(L("modeLocation")) + " " + kbs(L("modeSweep")), "Location mark or Sweep"], [kbs(L("uploadVideo")) + " " + kbs(L("uploadLegend")), "Upload card: video or legend"],
      [kbs(L("about")), "About"], [kbs(L("settings")), "Setting and shortcuts"], [kbs(L("textSize")), "Change text size"], [kbs(L("svs")), "NASA SVS (landing page, opens a new tab)"], [kbs(L("exit")), "Back one screen"]]],
    ["Player", [[kbs(L("play")), "Play or pause"], [kbs(L("silence")), "Silence now (pause)"], [kbs(L("seekBack")) + " " + kbs(L("seekForward")), "Seek back or forward 5 seconds"],
      [kbs("&larr;", "&rarr;", "&uarr;", "&darr;"), "Move the listening spot"], [kbs(L("nextPlace")) + " / " + kbs("Shift") + "+" + kbs(L("nextPlace")), "Next or previous named place"],
      [kbs(L("restart")), "Restart from the beginning"], [kbs(L("soundKey")), "Play the sound key (pauses playback)"], [kbs(L("describe")), "Describe this moment"]]],
    ["Player, sound", [[kbs(L("instrument")) + " / " + kbs("Shift") + "+" + kbs(L("instrument")), "Next or previous instrument"],
      [kbs(L("instrumentPick", 0)) + " to " + kbs(L("instrumentPick", 9)), "Pick an instrument (the buttons beside the video)"],
      [kbs(L("scene")) + " / " + kbs("Shift") + "+" + kbs(L("scene")), "Next or previous scene layer"], [kbs(L("speed")), "Speed: Slow, Normal, Fast"],
      [kbs(L("pan")), "Panning on or off (left and right ear)"], [kbs(L("volumeDown")) + " " + kbs(L("volumeUp")), "Volume down or up"],
      [kbs(L("mute", 0)) + " to " + kbs(L("mute", 9)), "Mute a row of Playing now"]]],
    ["Map", [[kbs(L("focusMap")), "Focus the map"], [kbs("Click") + " or " + kbs("Tap"), "Place the spot"], [kbs(L("settings")), "Open or close this list"], [both("prev", "next"), "In this list: previous or next page"]]]
  ] : [
    ["Playlist", [[both("prev", "next"), "Previous or next track"], [kbs("1") + " to " + kbs("9"), "Jump to a track"],
      [kbs(L("start")), "Play the track"], [kbs(L("about")), "About"], [kbs(L("settings")), "Setting and shortcuts"],
      [kbs(L("textSize")), "Change text size"], [kbs(L("exit")), "Back one screen"]]],
    ["Player", [[kbs(L("play")), "Play or stop"], [kbs(L("pan")), "Panning on or off"], [kbs(L("silence")), "Stop the sound"], [kbs(L("restart")), "Restart the sweep from the west"],
      [kbs(L("describe")), "Describe this moment"], [kbs(L("exit")), "Back to the playlist (the track is chosen there)"]]],
    ["Player, sound", [[kbs(L("slower")) + " " + kbs(L("faster")), "Slower or faster sweep"], [kbs(L("volumeDown")) + " " + kbs(L("volumeUp")), "Volume down or up"],
      [kbs(L("seekBack")) + " " + kbs(L("seekForward")), "Video back or forward 5 seconds"], [kbs(L("textSize")), "Change text size"],
      [kbs(L("settings")), "Open or close this list"], [both("prev", "next"), "In this list: previous or next page"]]]
  ], kp = 0;
  /* The shortcut list is a book. Every row of every group goes into one flat list, and pages are cut by measuring:
     rows are added until the page is full, then the next rows start the next page. Nothing is a fixed page, so a
     bigger text size, a shorter window or a new shortcut just changes where the pages break. */
  var KI = [], starts = [0], wrapK = $("kWrap");
  PAGES.forEach(function (p) {
    KI.push({ h: p[0] });
    p[1].forEach(function (r) { KI.push({ a: r[0], b: r[1] }); });
  });
  function kRow(tb, it) {
    var tr = document.createElement("tr"), a, b;
    if (it.h !== undefined) {
      a = document.createElement("th"); a.colSpan = 2; a.scope = "colgroup"; a.textContent = it.h; tr.className = "grp"; tr.appendChild(a);
    } else {
      a = document.createElement("td"); b = document.createElement("td"); a.innerHTML = it.a; b.textContent = it.b; tr.appendChild(a); tr.appendChild(b);
    }
    tb.appendChild(tr); return tr;
  }
  function kFill(start) {                                     /* draws one page from item `start`; returns the index where the next page begins */
    var tb = $("kRows"), tbl = tb.parentNode, room = wrapK.clientHeight, i = start, rows = 0, tr, isRow;
    tb.textContent = "";
    while (i < KI.length) {
      isRow = KI[i].h === undefined;
      tr = kRow(tb, KI[i]); if (isRow) rows++;
      if (tbl.offsetHeight > room && i > start && !(isRow && rows === 1)) { tb.removeChild(tr); break; }
      i++;
    }
    while (i > start + 1 && KI[i - 1].h !== undefined) { tb.removeChild(tb.lastChild); i--; }   /* a group title never ends a page alone */
    return i;
  }
  function kPaint(dir) {
    var back = $("kBack"), next = $("kNext");
    kFill(starts[kp]);
    $("kPage").textContent = "Page " + (kp + 1) + " of " + starts.length;
    back.disabled = kp === 0; next.disabled = kp === starts.length - 1;
    var ae = document.activeElement;
    if (ae && ae.disabled) (ae === back ? next : back).focus();
    if (dir) { wrapK.classList.remove("turn-next", "turn-prev"); void wrapK.offsetWidth; wrapK.classList.add(dir > 0 ? "turn-next" : "turn-prev"); }
  }
  function drawKeys(keep) {                                   /* works out the pages for the space there is right now */
    if (!sets.open) return;
    var anchor = keep ? (starts[kp] || 0) : 0, s = 0, end, i;
    starts = [0];
    for (;;) { end = kFill(s); if (end >= KI.length) break; starts.push(end); s = end; }
    kp = 0; for (i = 0; i < starts.length; i++) if (starts[i] <= anchor) kp = i;
    kPaint(0);
  }
  $("kBack").addEventListener("click", function () { if (kp > 0) { kp--; kPaint(-1); } });
  $("kNext").addEventListener("click", function () { if (kp < starts.length - 1) { kp++; kPaint(1); } });
  if (window.ResizeObserver && wrapK) new ResizeObserver(function () { drawKeys(true); }).observe(wrapK);
  if (!window.ResizeObserver) window.addEventListener("resize", function () { drawKeys(true); });

  D.sheets = { about: about, sets: sets, open: openDlg,
    nextSize: function () { applySize((si + 1) % SIZES.length); } };
})();
