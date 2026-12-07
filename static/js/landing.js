(function () {
  "use strict";
  var wall = document.getElementById("wall");
  var torch = document.getElementById("torch");
  var title = document.getElementById("landTitle");
  if (!wall || !torch) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer:fine)").matches;

  /* [spine colour, text colour] — same palette as the rest of the site */
  var COLORS = [
    ["#d8cbb1", "#0b100e"],
    ["#1c372b", "#ece6d4"],
    ["#c9a15f", "#0b100e"],
    ["#7a2f27", "#ece6d4"],
    ["#9bbba5", "#0b100e"],
    ["#27352c", "#c9a15f"],
    ["#a65340", "#ece6d4"],
    ["#ece6d4", "#0b100e"],
    ["#1c372b", "#c9a15f"],
    ["#e2573b", "#ece6d4"],
  ];
  var TITLES = [
    "Field Notes",
    "Slow Rivers",
    "Marginalia",
    "Night Shift",
    "Almanac",
    "Atlas",
    "Read Widely",
    "Quiet Hours",
    "The Long Way",
    "Salt and Light",
    "Open Shelves",
  ];

  /* Seeded random so the wall looks the same on every visit and on resize */
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var builtW = 0,
    builtH = 0;
  function build() {
    var w = innerWidth,
      h = innerHeight;
    builtW = w;
    builtH = h;
    var rowH = Math.max(96, Math.min(150, h / 6));
    var rows = Math.max(5, Math.ceil(h / rowH));
    var rnd = mulberry32(20261207);
    var frag = document.createDocumentFragment();
    wall.textContent = "";
    wall.style.setProperty("--rows", rows);

    for (var r = 0; r < rows; r++) {
      var row = document.createElement("div");
      row.className = "shelf-row";
      var x = 0;
      while (x < w + 60) {
        if (rnd() < 0.05) {
          // a gap where a book has been borrowed
          var gw = Math.round(18 + rnd() * 40);
          var g = document.createElement("span");
          g.className = "gap";
          g.style.setProperty("--w", gw + "px");
          row.appendChild(g);
          x += gw + 2;
          continue;
        }
        var sw = Math.round(16 + rnd() * 26);
        var sh = Math.round(58 + rnd() * 34);
        var c = COLORS[Math.floor(rnd() * COLORS.length)];
        var s = document.createElement("i");
        s.style.cssText =
          "--h:" + sh + "%;--w:" + sw + "px;--c:" + c[0] + ";--t:" + c[1];
        if (rnd() < 0.07) {
          s.className = "lean";
          x += 14;
        }
        if (sw > 28 && rnd() < 0.3) {
          var b = document.createElement("b");
          b.textContent = TITLES[Math.floor(rnd() * TITLES.length)];
          s.appendChild(b);
        }
        row.appendChild(s);
        x += sw + 2;
      }
      frag.appendChild(row);
    }
    wall.appendChild(frag);
  }

  /* One transform per frame: the lamp, plus a little depth —
     the wall drifts against the light, the headline leans toward it. */
  var lastX = -1,
    lastY = -1;
  function place(x, y) {
    if (Math.abs(x - lastX) < 0.05 && Math.abs(y - lastY) < 0.05) return;
    lastX = x;
    lastY = y;
    torch.style.transform =
      "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    if (reduce) return;
    var nx = (x / innerWidth - 0.5) * 2; // -1 … 1
    var ny = (y / innerHeight - 0.5) * 2;
    wall.style.transform =
      "translate3d(" +
      (-nx * 14).toFixed(1) +
      "px," +
      (-ny * 9).toFixed(1) +
      "px,0) scale(1.06)";
    if (title && fine)
      title.style.transform =
        "translate3d(" +
        (nx * 7).toFixed(1) +
        "px," +
        (ny * 4).toFixed(1) +
        "px,0)";
  }

  build();

  var cx = innerWidth * 0.7,
    cy = innerHeight * 0.36;
  var tx = cx,
    ty = cy,
    lastMove = -Infinity;
  place(cx, cy);

  function aim(e) {
    if (reduce) {
      place(e.clientX, e.clientY);
      return;
    }
    tx = e.clientX;
    ty = e.clientY;
    lastMove = performance.now();
  }
  /* mouse / pen follow the pointer; a finger drags the light too */
  addEventListener("pointermove", aim, { passive: true });
  addEventListener("pointerdown", aim, { passive: true });

  /* Without a cursor (or after a few idle seconds) the light drifts on its own */
  if (!reduce) {
    (function tick(t) {
      if (t - lastMove > 3000) {
        tx = innerWidth * (0.66 + 0.2 * Math.sin(t / 4700));
        ty = innerHeight * (0.42 + 0.24 * Math.sin(t / 3100 + 1.3));
      }
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      place(cx, cy);
      requestAnimationFrame(tick);
    })(performance.now());
  }

  var timer;
  addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      /* ignore small height changes (mobile address bar) */
      if (innerWidth !== builtW || Math.abs(innerHeight - builtH) > 120)
        build();
      if (reduce) place(innerWidth * 0.7, innerHeight * 0.36);
      lastX = -1; // force a refresh with the new viewport size
    }, 200);
  });
})();
