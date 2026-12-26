/* Zepto Shop — Səbət (Cart) sistemi
   Yaddaş: localStorage["zs-cart"] = {items:[{key,name,price(qəpik),qty,target}]}
   Header ikonu: .zs-header-tools (auth.js) və ya .header-inner-də qurar. */
(function () {
  "use strict";

  var KEY = "zs-cart";
  var CART_ICON = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/></svg>';

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '{"items":[]}');
      if (v && Array.isArray(v.items)) return v;
    } catch (e) {}
    return { items: [] };
  }
  function save(cart) {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
    updateBadge();
    window.dispatchEvent(new CustomEvent("zs:cart-changed"));
  }
  function getItems() { return load().items; }
  function count() {
    return getItems().reduce(function (s, i) { return s + (i.qty || 0); }, 0);
  }
  function add(item) {
    var cart = load();
    var found = null;
    cart.items.forEach(function (i) { if (i.key === item.key) found = i; });
    if (found) found.qty += item.qty || 1;
    else cart.items.push({
      key: item.key,
      name: item.name,
      price: item.price,
      qty: item.qty || 1,
      target: item.target || ""
    });
    save(cart);
    toast("Səbətə əlavə edildi");
  }
  function setQty(key, qty) {
    var cart = load();
    cart.items.forEach(function (i) { if (i.key === key) i.qty = qty; });
    cart.items = cart.items.filter(function (i) { return i.key !== key || qty > 0; });
    save(cart);
  }
  function removeItem(key) {
    var cart = load();
    cart.items = cart.items.filter(function (i) { return i.key !== key; });
    save(cart);
  }
  function setTarget(key, value) {
    var cart = load();
    cart.items.forEach(function (i) { if (i.key === key) i.target = value; });
    save(cart);
  }
  function clear() { save({ items: [] }); }

  var toastTimer = null;
  function toast(message) {
    var el = document.querySelector(".zs-cart-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "zs-cart-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = "🛒 " + message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function updateBadge() {
    var n = count();
    document.querySelectorAll(".zs-cart-badge").forEach(function (b) {
      var label = String(n);
      if (b.textContent !== label) b.textContent = label;
      b.hidden = n === 0;
    });
  }

  function createCartLink() {
    var a = document.createElement("a");
    a.className = "zs-cart-btn";
    a.href = "/sebetim/";
    a.setAttribute("aria-label", "Səbətim");
    a.innerHTML = CART_ICON + '<span class="zs-cart-badge" hidden>0</span>';
    return a;
  }

  var scheduled = false;
  function mountCartBtn() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      var existing = document.querySelector(".zs-cart-btn");
      var tools = document.querySelector(".zs-header-tools");
      if (tools) {
        if (!existing) tools.insertBefore(createCartLink(), tools.firstChild);
        else if (existing.parentElement !== tools) tools.insertBefore(existing, tools.firstChild);
      } else if (!existing) {
        var inner = document.querySelector("body > header.header .header-inner") || document.querySelector(".header-inner");
        if (inner) {
          var burger = inner.querySelector(".burger, #uc-burger, .zs-burger");
          inner.insertBefore(createCartLink(), burger || null);
        }
      }
      updateBadge();
    });
  }

  function watchHeader() {
    if (!document.body) return;
    var obs = new MutationObserver(mountCartBtn);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-add-cart]");
    if (!b) return;
    e.preventDefault();
    add({
      key: b.dataset.key || "",
      name: b.dataset.name || b.dataset.key || "",
      price: Math.round(parseFloat(b.dataset.price || "0") * 100),
      qty: 1
    });
  });

  window.addEventListener("storage", function (e) {
    if (e.key === KEY) updateBadge();
  });

  window.ZSCart = {
    get: getItems,
    add: add,
    setQty: setQty,
    remove: removeItem,
    setTarget: setTarget,
    clear: clear,
    count: count,
    toast: toast
  };

  function init() {
    mountCartBtn();
    watchHeader();
    document.dispatchEvent(new CustomEvent("zs:cart-ready"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
