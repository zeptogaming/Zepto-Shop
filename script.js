(function () {
  "use strict";

  const catalogUrl = "/page/mehsullar";
  const byId = id => document.getElementById(id);

  function categoryUrl(key) {
    return "/category/" + ({pubg:"pubg-mobile",uc:"pubg-uc",tiktok:"tiktok-jeton",steam:"steam",config:"pubg-config",freefire:"free-fire"}[key] || "pubg-mobile");
  }

  const pubgPackageSlugs = {
    "Sadə Random": "sade-random",
    "Premium Random": "premium-random",
    "Destansı Random": "destansi-random",
    "Buz Random": "buz-random",
    "Maskara Random": "maskara-random",
    "VIP Random": "vip-random",
    "Kertenkele Random": "kertenkele-random",
    "Mumya Random": "mumya-random"
  };

  function publicPath(queryString) {
    const params = new URLSearchParams(queryString);
    const pkg = params.get("package");
    if (
      params.get("game") === "pubg" &&
      pkg &&
      Object.prototype.hasOwnProperty.call(pubgPackageSlugs, pkg)
    ) {
      params.delete("game");
      params.delete("package");
      const rest = params.toString();
      return "/category/pubg-mobile/" + pubgPackageSlugs[pkg] + (rest ? "?" + rest : "");
    }
    const route = categoryUrl(params.get("game"));
    params.delete("game");
    const rest = params.toString();
    return route + (rest ? "?" + rest : "");
  }

  const currentRoute = location.pathname.replace(/\/$/, "") === "/page/kateqoriyalar" ? "catalog" : "home";

  function whatsapp(message) {
    return "https://wa.me/994558254354?text=" + encodeURIComponent(message);
  }

  const cartIconSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/></svg>';

  const heartIconSvg = '<svg class="zs-heart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/></svg><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span>';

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
      key: "freefire",
      icon: "",
      name: "Free Fire Almaz",
      tag: "ID ilə sürətli almaz yükləmə",
      colors: ["#0a2a8f", "#00c2ff"],
      title: "Free Fire Almaz (ID Yükləmə) Qiymətləri",
      description: "Paketinizi seçin və balansınızla alın."
    },
    {
      key: "tiktok",
      icon: "",
      name: "TikTok Jeton",
      tag: "Hesaba girişlə jeton yükləmə",
      colors: ["#54247a", "#bb7316"],
      title: "TikTok Jeton Paketləri",
      description: "Paketinizi seçin, saniyələr içində hesabınıza yüklənsin."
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
      title: "PUBG Premium Config",
      description: ""
    }
  ];

  const packages = {
    pubg: [
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,113,133,.5))"><circle cx="11" cy="13" r="8" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="4.5" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="1.4" fill="#38bdf8" stroke="none"/><path d="M11 13 19.5 4.5" stroke="#38bdf8" stroke-width="1.8"/><path d="M19.5 4.5 15.2 4.8M19.5 4.5l-.3 4.3" stroke="#38bdf8" stroke-width="1.8"/></svg>`,
        name: "Sadə Random",
        price: 1,
        image: "/sade-random.webp?v=img20261221",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 35%\n• Nihai Set — 10%\n• X-Suit Set — 10%\n• Destansı Set — 45%\n• Buz Diyarı Set — 15%\n• Firon Seti — 15%\n• Mavi Mumiya Seti — 10%\n• Alovlu Mumiya Seti — 30%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(168,85,255,.5))"><path d="M6 3h12l4 6-10 12L2 9Z" fill="rgba(91,65,190,.22)" stroke="#a989ff" stroke-width="1.6"/><path d="M2 9h20M6 3l3 6 3 12 3-12 3-6" stroke="#50d7ff" stroke-width="1.4"/></svg>`,
        name: "Premium Random",
        price: 2,
        image: "/premium-random.webp?v=img20261221",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 40%\n• Nihai Set — 35%\n• X-Suit Set — 45%\n• Destansı Set — 50%\n• Buz Diyarı Set — 55%\n• Firon Seti — 50%\n• Mavi Mumiya Seti — 50%\n• Alovlu Mumiya Seti — 35%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,191,36,.45))"><path d="M7 3.5h10V9a5 5 0 0 1-10 0Z" stroke="#fbbf24" stroke-width="1.7"/><path d="M7 5H4.6a2.4 2.4 0 0 0 2.5 3.8M17 5h2.4a2.4 2.4 0 0 1-2.5 3.8" stroke="#fbbf24" stroke-width="1.7"/><path d="M12 14v2.6M9.8 16.6h4.4V21H9.8ZM9 21h6" stroke="#f59e0b" stroke-width="1.7"/></svg>`,
        name: "Destansı Random",
        price: 3,
        image: "/destansi-random.webp?v=img20261221",
        hot: true,
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Destansı Set — 99%\n• Buz M416 — 45%\n• Nihai Set — 50%\n• X-Suit Set — 60%\n• Buz Diyarı Set — 75%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(56,189,248,.5))"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5" stroke="#38bdf8" stroke-width="1.7"/><path d="M12 3 9.8 5.4M12 3l2.2 2.4M12 21l-2.2-2.4M12 21l2.2-2.4M4.2 7.5 7.4 7M4.2 7.5l.6 3.2M19.8 16.5l-3.2-.5M19.8 16.5l-.6-3.2M19.8 7.5l-3.2-.5M19.8 7.5l-.6 3.2M4.2 16.5l3.2-.5M4.2 16.5l.6-3.2" stroke="#7dd3fc" stroke-width="1.4"/></svg>`,
        name: "Buz Random",
        price: 4,
        image: "/buz-random.webp?v=img20261221",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 90%\n• Nihai Set — 60%\n• X-Suit Set — 60%\n• Destansı Set — 75%\n• Buz Diyarı Set — 75%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.6em" height="1.6em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(56,189,248,.5))"><g transform="translate(15.9 11.2) rotate(13) scale(.94)"><path fill="#fbbf24" stroke="#f59e0b" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><ellipse cx="2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><path d="M-2.7 3.6c.9-1.3 1.7-1.9 2.7-1.9s1.8.6 2.7 1.9" stroke="#3a2403" stroke-width="1.3" stroke-linecap="round"/></g><g transform="translate(8.4 13.4) rotate(-14)"><path fill="#38bdf8" stroke="#bae6fd" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><ellipse cx="2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><path d="M-3 1.4c.9 1.7 1.9 2.6 3 2.6s2.1-.9 3-2.6c-1 .5-2 .7-3 .7s-2-.2-3-.7Z" fill="#082f49"/></g></svg>`,
        name: "Maskara Random",
        price: 5,
        image: "/maskara-random.webp?v=img20261221",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Maskara M416 — 90%\n• Nihai Set — 60%\n• X-Suit Set — 60%\n• Destansı Set — 75%\n• Buz Diyarı Set — 65%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(251,146,60,.6))"><path d="M12 1.4c1.6 4.3-1.9 6.4-3.5 8.6-1.4 1.9-2.4 3.8-2.4 6.1a6.2 6.2 0 0 0 12.3 0c0-2-.7-3.7-1.9-5.2-.4 1.5-1.2 2.4-2.5 3 .7-3.5-.2-7.5-2-12.5Z" fill="#f97316"/><path d="M12 21.8a3.7 3.7 0 0 1-3.7-3.7c0-1.8 1.3-3 3.7-5.2 2.4 2.2 3.7 3.4 3.7 5.2a3.7 3.7 0 0 1-3.7 3.7Z" fill="#fbbf24"/></svg>`,
        name: "VIP Random",
        price: 10,
        image: "/vip-random-poster.jpeg",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Buz M416 — 90%\n• Nihai Set — 70%\n• X-Suit Set — 70%\n• Destansı Set — 85%\n• Buz Diyarı Set — 90%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 80%"
      },
      {
        icon: "🦎",
        name: "Kertenkele Random",
        price: 15,
        image: "/kertenkele-random.webp",
        description: "• Hesab yalnız sizə məxsusdur.\n\n• Saxta və yeni yaradılmış hesablar deyil.\n\n• Telefon nömrəsi və e-poçt ünvanı dəyişdirilə bilər.\n\n• Hesablarda 1000-ə qədər geyim və skin ola bilər.\n\n• Hesablar təsadüfi təqdim olunur.\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Kertenkele M416 — 90%\n• Nihai Set — 50%\n• X-Suit Set — 60%\n• Destansı Set — 99%\n• Buz Diyarı Set — 60%\n• Firon Seti — 75%\n• Mavi Mumiya Seti — 75%\n• Alovlu Mumiya Seti — 60%"
      },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1.45em" height="1.45em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.22em;filter:drop-shadow(0 0 9px rgba(196,181,253,.6))"><path d="M12 2.8a7.2 7.2 0 0 1 7.2 7.2c0 2.9-1.1 4.9-2.5 6.4v2.7a2 2 0 0 1-2 2H9.3a2 2 0 0 1-2-2v-2.7C5.9 14.9 4.8 12.9 4.8 10A7.2 7.2 0 0 1 12 2.8Z" fill="#ede9fe" stroke="#a78bfa" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="9.1" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><ellipse cx="14.9" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><path d="M12 13.3l-1.25 2.5h2.5Z" fill="#1e1b3a"/><path d="M10 21v-2.4M12 21v-2.8M14 21v-2.4" stroke="#8b5cf6" stroke-width="1.15" stroke-linecap="round"/><path d="M6.9 15.6l2 .9M17.1 15.6l-2 .9" stroke="#a78bfa" stroke-width="1" stroke-linecap="round"/><path d="M14.6 4.2l-1.1 2.1 1.7 1.3" stroke="#8b5cf6" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        name: "Mumya Random",
        price: 20,
        image: "/mumya-random.webp?v=img20261221",
        description: "• Hesab yalnız sizə aid olur.\n\n• Qeyd: Hesabların heç biri saxta və ya yeni yaradılmış hesablar deyil.\n\n• Vacib: İlk alışınızda zəif hesab çıxarsa, növbəti alışınızda yenidən zəif hesab çıxa bilər.\n\n• Belə halda sistem tərəfindən avtomatik olaraq yaxşı hesab verilir.\n\n• 750 kostyum/skinə qədər çıxa bilər (aralarında bir çox destansı kostyum mövcuddur).\n\nSKIN ÇIXMA EHTİMALLARI:\n\n• Mavi Mumya Set — 90%\n• Nihai Set — 80%\n• X-Suit Set — 70%\n• Destansı Set — 80%\n• Buz Diyarı Set — 85%\n• Firavun Set — 80%\n• Alovlu Mumya Set — 85%"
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
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="none" aria-hidden="true" style="display:inline-block;vertical-align:middle;filter:drop-shadow(0 0 6px rgba(140,110,255,.45))"><path d="M6 3h12l4 6-10 12L2 9 6 3Z" fill="rgba(91,65,190,.18)" stroke="#a989ff" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 9h20M6 3l3 6 3 12 3-12 3-6" stroke="#50d7ff" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
        name: "Premium Config",
        price: 5,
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
            ${(count === 350 || count === 1400) ? '<span class="jeton-badge">🔥 Ən çox satılan</span>' : ''}
          </span>
          <strong class="jeton-price">${amount}</strong>
          <a class="jeton-order" data-buy="tiktok:${count}"
             href="/page/hesab/"
             target="_blank"
             rel="noopener"
             aria-label="${count} TikTok jetonu sifariş et">
             İndi Al
          </a>
          <button type="button" class="zs-add-cart" data-add-cart data-key="tiktok:${count}" data-name="${count} Jeton" data-price="${price}" aria-label="${count} TikTok jetonunu səbətə əlavə et">${cartIconSvg}<span>Səbətə Əlavə Et</span></button>
        </li>`;
    }).join("");

    return `
      <div class="jeton-panel">
        <section class="jeton-instructions">
          <h2>Sifariş qaydası</h2>
          <p>
            Ödəniş etdikdən sonra qəbzin şəklini
            bizə göndərin və sifarişinizi yazın.
          </p>
        </section>
        <ul class="jeton-list"
            aria-label="TikTok jeton qiymətləri">
          ${rows}
        </ul>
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

  /* PUBG UC paket şəkilləri (vatangame-dən, hər paketin öz şəkli) */
  const ucImages = {
    "10 UC": "/assets/images/pubg-uc/10-uc.webp",
    "60 UC": "/assets/images/pubg-uc/60-uc.webp",
    "170 UC": "/assets/images/pubg-uc/180-uc.webp",
    "325 UC": "/assets/images/pubg-uc/325-uc.webp",
    "660 UC": "/assets/images/pubg-uc/660-uc.webp",
    "1800 UC": "/assets/images/pubg-uc/1800-uc.webp",
    "3850 UC": "/assets/images/pubg-uc/3850-uc.webp",
    "8100 UC": "/assets/images/pubg-uc/8100-uc.webp"
  };
  const ucPrimeImage = "/assets/images/pubg-uc/prime-150-uc.webp";
  const ucPoints = {
    "10 UC": 1, "60 UC": 3, "170 UC": 3, "325 UC": 5,
    "660 UC": 10, "1800 UC": 20, "3850 UC": 40, "8100 UC": 50
  };

  function renderUC() {
    let idx = 0;
    function row(item) {
      const i = idx++;
      const prime = item.type === "prime";
      const img = prime ? ucPrimeImage : (ucImages[item.name] || ucPrimeImage);
      const dim = prime ? 1254 : 350;
      const pts = prime ? 2 : (ucPoints[item.name] || 0);
      const key = "uc:" + item.name;
      return `
        <article class="roblox-product" data-price="${item.price.toFixed(2)}" data-old="0.00" data-index="${i}" style="--i:${i}">
          <img class="roblox-product-img" src="${img}" alt="${item.name}" width="${dim}" height="${dim}" loading="lazy" decoding="async">
          <div class="roblox-product-info">
            <span class="roblox-product-eyebrow">${prime ? "PUBG PRIME" : "PUBG UC"}</span>
            <h3 class="roblox-product-name">${item.name}</h3>
            <p class="roblox-product-desc">PUBG Mobile ID hesabınıza yüklənir</p>
            <div class="roblox-product-badges"><span class="roblox-badge roblox-stock-badge is-in">Mövcuddur</span><span class="roblox-badge is-points">★ +${pts} xal</span></div>
          </div>
          <div class="roblox-product-buy">
            <span class="roblox-price-wrap"><span class="roblox-product-price">${item.price.toFixed(2)} AZN</span></span>
            <span class="roblox-qty"><button type="button" data-qty="-1" aria-label="Azalt">−</button><span class="roblox-qty-val">1</span><button type="button" data-qty="1" aria-label="Artır">+</button></span><button type="button" class="roblox-btn roblox-btn-cart" data-add data-key="${key}" data-name="${item.name}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"></path><circle cx="10" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg>Səbətə Əlavə Et</button><button type="button" class="roblox-btn roblox-btn-buy" data-buy data-key="${key}" data-name="${item.name}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>İndi Al</button>
          </div>
        </article>`;
    }
    const rowsHtml = ucPackages.map(row).join("");

    return `
      <div class="roblox-toolbar">
        <label class="roblox-search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg><input class="roblox-search-input" type="search" placeholder="Məhsullarda axtar" aria-label="Məhsullarda axtar"></label>
        <div class="roblox-sort" role="group" aria-label="Sıralama">
          <button type="button" data-sort="featured"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="7" height="7" rx="2"></rect><rect x="14" y="3" width="7" height="7" rx="2"></rect><rect x="3" y="14" width="7" height="7" rx="2"></rect><rect x="14" y="14" width="7" height="7" rx="2"></rect></svg>Öne çıxanlar</button>
          <button type="button" data-sort="asc" class="is-on"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"></path></svg>Ucuzdan bahaya</button>
          <button type="button" data-sort="desc"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"></path></svg>Bahadan ucuza</button>
          <button type="button" data-sort="new"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>Ən yenilər</button>
          <button type="button" data-sort="discount"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0-3.42-3.42z"></path><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"></circle></svg>Endirimlər</button>
        </div>
        <span class="roblox-result-count"><i aria-hidden="true"></i><span data-count>${ucPackages.length}</span>&nbsp;məhsul göstərilir</span>
        <button type="button" class="roblox-tool-btn" data-filter-btn aria-pressed="false" title="Stoku bitənləri gizlət / göstər" aria-label="Stoku bitənləri gizlət və ya göstər"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg></button>
        <div class="roblox-view-toggle" role="group" aria-label="Görünüş">
          <button type="button" data-view="grid" aria-label="Şəbəkə görünüşü"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="7" height="7" rx="2"></rect><rect x="14" y="3" width="7" height="7" rx="2"></rect><rect x="3" y="14" width="7" height="7" rx="2"></rect><rect x="14" y="14" width="7" height="7" rx="2"></rect></svg></button>
          <button type="button" data-view="list" class="is-on" aria-label="Siyahı görünüşü"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6h13M8 12h13M8 18h13M3.01 6H3M3.01 12H3M3.01 18H3"/></svg></button>
        </div>
      </div>
      <div class="roblox-products is-list" data-products>
        ${rowsHtml}
      </div>
      <p class="roblox-empty-results" data-empty hidden>Axtarışa uyğun məhsul tapılmadı.</p>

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

      <div class="roblox-support">
        <div class="roblox-support-card roblox-reveal" style="--i:0">
          <div class="roblox-support-top">
            <div>
              <span class="roblox-support-pill"><i aria-hidden="true"></i>Onlayn · 08:00 – 02:00</span>
              <h3 class="roblox-support-title">Köməyə ehtiyacın var?</h3>
            </div>
            <p class="roblox-support-desc">Sifariş, ödəniş və ya hesabınla bağlı istənilən sualda komandamız yanındadır.</p>
          </div>
          <div class="roblox-support-tiles">
            <a class="roblox-support-tile" href="https://wa.me/994558254354" target="_blank" rel="noopener"><span class="roblox-support-icon is-teal"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.9 2.2z"></path></svg></span><span class="roblox-support-text"><small>Əlaqə · WhatsApp</small><b>+994 55 825 43 54</b></span><span class="roblox-support-arrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8"></path></svg></span></a>
            <a class="roblox-support-tile" href="https://wa.me/994558254354?text=Salam%2C%20Zepto%20Shop%21%20sual%C4%B1m%20var" target="_blank" rel="noopener"><span class="roblox-support-icon is-green"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5zM9 9.5c.3 2 2.3 4.2 5 5l1-1.2-1.8-1-.8.7c-.8-.4-1.5-1.1-1.9-1.9l.7-.8-1-1.8z"></path></svg></span><span class="roblox-support-text"><small>WhatsApp</small><b>Canlı dəstək</b></span><span class="roblox-support-arrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8"></path></svg></span></a>
            <a class="roblox-support-tile" href="mailto:support@zeptoshop.org"><span class="roblox-support-icon is-violet"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="3"></rect><path d="M3 7l9 6 9-6"></path></svg></span><span class="roblox-support-text"><small>E-Poçt</small><b>support@zeptoshop.org</b></span><span class="roblox-support-arrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8"></path></svg></span></a>
          </div>
        </div>
        <div class="roblox-trust-row roblox-reveal" style="--i:1">
          <span class="roblox-trust-chip"><span class="roblox-trust-icon is-teal"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg></span>Təhlükəsiz ödəniş</span>
          <span class="roblox-trust-chip"><span class="roblox-trust-icon is-amber"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></span>Ani çatdırılma</span>
          <span class="roblox-trust-chip"><span class="roblox-trust-icon is-teal"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M21 14h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/><path d="M3 14v-2a9 9 0 0 1 18 0v2"/></svg></span>Canlı dəstək</span>
          <span class="roblox-trust-chip"><span class="roblox-trust-icon is-green"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span>Rəsmi şirkət</span>
        </div>
      </div>`;
  }

  const ffPackages = [
    { name: "110 Almaz", price: 2.5 },
    { name: "220 Almaz", price: 4.8 },
    { name: "341 Almaz", price: 6 },
    { name: "572 Almaz", price: 9.5 },
    { name: "1166 Almaz", price: 17 },
    { name: "2398 Almaz", price: 33 },
    { name: "6160 Almaz", price: 79 },
    { name: "8558 Almaz", price: 110 },
    { name: "12320 Almaz", price: 155 },
    { name: "Level 6 (120 Almaz)", price: 2.5 },
    { name: "Level 10 (200 Almaz)", price: 2.5 },
    { name: "Level 15 (200 Almaz)", price: 2.5 },
    { name: "Level 20 (200 Almaz)", price: 2.5 },
    { name: "Level 25 (200 Almaz)", price: 2.5 },
    { name: "Level 30 (350 Almaz)", price: 3.7 },
    { name: "Mini Həftəlik", price: 1.5 },
    { name: "Tam Həftəlik", price: 3.8 },
    { name: "Aylıq Paket", price: 12.5 },
    { name: "Booyah Pass", price: 15.5 }
  ];

  function renderFreeFire() {
    const cartIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/></svg>';
    const rows = ffPackages.map(function (item) {
      const amount = item.price.toFixed(2) + " AZN";
      const bonus = Math.floor(item.price);
      return `
        <li class="ff-row" data-name="${item.name}" data-price="${item.price}" data-qty="1">
          <span class="uc-icon ff-icon" aria-hidden="true"></span>
          <span class="ff-info">
            <span class="ff-eyebrow">İD İLƏ YÜKLƏNMƏ</span>
            <span class="ff-name">${item.name}</span>
            <span class="ff-sub">Anlıq yükləmə</span>
            <span class="ff-badges">
              <span class="ff-badge ff-badge--ok">● Mövcuddur</span>
              <span class="ff-badge ff-badge--bonus">★ +${bonus} xal</span>
            </span>
          </span>
          <span class="ff-buy">
            <strong class="ff-price">${amount}</strong>
            <span class="ff-qty" aria-label="Say">
              <button type="button" class="ff-qty-btn" data-delta="-1" aria-label="Azalt">−</button>
              <span class="ff-qty-val" aria-live="polite">1</span>
              <button type="button" class="ff-qty-btn" data-delta="1" aria-label="Artır">+</button>
            </span>
            <button type="button" class="ff-cart">${cartIcon} Səbətə Əlavə Et</button>
            <a
              class="jeton-order" data-buy="freefire:${item.name}"
              href="/page/hesab/"
              target="_blank"
              rel="noopener"
              aria-label="${item.name} sifariş et"
            >İndi Al</a>
          </span>
        </li>`;
    }).join("");

    return `
      <div class="jeton-panel uc-panel ff-panel">
        <h2 class="uc-section-title">Almaz paketləri</h2>
        <ul class="ff-list" aria-label="Free Fire almaz qiymətləri">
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

  function setupFreeFire() {
    const container = byId("packages-container");
    if (!container) return;
    container.querySelectorAll(".ff-row").forEach(function (row) {
      const val = row.querySelector(".ff-qty-val");
      const name = row.dataset.name;
      const price = parseFloat(row.dataset.price);
      row.querySelectorAll(".ff-qty-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const next = Math.max(1, Math.min(99, (parseInt(val.textContent, 10) || 1) + Number(btn.dataset.delta)));
          val.textContent = next;
          row.dataset.qty = next;
        });
      });
      const cartBtn = row.querySelector(".ff-cart");
      cartBtn.addEventListener("click", function () {
        const qty = parseInt(row.dataset.qty || "1", 10);
        if (window.ZSCart) {
          window.ZSCart.add({ key: "freefire:" + name, name: name, price: Math.round(price * 100), qty: qty });
        } else {
          try {
            const key = "zs-ff-cart";
            const cart = JSON.parse(localStorage.getItem(key) || "{}");
            cart[name] = (cart[name] || 0) + qty;
            localStorage.setItem(key, JSON.stringify(cart));
          } catch (e) {}
        }
        const old = cartBtn.innerHTML;
        cartBtn.innerHTML = "✓ Əlavə edildi";
        cartBtn.classList.add("ff-cart--added");
        setTimeout(function () {
          cartBtn.innerHTML = old;
          cartBtn.classList.remove("ff-cart--added");
        }, 1400);
      });
      const buyBtn = row.querySelector(".jeton-order");
      buyBtn.addEventListener("click", function (e) {
        const qty = parseInt(row.dataset.qty || "1", 10);
        if (qty > 1) {
          e.preventDefault();
          e.stopPropagation();
          const total = (price * qty).toFixed(2);
          const message = `Salam! Free Fire — ${name} ×${qty} sifariş etmək istəyirəm. Məbləğ: ${total} AZN. Yükləmə üsulu: oyunçu ID-si ilə.`;
          window.open(whatsapp(message), "_blank", "noopener");
        }
      }, true);
    });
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
      ? `<span class="ribbon${item.name === "Destansı Random" ? " ribbon--destansi" : ""}">POPULYAR</span>`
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

  function parsePackageDescription(text) {
    const features = [], chances = [], notes = [];
    let inChances = false;
    String(text || "").split("\n").forEach(raw => {
      const line = raw.trim();
      if (!line) return;
      if (/SKIN ÇIXMA EHTİMALLARI/i.test(line) || /Skin çıxma faizləri/i.test(line)) {
        inChances = true;
        return;
      }
      const clean = line.replace(/^•\s*/, "");
      const chance = clean.match(/^(.*?)\s*(?:—|:)\s*(\d{1,3})%$/);
      if (chance && (inChances || clean.indexOf("%") !== -1)) {
        chances.push({
          name: chance[1].trim(),
          pct: Math.max(0, Math.min(100, parseInt(chance[2], 10)))
        });
        return;
      }
      if (line.indexOf("•") === 0) {
        features.push(clean);
        return;
      }
      notes.push(line);
    });
    return { features, chances, notes };
  }

  function renderPackage(game, item) {
    const buyKey = game.key + ":" + item.name;
    const parsed = parsePackageDescription(item.description || "");
    const isConfig = game.key === "config";
    const features = item.features ? item.features.slice() : parsed.features;
    const chances = item.features ? [] : parsed.chances;
    const notes = item.features ? [] : parsed.notes;
    const gift = campaignGift(game, item);

    const checkSvg = '<span class="pd-check" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';

    const featuresHtml = features.length ? `
        <section class="pd-section pd-features" aria-label="Paket xüsusiyyətləri">
          <h3 class="pd-section-title">${isConfig ? "🎮 Bansız Skin Config" : "Paket Xüsusiyyətləri"}</h3>
          <ul class="pd-features-grid">
            ${features.map(feature => `<li class="pd-feature">${checkSvg}<span>${feature}</span></li>`).join("")}
          </ul>
          ${isConfig ? `<div class="config-description-extra pd-config-extra"><p>♾️ Config ömürlükdür.</p><p>🔄 Hər yeni oyun yeniləməsində yenisi ilə əvəz edilir.</p></div>` : ""}
        </section>` : "";

    const chancesHtml = chances.length ? `
        <section class="pd-section pd-chances" aria-label="Skin çıxma ehtimalları">
          <h3 class="pd-section-title">Skin Çıxma Ehtimalları</h3>
          <ul class="pd-chances-list">
            ${chances.map(chance => {
              const tier = chance.pct >= 85 ? "pd-chance--high" : chance.pct >= 70 ? "pd-chance--mid" : "pd-chance--low";
              return `<li class="pd-chance ${tier}">
                <span class="pd-chance-name">${chance.name}</span>
                <span class="pd-chance-track" role="img" aria-label="${chance.name} çıxma ehtimalı ${chance.pct} faiz"><span class="pd-chance-fill" style="--pd-w:${chance.pct}%"></span></span>
                <span class="pd-chance-badge">${chance.pct}%</span>
              </li>`;
            }).join("")}
          </ul>
        </section>` : "";

    const notesHtml = notes.length
      ? `<section class="pd-notes">${notes.map(note => `<p>${note}</p>`).join("")}</section>`
      : "";

    const bonusXal = Math.floor(Number(item.price || 0) * 10);
    const bonusValue = (bonusXal / 100).toFixed(2).replace(".", ",");
    const mediaHtml = item.image ? `
          <figure class="pd-media">
            <img src="${item.image}" alt="${item.name} — ${game.name} paketi" width="800" height="800" loading="lazy" decoding="async">
            <figcaption class="pd-stock-badge" data-stock="${buyKey}">Stokda var • Dərhal təhvil</figcaption>
          </figure>` : "";

    return `
      <article class="card product-detail pd-layout">
        ${ribbon(item)}
        <header class="pd-head">
          <span class="pd-head-icon" aria-hidden="true">${item.icon || ""}</span>
          <div class="pd-head-text">
            <h1 class="pd-title">${item.name}</h1>
            <p class="pd-game">${game.name}</p>
          </div>
        </header>
        <div class="pd-main">
          ${notesHtml}
          ${featuresHtml}
          ${chancesHtml}
          ${!featuresHtml && !chancesHtml && !notesHtml ? `<section class="pd-section"><p class="pd-empty">${item.name} — ${game.name} paketi.</p></section>` : ""}
        </div>
        <aside class="pd-buy-card" aria-label="Alış">
          ${mediaHtml}
          ${gift ? `<p class="pd-campaign">🎁 <span><strong>Kampaniya:</strong> ${gift} pulsuz hədiyyə!</span></p>` : ""}
          <div class="pd-price-row">
            <span class="pd-price-label">Qiymət</span>
            <span class="pd-price"><span class="amount">${item.price}</span> <span class="cur">AZN</span></span>
          </div>
          <span class="pd-bonus">+${bonusXal} xal (${bonusValue} ₼) bonus</span>
          <a class="btn btn-wa pd-buy-btn" data-buy="${buyKey}" href="/page/hesab/" target="_blank" rel="noopener">İndi Al</a>
          <div class="pd-actions">
            <button type="button" class="zs-add-cart" data-add-cart data-key="${buyKey}" data-name="${item.name}" data-price="${item.price}" aria-label="${item.name} səbətə əlavə et">${cartIconSvg}<span>Səbətə Əlavə Et</span></button>
            <button type="button" class="zs-fav pd-fav" data-favorite="${buyKey}" aria-label="Seçilmişlərə əlavə et" aria-pressed="false">${heartIconSvg}</button>
          </div>
          <p class="pd-buy-note">Tamamlanan alışdan sonra bonus xallar hesabınıza əlavə olunur.</p>
        </aside>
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
      (key === "tiktok" || key === "uc" || key === "freefire")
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
            : key === "freefire"
              ? renderFreeFire()
              : key === "steam"
              ? renderSteam(game)
              : renderPackageList(game);

      if (key === "steam") setupSteamBuilder();
      if (key === "freefire") setupFreeFire();
      if (key === "uc") {
        container.classList.add("uc-list-mode");
        if (!document.querySelector('script[src*="roblox-list.js"]')) {
          const s = document.createElement("script");
          s.defer = true;
          s.src = "/roblox-list.js?v=roblist3";
          document.head.appendChild(s);
        }
        if (!document.querySelector('script[src*="roblox-reveal.js"]')) {
          const rv = document.createElement("script");
          rv.defer = true;
          rv.src = "/roblox-reveal.js?v=robreveal2";
          document.head.appendChild(rv);
        }
      }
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
            İndi Al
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
