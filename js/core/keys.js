/* keys.js: key labels, button badges, shared helpers; loads the sky */
(function () {
  "use strict";
  var D = window.DANIG;
  var K = D.keys;
  var UI = (window.CONFIG && window.CONFIG.ui) || {};
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;

  (function sky() {                                  /* stars and the rotating Earth, on both pages */
    if ($("spaceJs")) return;
    var s = document.createElement("script"); s.id = "spaceJs"; s.src = D.url("js/ui/space.js"); s.async = true; document.head.appendChild(s);
  })();

  D.say = D.say || function (t) { var n = $("live") || $("sr"); if (n) n.textContent = t; };
  D.tell = function (t) { if (window.spotSay) window.spotSay(t); else D.say(t); };
  D.keyText = function (act, i) { return D.label(D.keyOf(act, i)); };

  /* ---------- 1. Keys ---------- */
  function parse(spec) {
    var s = String(spec), shift = false;
    if (s.indexOf("Shift+") === 0) { shift = true; s = s.slice(6); }
    return { shift: shift, key: s };
  }
  D.keyOf = function (act, i) { var v = K[act]; if (Object.prototype.toString.call(v) === "[object Array]") v = v[i || 0]; return v || ""; };
  /* does this key event match the key configured for the action? */
  D.is = function (e, act, i) {
    var v = D.keyOf(act, i); if (!v) return false;
    var p = parse(v);
    if (p.shift) return !!e.shiftKey && (e.code === "Digit" + p.key || e.code === "Key" + p.key.toUpperCase());
    if (e.key === p.key) return true;
    return /^[a-z]$/i.test(p.key) && e.key.toLowerCase() === p.key.toLowerCase();
  };
  var SHOWN = { Enter: "Enter", " ": "Space", Escape: "Esc", ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓" };
  D.label = function (v) {
    var p = parse(v), k = SHOWN[p.key] || (p.key.length === 1 ? p.key.toUpperCase() : p.key);
    return (p.shift ? "⇧" : "") + k;
  };
  var SAID = { Enter: "Enter", " ": "Space", Escape: "Escape", ArrowLeft: "Left arrow", ArrowRight: "Right arrow", ArrowUp: "Up arrow", ArrowDown: "Down arrow",
    "?": "question mark", "[": "left bracket", "]": "right bracket", "-": "minus", "=": "equals", ",": "comma", ".": "period" };
  function spoken(v) { var p = parse(v); return (p.shift ? "Shift " : "") + (SAID[p.key] || p.key); }
  function aria(v) { var p = parse(v); return (p.shift ? "Shift+" : "") + (p.key === " " ? "Space" : p.key); }

  /* Puts the key to the right of the button's text and tells screen readers about it. Runs again whenever a script rewrites the button. */
  function decorate(el) {
    var act = el.getAttribute("data-act"), key = D.keyOf(act, +el.getAttribute("data-i") || 0);
    if (!key || el.querySelector(":scope > .kb, :scope > .kbs")) return;
    el.setAttribute("aria-keyshortcuts", aria(key));
    var al = el.getAttribute("aria-label");
    if (al) {                                                     /* icon buttons: the label carries the key */
      if (al.toLowerCase().indexOf("shortcut") < 0 && !el.hasAttribute("data-selflabel")) el.setAttribute("aria-label", al.replace(/[.\s]+$/, "") + ". Shortcut: " + spoken(key) + ".");
    } else {
      var s = document.createElement("span"); s.className = "sr kbs"; s.textContent = "Shortcut: " + spoken(key) + "."; el.appendChild(s);
    }
    if (!el.hasAttribute("data-nokbd")) {
      var kb = document.createElement("kbd"); kb.className = "kb"; kb.setAttribute("aria-hidden", "true"); kb.textContent = D.label(key);
      var first = el.querySelector(":scope > .kbs"); el.insertBefore(kb, first);
    }
  }
  function decorateAll(root) {
    if (root.nodeType !== 1) return;
    if (root.hasAttribute && root.hasAttribute("data-act")) decorate(root);
    [].forEach.call(root.querySelectorAll("[data-act]"), decorate);
  }
  decorateAll(body);
  [].forEach.call(document.querySelectorAll("[data-key]"), function (n) { n.textContent = D.label(D.keyOf(n.getAttribute("data-key"))); });   /* keys written inside headings */
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === "childList") {
        [].forEach.call(m.addedNodes, decorateAll);
        var t = m.target.closest && m.target.closest("[data-act]"); if (t) decorate(t);      /* the button's own text was replaced */
      }
    });
  }).observe(body, { childList: true, subtree: true });
  D.decorate = decorateAll;

  /* switches from globalconfig.js */
  if (UI.showShortcutBadges === false) body.classList.add("shortcuts-off");
  if (UI.showTextSize === false) { [$("tsL"), $("sizes")].forEach(function (n) { if (n) n.hidden = true; }); }
  if (UI.showGlassOpacity === false) { var gl = $("glL"); if (gl) gl.hidden = true; var gr = $("glassAmt"); if (gr && gr.parentNode) gr.parentNode.hidden = true; }
})();
