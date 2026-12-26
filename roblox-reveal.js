/* Zepto Shop — reveal animasiyası (vatangame davranışı: threshold .1,
   rootMargin "0px 0px -40px 0px", --i pilləli gecikmə, 950+65*n ms sonra təmizlə) */
(function () {
  "use strict";
  var els = document.querySelectorAll(".roblox-reveal");
  if (!els.length) return;

  function show(el) {
    var n = parseInt(el.style.getPropertyValue("--i"), 10) || 0;
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    setTimeout(function () {
      el.classList.remove("roblox-reveal", "is-in");
      el.style.removeProperty("--i");
    }, 950 + 65 * n);
  }

  if (!("IntersectionObserver" in window) ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    els.forEach(show);
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        show(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  els.forEach(function (el) { io.observe(el); });
})();
