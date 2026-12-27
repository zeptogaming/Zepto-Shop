/* Zepto Shop — Breadcrumb naviqasiyası (ortaq komponent)
   Hər səhifədə <main>-in yuxarısında "Ana səhifə › ... › Cari səhifə" göstərir.
   Ana səhifədə göstərilmir. Mövcud breadcrumb-i olan səhifədə (məs. /sebetim/) təkrar yaratmır. */
(function () {
  "use strict";

  var CHAINS = {
    "/mehsullar": [["Məhsullar", "/mehsullar"]],
    "/page/mehsullar": [["Məhsullar", "/page/mehsullar"]],
    "/mehsul/pubg-hesablari": [["Məhsullar", "/mehsullar"], ["PUBG hesabları", "/mehsul/pubg-hesablari"]],
    "/mehsul/oyun-hesablari": [["Məhsullar", "/mehsullar"], ["Oyun hesabları", "/mehsul/oyun-hesablari"]],
    "/mehsul/steam-hesablari": [["Məhsullar", "/mehsullar"], ["Steam hesabları", "/mehsul/steam-hesablari"]],
    "/mehsul/netflix-hesablari": [["Məhsullar", "/mehsullar"], ["Netflix hesabları", "/mehsul/netflix-hesablari"]],
    "/mehsul/pubg-config": [["Məhsullar", "/mehsullar"], ["PUBG Config", "/mehsul/pubg-config"]],
    "/mehsul/diger-mehsullar": [["Məhsullar", "/mehsullar"], ["Digər məhsullar", "/mehsul/diger-mehsullar"]],
    "/xidmetler": [["Xidmətlər", "/xidmetler"]],
    "/page/xidmetler": [["Xidmətlər", "/page/xidmetler"]],
    "/xidmet/pubg-uc": [["Xidmətlər", "/xidmetler"], ["PUBG UC", "/xidmet/pubg-uc"]],
    "/xidmet/tiktok-jeton": [["Xidmətlər", "/xidmetler"], ["TikTok Jeton", "/xidmet/tiktok-jeton"]],
    "/xidmet/tiktok-xidmetleri": [["Xidmətlər", "/xidmetler"], ["TikTok Xidmətləri", "/xidmet/tiktok-xidmetleri"]],
    "/xidmet/instagram-xidmetleri": [["Xidmətlər", "/xidmetler"], ["Instagram Xidmətləri", "/xidmet/instagram-xidmetleri"]],
    "/xidmet/youtube-xidmetleri": [["Xidmətlər", "/xidmetler"], ["YouTube Xidmətləri", "/xidmet/youtube-xidmetleri"]],
    "/xidmet/free-fire-almaz": [["Xidmətlər", "/xidmetler"], ["Free Fire Almaz", "/xidmet/free-fire-almaz"]],
    "/xidmet/mobile-legends-diamond": [["Xidmətlər", "/xidmetler"], ["Mobile Legends Diamond", "/xidmet/mobile-legends-diamond"]],
    "/xidmet/telegram-stars": [["Xidmətlər", "/xidmetler"], ["Telegram Stars", "/xidmet/telegram-stars"]],
    "/xidmet/roblox-robux": [["Xidmətlər", "/xidmetler"], ["Roblox Robux", "/xidmet/roblox-robux"]],
    "/page/kateqoriyalar": [["Kateqoriyalar", "/page/kateqoriyalar"]],
    "/category/pubg-mobile": [["Kateqoriyalar", "/page/kateqoriyalar"], ["PUBG Mobile", "/category/pubg-mobile"]],
    "/category/pubg-uc": [["Kateqoriyalar", "/page/kateqoriyalar"], ["PUBG Mobile UC", "/category/pubg-uc"]],
    "/category/pubg-config": [["Kateqoriyalar", "/page/kateqoriyalar"], ["PUBG Config", "/category/pubg-config"]],
    "/category/pubg-config/pakete-bax": [["Kateqoriyalar", "/page/kateqoriyalar"], ["PUBG Config", "/category/pubg-config"], ["Paketə bax", "/category/pubg-config/pakete-bax"]],
    "/category/steam": [["Kateqoriyalar", "/page/kateqoriyalar"], ["Steam", "/category/steam"]],
    "/category/tiktok-jeton": [["Kateqoriyalar", "/page/kateqoriyalar"], ["TikTok Jeton", "/category/tiktok-jeton"]],
    "/category/free-fire": [["Kateqoriyalar", "/page/kateqoriyalar"], ["Free Fire Almaz", "/category/free-fire"]],
    "/category/roblox-robux": [["Xidmətlər", "/page/xidmetler"], ["Roblox Robux", "/category/roblox-robux"]],
    "/category/roblox-robux/epin-kod": [["Xidmətlər", "/page/xidmetler"], ["Roblox Robux", "/category/roblox-robux"], ["Roblox Epin Kod", "/category/roblox-robux/epin-kod"]],
    "/category/roblox-robux/hesaba-girishle": [["Xidmətlər", "/page/xidmetler"], ["Roblox Robux", "/category/roblox-robux"], ["Roblox Hesaba girişlə", "/category/roblox-robux/hesaba-girishle"]],
    "/page/haqqimizda": [["Haqqımızda", "/page/haqqimizda"]],
    "/page/faq": [["FAQ", "/page/faq"]],
    "/page/elaqe": [["Əlaqə", "/page/elaqe"]],
    "/page/niye-biz": [["Niyə biz?", "/page/niye-biz"]],
    "/page/hesab": [["İstifadəçi Paneli", "/page/hesab"]],
    "/page/admin": [["İstifadəçi Paneli", "/page/hesab"], ["İdarəetmə paneli", "/page/admin"]],
    "/sebetim": [["Səbətim", "/sebetim/"]]
  };

  var SEGMENT_LABELS = {
    mehsullar: "Məhsullar", mehsul: "Məhsullar", xidmetler: "Xidmətlər", xidmet: "Xidmətlər",
    kateqoriyalar: "Kateqoriyalar", category: "Kateqoriyalar",
    "pubg-uc": "PUBG UC", "pubg-mobile": "PUBG Mobile", "pubg-config": "PUBG Config",
    tiktok: "TikTok", jeton: "Jeton", steam: "Steam", hesab: "İstifadəçi Paneli",
    haqqimizda: "Haqqımızda", elaqe: "Əlaqə", faq: "FAQ", admin: "İdarəetmə paneli",
    sebetim: "Səbətim", "free-fire": "Free Fire",
    "roblox-robux": "Roblox Robux", "epin-kod": "Roblox Epin Kod",
    "hesaba-girishle": "Roblox Hesaba girişlə"
  };

  function normalize(path) {
    var p = decodeURIComponent(path || "/");
    p = p.replace(/\/index\.html$/, "");
    if (p.length > 1) p = p.replace(/\/+$/, "");
    return p || "/";
  }

  function humanize(segment) {
    return segment.replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toLocaleUpperCase("az"); });
  }

  function chainFor(path) {
    if (CHAINS[path]) return CHAINS[path];
    var segments = path.split("/").filter(function (s) { return s && s !== "page"; });
    var items = [], acc = "";
    segments.forEach(function (seg) {
      var idx = path.indexOf(seg);
      acc = path.slice(0, idx + seg.length) || ("/" + seg);
      // /mehsul və /xidmet qovluqlarının öz səhifəsi yoxdur: valideyn linki siyahı səhifəsinə gedir
      var href = acc;
      if (acc === "/mehsul") href = "/mehsullar";
      if (acc === "/xidmet") href = "/xidmetler";
      if (acc === "/category") href = "/page/kateqoriyalar";
      items.push([SEGMENT_LABELS[acc] || SEGMENT_LABELS[seg] || humanize(seg), href]);
    });
    return items;
  }

  function injectStyle() {
    if (document.getElementById("zs-breadcrumbs-style")) return;
    var style = document.createElement("style");
    style.id = "zs-breadcrumbs-style";
    /* vatangame.az .vg-crumbs ölçüləri (aurora palitrası): tək pill-bar,
       gradient dairəvi ev ikonu, yumşaq hover, gradient mətnli son pill. */
    style.textContent =
      ".zs-breadcrumbs{display:flex;padding:22px 0 0;margin-bottom:20px;font:700 13px/1.4 'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#9aa3c2}" +
      ".zs-breadcrumbs .container{display:flex;max-width:1240px;padding-left:clamp(14px,3vw,24px);padding-right:clamp(14px,3vw,24px)}" +
      ".zs-breadcrumbs ol{display:flex;align-items:center;flex-wrap:nowrap;gap:4px;max-width:100%;overflow-x:auto;padding:5px 14px 5px 5px;margin:0;list-style:none;white-space:nowrap;border:1px solid rgba(170,180,240,.12);border-radius:999px;background:rgba(14,18,38,.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 10px 26px -22px rgba(20,184,166,.9);scrollbar-width:none}" +
      ".zs-breadcrumbs ol::-webkit-scrollbar{display:none}" +
      ".zs-breadcrumbs li{display:flex;align-items:center;gap:4px;flex:0 0 auto}" +
      ".zs-breadcrumbs li:first-child a{padding:0 12px 0 5px}" +
      ".zs-breadcrumbs a{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:999px;color:#9aa3c2;font-weight:700;text-decoration:none;transition:color .25s,background .25s}" +
      ".zs-breadcrumbs a:hover{background:hsla(0,0%,100%,.04);color:#f4f5ff;text-decoration:none}" +
      ".zs-breadcrumbs .zs-crumb-home{display:grid;place-items:center;box-sizing:border-box;width:26px;height:26px;flex:0 0 26px;padding:6px;border-radius:50%;background:linear-gradient(135deg,rgb(20,184,166) 0%,rgb(6,182,212) 55%,rgb(139,92,246) 100%);box-shadow:0 12px 28px -12px rgba(160,77,255,.95);color:#fff}" +
      ".zs-breadcrumbs .zs-crumb-home svg{width:14px;height:14px}" +
      ".zs-breadcrumbs .zs-crumb-sep{display:inline-flex;color:#9aa3c2;opacity:.45}" +
      ".zs-breadcrumbs .zs-crumb-sep svg{width:12px;height:12px}" +
      ".zs-breadcrumbs [aria-current=\"page\"]{display:inline-flex;align-items:center;height:32px;max-width:46vw;overflow:hidden;padding:0 6px;font-weight:800;white-space:nowrap;text-overflow:ellipsis;color:transparent;background:linear-gradient(90deg,#71eed7,#9e70f7);-webkit-background-clip:text;background-clip:text;pointer-events:none}" +
      "@media(max-width:760px){.zs-breadcrumbs{padding-top:16px;margin-bottom:14px}.zs-breadcrumbs ol{font-size:12.5px}}" +
      "@media(prefers-reduced-motion:reduce){.zs-breadcrumbs a{transition:none}}";
    (document.head || document.documentElement).appendChild(style);
  }

  function scrollCrumbsToEnd() {
    var scroller = document.querySelector(".zs-breadcrumbs ol");
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }

  /* Köhnə statik breadcrumb-ləri (store.js zh-crumbs, sebetim sebet-crumbs)
     eyni pill-bar komponenti ilə əvəz etmək üçün silirik. */
  function removeStaleCrumbs() {
    var stale = document.querySelectorAll(".zh-crumbs,.sebet-crumbs");
    for (var i = 0; i < stale.length; i++) {
      if (stale[i].parentNode) stale[i].parentNode.removeChild(stale[i]);
    }
  }

  function mount() {
    var path = normalize(location.pathname);
    if (path === "/") return;
    if (document.querySelector(".zs-breadcrumbs")) { scrollCrumbsToEnd(); return; }
    removeStaleCrumbs();

    var main = document.querySelector("main");
    var header = document.querySelector("header.header, header");
    if (!main && !header) return;

    var chain = chainFor(path);
    if (!chain.length) return;

    /* Faza 7: hesab səhifəsində hash-tab üçüncü seqment olur (məs. #wallet → Balans Yüklə) */
    var TAB_LABELS = { wallet: "Balans Yüklə", orders: "Sifarişlərim", bonus: "Xallar", support: "Dəstək", settings: "Parametrlər", profile: "Profilim", history: "Balans Tarixçəsi", favorites: "Seçilmişlər", notifications: "Bildirişlər" };
    if (path === "/page/hesab" && location.hash) {
      var tabLabel = TAB_LABELS[location.hash.slice(1)];
      if (tabLabel) chain.push([tabLabel, "/page/hesab" + location.hash]);
    }

    injectStyle();

    var nav = document.createElement("nav");
    nav.className = "zs-breadcrumbs" + (main && main.classList.contains("zs-shop") ? " zs-breadcrumbs--shop" : "");
    nav.setAttribute("aria-label", "Breadcrumb");
    var wrap = document.createElement("div");
    wrap.className = "container";
    var ol = document.createElement("ol");

    // Dublikatın qarşısı: ardıcıl eyni ad/eyni keçid olan pillələr atılır
    var all = [["Ana səhifə", "/"]];
    chain.forEach(function (item) {
      var prev = all[all.length - 1];
      if (item[0] === prev[0]) return;
      if (normalize(item[1]) === normalize(prev[1])) return;
      all.push(item);
    });

    var HOME_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>';
    var CHEVRON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
    all.forEach(function (item, i) {
      var li = document.createElement("li");
      if (i > 0) {
        var sep = document.createElement("span");
        sep.className = "zs-crumb-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.innerHTML = CHEVRON;
        li.appendChild(sep);
      }
      if (i === all.length - 1) {
        var current = document.createElement("span");
        current.setAttribute("aria-current", "page");
        current.appendChild(document.createTextNode(item[0]));
        li.appendChild(current);
      } else {
        var a = document.createElement("a");
        a.href = item[1];
        if (i === 0) {
          var homeIcon = document.createElement("span");
          homeIcon.className = "zs-crumb-home";
          homeIcon.innerHTML = HOME_ICON;
          a.appendChild(homeIcon);
        }
        a.appendChild(document.createTextNode(item[0]));
        li.appendChild(a);
      }
      ol.appendChild(li);
    });
    // Sol xətt: bütün səhifələrdə ana səhifə konteyneri ilə eyni (1240px) — injectStyle-də sabitdir
    wrap.appendChild(ol);
    nav.appendChild(wrap);

    if (main && main.parentNode) main.parentNode.insertBefore(nav, main);
    else if (header && header.parentNode) header.parentNode.insertBefore(nav, header.nextSibling);

    requestAnimationFrame(scrollCrumbsToEnd);

    // Digər skriptlər (store.js) köhnə crumbs-u yenidən render etsə, onları sil
    // və ya zs breadcrumb silinsə, özünü bərpa etsin
    if (!window.__zsBreadcrumbsObserver && document.body) {
      window.__zsBreadcrumbsObserver = new MutationObserver(function () {
        if (document.querySelector(".zh-crumbs,.sebet-crumbs")) removeStaleCrumbs();
        if (document.querySelector(".zs-breadcrumbs")) return;
        if (document.querySelector("main,header")) mount();
      });
      window.__zsBreadcrumbsObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (!window.__zsBreadcrumbsHash && document.body) {
      window.__zsBreadcrumbsHash = true;
      window.addEventListener("hashchange", function () {
        var old = document.querySelector(".zs-breadcrumbs");
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var ld = document.querySelector('script[data-zs-breadcrumb-ld="1"]');
        if (ld && ld.parentNode) ld.parentNode.removeChild(ld);
        mount();
      });
    }

    try {
      if (document.querySelector('script[data-zs-breadcrumb-ld="1"]')) return;
      var ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: all.map(function (item, i) {
          var entry = { "@type": "ListItem", position: i + 1, name: item[0] };
          if (i < all.length - 1) entry.item = location.origin + item[1];
          return entry;
        })
      };
      var script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-zs-breadcrumb-ld", "1");
      script.textContent = JSON.stringify(ld);
      document.head.appendChild(script);
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
