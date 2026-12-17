/* THE READING ROOM — global behaviour: theme switch, mobile drawer, header state,
   scroll reveal, pointer glow. Plain JS, no dependencies. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;

  /* ---------- Theme (dark = default, light = ivory) ---------- */
  var KEY = "rr-theme";
  var COLORS = { dark: "#0b0a09", light: "#f5f0e6" };

  function paintToggles(t) {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      var next = t === "dark" ? "light" : "dark";
      b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      b.setAttribute("aria-label", "Switch to " + next + " theme");
      b.setAttribute("title", "Switch to " + next + " theme");
    });
  }
  function applyTheme(t, persist, animate) {
    if (animate && !reduce) {
      root.classList.add("theme-anim");
      setTimeout(function () { root.classList.remove("theme-anim"); }, 450);
    }
    root.setAttribute("data-theme", t);
    root.setAttribute("data-bs-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", COLORS[t]);
    paintToggles(t);
    if (persist) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  }
  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false, false);
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-toggle]");
    if (!b) return;
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true, true);
  });
  addEventListener("storage", function (e) {   /* keep other open tabs in sync */
    if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) applyTheme(e.newValue, false, true);
  });

  /* ---------- Header shadow line once scrolled ---------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle("scrolled", scrollY > 8);
        ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile navigation drawer ---------- */
  var toggle = document.getElementById("navToggle");
  var panel = document.getElementById("primaryNav");
  var backdrop = document.getElementById("navBackdrop");
  if (toggle && panel && header) {
    var isOpen = function () { return root.classList.contains("nav-open"); };
    var setNav = function (open) {
      root.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      var open = !isOpen();
      setNav(open);
      if (open) { var first = panel.querySelector("a,button"); if (first) first.focus({ preventScroll: true }); }
    });
    if (backdrop) backdrop.addEventListener("click", function () { setNav(false); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { setNav(false); toggle.focus(); return; }
      if (e.key !== "Tab") return;
      var f = [].slice.call(header.querySelectorAll("a[href],button:not([disabled])"));
      var i = f.indexOf(document.activeElement), last = f.length - 1;
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[last].focus(); }
      else if (!e.shiftKey && i === last) { e.preventDefault(); f[0].focus(); }
    });
    matchMedia("(max-width: 900px)").addEventListener("change", function (m) { if (!m.matches) setNav(false); });
    addEventListener("pageshow", function () { setNav(false); });
  }

  /* ---------- Scroll reveal ---------- */
  var items = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Pointer effects (mouse only) ---------- */
  if (fine && !reduce) {
    document.querySelectorAll(".feature").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--cx", ((e.clientX - r.left) / r.width * 100) + "%");
        c.style.setProperty("--cy", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    });
    var hero = document.querySelector("[data-parallax]");
    var art = hero && hero.querySelector(".hero-art");
    if (art) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        art.style.setProperty("--px", ((e.clientX - r.left - r.width / 2) / 40).toFixed(1));
        art.style.setProperty("--py", ((e.clientY - r.top - r.height / 2) / 40).toFixed(1));
      });
    }
  }
})();
