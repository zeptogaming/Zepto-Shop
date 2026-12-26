
/*
  Zepto Shop — PUBG UC mobil menyusu
  və başlıq dizaynı.
  Digər kateqoriyalara toxunmur.
*/

(function () {
  "use strict";

  function init() {

    if (
      !document.documentElement.classList.contains("uc-active")
    ) {
      return;
    }

    const title = document.getElementById("game-title");

    if (
      title &&
      title.textContent.includes("PUBG Mobile UC")
    ) {
      title.innerHTML =
        '<span class="uc-title-accent">' +
        'PUBG Mobile UC</span> ' +
        '(ID Yükləmə) Qiymətləri';
    }

    const burger = document.getElementById("uc-burger");
    const nav = document.getElementById("uc-mobile-nav");

    if (!burger || !nav) return;

    function setMenu(open) {
      nav.hidden = !open;

      burger.classList.toggle("open", open);

      burger.setAttribute(
        "aria-expanded",
        String(open)
      );

      burger.setAttribute(
        "aria-label",
        open ? "Menyunu bağla" : "Menyunu aç"
      );
    }

    setMenu(false);

    burger.addEventListener("click", function () {
      setMenu(nav.hidden);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        !burger.contains(event.target) &&
        !nav.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        !nav.hidden
      ) {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) {
        setMenu(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }
})();
