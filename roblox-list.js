/* Zepto Shop — Roblox məhsul siyahısı: axtarış, sıralama, görünüş, səbət */
(function () {
  "use strict";
  var root = document.querySelector("[data-products]");
  if (!root) return;

  var rows = Array.prototype.slice.call(root.querySelectorAll(".roblox-product"));

  /* vatangame kart strukturu: şəkli media konteynerinə büker (hover zoom klip
     olunsun), arxa ambient glow elementi əlavə et, şəkil yüklənəndə is-lit ver */
  rows.forEach(function (row) {
    var img = row.querySelector(".roblox-product-img");
    if (img && !(img.parentElement && img.parentElement.classList.contains("roblox-product-media"))) {
      var media = document.createElement("span");
      media.className = "roblox-product-media";
      img.parentNode.insertBefore(media, img);
      media.appendChild(img);
    }
    var glow = document.createElement("span");
    glow.className = "roblox-product-glow";
    glow.setAttribute("aria-hidden", "true");
    if (img) {
      var src = img.getAttribute("src");
      if (src) glow.style.setProperty("--zs-glow-img", 'url("' + src + '")');
    }
    row.insertBefore(glow, row.firstChild);
    var lit = function () { row.classList.add("is-lit"); };
    if (!img || !img.getAttribute("src") || (img.complete && img.naturalWidth > 0)) lit();
    else img.addEventListener("load", lit, { once: true });
  });

  var search = document.querySelector(".roblox-search-input");
  var sortBtns = Array.prototype.slice.call(document.querySelectorAll("[data-sort]"));
  var viewBtns = Array.prototype.slice.call(document.querySelectorAll("[data-view]"));
  var countEl = document.querySelector("[data-count]");
  var emptyEl = document.querySelector("[data-empty]");
  var filterBtn = document.querySelector("[data-filter-btn]");

  var state = { query: "", sort: "asc", hideOut: false };

  /* vatangame.az ?sort=discount_sort davranışı: siyahı boşalmır, endirimli
     məhsullar əvvəl sıralanır (Epin: 1000, 2700, 3600, 4500, sonra qalanlar;
     Hesaba: Plus paketləri və 40 Robux əvvəl, sonra qalanlar). */
  var DISCOUNT_FIRST = [
    "Roblox Plus", "Plus 500", "Plus 1000", "Plus 2000", "40 Robux",
    "1000 Roblox", "2700 Roblox", "3600 Roblox", "4500 Roblox"
  ];

  function normalized(s) {
    return (s || "").toLocaleLowerCase("az");
  }

  function rowIndex(row) { return parseInt(row.dataset.index, 10) || 0; }
  function rowPrice(row) { return parseFloat(row.dataset.price) || 0; }
  function rowOld(row) { return parseFloat(row.dataset.old) || 0; }
  function rowNameText(row) {
    var n = row.querySelector(".roblox-product-name");
    return n ? n.textContent.trim() : "";
  }
  function discountPct(row) {
    var old = rowOld(row), price = rowPrice(row);
    return old > price && old > 0 ? (old - price) / old : 0;
  }
  function discountRank(row) {
    var i = DISCOUNT_FIRST.indexOf(rowNameText(row));
    return i === -1 ? DISCOUNT_FIRST.length : i;
  }

  function apply() {
    var sorted = rows.slice();
    if (state.sort === "featured") {
      sorted.sort(function (a, b) { return rowIndex(a) - rowIndex(b); });
    } else if (state.sort === "asc") {
      sorted.sort(function (a, b) { return rowPrice(a) - rowPrice(b) || rowIndex(a) - rowIndex(b); });
    } else if (state.sort === "desc") {
      sorted.sort(function (a, b) { return rowPrice(b) - rowPrice(a) || rowIndex(a) - rowIndex(b); });
    } else if (state.sort === "new") {
      sorted.sort(function (a, b) { return rowIndex(b) - rowIndex(a); });
    } else if (state.sort === "discount") {
      sorted.sort(function (a, b) {
        return discountRank(a) - discountRank(b) ||
          discountPct(b) - discountPct(a) ||
          (rowOld(b) - rowPrice(b)) - (rowOld(a) - rowPrice(a)) ||
          rowIndex(a) - rowIndex(b);
      });
    }

    sorted.forEach(function (row) { root.appendChild(row); });

    var q = normalized(state.query.trim());
    var visible = 0;
    sorted.forEach(function (row) {
      var show = true;
      if (q) {
        var info = row.querySelector(".roblox-product-info");
        var hay = normalized((info ? info.textContent : rowNameText(row)));
        if (hay.indexOf(q) === -1) show = false;
      }
      if (show && state.hideOut && row.classList.contains("is-out")) show = false;
      row.style.display = show ? "" : "none";
      if (show) {
        row.style.setProperty("--i", String(visible));
        visible++;
      }
    });
    if (countEl) countEl.textContent = String(visible);
    if (emptyEl) emptyEl.hidden = visible !== 0;
    /* Sətir giriş animasiyasını sıralama/görünüş dəyişəndə yenidən oynat */
    sorted.forEach(function (row) {
      if (row.style.display === "none") return;
      row.style.animation = "none";
      void row.offsetWidth;
      row.style.animation = "";
    });
  }

  if (search) {
    search.addEventListener("input", function () {
      state.query = search.value;
      apply();
    });
  }

  /* vatangame URL parametrləri: ?sort=discount_sort / price_asc / price_desc /
     featured_sort / newest_sort və ?view=grid|list — kliklədikcə URL yenilənir,
     səhifə yenilənəndə həmin seçim qayıdır. */
  var SORT_URL = { featured: "featured_sort", asc: "price_asc", desc: "price_desc", new: "newest_sort", discount: "discount_sort" };
  var SORT_FROM_URL = { featured_sort: "featured", price_asc: "asc", price_desc: "desc", newest_sort: "new", discount_sort: "discount", featured: "featured", asc: "asc", desc: "desc", new: "new", discount: "discount" };

  function syncUrl() {
    try {
      var p = new URLSearchParams(location.search);
      p.set("sort", SORT_URL[state.sort] || SORT_URL.asc);
      if (root.classList.contains("is-grid")) p.set("view", "grid");
      else p.set("view", "list");
      var url = location.pathname + "?" + p.toString();
      if (url !== location.pathname + location.search) history.replaceState(null, "", url);
    } catch (e) {}
  }

  function setSort(sort, btn) {
    state.sort = sort;
    sortBtns.forEach(function (b) { b.classList.toggle("is-on", b.dataset.sort === sort); });
    if (btn) btn.classList.add("is-on");
  }

  function setView(view) {
    viewBtns.forEach(function (b) { b.classList.toggle("is-on", b.dataset.view === view); });
    root.classList.toggle("is-grid", view === "grid");
    root.classList.toggle("is-list", view !== "grid");
  }

  sortBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSort(btn.dataset.sort || "featured", btn);
      apply();
      syncUrl();
    });
  });

  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setView(btn.dataset.view === "grid" ? "grid" : "list");
      apply();
      syncUrl();
    });
  });

  if (filterBtn) {
    filterBtn.addEventListener("click", function () {
      state.hideOut = !state.hideOut;
      filterBtn.classList.toggle("is-on", state.hideOut);
      filterBtn.setAttribute("aria-pressed", state.hideOut ? "true" : "false");
      apply();
    });
  }

  function addToCart(row, btn) {
    var valEl = row.querySelector(".roblox-qty-val");
    var qty = valEl ? parseInt(valEl.textContent, 10) || 1 : 1;
    var item = {
      key: btn.dataset.key || "",
      name: btn.dataset.name || "",
      price: Math.round(parseFloat(row.dataset.price || "0") * 100),
      qty: qty
    };
    if (window.ZSCart && window.ZSCart.add) {
      window.ZSCart.add(item);
    } else {
      try {
        var cart = JSON.parse(localStorage.getItem("zs-cart") || '{"items":[]}');
        var found = null;
        cart.items.forEach(function (i) { if (i.key === item.key) found = i; });
        if (found) found.qty += item.qty;
        else cart.items.push(item);
        localStorage.setItem("zs-cart", JSON.stringify(cart));
      } catch (e) {}
    }
  }

  root.addEventListener("click", function (e) {
    var target = e.target;
    if (!target.closest) return;

    var qtyBtn = target.closest("[data-qty]");
    if (qtyBtn) {
      var row = qtyBtn.closest(".roblox-product");
      var val = row && row.querySelector(".roblox-qty-val");
      if (val) {
        var n = (parseInt(val.textContent, 10) || 1) + (parseInt(qtyBtn.dataset.qty, 10) || 0);
        if (n < 1) n = 1;
        if (n > 999) n = 999;
        val.textContent = String(n);
      }
      return;
    }

    var addBtn = target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.closest(".roblox-product"), addBtn);
      return;
    }

    var buyBtn = target.closest("[data-buy]");
    if (buyBtn) {
      addToCart(buyBtn.closest(".roblox-product"), buyBtn);
      window.location.href = "/sebetim/";
    }
  });

  /* URL-dən başlanğıc sort/görünüş (məs. ?sort=discount_sort linki) */
  try {
    var params = new URLSearchParams(location.search);
    var urlSort = SORT_FROM_URL[params.get("sort") || ""];
    if (urlSort) setSort(urlSort);
    var urlView = params.get("view");
    if (urlView === "grid" || urlView === "list") setView(urlView);
    var urlQuery = params.get("q") || params.get("search");
    if (urlQuery && search) { search.value = urlQuery; state.query = urlQuery; }
  } catch (e) {}

  apply();
})();
