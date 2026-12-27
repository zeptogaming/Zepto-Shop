/* Zepto Shop — Store (Xidmətlər & Məhsullar)
   Məlumat mənbəyi: /store.json. Dizayn: /store.css (.zh-* sinifləri). */
(function () {
  "use strict";

  var WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 .8C7.62.8.8 7.59.8 15.96c0 2.68.7 5.3 2.05 7.91L4.9 31l7.34-1.92A15.1 15.1 0 0 0 16 31.2c8.38 0 15.2-6.8 15.2-15.16C31.2 7.68 24.38.8 16 .8Zm0 27.6a12.4 12.4 0 0 1-6.34-1.84l-.45-.27-4.72 1.24 1.26-4.6-.3-.47a12.35 12.35 0 0 1-1.9-6.5C3.55 9.12 9.16 3.55 16.01 3.55c6.84 0 12.43 5.58 12.43 12.43 0 6.84-5.59 12.42-12.43 12.42Zm6.82-9.31c-.37-.19-2.2-1.09-2.54-1.22-.34-.12-.59-.19-.84.19-.25.37-.96 1.2-1.18 1.45-.22.25-.43.28-.8.09-.37-.18-1.58-.58-3-1.86-1.11-.99-1.85-2.22-2.07-2.6-.22-.37-.02-.57.17-.76.17-.17.37-.45.56-.67.19-.23.25-.38.37-.63.12-.25.06-.47-.03-.66-.09-.19-.84-2.05-1.15-2.8-.3-.73-.61-.63-.84-.64h-.72c-.25 0-.66.1-1 .47-.34.38-1.31 1.28-1.31 3.12s1.34 3.62 1.53 3.87c.19.25 2.64 4.03 5.7 5.65.9.39 1.6.62 2.15.79.9.29 1.72.25 2.37.15.72-.11 2.22-.91 2.53-1.79.31-.88.31-1.63.22-1.79-.09-.16-.34-.25-.71-.44Z"/></svg>';
  var ICON_SERVICE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z"/></svg>';
  var ICON_PRODUCT = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 8.2 12 3 3 8.2v7.6L12 21l9-5.2V8.2ZM12 5.2 18.8 9 12 12.8 5.2 9 12 5.2ZM5 10.8l6 3.4v5.1l-6-3.4v-5.1Zm14 0v5.1l-6 3.4v-5.1l6-3.4Z"/></svg>';

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(p) {
    return p == null ? "Qiymət soruşun" : (Number(p) / 100).toFixed(2) + " ₼";
  }
  function slugify(v) {
    return String(v == null ? "" : v).toLowerCase()
      .replace(/ə/g, "e").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  }
  function pkgSlugOf(pkg, idx) {
    var s = pkg && pkg.slug ? pkg.slug : slugify(pkg && pkg.name);
    return s || ("pkg-" + idx);
  }
  function minPrice(cat) {
    var prices = (cat.packages || []).map(function (p) { return p.price; }).filter(function (p) { return p != null; });
    return prices.length ? Math.min.apply(null, prices) : null;
  }
  function hasPrices(cat) {
    return (cat.packages || []).some(function (p) { return p.price != null; });
  }
  function sectionOf(data, slug) {
    var cat = data.categories[slug];
    return cat ? data.sections[cat.section] : null;
  }
  function detailHref(data, slug) {
    var sec = sectionOf(data, slug);
    return sec ? "/" + sec.base + "/" + slug : "#";
  }
  function waLink(data, message) {
    return "https://wa.me/" + esc(data.whatsapp) + "?text=" + encodeURIComponent(message);
  }

  function setupMenu() {
    var burger = document.getElementById("burger");
    var nav = document.getElementById("nav");
    if (!burger || !nav) return;
    function setMenu(open) {
      nav.classList.toggle("active", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Menyunu bağla" : "Menyunu aç");
    }
    setMenu(false);
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 768) setMenu(false); });
  }

  function showError(el, data) {
    el.innerHTML = '<div class="zh-empty"><h2>Məlumat yüklənmədi</h2><p>İnternet bağlantınızı yoxlayıb yenidən cəhd edin.</p>' +
      (data ? '<a class="zh-btn-balance" href="' + waLink(data, "Salam, Zepto Shop! Məlumat istəyirəm.") + '" target="_blank" rel="noopener">WhatsApp ilə yaz</a>' : "") + "</div>";
  }

  function trustStrip(data) {
    var items = [
      ["⚡", "Sürətli təhvil"],
      ["🔒", "Etibarlı xidmət"],
      ["💬", "7/24 dəstək"]
    ];
    var h = '<div class="zh-trust" aria-label="Üstünlüklər">';
    items.forEach(function (it) {
      h += '<span class="zh-trust-item"><span class="zh-trust-ico" aria-hidden="true">' + it[0] + '</span>' + esc(it[1]) + "</span>";
    });
    h += '<a class="zh-trust-item zh-trust-cta" href="' + waLink(data, "Salam, Zepto Shop! Sualım var.") + '" target="_blank" rel="noopener"><span class="zh-trust-ico" aria-hidden="true">💬</span>WhatsApp ilə yaz →</a></div>';
    return h;
  }

  function priceLine(cat) {
    var mp = minPrice(cat);
    return mp == null
      ? '<span class="zh-card-price zh-card-price--ask">Qiymət soruşun</span>'
      : '<span class="zh-card-price">dən ' + esc(fmt(mp)) + "</span>";
  }

  function renderHome(data) {
    var home = document.getElementById("zh-home");
    if (!home) return false;
    var h = '<section class="zh-store" aria-label="Xidmətlər və Məhsullar"><div class="container"><div class="zh-panels">';
    [["xidmetler", ICON_SERVICE, ""], ["mehsullar", ICON_PRODUCT, " zh-panel--products"]].forEach(function (cfg) {
      var sec = data.sections[cfg[0]];
      h += '<div class="zh-panel' + cfg[2] + '">';
      h += '<div class="zh-panel-head"><span class="zh-panel-badge">' + cfg[1] + '<h2 class="zh-panel-title">' + esc(sec.title) + "</h2></span></div>";
      h += '<p class="zh-panel-sub">' + esc(sec.subtitle) + '</p><div class="zh-cards">';
      sec.items.forEach(function (slug) {
        var cat = data.categories[slug];
        if (!cat) return;
        h += '<a class="zh-card" href="' + esc(detailHref(data, slug)) + '" aria-label="' + esc(cat.name) + '">' +
          '<img src="' + esc(cat.icon) + '" width="56" height="56" alt="" loading="lazy">' +
          '<span class="zh-card-name">' + esc(cat.name) + "</span>" + priceLine(cat) +
          '<span class="zh-card-arrow" aria-hidden="true">→</span></a>';
      });
      h += '</div><a class="zh-panel-more" href="' + esc(sec.list) + '/">Hamısına bax <span aria-hidden="true">→</span></a></div>';
    });
    h += "</div>" + trustStrip(data) + "</div></section>";
    home.innerHTML = h;
    return true;
  }

  function crumbs(parts) {
    return '<nav class="zh-crumbs" aria-label="Naviqasiya">' + parts.join('<i aria-hidden="true">/</i>') + "</nav>";
  }

  function renderList(data, secKey, el) {
    var sec = data.sections[secKey];
    if (!sec) { showError(el, data); return; }
    document.title = sec.heading + " | Zepto Shop";
    var totalPkgs = 0;
    var cards = "";
    sec.items.forEach(function (slug) {
      var cat = data.categories[slug];
      if (!cat) return;
      totalPkgs += (cat.packages || []).length;
      var mp = minPrice(cat);
      cards += '<a class="zh-cat" href="' + esc(detailHref(data, slug)) + '">' +
        '<div class="zh-cat-top"><img class="zh-cat-icon" src="' + esc(cat.icon) + '" width="60" height="60" alt="" loading="lazy"><div><div class="zh-cat-name">' + esc(cat.name) + '</div><div class="zh-cat-tag">' + esc(cat.tagline) + "</div></div></div>" +
        '<p class="zh-cat-desc">' + esc(cat.desc) + '</p><div class="zh-cat-foot">' +
        (mp == null
          ? '<span class="zh-cat-price zh-cat-price--ask">Qiymət soruşun</span>'
          : '<span class="zh-cat-price"><small>dən başlayaraq</small>' + esc(fmt(mp)) + "</span>") +
        '<span class="zh-cat-go">Ətraflı →</span></div></a>';
    });
    el.innerHTML =
      crumbs(['<a href="/">Ana səhifə</a>', "<b>" + esc(sec.heading) + "</b>"]) +
      '<div class="zh-hero"><span class="zh-eyebrow">' + esc(sec.eyebrow) + "</span>" +
      '<h1 class="zh-title">' + esc(sec.heading) + "</h1>" +
      '<p class="zh-lead">' + esc(sec.lead) + "</p>" +
      '<div class="zh-counts"><span class="zh-pill">' + sec.items.length + " kateqoriya</span>" +
      '<span class="zh-pill">' + totalPkgs + " paket</span>" +
      '<span class="zh-pill">Sürətli təhvil</span></div></div>' +
      '<div class="zh-cat-grid">' + cards + "</div>" +
      '<div class="zh-note">Qiyməti göstərilməyən xidmətlər üçün qiymət və mövcudluq <a href="' + waLink(data, "Salam, Zepto Shop! Qiymətləri soruşmaq istəyirəm.") + '" target="_blank" rel="noopener">WhatsApp</a> ilə təsdiqlənir.</div>' +
      trustStrip(data);
  }

  function pkgRow(base, catSlug, pkg, idx) {
    var pop = pkg.badge && /populyar|çox satılan/i.test(pkg.badge);
    var h = '<div class="zh-pkg' + (pop ? " zh-pkg--pop" : "") + '"><div class="zh-pkg-info"><div class="zh-pkg-name"><a class="zh-pkg-link" href="/' + esc(base) + "/" + esc(catSlug) + "/" + esc(pkgSlugOf(pkg, idx)) + '">' + esc(pkg.name) + "</a>";
    if (pkg.badge) {
      var hot = /kampaniya/i.test(pkg.badge) ? " zh-pkg-tag--hot" : "";
      h += '<span class="zh-pkg-tag' + hot + '">' + esc(pkg.badge) + "</span>";
    }
    h += "</div>";
    if (pkg.desc) h += '<div class="zh-pkg-desc">' + esc(pkg.desc) + "</div>";
    if (pkg.gift) h += '<div class="zh-pkg-gift">🎁 ' + esc(pkg.gift) + "</div>";
    if (pkg.price != null && pkg.old && pkg.old > pkg.price) {
      var disc = Math.round((1 - pkg.price / pkg.old) * 100);
      h += '<span class="zh-pkg-old">' + esc(fmt(pkg.old)) + '</span><span class="zh-pkg-disc">-' + disc + "%</span>";
    }
    h += pkg.price != null
      ? '<span class="zh-pkg-price">' + esc(fmt(pkg.price)) + "</span>"
      : '<span class="zh-pkg-price zh-pkg-price--ask">Qiymət soruşun</span>';
    h += '</div><a class="zh-pkg-buy" href="?sifaris=1&amp;pkg=' + idx + '" aria-label="' + esc(pkg.name) + ' sifarişi">Sifariş et</a></div>';
    return h;
  }

  function stepsBlock() {
    return '<div class="zh-steps">' +
      '<div class="zh-step"><b><i>1</i>Paketi seçin</b><p>İstədiyiniz paketi və qiyməti seçin.</p></div>' +
      '<div class="zh-step"><b><i>2</i>Məlumatları yazın</b><p>Tələb olunan ID və ya məlumatları qeyd edin.</p></div>' +
      '<div class="zh-step"><b><i>3</i>Sifarişi göndərin</b><p>Sifarişiniz WhatsApp ilə bizə çatdırılır, tezliklə təsdiqlənir.</p></div></div>';
  }

  function renderDetail(data, slug, el) {
    var cat = data.categories[slug];
    var sec = sectionOf(data, slug);
    if (!cat || !sec) { showError(el, data); return; }
    document.title = cat.name + " | Zepto Shop";
    var mp = minPrice(cat);
    var badges = '<span class="zh-badge">' + esc(sec.heading) + "</span>" +
      '<span class="zh-badge">' + (cat.packages || []).length + " paket</span>" +
      (mp != null ? '<span class="zh-badge">dən ' + esc(fmt(mp)) + "</span>" : '<span class="zh-badge">Qiymət WhatsApp ilə</span>');
    var groups = {};
    var order = [];
    (cat.packages || []).forEach(function (p, i) {
      var g = p.group || "";
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push({ p: p, i: i });
    });
    var pkgs = "";
    order.forEach(function (g) {
      if (g) pkgs += '<h3 class="zh-group-title">' + esc(g) + "</h3>";
      pkgs += '<div class="zh-pkg-grid">';
      groups[g].forEach(function (it) { pkgs += pkgRow(sec.base, slug, it.p, it.i); });
      pkgs += "</div>";
    });
    var note = cat.form === "topup"
      ? "Yükləmə sifariş təsdiqləndikdən sonra göstərdiyiniz hesaba edilir. ID məlumatınızı dəqiq yazmağınızı xahiş edirik."
      : "Sifariş WhatsApp ilə təsdiqlənir, məlumatlar təhlükəsiz şəkildə ötürülür.";
    var noteHtml = esc(note);
    if (cat.more) {
      noteHtml += ' <a href="' + esc(cat.more.href) + '">' + esc(cat.more.text) + "</a> səhifəsinə də baxa bilərsiniz.";
    }
    el.innerHTML =
      crumbs(['<a href="/">Ana səhifə</a>', '<a href="' + esc(sec.list) + '">' + esc(sec.heading) + "</a>", "<b>" + esc(cat.name) + "</b>"]) +
      '<div class="zh-cat-head"><img class="zh-cat-head-icon" src="' + esc(cat.icon) + '" width="86" height="86" alt="">' +
      '<div class="zh-cat-head-info"><h1>' + esc(cat.name) + "</h1><p>" + esc(cat.desc) + '</p><div class="zh-badges">' + badges + "</div></div></div>" +
      '<section class="zh-packages" aria-label="Paketlər"><div class="zh-sec-head"><div><h2>Paketlər və qiymətlər</h2><p>Paketi seçin, sifarişi tamamlayın.</p></div></div>' + pkgs + "</section>" +
      stepsBlock() +
      '<div class="zh-note">' + noteHtml + "</div>" +
      '<a class="zh-back" href="' + esc(sec.list) + '/">← ' + esc(sec.heading) + "</a>" +
      trustStrip(data);
  }

  function renderPackage(data, base, catSlug, pkgSlug, el) {
    var cat = data.categories[catSlug];
    var sec = sectionOf(data, catSlug);
    if (!cat || !sec || sec.base !== base) { showError(el, data); return; }
    var idx = -1, pkg = null;
    (cat.packages || []).forEach(function (p, i) {
      if (!pkg && pkgSlugOf(p, i) === pkgSlug) { idx = i; pkg = p; }
    });
    if (!pkg) { showError(el, data); return; }
    document.title = pkg.name + " — " + cat.name + " | Zepto Shop";
    var disc = pkg.old && pkg.price != null && pkg.old > pkg.price ? Math.round((1 - pkg.price / pkg.old) * 100) : 0;
    var inputLabel = pkg.input || cat.idLabel || "Məlumat";
    var rows = "";
    (cat.packages || []).forEach(function (p, i) {
      if (i !== idx) rows += pkgRow(sec.base, catSlug, p, i);
    });
    el.innerHTML =
      crumbs(['<a href="/">Ana səhifə</a>', '<a href="' + esc(sec.list) + '">' + esc(sec.heading) + "</a>", '<a href="/' + esc(sec.base) + "/" + esc(catSlug) + '">' + esc(cat.name) + "</a>", "<b>" + esc(pkg.name) + "</b>"]) +
      '<div class="zh-order-card zh-pkgd">' +
      '<div class="zh-order-cat"><img src="' + esc(cat.icon) + '" width="62" height="62" alt=""><div><h1>' + esc(pkg.name) + "</h1><span>" + esc(cat.name) + "</span></div></div>" +
      (pkg.desc ? '<p class="zh-pkg-desc zh-pkgd-desc">' + esc(pkg.desc) + "</p>" : "") +
      '<div class="zh-pkgd-price">' + (pkg.price != null
        ? "<b>" + esc(fmt(pkg.price)) + "</b>" + (disc ? "<s>" + esc(fmt(pkg.old)) + '</s><span class="zh-pkgd-disc">-' + disc + "%</span>" : "")
        : "<b>Qiymət soruşun</b>") + "</div>" +
      '<div class="zh-field"><label for="zh-pkg-target">' + esc(inputLabel) + ' <em>*</em></label><input id="zh-pkg-target" type="text" placeholder="' + esc(inputLabel) + '" autocomplete="off"><small data-err></small></div>' +
      '<div class="zh-pkgd-actions">' +
      '<a class="zh-btn-balance zh-pkgd-buy" href="?sifaris=1&amp;pkg=' + idx + '">İndi sifariş et</a>' +
      '<button type="button" class="zh-pkgd-cart" id="zh-pkgd-cart">Səbətə əlavə et</button></div>' +
      '<p class="zh-order-help">Sifariş təsdiqləndikdən sonra xidmət göstərdiyiniz məlumata tətbiq olunur. Sualınız varsa <a href="' + waLink(data, "Salam, Zepto Shop! " + cat.name + " — " + pkg.name + " barədə sualım var.") + '" target="_blank" rel="noopener">WhatsApp</a> ilə yazın.</p>' +
      "</div>" +
      (rows ? '<section class="zh-packages" aria-label="Digər paketlər"><div class="zh-sec-head"><div><h2>Digər paketlər</h2><p>' + esc(cat.name) + " paketlərindən digərləri.</p></div></div>" + '<div class="zh-pkg-grid">' + rows + "</div></section>" : "") +
      stepsBlock() +
      '<a class="zh-back" href="/' + esc(sec.base) + "/" + esc(catSlug) + '">← ' + esc(cat.name) + "</a>" +
      trustStrip(data);

    var targetInput = document.getElementById("zh-pkg-target");
    var errEl = document.querySelector("[data-err]");
    var cartBtn = document.getElementById("zh-pkgd-cart");
    if (targetInput) targetInput.addEventListener("input", function () {
      targetInput.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    });
    if (cartBtn) cartBtn.addEventListener("click", function () {
      if (!targetInput.value.trim()) {
        targetInput.setAttribute("aria-invalid", "true");
        targetInput.focus();
        if (errEl) errEl.textContent = "Zəhmət olmasa " + inputLabel + " yazın.";
        return;
      }
      if (window.ZSCart && pkg.price != null) {
        window.ZSCart.add({ key: catSlug + "/" + pkgSlugOf(pkg, idx), name: cat.name + " — " + pkg.name, price: pkg.price, qty: 1, target: targetInput.value.trim() });
        location.href = "/sebetim/";
      } else if (errEl) {
        errEl.textContent = "Bu paket üçün qiymət WhatsApp ilə təsdiqlənir.";
      }
    });
  }

  function renderOrder(data, slug, el) {
    var cat = data.categories[slug];
    var sec = sectionOf(data, slug);
    if (!cat || !sec) { showError(el, data); return; }
    document.title = "Sifariş: " + cat.name + " | Zepto Shop";
    var params = new URLSearchParams(location.search);
    var selIdx = parseInt(params.get("pkg"), 10);
    if (!(selIdx >= 0 && selIdx < (cat.packages || []).length)) selIdx = 0;

    var options = "";
    var lastGroup = null;
    (cat.packages || []).forEach(function (p, i) {
      if (p.group && p.group !== lastGroup) {
        if (lastGroup !== null) options += "</optgroup>";
        options += '<optgroup label="' + esc(p.group) + '">';
        lastGroup = p.group;
      }
      options += '<option value="' + i + '"' + (i === selIdx ? " selected" : "") + ">" + esc(p.name) + (p.price != null ? " — " + esc(fmt(p.price)) : "") + "</option>";
    });
    if (lastGroup !== null) options += "</optgroup>";

    var isTopup = cat.form === "topup";
    var idField = isTopup
      ? '<div class="zh-field"><label for="zh-id">' + esc(cat.idLabel || "ID") + ' <em>*</em></label><input id="zh-id" type="text" placeholder="' + esc(cat.idPlaceholder || "") + '" autocomplete="off"><small data-err></small></div>'
      : '<div class="zh-field"><label for="zh-id">Adınız</label><input id="zh-id" type="text" placeholder="Adınızı yazın" autocomplete="name"></div>';
    var noteLabel = cat.form === "topup" ? "Əlavə qeyd (istəyə bağlı)" : "Əlavə məlumat";

    el.innerHTML =
      crumbs(['<a href="/">Ana səhifə</a>', '<a href="' + esc(sec.list) + '">' + esc(sec.heading) + "</a>", '<a href="' + esc(detailHref(data, slug)) + '">' + esc(cat.name) + "</a>", "<b>Sifariş</b>"]) +
      '<div class="zh-order">' +
      '<form class="zh-order-card" id="zh-form" novalidate>' +
      '<div class="zh-order-cat"><img src="' + esc(cat.icon) + '" width="62" height="62" alt=""><div><h1>' + esc(cat.name) + "</h1><span>" + esc(cat.tagline) + "</span></div></div>" +
      '<div class="zh-field"><label for="zh-pkg">Paket <em>*</em></label><select id="zh-pkg">' + options + "</select></div>" +
      idField +
      '<div class="zh-field"><label for="zh-note">' + noteLabel + '</label><textarea id="zh-note" placeholder="İstəyə bağlı qeydinizi yazın"></textarea></div>' +
      "</form>" +
      '<section class="zh-order-card zh-summary" aria-label="Sifariş xülasəsi"><h2>Sifarişin xülasəsi</h2>' +
      '<div id="zh-summary-rows"></div><div id="zh-summary-total"></div>' +
      '<div class="zh-order-actions">' +
      '<a class="zh-btn-wa" id="zh-wa" href="#" target="_blank" rel="noopener">' + WA_ICON + "WhatsApp ilə sifariş et</a>" +
      '<a class="zh-btn-balance" href="/page/hesab/">Balansla ödə</a></div>' +
      '<p class="zh-order-help">Balansla ödəniş üçün <a href="/page/hesab/">hesabınıza</a> daxil olun. Sualınız varsa <a href="' + waLink(data, "Salam, Zepto Shop! Sualım var.") + '" target="_blank" rel="noopener">WhatsApp</a> ilə yazın.</p>' +
      "</section></div>" +
      stepsBlock() +
      '<a class="zh-back" href="' + esc(detailHref(data, slug)) + '">← ' + esc(cat.name) + "</a>";

    var pkgSel = document.getElementById("zh-pkg");
    var idInput = document.getElementById("zh-id");
    var noteInput = document.getElementById("zh-note");
    var errEl = document.querySelector("[data-err]");
    var waBtn = document.getElementById("zh-wa");

    function currentPkg() { return (cat.packages || [])[Number(pkgSel.value)] || (cat.packages || [])[0] || {}; }
    function renderSummary() {
      var p = currentPkg();
      var rows = document.getElementById("zh-summary-rows");
      var total = document.getElementById("zh-summary-total");
      rows.innerHTML =
        '<div class="zh-summary-row"><span>Kateqoriya</span><b>' + esc(cat.name) + "</b></div>" +
        '<div class="zh-summary-row"><span>Paket</span><b>' + esc(p.name || "—") + "</b></div>";
      total.innerHTML = p.price != null
        ? '<div class="zh-summary-total"><span>Ödəniləcək məbləğ</span><b>' + esc(fmt(p.price)) + "</b></div>"
        : '<div class="zh-summary-total"><span>Ödəniləcək məbləğ</span><b class="zh-ask">Qiymət WhatsApp ilə təsdiqlənəcək</b></div>';
    }
    function buildMessage() {
      var p = currentPkg();
      var lines = [
        "Salam, Zepto Shop-dan sifariş etmək istəyirəm.",
        "Kateqoriya: " + cat.name,
        "Paket: " + (p.name || ""),
        "Qiymət: " + (p.price != null ? fmt(p.price) : "soruşulacaq")
      ];
      if (idInput && idInput.value.trim()) lines.push((cat.idLabel || "Ad") + ": " + idInput.value.trim());
      if (noteInput && noteInput.value.trim()) lines.push("Qeyd: " + noteInput.value.trim());
      return lines.join("\n");
    }
    pkgSel.addEventListener("change", renderSummary);
    renderSummary();

    document.getElementById("zh-form").addEventListener("submit", function (e) { e.preventDefault(); });
    waBtn.addEventListener("click", function (e) {
      if (isTopup && idInput && !idInput.value.trim()) {
        e.preventDefault();
        idInput.setAttribute("aria-invalid", "true");
        idInput.focus();
        if (errEl) errEl.textContent = "Zəhmət olmasa " + (cat.idLabel || "ID") + " məlumatını yazın.";
        return;
      }
      waBtn.href = waLink(data, buildMessage());
    });
    if (idInput) idInput.addEventListener("input", function () {
      idInput.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    });
  }

  var DATA = null;
  var watching = false;
  function watchHome() {
    if (watching || !document.body) return;
    watching = true;
    var obs = new MutationObserver(function () {
      var h = document.getElementById("zh-home");
      if (h && !h.innerHTML && DATA) renderHome(DATA);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function route(data) {
    DATA = data;
    var app = document.getElementById("zh-app");
    var path = location.pathname.replace(/\/index\.html$/i, "/").replace(/\/$/, "") || "/";
    var parts = path.split("/").filter(Boolean);
    if (renderHome(data)) return;
    if (!app) return;
    if (parts.length === 3 && (parts[0] === "xidmet" || parts[0] === "mehsul")) {
      renderPackage(data, parts[0], parts[1], parts[2], app);
      return;
    }
    if (parts.length === 1 && (parts[0] === "xidmetler" || parts[0] === "mehsullar")) {
      renderList(data, parts[0], app);
      return;
    }
    if (parts.length === 2 && (parts[0] === "xidmet" || parts[0] === "mehsul")) {
      var params = new URLSearchParams(location.search);
      if (params.has("sifaris")) renderOrder(data, parts[1], app);
      else renderDetail(data, parts[1], app);
      return;
    }
    app.innerHTML = '<div class="zh-empty"><h2>Səhifə tapılmadı</h2><p>Bu ünvan mövcud deyil.</p><a class="zh-back" href="/">← Ana səhifə</a></div>';
  }

  /* Header: Məhsullar / Xidmətlər -> ana səhifədəki bölmələrə hamar keçid.
     Bölmə bu səhifədə varsa hamar sürüşmə, yoxdursa adi naviqasiya (/#...). */
  function setupSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#mehsullar"], a[href*="#xidmetler"]');
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var id = href.indexOf("#mehsullar") > -1 ? "mehsullar" : "xidmetler";
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var wrap = document.getElementById("oyunlar");
      if (wrap) wrap.classList.add("zh-visible");
      if (window.history && history.pushState) history.pushState(null, "", "#" + id);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      var nav = document.getElementById("nav");
      if (nav) nav.classList.remove("active");
      var burger = document.getElementById("burger");
      if (burger) {
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Menyunu aç");
      }
    });
  }

  function init() {
    setupMenu();
    setupSmoothAnchors();
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    var home = document.getElementById("zh-home");
    var app = document.getElementById("zh-app");
    var target = app || home;
    if (!target) return;
    fetch("/store.json", { cache: "default" })
      .then(function (r) { if (!r.ok) throw new Error("store.json " + r.status); return r.json(); })
      .then(function (data) { watchHome(); route(data); })
      .catch(function () {
        if (app) showError(app, null);
        else if (home) home.innerHTML = "";
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
