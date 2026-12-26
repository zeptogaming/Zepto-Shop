(function () {
  "use strict";

  const catalogUrl = "/page/mehsullar";
  const byId = id => document.getElementById(id);

  function categoryUrl(key) {
    return "/category/" + ({pubg:"pubg-mobile",uc:"pubg-uc",tiktok:"tiktok-jeton",steam:"steam",config:"pubg-config"}[key] || "pubg-mobile");
  }

  function publicPath(queryString) {
    const params = new URLSearchParams(queryString);
    const route = categoryUrl(params.get("game"));
    params.delete("game");
    // Premium Config üçün ayrıca təmiz paket ünvanı.
    if (params.get("package") === "Premium Config" && params.get("game") === null && route === "/category/pubg-config") {
      params.delete("package");
      const rest = params.toString();
      return route + "/pakete-bax" + (rest ? "?" + rest : "");
    }
    const rest = params.toString();
    return route + (rest ? "?" + rest : "");
  }

  const currentRoute = location.pathname.replace(/\/$/, "") === "/page/kateqoriyalar" ? "catalog" : "home";

  function whatsapp(message) {
    return "https://wa.me/994558254354?text=" + encodeURIComponent(message);
  }

  function formatPrice(price) {
    const amount = Number.isInteger(price)
      ? String(price)
      : price.toFixed(2).replace(".", ",");
    return amount + " ₼";
  }

  const games = [
    {
      key: "pubg",
      icon: "🔫",
      name: "PUBG Mobile",
      tag: "Random & premium hesablar",
      colors: ["#ff8a00", "#ff2d9b"],
      title: "PUBG Mobile Random Hesablar",
      description: "Hər büdcəyə uyğun random hesab paketləri."
    },
    {
      key: "uc",
      icon: "",
      name: "PUBG UC",
      tag: "ID ilə UC və Prime yükləmə",
      colors: ["#0a2556", "#851ac0"],
      title: "PUBG Mobile UC (ID Yükləmə) Qiymətləri",
      description: "Paketinizi seçin və balansınızla alın."
    },
    {
      key: "tiktok",
      icon: "",
      name: "TikTok Jeton",
      tag: "Hesaba girişlə jeton yükləmə",
      colors: ["#54247a", "#bb7316"],
      title: "TikTok Jeton Paketləri",
      description: "Paketinizi seçin və balansınızla alın."
    },
    {
      key: "steam",
      icon: "🎮",
      name: "Steam",
      tag: "Seçimli oyun paketləri",
      colors: ["#005fff", "#00d2ff"],
      title: "Steam Oyun Hesabları",
      description: "İstədiyiniz oyunları öz seçiminizə uyğun şəkildə müəyyən edə bilərsiniz."
    },
    {
      key: "config",
      icon: "⚙️",
      name: "PUBG Config",
      tag: "Bansız full skin & emoji paketi",
      colors: ["#ffb300", "#ff3d00"],
      title: "Zepto Shop — Premium Config",
      description: ""
    }
  ];

  const packages = {
    pubg: [
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,113,133,.5))"><circle cx="11" cy="13" r="8" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="4.5" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="1.4" fill="#38bdf8" stroke="none"/><path d="M11 13 19.5 4.5" stroke="#38bdf8" stroke-width="1.8"/><path d="M19.5 4.5 15.2 4.8M19.5 4.5l-.3 4.3" stroke="#38bdf8" stroke-width="1.8"/></svg>`,
        name: "Sadə Random",
        price: 1,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 25%\n• Nihai Set — 10%\n• X-Suit Set — 10%\n• Destansı Set — 30%\n• Buz Diyarı Set — 15%\n• Firon Seti — 15%\n• Mavi Mumiya Seti — 10%\n• Alovlu Mumiya Seti — 25%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(168,85,255,.5))"><path d="M6 3h12l4 6-10 12L2 9Z" fill="rgba(91,65,190,.22)" stroke="#a989ff" stroke-width="1.6"/><path d="M2 9h20M6 3l3 6 3 12 3-12 3-6" stroke="#50d7ff" stroke-width="1.4"/></svg>`,
        name: "Premium Random",
        price: 2,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 40%\n• Nihai Set — 35%\n• X-Suit Set — 45%\n• Destansı Set — 75%\n• Buz Diyarı Set — 80%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,191,36,.45))"><path d="M7 3.5h10V9a5 5 0 0 1-10 0Z" stroke="#fbbf24" stroke-width="1.7"/><path d="M7 5H4.6a2.4 2.4 0 0 0 2.5 3.8M17 5h2.4a2.4 2.4 0 0 1-2.5 3.8" stroke="#fbbf24" stroke-width="1.7"/><path d="M12 14v2.6M9.8 16.6h4.4V21H9.8ZM9 21h6" stroke="#f59e0b" stroke-width="1.7"/></svg>`,
        name: "Destansı Random",
        price: 3,
        hot: true,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 55%\n• Nihai Set — 50%\n• X-Suit Set — 60%\n• Destansı Set — 99%\n• Buz Diyarı Set — 75%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(56,189,248,.5))"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5" stroke="#38bdf8" stroke-width="1.7"/><path d="M12 3 9.8 5.4M12 3l2.2 2.4M12 21l-2.2-2.4M12 21l2.2-2.4M4.2 7.5 7.4 7M4.2 7.5l.6 3.2M19.8 16.5l-3.2-.5M19.8 16.5l-.6-3.2M19.8 7.5l-3.2-.5M19.8 7.5l-.6 3.2M4.2 16.5l3.2-.5M4.2 16.5l.6-3.2" stroke="#7dd3fc" stroke-width="1.4"/></svg>`,
        name: "Buz Random",
        price: 4,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 60%\n• Nihai Set — 60%\n• X-Suit Set — 60%\n• Destansı Set — 75%\n• Buz Diyarı Set — 90%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(56,189,248,.5))"><g transform="translate(15.9 11.2) rotate(13) scale(.94)"><path fill="#fbbf24" stroke="#f59e0b" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><ellipse cx="2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><path d="M-2.7 3.6c.9-1.3 1.7-1.9 2.7-1.9s1.8.6 2.7 1.9" stroke="#3a2403" stroke-width="1.3" stroke-linecap="round"/></g><g transform="translate(8.4 13.4) rotate(-14)"><path fill="#38bdf8" stroke="#bae6fd" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><ellipse cx="2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><path d="M-3 1.4c.9 1.7 1.9 2.6 3 2.6s2.1-.9 3-2.6c-1 .5-2 .7-3 .7s-2-.2-3-.7Z" fill="#082f49"/></g></svg>`,
        name: "Maskara Random",
        price: 5,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Maskara M416 — 60%\n• Nihai Set — 60%\n• X-Suit Set — 60%\n• Destansı Set — 75%\n• Buz Diyarı Set — 90%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(251,146,60,.6))"><path d="M12 1.4c1.6 4.3-1.9 6.4-3.5 8.6-1.4 1.9-2.4 3.8-2.4 6.1a6.2 6.2 0 0 0 12.3 0c0-2-.7-3.7-1.9-5.2-.4 1.5-1.2 2.4-2.5 3 .7-3.5-.2-7.5-2-12.5Z" fill="#f97316"/><path d="M12 21.8a3.7 3.7 0 0 1-3.7-3.7c0-1.8 1.3-3 3.7-5.2 2.4 2.2 3.7 3.4 3.7 5.2a3.7 3.7 0 0 1-3.7 3.7Z" fill="#fbbf24"/></svg>`,
        name: "VIP Random",
        price: 10,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 90%\n• Nihai Set — 70%\n• X-Suit Set — 70%\n• Destansı Set — 85%\n• Buz Diyarı Set — 90%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 80%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.45em" height="1.45em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.22em;filter:drop-shadow(0 0 9px rgba(196,181,253,.6))"><path d="M12 2.8a7.2 7.2 0 0 1 7.2 7.2c0 2.9-1.1 4.9-2.5 6.4v2.7a2 2 0 0 1-2 2H9.3a2 2 0 0 1-2-2v-2.7C5.9 14.9 4.8 12.9 4.8 10A7.2 7.2 0 0 1 12 2.8Z" fill="#ede9fe" stroke="#a78bfa" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="9.1" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><ellipse cx="14.9" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><path d="M12 13.3l-1.25 2.5h2.5Z" fill="#1e1b3a"/><path d="M10 21v-2.4M12 21v-2.8M14 21v-2.4" stroke="#8b5cf6" stroke-width="1.15" stroke-linecap="round"/><path d="M6.9 15.6l2 .9M17.1 15.6l-2 .9" stroke="#a78bfa" stroke-width="1" stroke-linecap="round"/><path d="M14.6 4.2l-1.1 2.1 1.7 1.3" stroke="#8b5cf6" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        name: "Mumya Random",
        price: 20,
        description: "Hesab yalnız sizə aid olur.\n\nVacib: İlk alışınızda zəif hesab çıxarsa, növbəti hesab alışınızda yenidən zəif hesab çıxdığı təqdirdə sistem tərəfindən avtomatik olaraq yaxşı hesab verilir.\n\nQeyd: Hesabların heç biri saxta və ya yeni yaradılmış hesablar deyil.\n\nSkin çıxma faizləri:\n\n750 kostyum/skinə qədər çıxa bilər (aralarında bir çox destansı kostyum mövcuddur).\n\nNihai Set: 80%\nX-Suit Set: 70%\nDestansı Set: 80%\nBuz Diyarı Set: 85%\nFiravun Set: 80%\nMavi Mumya Set: 95%\nAlovlu Mumya Set: 85%"
      }
    ],
    steam: [
      {
        icon: "🕹️",
        name: "1 Oyunlu Hesab",
        price: 2
      },
      {
        icon: "🔥",
        name: "5 Oyunlu Hesab",
        price: 8,
        hot: true
      },
      {
        icon: "👑",
        name: "10 Oyunlu Hesab",
        price: 16
      }
    ],
    config: [
      {
        icon: "🛍️",
        name: "Premium Config",
        price: 5,
        hot: true,
        features: [
          "🏆 100 Level",
          "💎 100 Kolleksiya",
          "👕 Bütün skinlər",
          "🚗 Bütün maşınlar",
          "😎 Bütün emojilər",
          "🔥 Oyundakı hər şey"
        ]
      }
    ]
  };

  const jetons = [
    [100, 2.50],
    [350, 9],
    [500, 12.50],
    [700, 16.50],
    [1000, 23],
    [1400, 32],
    [3500, 78],
    [5000, 113],
    [7000, 153],
    [10000, 215],
    [17500, 360]
  ];

  function renderJetons() {
    const rows = jetons.map(function ([count, price]) {
      const amount = formatPrice(price);
      const message =
        `Salam! ${count} TikTok jetonu sifariş etmək istəyirəm. ` +
        `Qiymət: ${amount}. Yükləmə üsulu: hesaba girişlə.`;

      return `
        <li class="jeton-row">
          <span class="jeton-package">
            <span class="jeton-icon" aria-hidden="true"></span>
            <span>${count} Jeton</span>
          </span>
          <strong class="jeton-price">${amount}</strong>
          <a class="jeton-order" data-buy="tiktok:${count}"
             href="/page/hesab/"
             target="_blank"
             rel="noopener"
             aria-label="${count} TikTok jetonu sifariş et">
             İndi al
          </a>
        </li>`;
    }).join("");

    return `
      <div class="jeton-panel">
        <ul class="jeton-list"
            aria-label="TikTok jeton qiymətləri">
          ${rows}
        </ul>
        <section class="jeton-instructions">
          <h2>Sifariş qaydası</h2>
          <p>
            Ödəniş etdikdən sonra qəbzin şəklini
            bizə göndərin və sifarişinizi yazın.
          </p>
        </section>
      </div>`;
  }

  const ucPackages = [
    { name: "10 UC", price: 0.54, type: "uc" },
    { name: "60 UC", price: 2, type: "uc" },
    { name: "170 UC", price: 4, type: "uc" },
    { name: "325 UC", price: 9, type: "uc" },
    { name: "660 UC", price: 18, type: "uc" },
    { name: "1800 UC", price: 47, type: "uc" },
    { name: "3850 UC", price: 86, type: "uc" },
    { name: "8100 UC", price: 165, type: "uc" },
    { name: "1 Aylıq Prime", price: 3, type: "prime" },
    { name: "3 Aylıq Prime", price: 7, type: "prime" },
    { name: "6 Aylıq Prime", price: 13, type: "prime" },
    { name: "12 Aylıq Prime", price: 23, type: "prime" },
    { name: "1 Aylıq Prime Plus", price: 20, type: "prime" },
    { name: "3 Aylıq Prime Plus", price: 54, type: "prime" },
    { name: "6 Aylıq Prime Plus", price: 110, type: "prime" },
    { name: "12 Aylıq Prime Plus", price: 215, type: "prime" }
  ];

  function renderUC() {
    function rows(items) {
      return items.map(function (item) {
        const amount = formatPrice(item.price);
        const message =
          `Salam! PUBG Mobile üçün ${item.name} sifariş etmək istəyirəm. ` +
          `Qiymət: ${amount}. Yükləmə üsulu: oyunçu ID-si ilə.`;

        return `
          <li class="jeton-row uc-row">
            <span class="jeton-package">
              <span class="uc-icon" aria-hidden="true"></span>
              <span class="uc-label">${item.name}</span>
            </span>
            <strong class="jeton-price">${amount}</strong>
            <a
              class="jeton-order" data-buy="uc:${item.name}"
              href="/page/hesab/"
              target="_blank"
              rel="noopener"
              aria-label="${item.name} sifariş et"
            >İndi al</a>
          </li>`;
      }).join("");
    }

    const ucRows = rows(
      ucPackages.filter(item => item.type === "uc")
    );
    const primeRows = rows(
      ucPackages.filter(item => item.type === "prime")
    );

    return `
      <div class="jeton-panel uc-panel">
        <h2 class="uc-section-title">UC paketləri</h2>
        <ul class="jeton-list" aria-label="PUBG UC qiymətləri">
          ${ucRows}
        </ul>

        <h2 class="uc-section-title">Prime paketləri</h2>
        <ul class="jeton-list" aria-label="PUBG Prime qiymətləri">
          ${primeRows}
        </ul>

        <section class="jeton-instructions">
          <h2>Sifariş qaydası</h2>
          <p>
            Ödəniş etdikdən sonra qəbzin şəklini
            bizə göndərin və sifarişinizi yazın.
          </p>
          <p class="uc-warning">
            ⚠️ Diqqət: Əgər hesabınızda aktiv Prime
            abunəliyi varsa, yeni aldığınız Prime
            paketinin hədiyyələri əvvəlki Prime
            abunəliyiniz bitdikdən sonra təqdim olunacaq.
          </p>
        </section>
      </div>`;
  }

  function setupMenu() {
    const burger = byId("burger");
    const nav = byId("nav");
    if (!burger || !nav) return;

    function setMenu(open) {
      nav.classList.toggle("active", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute(
        "aria-label",
        open ? "Menyunu bağla" : "Menyunu aç"
      );
    }

    setMenu(false);

    burger.addEventListener("click", function () {
      setMenu(
        burger.getAttribute("aria-expanded") !== "true"
      );
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("click", function (event) {
      if (
        !nav.contains(event.target) &&
        !burger.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        burger.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) setMenu(false);
    });

    window.addEventListener("pageshow", function () {
      setMenu(false);
    });
  }

  function plainClick(event) {
    return (
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    );
  }

  function setupCatalog() {
    const dynamicCards = byId("game-cards");

    if (dynamicCards) {
      dynamicCards.innerHTML = games.map(function (game) {
        return `
          <a class="game" href="${publicPath("game=" + game.key)}" data-zepto-route="game=${encodeURIComponent(game.key)}">
            <div
              class="game-bg"
              style="background:linear-gradient(135deg,${game.colors.join(",")})"
            ></div>
            <span class="game-emoji" aria-hidden="true">
              ${game.icon}
            </span>
            <span class="game-name">${game.name}</span>
            <span class="game-tag">${game.tag}</span>
            <span class="game-link">Paketləri göstər →</span>
          </a>`;
      }).join("");
    }

    const back = byId("catalog-back");
    if (!back || !byId("catalog-cards")) return;

    let cameFromHome = false;

    document.querySelectorAll('a[href="#oyunlar"]').forEach(
      function (link) {
        link.addEventListener("click", function (event) {
          if (
            plainClick(event) &&
            location.hash !== "#oyunlar"
          ) {
            cameFromHome = true;
          }
        });
      }
    );

    back.addEventListener("click", function (event) {
      if (!plainClick(event)) return;
      event.preventDefault();

      if (cameFromHome && history.length > 1) {
        history.back();
      } else {
        location.replace("#top");
      }
    });

    function updateTitle() {
      const catalogOpen = currentRoute === "catalog";
      if (!catalogOpen) cameFromHome = false;

      document.title = catalogOpen
        ? "Kateqoriyalar — Zepto Shop"
        : "Zepto Shop — Oyun hesabları və TikTok jetonları";
    }

    window.addEventListener("hashchange", updateTitle);
    updateTitle();
  }

  function setupBack(parent) {
    const back = byId("back-link");
    if (!back) return;

    back.href = parent;

    back.addEventListener("click", function (event) {
      if (!plainClick(event)) return;
      event.preventDefault();

      const destination = new URL(parent, location.href);
      const previous = document.referrer
        ? new URL(document.referrer)
        : null;

      const path = url =>
        url.pathname.replace(/\/index\.html$/, "/");

      if (
        previous &&
        previous.origin === destination.origin &&
        path(previous) === path(destination) &&
        previous.search === destination.search &&
        history.length > 1
      ) {
        history.back();
      } else {
        location.replace(destination.href);
      }
    });
  }

  function setHeading(title, description) {
    document.title = title + " — Zepto Shop";

    const heading = byId("game-title");
    const subtitle = byId("game-subtitle");

    if (heading) heading.textContent = title;

    if (subtitle) {
      subtitle.textContent = description;
      subtitle.hidden = !description;
    }
  }

  function campaignGift(game, item) {
    if (game.key !== "pubg") return "";
    if (item.name === "VIP Random") return "Premium Random";
    if (item.name === "Maskara Random") return "Sadə Random";
    return "";
  }

  function ribbon(item) {
    return item.hot
      ? '<span class="ribbon">POPULYAR</span>'
      : "";
  }

  function renderPackageList(game) {
    const isSteam = game.key === "steam";

    return packages[game.key].map(function (item) {
      const packageRoute = new URLSearchParams({ game: game.key, package: item.name });

      const gift = campaignGift(game, item);

      return `
        <a class="card package-link${isSteam ? " steam-quick-card" : ""}"
           href="${publicPath(packageRoute.toString())}" data-zepto-route="${packageRoute.toString().replace(/&/g, "&amp;")}">
          ${isSteam ? '<span class="ribbon">POPULYAR</span>' : ribbon(item)}

          <span class="card-emoji">${item.icon}</span>
          <h2 class="card-tier">${item.name}</h2>
          <span class="card-type">${game.name}</span>

          ${gift
            ? `<span class="campaign-package-gift">🎁 + ${gift} hədiyyə</span>`
            : ""}

          <span class="card-price">
            <span class="amount">${item.price}</span>
            <span class="cur">AZN</span>
          </span>

          <span class="btn btn-primary">Paketə bax →</span>
        </a>`;
    }).join("");
  }

  function renderPackage(game, item) {
    let panel = "";

    if (item.features) {
      const isConfig = game.key === "config";
      const title = isConfig
        ? "🎮 Bansız Skin Config"
        : `${item.icon} ${item.name}`;

      const extra = isConfig
        ? `
          <div class="config-description-extra">
            <p>♾️ Config ömürlükdür.</p>
            <p>
              🔄 Hər yeni oyun yeniləməsində
              yenisi ilə əvəz edilir.
            </p>
          </div>`
        : "";

      panel = `
        <section class="config-description">
          <h3 class="config-description-title">${title}</h3>
          <div class="config-description-list">
            ${item.features.map(
              feature => `<p>${feature}</p>`
            ).join("")}
          </div>
          ${extra}
        </section>`;
    }

    const gift = campaignGift(game, item);
    const description = item.description
      ? `<section class="package-description">${item.description.split("\n\n").map(part => `<p>${part.replace(/\n/g, "<br>")}</p>`).join("")}</section>`
      : "";
    const message =
      `Salam! ${game.name} — ${item.name} paketini sifariş etmək istəyirəm. ` +
      `Qiymət: ${formatPrice(item.price)}.` +
      (gift ? ` Kampaniya: ${gift} paketi pulsuz hədiyyədir.` : "");

    return `
      <article class="card product-detail">
        ${ribbon(item)}

        ${game.key === "pubg" || game.key === "config" ? "" : '<h2 class="card-tier">' + item.name + '</h2><p class="card-type">' + game.name + '</p>'}

        ${description}
        ${panel}

        ${gift
          ? `<p class="campaign-package-gift">🎁 Kampaniya: ${gift} pulsuz hədiyyə!</p>`
          : ""}

        <div class="card-price config-card-price">
          <span class="config-price-label">💰 Qiymət:</span>
          <span class="amount">${item.price}</span>
          <span class="cur">AZN</span>
        </div>

        <a
          class="btn btn-wa" data-buy="${game.key}:${item.name}"
          href="/page/hesab/"
          target="_blank"
          rel="noopener"
        >İndi al</a>
      </article>`;
  }

  function renderDetails() {
    const container = byId("packages-container");
    if (!container) return;

    const params = query;
    const key = params.get("game") || "pubg";
    const game = games.find(entry => entry.key === key);

    if (!game) {
      history.replaceState({ zeptoRoute: "catalog" }, "", "/");
      location.reload();
      return;
    }

    const selected =
      (key === "tiktok" || key === "uc")
        ? null
        : params.get("package");

    const promo = byId("pubg-campaign");
    if (promo) {
      promo.hidden = !(key === "pubg" && selected === null);
    }

    setupBack(
      selected === null
        ? (key === "uc" || key === "tiktok" || key === "freefire" ? "/page/xidmetler" : "/page/mehsullar")
        : categoryUrl(key)
    );

    container.classList.toggle(
      "single-package",
      selected !== null
    );

    if (selected === null) {
      setHeading(game.title, game.description);
      container.classList.toggle(
        "steam-layout",
        key === "steam"
      );

      container.innerHTML =
        key === "tiktok"
          ? renderJetons()
          : key === "uc"
            ? renderUC()
            : key === "steam"
              ? renderSteam(game)
              : renderPackageList(game);

      if (key === "steam") setupSteamBuilder();
      return;
    }

    const item = packages[key].find(
      entry => entry.name === selected
    );

    if (!item) {
      setHeading(
        "Paket tapılmadı",
        "Geri Dön düyməsi ilə mövcud paketlərə bax."
      );
      container.textContent = "";
      return;
    }

    setHeading(item.name, game.name);
    container.innerHTML = renderPackage(game, item);
  }

  function steamPrice(count) {
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      return null;
    }

    let result;

    if (count <= 5) {
      result = count * (2.1 - count * 0.1);
    } else if (count <= 10) {
      result = count * 1.6;
    } else if (count <= 50) {
      result = 16 + (count - 10) * 1.2;
    } else {
      result = 64 + (count - 50) * 0.8;
    }

    return Math.round(result * 100) / 100;
  }

  function renderSteam(game) {
    const initialPrice = formatPrice(steamPrice(5));

    return `
      <div class="steam-page-wrap">
        <section class="steam-builder" aria-labelledby="steam-builder-title">
          <div class="steam-builder-heading">
            <span class="steam-builder-icon" aria-hidden="true">🎮</span>
            <div>
              <h2 id="steam-builder-title">Fərdi Oyun Sayı Seçin</h2>
              <p>
                İstədiyiniz oyun sayını yazın və ya
                düymələrlə seçin (1–100).
              </p>
            </div>
          </div>

          <div class="steam-selector-row">
            <div class="steam-quantity-field">
              <label for="steam-game-count">Oyun sayı</label>

              <div class="steam-stepper">
                <button
                  id="steam-decrease"
                  type="button"
                  aria-label="Oyun sayını azalt"
                >−</button>

                <input
                  id="steam-game-count"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  autocomplete="off"
                  maxlength="6"
                  aria-describedby="steam-count-error"
                  value="5"
                >

                <button
                  id="steam-increase"
                  type="button"
                  aria-label="Oyun sayını artır"
                >+</button>
              </div>
            </div>

            <div class="steam-total">
              <span>Ümumi qiymət</span>
              <strong id="steam-price" aria-live="polite">
                ${initialPrice}
              </strong>
            </div>
          </div>

          <p
            id="steam-count-error"
            class="steam-error"
            role="alert"
            hidden
          >
            ⚠️ Oyun sayı 1–100 aralığında olmalıdır!
          </p>

          <a
            id="steam-order"
            class="steam-order-button"
            target="_blank"
            rel="noopener"
            href="#"
          >
            İndi al
          </a>

          <p class="steam-builder-footnote">
            Oyun sayı artdıqca bir oyunun orta qiyməti azalır.
          </p>
        </section>

        <section
          class="steam-quick-section"
          aria-labelledby="steam-quick-title"
        >
          <h2 id="steam-quick-title">Tez Seçim Paketləri</h2>

          <div class="steam-quick-grid">
            ${renderPackageList(game)}
          </div>
        </section>

        <p class="steam-discount-note">
          ✨ Daha çox oyun seçin, daha sərfəli qiymət qazanın!
        </p>
      </div>`;
  }

  function setupSteamBuilder() {
    const input = byId("steam-game-count");
    const decrease = byId("steam-decrease");
    const increase = byId("steam-increase");
    const price = byId("steam-price");
    const warning = byId("steam-count-error");
    const order = byId("steam-order");

    if (
      !input || !decrease || !increase ||
      !price || !warning || !order
    ) return;

    function refresh() {
      input.value = input.value.replace(/[^0-9]/g, "");
      const value = input.value;
      const count = value === "" ? NaN : Number(value);
      const amount = steamPrice(count);
      const valid = amount !== null;
      const showWarning = value !== "" && !valid;

      warning.hidden = !showWarning;
      input.setAttribute(
        "aria-invalid",
        String(showWarning)
      );

      price.textContent = valid
        ? formatPrice(amount)
        : "— ₼";

      if (valid) {
        const message =
          `Salam! Steam üçün ${count} oyunlu hesab sifariş etmək istəyirəm. ` +
          `Qiymət: ${formatPrice(amount)}.`;

        order.href = "/page/hesab/"; order.dataset.buy = "steam-count:"+count;
        order.classList.remove("steam-order-disabled");
        order.removeAttribute("aria-disabled");
        order.removeAttribute("tabindex");
      } else {
        order.removeAttribute("href"); delete order.dataset.buy;
        order.classList.add("steam-order-disabled");
        order.setAttribute("aria-disabled", "true");
        order.setAttribute("tabindex", "-1");
      }
    }

    function changeBy(delta) {
      const current = Number(input.value);
      const start =
        Number.isInteger(current) &&
        current >= 1 &&
        current <= 100
          ? current
          : delta > 0
            ? 0
            : 2;

      input.value = String(
        Math.min(100, Math.max(1, start + delta))
      );
      refresh();
    }

    input.addEventListener("input", refresh);

    decrease.addEventListener("click", () => {
      changeBy(-1);
    });

    increase.addEventListener("click", () => {
      changeBy(1);
    });

    order.addEventListener("click", event => {
      if (order.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
      }
    });

    refresh();
  }

  function setupFaq() {
    function openFirst() {
      const first = document.querySelector("#faq .faq-item");

      if (
        first &&
        !document.querySelector("#faq .faq-item[open]")
      ) {
        first.setAttribute("open", "");
      }
    }

    document.querySelectorAll('a[href="#faq"]').forEach(
      function (link) {
        link.addEventListener("click", openFirst);
      }
    );

    window.addEventListener("hashchange", function () {
      if (location.hash === "#faq") openFirst();
    });

    if (location.hash === "#faq") openFirst();
  }

  function start() {
    setupMenu();
    setupCatalog();
    renderDetails();
    setupFaq();

    const year = byId("year");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();

/* Zepto Shop — demo Inspect giriş pəncərəsi.
   Bu, real təhlükəsizlik və kod qoruması deyil. */

(() => {
  "use strict";

  const USERNAME = "ZeptoShop_2011@";
  const PASSWORD = "ZeptoShop_2011";

  let loggedIn = false;
  let overlay = null;

  function hideDialog() {
    if (overlay) overlay.hidden = true;
  }

  function buildDialog() {
    if (overlay) return overlay;
    if (!document.body) return null;

    const style = document.createElement("style");
    style.id = "zepto-inspect-style";

    style.textContent = `
      #zepto-inspect-overlay[hidden] {
        display: none !important;
      }

      #zepto-inspect-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        background: rgba(0, 0, 0, .77);
        font-family: Arial, sans-serif;
      }

      #zepto-inspect-overlay .zepto-inspect-panel {
        width: min(360px, 100%);
        padding: 26px;
        border: 1px solid #35495c;
        border-radius: 14px;
        box-sizing: border-box;
        background: #17202a;
        color: #fff;
        box-shadow: 0 20px 55px rgba(0, 0, 0, .55);
      }

      #zepto-inspect-overlay .zepto-inspect-title {
        margin: 0 0 21px;
        color: #fff;
        font-size: 21px;
        font-weight: 700;
      }

      #zepto-inspect-overlay .zepto-inspect-label {
        display: block;
        margin: 12px 0 6px;
        color: #fff;
        font-size: 13px;
      }

      #zepto-inspect-overlay .zepto-inspect-input {
        display: block;
        width: 100%;
        padding: 12px;
        margin: 0;
        box-sizing: border-box;
        border-radius: 8px;
        border: 1px solid #718096;
        background: #0e1720;
        color: #fff;
        font-size: 14px;
      }

      #zepto-inspect-overlay .zepto-inspect-input:focus {
        outline: 2px solid #80cfff;
        outline-offset: 1px;
      }

      #zepto-inspect-overlay .zepto-inspect-error {
        margin: 12px 0 0;
        color: #ff8b8b;
        font-size: 13px;
      }

      #zepto-inspect-overlay .zepto-inspect-actions {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 23px;
      }

      #zepto-inspect-overlay .zepto-inspect-button {
        padding: 11px 17px;
        border: 0;
        border-radius: 22px;
        font-size: 14px;
        cursor: pointer;
      }

      #zepto-inspect-overlay .zepto-inspect-cancel {
        color: #fff;
        background: #28516c;
      }

      #zepto-inspect-overlay .zepto-inspect-submit {
        color: #001a30;
        background: #80cfff;
      }
    `;

    document.head.appendChild(style);

    overlay = document.createElement("div");
    overlay.id = "zepto-inspect-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "presentation");

    overlay.innerHTML = `
      <section
        class="zepto-inspect-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="zepto-inspect-heading"
      >
        <h2
          id="zepto-inspect-heading"
          class="zepto-inspect-title"
        >
          Zepto Shop
        </h2>

        <form id="zepto-inspect-form" autocomplete="off">
          <label
            for="zepto-inspect-username"
            class="zepto-inspect-label"
          >
            Username
          </label>

          <input
            id="zepto-inspect-username"
            class="zepto-inspect-input"
            type="text"
            autocomplete="off"
            required
          >

          <label
            for="zepto-inspect-password"
            class="zepto-inspect-label"
          >
            Password
          </label>

          <input
            id="zepto-inspect-password"
            class="zepto-inspect-input"
            type="password"
            autocomplete="off"
            required
          >

          <p
            id="zepto-inspect-error"
            class="zepto-inspect-error"
            role="alert"
            hidden
          >
            İstifadəçi adı və ya şifrə yanlışdır.
          </p>

          <div class="zepto-inspect-actions">
            <button
              type="button"
              id="zepto-inspect-cancel"
              class="zepto-inspect-button zepto-inspect-cancel"
            >Cancel</button>

            <button
              type="submit"
              class="zepto-inspect-button zepto-inspect-submit"
            >Sign in</button>
          </div>
        </form>
      </section>
    `;

    document.body.appendChild(overlay);

    const form = overlay.querySelector("#zepto-inspect-form");
    const username = overlay.querySelector("#zepto-inspect-username");
    const password = overlay.querySelector("#zepto-inspect-password");
    const error = overlay.querySelector("#zepto-inspect-error");

    form.addEventListener("submit", event => {
      event.preventDefault();

      if (
        username.value === USERNAME &&
        password.value === PASSWORD
      ) {
        loggedIn = true;
        password.value = "";
        hideDialog();
      } else {
        error.hidden = false;
        password.value = "";
        password.focus();
      }
    });

    overlay.querySelector(
      "#zepto-inspect-cancel"
    ).addEventListener("click", hideDialog);

    return overlay;
  }

  function showDialog() {
    const dialog = buildDialog();

    if (!dialog) {
      document.addEventListener(
        "DOMContentLoaded",
        showDialog,
        { once: true }
      );
      return;
    }

    dialog.hidden = false;
    dialog.querySelector("#zepto-inspect-error").hidden = true;
    dialog.querySelector("#zepto-inspect-username").focus();
  }

  document.addEventListener(
    "keydown",
    event => {
      const key = (event.key || "").toLowerCase();

      // Ctrl+Shift+I: menyu və giriş pəncərəsi göstərilməsin.
      // Bu, brauzerin developer alətlərini tam qoruma vasitəsi deyil.
      if (event.ctrlKey && event.shiftKey && key === "i") {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      const windowsInspect =
        event.ctrlKey &&
        event.shiftKey &&
        (key === "i" || key === "j" || key === "c");

      const macInspect =
        event.metaKey &&
        event.altKey &&
        (key === "i" || key === "j" || key === "c");

      const f12 =
        event.key === "F12" ||
        event.code === "F12";

      if (
        !loggedIn &&
        (f12 || windowsInspect || macInspect)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        showDialog();
      }
    },
    true
  );

  // Sağ klik və mobil uzun basma menyusu açılmasın.
  // Mövcud F12 giriş pəncərəsinə toxunulmur.
  document.addEventListener(
    "contextmenu",
    event => {
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );

  function startupTest() {
    const params = new URLSearchParams(
      window.location.search
    );

    if (params.get("zepto_login_test") === "1") {
      showDialog();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      startupTest,
      { once: true }
    );
  } else {
    startupTest();
  }
})();
