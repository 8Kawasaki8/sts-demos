/* site.js — page interactions for every STS demo (ES5, no dependencies, no network).
   header state, mobile drawer, smooth anchors, scroll reveal, demo banner, today's opening hours,
   lightbox for [data-zoom] photos, privacy/a11y modals. */
(function () {
  "use strict";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- header + drawer + anchors ---------- */
  function nav() {
    var hdr = $(".hdr");
    if (hdr) {
      var onScroll = function () { hdr.classList.toggle("scrolled", window.scrollY > 12); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    var toggle = $("#navToggle");
    var drawer = $("#drawer");
    if (toggle && drawer) {
      var setDrawer = function (open) {
        drawer.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      };
      toggle.addEventListener("click", function () { setDrawer(!drawer.classList.contains("open")); });
      $$("a", drawer).forEach(function (a) { a.addEventListener("click", function () { setDrawer(false); }); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") setDrawer(false); });
    }
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id.length < 2 || a.hasAttribute("data-open-reserve") || a.hasAttribute("data-modal") || a.id === "cookieSettings") return;
        var t = document.getElementById(id.slice(1));
        if (!t) return;
        e.preventDefault();
        var top = t.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight + 8 : 70);
        if (!reduce) window.scrollTo({ top: top, behavior: "smooth" });
        else window.scrollTo(0, top);
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  function reveal() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
    // safety net: anything still hidden after 4 s is shown (slow image decode, odd viewports)
    setTimeout(function () { els.forEach(function (e) { e.classList.add("in"); }); }, 4000);
  }

  /* ---------- demo banner ---------- */
  function banner() {
    var el = $("#demoBanner");
    var close = $("#bannerClose");
    if (!el) { document.body.classList.remove("banner-on"); return; }
    if (close) close.addEventListener("click", function () {
      el.classList.add("hidden");
      document.body.classList.remove("banner-on");
    });
  }

  /* ---------- today's opening hours (SITE_CONFIG.hoursToday, weekday 0 = zondag) ---------- */
  function today() {
    var map = (window.SITE_CONFIG && window.SITE_CONFIG.hoursToday) || {};
    var dow = new Date().getDay();
    var t = map[dow];
    $$(".hours__row[data-days]").forEach(function (row) {
      var days = (row.getAttribute("data-days") || "").split(",");
      row.classList.toggle("is-today", days.indexOf(String(dow)) >= 0);
    });
    if (!t) return;
    // data-prefix="Vandaag " → "Vandaag 09:00 – 18:00" / "Vandaag gesloten"; data-closed (a value under a "Vandaag" label) → "Gesloten".
    $$("[data-today]").forEach(function (el) {
      var prefix = el.getAttribute("data-prefix") || "";
      var closed = el.getAttribute("data-closed");
      if (t === "gesloten") el.textContent = closed || (prefix ? prefix + "gesloten" : "Vandaag gesloten");
      else el.textContent = prefix + t;
    });
  }

  /* ---------- lightbox ---------- */
  function lightbox() {
    var lb = $("#lb");
    if (!lb) return;
    var img = $(".lb__img", lb);
    var closeBtn = $(".lb__close", lb);
    var lastFocus = null;
    function open(src, alt) {
      img.src = src; img.alt = alt || "";
      lb.classList.add("open");
      lastFocus = document.activeElement;
      closeBtn.focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove("open");
      img.removeAttribute("src");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    $$("[data-zoom]").forEach(function (host) {
      var im = $("img", host);
      if (!im) return;
      host.setAttribute("tabindex", "0");
      host.setAttribute("role", "button");
      host.setAttribute("aria-label", "Foto vergroten");
      function go(e) {
        e.preventDefault();
        open(im.getAttribute("data-full") || im.currentSrc || im.src, im.alt);
      }
      host.addEventListener("click", go);
      host.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") go(e); });
    });
    closeBtn.addEventListener("click", close);
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) close(); });
  }

  /* ---------- modals (privacy, a11y) ---------- */
  function modalsUi() {
    var lastFocus = null;
    function open(id) {
      var m = document.getElementById(id);
      if (!m) return;
      lastFocus = document.activeElement;
      m.hidden = false;
      var c = $(".modal__close", m);
      if (c) c.focus({ preventScroll: true });
    }
    function closeAll() {
      $$(".modal").forEach(function (m) { m.hidden = true; });
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    document.addEventListener("click", function (e) {
      var opener = e.target.closest("[data-modal]");
      if (opener) { e.preventDefault(); open(opener.getAttribute("data-modal")); return; }
      if (e.target.closest("[data-modal-close]")) closeAll();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && $$(".modal:not([hidden])").length) closeAll();
    });
  }

  function init() {
    nav(); reveal(); banner(); today(); lightbox(); modalsUi();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
