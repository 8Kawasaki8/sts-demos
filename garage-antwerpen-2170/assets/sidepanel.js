/* ============================================================
   Request drawer: aside#sidePanel slides in from the right when any
   [data-open-reserve] button is used (in that request type), on every
   screen size. Closed at load. Backdrop click, the close button and
   Escape close it; focus returns to the button that opened it.
   Default request type comes from window.SITE_CONFIG.defaultMode.
   ============================================================ */
(function () {
  "use strict";

  var panel = document.getElementById("sidePanel");
  if (!panel) return;
  var inner = panel.querySelector(".sidepanel__inner");
  var closeBtn = document.getElementById("spClose");
  var backdrop = document.getElementById("spBackdrop");
  if (!inner || !closeBtn) return;
  var DEFAULT_MODE = (window.SITE_CONFIG && window.SITE_CONFIG.defaultMode) || "tafel";
  var opener = null;

  function setOpen(open) {
    panel.classList.toggle("open", open);
    inner.inert = !open;
    inner.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("sp-open", open);
    document.body.classList.toggle("sp-lock", open && window.innerWidth < 1100);
  }
  function openPanel(mode, from) {
    opener = from || null;
    if (window.AVReserve) window.AVReserve.mode(mode || DEFAULT_MODE);
    setOpen(true);
    closeBtn.focus({ preventScroll: true });
  }
  function closePanel() {
    if (!panel.classList.contains("open")) return;
    setOpen(false);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  closeBtn.addEventListener("click", closePanel);
  if (backdrop) backdrop.addEventListener("click", closePanel);

  // every request button on the site opens the drawer in the right request type
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-open-reserve]");
    if (!el) return;
    e.preventDefault();
    openPanel(el.getAttribute("data-open-reserve") || DEFAULT_MODE, el);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanel();
  });

  setOpen(false);
})();
