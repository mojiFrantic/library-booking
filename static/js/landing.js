/* THE READING ROOM — landing: a wall of book spines lit by a lamp that follows the cursor. */
(function () {
  "use strict";
  var wall = document.getElementById("wall");
  var torch = document.getElementById("torch");
  if (!wall || !torch) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;

  /* [spine colour, title colour] — jewel tones that sit well on both themes */
  var COLORS = [
    ["#5c1f1c", "#f3ede1"], ["#17332a", "#ecca85"], ["#1a2740", "#f3ede1"], ["#4a3523", "#ecca85"],
    ["#e8dcc0", "#16110a"], ["#c9a15f", "#16110a"], ["#3a2236", "#f3ede1"], ["#1f3b3f", "#f3ede1"],
    ["#7a2f27", "#f3ede1"], ["#26221d", "#d4ad63"]
  ];
  var TITLES = ["Field Notes", "Slow Rivers", "Marginalia", "Night Shift", "Almanac", "Atlas", "Read Widely",
    "Quiet Hours", "The Long Way", "Salt and Light", "Open Shelves"];

  function rng(a) {                       /* seeded: same wall on every visit / resize */
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var builtW = 0;
  function build() {
    var w = innerWidth, h = innerHeight;
    builtW = w;
    var rowH = Math.max(96, Math.min(150, h / 6));
    var rows = Math.max(5, Math.ceil(h / rowH));
    var rnd = rng(20261216);
    var frag = document.createDocumentFragment();
    wall.textContent = "";
    wall.style.setProperty("--rows", rows);
    for (var r = 0; r < rows; r++) {
      var row = document.createElement("div");
      row.className = "shelf-row";
      var x = 0;
      while (x < w + 60) {
        if (rnd() < 0.05) {               /* a gap: someone borrowed that one */
          var gw = Math.round(18 + rnd() * 40), g = document.createElement("span");
          g.className = "gap"; g.style.setProperty("--w", gw + "px");
          row.appendChild(g); x += gw + 2; continue;
        }
        var sw = Math.round(16 + rnd() * 26), sh = Math.round(58 + rnd() * 34);
        var c = COLORS[Math.floor(rnd() * COLORS.length)], s = document.createElement("i");
        s.style.cssText = "--h:" + sh + "%;--w:" + sw + "px;--c:" + c[0] + ";--t:" + c[1];
        if (rnd() < 0.07) { s.className = "lean"; x += 14; }
        if (sw > 28 && rnd() < 0.3) {
          var b = document.createElement("b");
          b.textContent = TITLES[Math.floor(rnd() * TITLES.length)];
          s.appendChild(b);
        }
        row.appendChild(s); x += sw + 2;
      }
      frag.appendChild(row);
    }
    wall.appendChild(frag);
    fitTitles();
  }
  /* a title stays only if it fits on its spine: try a shorter one, else leave the spine plain */
  function fitTitles() {
    var short = TITLES.slice().sort(function (a, b) { return a.length - b.length; });
    Array.prototype.forEach.call(wall.querySelectorAll("b"), function (b) {
      var room = b.parentNode.clientHeight * 0.7;       /* area below the foil band */
      for (var i = 0; b.offsetHeight > room && i < 3; i++) b.textContent = short[i];
      if (b.offsetHeight > room) b.remove();
    });
  }
  build();
  if (document.fonts) document.fonts.ready.then(build);   /* measure again with the real font */
  var rt;
  addEventListener("resize", function () {          /* rebuild only when the width really changed */
    clearTimeout(rt);
    rt = setTimeout(function () { if (Math.abs(innerWidth - builtW) > 40) build(); }, 200);
  });

  /* reduced motion: the lamp still answers the mouse or finger, but never moves by itself */
  /* mouse: the lamp follows the cursor. Touch: it wanders on its own and follows a finger. */
  var tx = innerWidth * 0.7, ty = innerHeight * 0.38, cx = tx, cy = ty;
  var mouse = fine, touched = -1e4;
  function frame(now) {
    if (!reduce && !mouse && now - touched > 2500) {
      tx = innerWidth * (0.5 + 0.34 * Math.sin(now / 2600));
      ty = innerHeight * (0.42 + 0.24 * Math.sin(now / 1900));
    }
    var ease = reduce ? 1 : 0.14;
    cx += (tx - cx) * ease; cy += (ty - cy) * ease;
    torch.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    var nx = (cx / innerWidth - 0.5) * 2, ny = (cy / innerHeight - 0.5) * 2;
    if (!reduce) wall.style.transform = "translate3d(" + (-nx * 14).toFixed(1) + "px," + (-ny * 10).toFixed(1) + "px,0)";
    requestAnimationFrame(frame);
  }
  function aim(x, y) { tx = x; ty = y; }
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse" && (e.clientX || e.clientY)) { mouse = true; aim(e.clientX, e.clientY); }
  }, { passive: true });
  /* touch events keep firing while the page scrolls (pointer events are cancelled) */
  function finger(e) {
    mouse = false; touched = performance.now();
    aim(e.touches[0].clientX, e.touches[0].clientY);
  }
  addEventListener("touchstart", finger, { passive: true });
  addEventListener("touchmove", finger, { passive: true });
  requestAnimationFrame(frame);
})();
