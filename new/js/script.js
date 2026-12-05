/* Sri Santhi Selection - online store. Plain JS, no backend, no libraries.
   All data comes from js/products.js (window.STORE). */
(function () {
  "use strict";

  /* ---------- tiny helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function inr(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  var params = new URLSearchParams(location.search);
  /* storage that survives blocked localStorage (private mode / sandboxed frames): falls back to window.name */
  var mem = {};
  try { if (/^ssmem:/.test(window.name)) mem = JSON.parse(window.name.slice(6)) || {}; } catch (e) { mem = {}; }
  function load(k, d) {
    try { var v = localStorage.getItem(k); if (v !== null) return JSON.parse(v) || d; } catch (e) { /* blocked */ }
    return mem[k] !== undefined && mem[k] !== null ? mem[k] : d;
  }
  function save(k, v) {
    mem[k] = v;
    try { if (!window.name || /^ssmem:/.test(window.name)) window.name = "ssmem:" + JSON.stringify(mem); } catch (e) { /* ignore */ }
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked or full */ }
  }
  var PREVIEW_DEMO = false; /* set true only in a hosted preview copy */
  var DEMO = params.get("demo") === "1" || ((PREVIEW_DEMO || load("ss_demo", 0) === 1) && params.get("demo") !== "0");
  if (params.get("demo") === "0") save("ss_demo", 0);
  if (DEMO && params.get("demo") === "1") save("ss_demo", 1);
  var SUF = DEMO ? "_demo" : "";
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var S;

  function disc(p) { return p.price != null && p.mrp != null && p.mrp > p.price ? Math.round((p.mrp - p.price) / p.mrp * 100) : 0; }
  function wa(text) { return "https://wa.me/" + S.shop.whatsapp + "?text=" + encodeURIComponent(text); }
  function byId(id) { return S.products.filter(function (p) { return p.id === id; })[0]; }
  function typeLabel(t) { return S.types[t] || t; }
  function group(slug) { return S.menu.filter(function (m) { return m.slug === slug; })[0]; }
  function inGroup(p, g) {
    if (g.flag === "new") return !!p.newArrival;
    if (g.flag === "sale") return disc(p) > 0 || !!p.sale;
    return (g.types || []).indexOf(p.type) > -1;
  }
  function productsOf(g) { return S.products.filter(function (p) { return inGroup(p, g); }); }
  var HUES = [345, 330, 20, 300, 355, 10, 320, 340, 25];
  function hueOf(str) { var n = 0; for (var i = 0; i < str.length; i++) n += str.charCodeAt(i); return HUES[n % HUES.length]; }

  var I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.400-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4.2A8 8 0 1 1 8.400 18.800L4 20z"/><path d="M9 9c.3 2.500 2.500 5 6 6l1.200-1.300-2-1-1 .8c-.9-.4-1.700-1.200-2.100-2.100l.8-1-1-2L9 9z"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/></svg>'
  };

  /* ---------- storage: cart + wishlist ---------- */
  var CK = "ss_cart_v2" + SUF, WK = "ss_wish_v2" + SUF;
  var Cart = {
    get: function () { return load(CK, []); },
    set: function (a) { save(CK, a); counts(); },
    add: function (id, size, colour, qty) {
      var a = Cart.get(), k = a.filter(function (l) { return l.id === id && l.size === (size || "") && l.colour === (colour || ""); })[0];
      if (k) k.qty += qty || 1; else a.push({ id: id, size: size || "", colour: colour || "", qty: qty || 1 });
      Cart.set(a);
    },
    count: function () { return Cart.get().reduce(function (n, l) { return n + l.qty; }, 0); }
  };
  var Wish = {
    get: function () { return load(WK, []); },
    has: function (id) { return Wish.get().indexOf(id) > -1; },
    toggle: function (id) {
      var a = Wish.get(), i = a.indexOf(id);
      if (i > -1) a.splice(i, 1); else a.push(id);
      save(WK, a); counts(); return i === -1;
    }
  };
  function counts() {
    var c = Cart.count(), w = Wish.get().length;
    $$("[data-cart-count]").forEach(function (e) { e.textContent = c; e.hidden = !c; });
    $$("[data-wish-count]").forEach(function (e) { e.textContent = w; e.hidden = !w; });
  }

  /* ---------- placeholders, cards ---------- */
  function tile(name, label, hue) {
    return '<div class="ph" role="img" aria-label="Placeholder: ' + esc(label) + '" style="--h:' + hue + '"><b>' + esc(name) + '</b><span>[ADD: ' + esc(label) + ']</span></div>';
  }
  function img(p, i, lazy) {
    var s = p.images && p.images[i];
    if (s) return '<img src="' + esc(s) + '" alt="' + esc(p.name) + '"' + (lazy ? ' loading="lazy"' : "") + ' decoding="async">';
    return tile(p.name, "photo " + (i + 1), hueOf(p.type));
  }
  function priceHtml(p) {
    if (p.price == null) return '<p class="price ask">Ask price on WhatsApp</p>';
    var d = disc(p);
    return '<p class="price"><b>' + inr(p.price) + "</b>" + (d ? " <s>" + inr(p.mrp) + "</s> <em>" + d + "% off</em>" : "") + "</p>";
  }
  function card(p) {
    var w = Wish.has(p.id), url = "product.html?id=" + encodeURIComponent(p.id);
    return '<article class="card"><a class="cimg" href="' + url + '" tabindex="-1" aria-hidden="true">' + img(p, 0, true) + (p.newArrival ? '<span class="badge">New</span>' : "") + "</a>" +
      '<button class="heart' + (w ? " on" : "") + '" data-wish="' + esc(p.id) + '" aria-pressed="' + w + '" aria-label="Wishlist: ' + esc(p.name) + '">' + I.heart + "</button>" +
      '<div class="cbody">' + (p.brand ? '<p class="brand">' + esc(p.brand) + "</p>" : "") + '<h3><a href="' + url + '">' + esc(p.name) + "</a></h3>" + priceHtml(p) + "</div></article>";
  }
  function grid(list) { return '<div class="pgrid">' + list.map(card).join("") + "</div>"; }

  /* ---------- toast + modal ---------- */
  function toast(html) {
    var t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  var lastFocus;
  function modal(html, cls) {
    closeModal();
    var m = document.createElement("div"); m.className = "mwrap";
    m.innerHTML = '<div class="modal ' + (cls || "") + '" role="dialog" aria-modal="true">' + html + "</div>";
    m.addEventListener("click", function (e) { if (e.target === m) closeModal(); });
    lastFocus = document.activeElement; document.body.appendChild(m); document.body.classList.add("lock");
    var f = $("button,a[href],input", m); if (f) f.focus();
    return m;
  }
  function closeModal() {
    var m = $(".mwrap"); if (m) { m.remove(); document.body.classList.remove("lock"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  }
  function sizeGuide() {
    var c = S.sizeChart, body;
    if (c && c.rows && c.rows.length) {
      body = '<div class="tscroll"><table class="stable"><thead><tr>' + c.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        c.rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      if (S.demo) body = '<p class="demo-note">SAMPLE chart, numbers are placeholders.</p>' + body;
    } else body = '<div class="placeholder">[ADD: your size chart in js/products.js → sizeChart]</div>';
    modal('<div class="mhead"><h2>Size Guide</h2><button class="x" data-close aria-label="Close">×</button></div><div class="mbody">' + body +
      '<p class="muted">Not sure of your size? We are happy to help.</p><a class="btn wa" target="_blank" rel="noopener" href="' + wa("Hello " + S.shop.name + ", I need help choosing my size.") + '">' + I.wa + " Ask for size help</a></div>");
  }

  /* ---------- header / footer ---------- */
  function logoHtml() {
    return S.shop.logo ? '<img src="' + esc(S.shop.logo) + '" alt="' + esc(S.shop.name) + '" height="40">' : '<span class="wordmark">' + esc(S.shop.name) + "</span>";
  }
  function header() {
    var cats = S.menu.map(function (m) { return '<a href="category.html?c=' + m.slug + '"' + (m.flag === "sale" ? ' class="sale"' : "") + ">" + esc(m.label) + "</a>"; }).join("");
    $("#hdr").innerHTML =
      (DEMO ? '<div class="demo-bar">SAMPLE DATA preview. Names, prices and brands are fake. <a href="?demo=0">Turn off</a></div>' : "") +
      '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="strip"><div class="wrap"><a href="help.html?p=store">Our Store</a><a href="help.html?p=track">Track Order</a><a href="help.html?p=contact">Contact Us</a></div></div>' +
      '<header class="hdr"><div class="wrap hrow">' +
      '<button class="ibtn burger" data-menu aria-label="Open menu">' + I.menu + "</button>" +
      '<a class="logo" href="index.html" aria-label="' + esc(S.shop.name) + ' home">' + logoHtml() + "</a>" +
      '<form class="search" action="category.html" role="search"><label class="sr" for="q">Search products</label><input id="q" name="q" type="search" placeholder="Search nighties, bras, panties..." autocomplete="off" value="' + esc(params.get("q") || "") + '"><button aria-label="Search">' + I.search + "</button></form>" +
      '<button class="pill sg" data-sizeguide>' + I.ruler + "<span>Size Guide</span></button>" +
      '<a class="ibtn" href="wishlist.html" aria-label="Wishlist">' + I.heart + '<i class="cnt" data-wish-count hidden>0</i></a>' +
      '<a class="ibtn" href="cart.html" aria-label="Cart">' + I.bag + '<i class="cnt" data-cart-count hidden>0</i></a>' +
      '<button class="ibtn acct" data-account aria-label="Account">' + I.user + "</button>" +
      '</div><nav class="cats" aria-label="Categories"><div class="wrap">' + cats + "</div></nav></header>" +
      '<div class="drawer-wrap" hidden><div class="dback" data-menu-close></div><aside class="drawer" aria-label="Menu"><div class="dhead"><b>' + esc(S.shop.name) + '</b><button class="x" data-menu-close aria-label="Close menu">×</button></div><nav>' + cats +
      '<hr><a href="help.html?p=store">Our Store</a><a href="help.html?p=track">Track Order</a><a href="help.html?p=contact">Contact Us</a><button class="linkbtn" data-sizeguide>Size Guide</button></nav></aside></div>';
  }
  function footer() {
    var tops = S.menu.filter(function (m) { return !m.flag; }).slice(0, 7).map(function (m) { return '<li><a href="category.html?c=' + m.slug + '">' + esc(m.label) + "</a></li>"; }).join("");
    $("#ftr").innerHTML =
      '<footer class="ftr"><div class="wrap fgrid"><div><h4>Top Categories</h4><ul>' + tops + "</ul></div>" +
      '<div><h4>Help</h4><ul><li><a href="help.html?p=contact">Contact</a></li><li><a href="help.html?p=shipping">Shipping</a></li><li><a href="help.html?p=returns">Returns</a></li><li><a href="help.html?p=privacy">Privacy</a></li><li><a href="help.html?p=terms">Terms</a></li></ul></div>' +
      "<div><h4>Visit Us</h4><address>" + S.shop.addressLines.map(esc).join("<br>") + '</address><p><a href="' + esc(S.shop.mapsUrl) + '" target="_blank" rel="noopener">Get directions</a></p>' +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + wa(S.shop.name + ": hello, I would like to know about your products.") + '">' + I.wa + " WhatsApp " + esc(S.shop.phoneDisplay) + "</a></div></div>" +
      '<div class="wrap fbot">© ' + new Date().getFullYear() + " " + esc(S.shop.name) + ", Rajahmundry</div></footer>";
  }

  /* ---------- HOME ---------- */
  function homePage() {
    var m = $("#main"), B = S.banners || [];
    var slides = B.map(function (b, i) {
      var bg = b.image ? 'background-image:url(\'' + esc(b.image) + '\')' : "--h:" + HUES[i % HUES.length];
      return '<div class="slide' + (b.image ? " has-img" : "") + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + B.length + '" style="' + bg + '"' + (i ? ' aria-hidden="true"' : "") + ">" +
        '<div class="wrap sin"><div class="stext"><h2>' + esc(b.title) + "</h2><p>" + esc(b.sub) + '</p><a class="btn gold" href="' + esc(b.href) + '"' + (i ? ' tabindex="-1"' : "") + ">" + esc(b.cta || "Shop Now") + "</a></div>" +
        (b.image ? "" : '<span class="sph">[ADD: ' + esc(b.imageLabel || "banner photo") + "]</span>") + "</div></div>";
    }).join("");
    var dots = B.map(function (_, i) { return '<button class="dot' + (i ? "" : " on") + '" data-slide="' + i + '" aria-label="Go to slide ' + (i + 1) + '"></button>'; }).join("");
    var cats = S.menu.map(function (g, i) {
      var list = productsOf(g); if (g.flag && !list.length) return "";
      var first = list.filter(function (p) { return p.images && p.images[0]; })[0];
      return '<a class="ccard" href="category.html?c=' + g.slug + '"><div class="cimg2">' + (g.image ? '<img src="' + esc(g.image) + '" alt="" loading="lazy" decoding="async">' : first ? '<img src="' + esc(first.images[0]) + '" alt="" loading="lazy" decoding="async">' : tile(g.label, "category photo", HUES[i % HUES.length])) +
        '</div><div class="cinfo"><h3>' + esc(g.label) + "</h3><p>" + esc(g.offer || g.blurb) + "</p></div></a>";
    }).join("");
    var bestAny = S.products.some(function (p) { return p.bestseller; });
    var pool = bestAny ? S.products.filter(function (p) { return p.bestseller; }) : S.products;
    var tabGroups = S.menu.filter(function (g) { return !g.flag && pool.some(function (p) { return inGroup(p, g); }); });
    var tabs = '<button class="tab" aria-pressed="true" data-bt="">All</button>' + tabGroups.map(function (g) { return '<button class="tab" aria-pressed="false" data-bt="' + g.slug + '">' + esc(g.label) + "</button>"; }).join("");
    var brands = (S.brandOffers || []).length ?
      S.brandOffers.map(function (b) { return '<a class="bcard" href="' + esc(b.href || "#") + '">' + (b.image ? '<img src="' + esc(b.image) + '" alt="" loading="lazy" decoding="async">' : "") + "<b>" + esc(b.brand) + "</b><span>" + esc(b.offer) + "</span></a>"; }).join("") :
      '<div class="placeholder">[ADD: the brands you actually stock and any real offer, in js/products.js → brandOffers]</div>';
    m.innerHTML =
      '<h1 class="sr">' + esc(S.shop.name) + " online store</h1>" +
      '<section class="hero" aria-roledescription="carousel" aria-label="Featured banners"><div class="track" id="track">' + slides + "</div>" +
      '<button class="harr l" data-hero="-1" aria-label="Previous slide">' + I.left + '</button><button class="harr r" data-hero="1" aria-label="Next slide">' + I.right + "</button>" +
      '<div class="hctl"><div class="dots">' + dots + '</div><button class="hpause" id="hpause" aria-label="Pause slideshow">' + I.pause + "</button></div></section>" +
      '<section class="sec"><div class="wrap"><div class="shead"><h2>Shop by Category</h2></div><div class="car" id="car">' + cats + "</div></div></section>" +
      '<section class="sec alt"><div class="wrap"><div class="shead"><h2>' + (bestAny ? "Bestsellers" : "Our Collection") + '</h2><a class="more" id="viewall" href="category.html">View All</a></div>' +
      '<div class="tabs" id="btabs">' + tabs + '</div><div id="bgrid"></div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="shead"><h2>Brand Offers</h2></div><div class="bgrid2">' + brands + "</div></div></section>" +
      '<section class="sec alt"><div class="wrap visit"><div><h2>Visit our store</h2><p>' + S.shop.addressLines.map(esc).join(", ") + '</p><p class="muted">' +
      S.shop.hours.map(function (h) { return esc(h.label) + ": " + esc(h.time); }).join(" · ") + '</p></div><a class="btn" href="help.html?p=store">Store details</a></div></section>';

    /* bestseller tabs */
    function showBest(slug) {
      var g = slug ? group(slug) : null;
      var list = pool.filter(function (p) { return !g || inGroup(p, g); }).slice(0, 8);
      $("#bgrid").innerHTML = grid(list);
      $("#viewall").href = "category.html" + (g ? "?c=" + g.slug : "");
    }
    showBest("");
    $("#btabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-bt]"); if (!b) return;
      $$(".tab", $("#btabs")).forEach(function (t) { t.setAttribute("aria-pressed", t === b); });
      showBest(b.dataset.bt);
    });

    /* hero slider */
    var cur = 0, timer = null, paused = reduceMotion, track = $("#track"), sl = $$(".slide", track), dotEls = $$(".dot");
    function go(i) {
      cur = (i + sl.length) % sl.length; track.style.transform = "translateX(-" + cur * 100 + "%)";
      sl.forEach(function (s, k) { s.setAttribute("aria-hidden", k !== cur); $$("a", s).forEach(function (a) { a.tabIndex = k === cur ? 0 : -1; }); });
      dotEls.forEach(function (d, k) { d.classList.toggle("on", k === cur); });
    }
    function tick() { clearInterval(timer); if (!paused && sl.length > 1) timer = setInterval(function () { go(cur + 1); }, 5000); }
    function setPaused(v) { paused = v; $("#hpause").innerHTML = v ? I.play : I.pause; $("#hpause").setAttribute("aria-label", v ? "Play slideshow" : "Pause slideshow"); tick(); }
    $(".hero").addEventListener("click", function (e) {
      var a = e.target.closest("[data-hero]"), d = e.target.closest("[data-slide]");
      if (a) { go(cur + +a.dataset.hero); tick(); }
      if (d) { go(+d.dataset.slide); tick(); }
      if (e.target.closest("#hpause")) setPaused(!paused);
    });
    var x0 = null;
    track.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); tick(); } x0 = null; }, { passive: true });
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearInterval(timer); else tick(); });
    if (sl.length < 2) { $$(".harr,.dots", $(".hero")).forEach(function (e) { e.hidden = true; }); }
    setPaused(paused);
  }

  /* ---------- CATEGORY ---------- */
  var FACETS = [
    { k: "style", l: "Style", v: function (p) { return [p.style]; } },
    { k: "size", l: "Size", v: function (p) { return (p.sizes || []).map(function (s) { return s.label; }); } },
    { k: "brand", l: "Brand", v: function (p) { return [p.brand]; } },
    { k: "price", l: "Price", v: function (p) { if (p.price == null) return []; var b = S.priceBands.filter(function (b) { return p.price >= b.min && p.price <= b.max; })[0]; return b ? [b.label] : []; } },
    { k: "discount", l: "Discount", v: function (p) { var d = disc(p); return S.discountSteps.filter(function (s) { return d >= s; }).map(function (s) { return s + "% and above"; }); } },
    { k: "colour", l: "Colour", v: function (p) { return (p.colours || []).map(function (c) { return c.name; }); } },
    { k: "fabric", l: "Fabric", v: function (p) { return [p.fabric]; } },
    { k: "length", l: "Length", v: function (p) { return [p.length]; } },
    { k: "neck", l: "Neck", v: function (p) { return [p.neck]; } }
  ];
  function fvals(f, p) { return f.v(p).filter(Boolean); }
  function matches(p, sel) {
    return FACETS.every(function (f) { var s = sel[f.k]; if (!s || !s.length) return true; return fvals(f, p).some(function (v) { return s.indexOf(v) > -1; }); });
  }
  function facetOptions(f, list) {
    var map = {}, order = [];
    list.forEach(function (p) { fvals(f, p).forEach(function (v) { if (!map[v]) { map[v] = { v: v, n: 0, p: p }; order.push(v); } map[v].n++; }); });
    if (f.k === "price") order = S.priceBands.map(function (b) { return b.label; }).filter(function (l) { return map[l]; });
    else if (f.k === "discount") order = S.discountSteps.map(function (s) { return s + "% and above"; }).filter(function (l) { return map[l]; });
    else if (f.k !== "size") order.sort();
    return order.map(function (v) { return map[v]; });
  }
  function emptySel() { var o = {}; FACETS.forEach(function (f) { o[f.k] = []; }); return o; }

  function categoryPage() {
    var m = $("#main"), slug = params.get("c"), q = (params.get("q") || "").trim(), brandQ = params.get("brand");
    var g = slug ? group(slug) : null;
    var base = S.products.slice(), title = "All Products", blurb = "Browse everything we stock.";
    if (g) { base = productsOf(g); title = g.label; blurb = g.blurb; }
    if (q) {
      var ql = q.toLowerCase();
      base = base.filter(function (p) { return (p.name + " " + p.brand + " " + typeLabel(p.type) + " " + (p.description || "")).toLowerCase().indexOf(ql) > -1; });
      title = 'Results for "' + q + '"'; blurb = "Products matching your search.";
    }
    if (brandQ) { base = base.filter(function (p) { return p.brand === brandQ; }); title = brandQ; blurb = "Products from this brand."; }
    var typeList = g && g.types ? g.types : Object.keys(S.types);
    var chipsT = typeList.filter(function (t) { return base.some(function (p) { return p.type === t; }); });
    var state = { type: params.get("t") || "", sort: params.get("s") || "best", sel: emptySel() };
    if (state.type && chipsT.indexOf(state.type) < 0) state.type = "";

    m.innerHTML =
      '<div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span>' + (g || q || brandQ ? '<span aria-current="page">' + esc(g ? g.label : title) + "</span>" : '<span aria-current="page">All Products</span>') + "</nav>" +
      '<div class="chead"><h1>' + esc(title) + '</h1><p class="desc"><span>' + esc(blurb) + '</span> <span id="more" hidden>Ask us about sizes, colours and availability on WhatsApp, or visit our shop on Kandakam Road, opposite Durgamma Temple, Rajahmundry.</span> <button class="linkbtn" id="moreBtn" aria-expanded="false">Show More</button></p></div>' +
      (chipsT.length > 1 ? '<div class="chips" id="chips"></div>' : "") +
      '<div class="tbar"><button class="pill" id="fbtn">' + I.filter + ' Filters <i class="cnt in" id="fcount" hidden>0</i></button><span class="pcount" id="pcount" aria-live="polite"></span>' +
      '<label class="sort"><span class="sr">Sort by</span><select id="sort"><option value="best">Best Sellers</option><option value="new">New</option><option value="asc">Price: Low to High</option><option value="desc">Price: High to Low</option></select></label></div>' +
      '<div id="plist"></div></div>';
    $("#sort").value = state.sort;

    function scoped() { return base.filter(function (p) { return !state.type || p.type === state.type; }); }
    function selCount() { return FACETS.reduce(function (n, f) { return n + state.sel[f.k].length; }, 0); }
    function sortList(list) {
      var a = list.slice();
      if (state.sort === "new") a.sort(function (x, y) { return (y.newArrival ? 1 : 0) - (x.newArrival ? 1 : 0); });
      else if (state.sort === "asc" || state.sort === "desc") {
        var dir = state.sort === "asc" ? 1 : -1;
        a.sort(function (x, y) { if (x.price == null) return 1; if (y.price == null) return -1; return (x.price - y.price) * dir; });
      } else a.sort(function (x, y) { return (y.bestseller ? 1 : 0) - (x.bestseller ? 1 : 0); });
      return a;
    }
    function chips() {
      var c = $("#chips"); if (!c) return;
      c.innerHTML = '<button class="chip" aria-pressed="' + !state.type + '" data-t="">All</button>' + chipsT.map(function (t) { return '<button class="chip" aria-pressed="' + (state.type === t) + '" data-t="' + t + '">' + esc(typeLabel(t)) + "</button>"; }).join("");
    }
    function render() {
      var list = sortList(scoped().filter(function (p) { return matches(p, state.sel); }));
      var n = selCount(); $("#fcount").textContent = n; $("#fcount").hidden = !n;
      $("#pcount").textContent = list.length + (list.length === 1 ? " product" : " products");
      var out;
      if (list.length) out = grid(list);
      else if (n) out = '<div class="empty"><p>No products match these filters.</p><button class="btn" id="clr">Clear Filters</button></div>';
      else out = '<div class="empty"><p>' + (g && !base.length ? "No products listed here yet." : "Nothing found.") + '</p><a class="btn wa" target="_blank" rel="noopener" href="' + wa("Hello " + S.shop.name + ", do you have " + (g ? g.label.toLowerCase() : q || "this") + "?") + '">' + I.wa + " Ask us on WhatsApp</a></div>";
      $("#plist").innerHTML = out; chips();
    }
    $("#moreBtn").addEventListener("click", function () { var h = $("#more").hidden; $("#more").hidden = !h; this.textContent = h ? "Show Less" : "Show More"; this.setAttribute("aria-expanded", h); });
    $("#sort").addEventListener("change", function () { state.sort = this.value; render(); });
    m.addEventListener("click", function (e) {
      var c = e.target.closest("[data-t]"); if (c) { state.type = c.dataset.t; render(); }
      if (e.target.closest("#clr")) { state.sel = emptySel(); render(); }
    });

    /* filter popup */
    $("#fbtn").addEventListener("click", function () {
      var pend = JSON.parse(JSON.stringify(state.sel)), active = "style", pool = scoped();
      var mm = modal('<div class="mhead"><h2>Filters</h2><button class="x" data-close aria-label="Close filters">×</button></div><div class="fbody"><div class="ftabs" role="tablist" aria-label="Filter by"></div><div class="fopts"></div></div>' +
        '<div class="mfoot"><button class="btn line" data-clear>Clear Filters</button><button class="btn line" data-close>Close</button><button class="btn" data-apply>Apply</button></div>', "fmodal");
      function tabs() {
        $(".ftabs", mm).innerHTML = FACETS.map(function (f) {
          var n = pend[f.k].length;
          return '<button role="tab" aria-selected="' + (f.k === active) + '" data-f="' + f.k + '">' + f.l + (n ? ' <i class="cnt in">' + n + "</i>" : "") + "</button>";
        }).join("");
      }
      function opts() {
        var f = FACETS.filter(function (x) { return x.k === active; })[0], list = facetOptions(f, pool), box = $(".fopts", mm);
        if (!list.length) { box.innerHTML = '<p class="muted">No ' + f.l.toLowerCase() + " options yet. Add " + f.l.toLowerCase() + " details to your products in js/products.js.</p>"; return; }
        box.innerHTML = list.map(function (o) {
          var th = "";
          if (f.k === "colour") { var col = (o.p.colours || []).filter(function (c) { return c.name === o.v; })[0]; th = '<span class="th sw" style="background:' + esc(col ? col.hex : "#ccc") + '"></span>'; }
          else if (["style", "fabric", "length", "neck", "brand"].indexOf(f.k) > -1) th = '<span class="th">' + (o.p.images && o.p.images[0] ? '<img src="' + esc(o.p.images[0]) + '" alt="" loading="lazy">' : '<i style="--h:' + hueOf(o.v) + '"></i>') + "</span>";
          return '<label class="opt"><input type="checkbox" value="' + esc(o.v) + '"' + (pend[f.k].indexOf(o.v) > -1 ? " checked" : "") + ">" + th + '<span class="nm">' + esc(o.v) + '</span><span class="ct">(' + o.n + ")</span></label>";
        }).join("");
      }
      tabs(); opts();
      mm.addEventListener("click", function (e) {
        var t = e.target.closest("[data-f]");
        if (t) { active = t.dataset.f; tabs(); opts(); }
        if (e.target.closest("[data-clear]")) { pend = emptySel(); tabs(); opts(); }
        if (e.target.closest("[data-apply]")) { state.sel = pend; closeModal(); render(); }
      });
      mm.addEventListener("change", function (e) {
        if (e.target.type !== "checkbox") return;
        var arr = pend[active], v = e.target.value, i = arr.indexOf(v);
        if (e.target.checked && i < 0) arr.push(v); else if (!e.target.checked && i > -1) arr.splice(i, 1);
        tabs();
      });
    });
    render();
  }

  /* ---------- PRODUCT ---------- */
  function productPage() {
    var m = $("#main"), p = byId(params.get("id"));
    if (!p) { m.innerHTML = '<div class="wrap empty"><h1>Product not found</h1><a class="btn" href="category.html">Browse all products</a></div>'; return; }
    document.title = p.name + " | " + S.shop.name;
    var sel = { size: "", colour: p.colours && p.colours[0] ? p.colours[0].name : "" };
    var n = Math.max(p.images.length, 3), slides = "", thumbs = "";
    for (var i = 0; i < n; i++) {
      slides += '<div class="gslide">' + (p.images[i] ? '<img src="' + esc(p.images[i]) + '" alt="' + esc(p.name) + ", photo " + (i + 1) + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async">' : tile(p.name, "photo " + (i + 1), hueOf(p.type))) + "</div>";
      thumbs += '<button class="gth' + (i ? "" : " on") + '" data-g="' + i + '" aria-label="Photo ' + (i + 1) + '">' + (p.images[i] ? '<img src="' + esc(p.images[i]) + '" alt="" loading="lazy">' : "<i style=\"--h:" + hueOf(p.type) + '"></i>') + "</button>";
    }
    var d = disc(p), feat = (p.features || []).map(function (f, k) { return '<button class="chip" data-feat="' + k + '" aria-pressed="false">' + esc(f) + "</button>"; }).join("");
    var cols = (p.colours || []).map(function (c, k) { return '<button class="sw2' + (k ? "" : " on") + '" data-col="' + esc(c.name) + '" style="background:' + esc(c.hex) + '" aria-label="' + esc(c.name) + '" aria-pressed="' + !k + '"></button>'; }).join("");
    var sizes = (p.sizes || []).map(function (s) { return '<button class="sz" data-size="' + esc(s.label) + '"' + (s.inStock ? "" : ' disabled aria-label="' + esc(s.label) + ', out of stock"') + ">" + esc(s.label) + "</button>"; }).join("");
    var related = S.products.filter(function (x) { return x.id !== p.id && x.type === p.type; });
    var g = S.menu.filter(function (x) { return x.types && x.types.indexOf(p.type) > -1; })[0];
    if (g) related = related.concat(productsOf(g).filter(function (x) { return x.id !== p.id && x.type !== p.type; }));
    related = related.slice(0, 4);
    var g1 = g || { slug: "", label: "Shop" };

    m.innerHTML = '<div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span>' + (g ? '<a href="category.html?c=' + g.slug + '">' + esc(g.label) + "</a><span>/</span>" : "") + '<span aria-current="page">' + esc(p.name) + "</span></nav>" +
      '<div class="pdp"><div class="gal"><div class="gthumbs">' + thumbs + '</div><div class="gmain" id="gmain" tabindex="0" aria-label="Product photos">' + slides + '</div><div class="gdots" id="gdots"></div></div>' +
      '<div class="pinfo">' + (p.brand ? '<p class="brand">' + esc(p.brand) + "</p>" : "") + "<h1>" + esc(p.name) + "</h1>" + priceHtml(p) +
      (p.price != null && S.taxNote ? '<p class="tax">' + esc(S.taxNote) + "</p>" : "") +
      (feat ? '<div class="blk"><p class="lbl">Features</p><div class="chips">' + feat + '</div><p class="featinfo" id="featinfo" hidden></p></div>' : "") +
      (cols ? '<div class="blk"><p class="lbl">Colour: <b id="colname">' + esc(sel.colour) + '</b></p><div class="sws">' + cols + "</div></div>" : "") +
      (sizes ? '<div class="blk"><div class="lrow"><p class="lbl">Select size</p><button class="linkbtn" data-sizeguide>' + I.ruler + ' Size chart</button></div><div class="szs">' + sizes + '</div><p class="err" id="szerr" role="alert" hidden>Please select a size.</p></div>' : '<div class="blk"><button class="linkbtn" data-sizeguide>' + I.ruler + " Size chart</button></div>") +
      '<div class="acts"><button class="btn line" id="wbtn" aria-pressed="' + Wish.has(p.id) + '">' + I.heart + ' <span>' + (Wish.has(p.id) ? "Wishlisted" : "Wishlist") + '</span></button><button class="btn" id="addbtn">' + I.bag + " Add to Cart</button></div>" +
      '<a class="btn wa wide" target="_blank" rel="noopener" href="' + wa("Hello " + S.shop.name + ", I am interested in: " + p.name + (p.brand ? " (" + p.brand + ")" : "") + ". Please share sizes, colours and price.") + '">' + I.wa + " Ask about this on WhatsApp</a>" +
      '<form class="pin" id="pin"><label for="pc" class="lbl">Check delivery</label><div class="pinrow"><input id="pc" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="Enter 6-digit pincode" autocomplete="postal-code"><button class="btn line">Check</button></div><p id="pinres" class="pres" role="status"></p></form>' +
      '<details class="acc" open><summary>Product description</summary><p>' + esc(p.description || "") + "</p></details>" +
      '<details class="acc"><summary>Returns &amp; exchange</summary>' + (S.returnsInfo ? "<p>" + esc(S.returnsInfo) + "</p>" : '<div class="placeholder">[ADD: your real returns / exchange policy in js/products.js → returnsInfo]</div><p class="muted">Please ask us on WhatsApp before you order.</p>') + "</details>" +
      "</div></div>" +
      (related.length ? '<section class="sec"><div class="shead"><h2>Similar products</h2></div>' + grid(related) + "</section>" : "") + "</div>";

    var gm = $("#gmain"), ths = $$(".gth"), dots = $("#gdots");
    dots.innerHTML = ths.map(function (_, k) { return '<i class="' + (k ? "" : "on") + '"></i>'; }).join("");
    function setActive(k) { ths.forEach(function (t, j) { t.classList.toggle("on", j === k); }); $$("i", dots).forEach(function (t, j) { t.classList.toggle("on", j === k); }); }
    gm.addEventListener("scroll", function () { setActive(Math.round(gm.scrollLeft / gm.clientWidth)); }, { passive: true });
    $(".gthumbs").addEventListener("click", function (e) { var b = e.target.closest("[data-g]"); if (b) gm.scrollTo({ left: +b.dataset.g * gm.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }); });
    m.addEventListener("click", function (e) {
      var t = e.target;
      var f = t.closest("[data-feat]");
      if (f) { var on = f.getAttribute("aria-pressed") !== "true"; $$("[data-feat]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); f.setAttribute("aria-pressed", on); var fi = $("#featinfo"), name = p.features[+f.dataset.feat]; fi.hidden = !on; fi.textContent = (S.featureInfo && S.featureInfo[name]) || "More details coming soon. Ask us on WhatsApp."; }
      var c = t.closest("[data-col]"); if (c) { sel.colour = c.dataset.col; $$("[data-col]").forEach(function (x) { var o = x === c; x.classList.toggle("on", o); x.setAttribute("aria-pressed", o); }); $("#colname").textContent = sel.colour; }
      var z = t.closest("[data-size]"); if (z && !z.disabled) { sel.size = z.dataset.size; $$("[data-size]").forEach(function (x) { x.classList.toggle("on", x === z); x.setAttribute("aria-pressed", x === z); }); $("#szerr").hidden = true; }
      if (t.closest("#wbtn")) { var added = Wish.toggle(p.id); $("#wbtn span").textContent = added ? "Wishlisted" : "Wishlist"; $("#wbtn").setAttribute("aria-pressed", added); toast(added ? "Added to wishlist" : "Removed from wishlist"); }
      if (t.closest("#addbtn")) {
        if ((p.sizes || []).length && !sel.size) { var er = $("#szerr"); er.hidden = false; er.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); return; }
        Cart.add(p.id, sel.size, sel.colour, 1); toast('Added to cart. <a href="cart.html">View cart</a>');
      }
    });
    $("#pin").addEventListener("submit", function (e) {
      e.preventDefault(); var v = $("#pc").value.trim(), r = $("#pinres");
      if (!/^\d{6}$/.test(v)) { r.textContent = "Please enter a valid 6-digit pincode."; return; }
      var list = (S.delivery && S.delivery.pincodes) || [];
      if (list.length && list.indexOf(v) > -1) r.innerHTML = "We deliver to " + esc(v) + "." + (S.delivery.message ? " " + esc(S.delivery.message) : "");
      else if (list.length) r.innerHTML = "We could not confirm delivery to " + esc(v) + '. <a target="_blank" rel="noopener" href="' + wa("Hello " + S.shop.name + ", can you deliver to pincode " + v + "?") + '">Ask us on WhatsApp</a>';
      else r.innerHTML = 'Delivery details for ' + esc(v) + ' are shared on WhatsApp. <a target="_blank" rel="noopener" href="' + wa("Hello " + S.shop.name + ", can you deliver " + p.name + " to pincode " + v + "? Please share delivery details.") + '">Ask us</a>';
    });
  }

  /* ---------- CART ---------- */
  function cartLines() {
    return Cart.get().map(function (l) { return { l: l, p: byId(l.id) }; }).filter(function (x) { return x.p; });
  }
  function cartPage() {
    var m = $("#main");
    function render() {
      var rows = cartLines();
      if (!rows.length) { m.innerHTML = '<div class="wrap empty"><h1>Your cart is empty</h1><p>Add something you love, then send your order on WhatsApp.</p><a class="btn" href="category.html">Start shopping</a></div>'; return; }
      var total = 0, unpriced = false, qty = 0;
      var items = rows.map(function (x, i) {
        var p = x.p, l = x.l; qty += l.qty;
        if (p.price == null) unpriced = true; else total += p.price * l.qty;
        return '<li class="cline"><a class="lth" href="product.html?id=' + encodeURIComponent(p.id) + '">' + img(p, 0, true) + '</a><div class="lmain"><p class="brand">' + esc(p.brand) + '</p><a class="lname" href="product.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + "</a>" +
          '<p class="muted">' + [l.size ? "Size: " + esc(l.size) : "", l.colour ? "Colour: " + esc(l.colour) : ""].filter(Boolean).join(" · ") + "</p>" + priceHtml(p) +
          '<div class="lact"><div class="qty"><button data-q="-1" data-i="' + i + '" aria-label="Decrease quantity">−</button><span aria-live="polite">' + l.qty + '</span><button data-q="1" data-i="' + i + '" aria-label="Increase quantity">+</button></div><button class="linkbtn" data-rm="' + i + '">Remove</button></div></div></li>';
      }).join("");
      m.innerHTML = '<div class="wrap"><h1 class="ptitle">Your Cart</h1><div class="cartgrid"><ul class="lines">' + items + "</ul>" +
        '<aside class="summary"><h2>Price summary</h2><dl><div><dt>Items</dt><dd>' + qty + "</dd></div><div><dt>" + (unpriced && total ? "Total (priced items)" : "Total") + "</dt><dd>" + (unpriced && !total ? "To be confirmed" : inr(total)) + "</dd></div></dl>" +
        (unpriced ? '<p class="muted">Some items have no price listed. We will confirm prices on WhatsApp.</p>' : "") +
        (S.taxNote && !unpriced ? '<p class="muted">' + esc(S.taxNote) + "</p>" : "") +
        '<a class="btn wa wide" id="order" target="_blank" rel="noopener" href="' + wa(buildOrder(rows, total, unpriced)) + '">' + I.wa + ' Order on WhatsApp</a><p class="muted">No online payment. Payment and delivery are confirmed with the shop on WhatsApp.</p><a class="linkbtn" href="category.html">Continue shopping</a></aside></div></div>';
    }
    m.addEventListener("click", function (e) {
      var q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]"), rows = cartLines(), a = Cart.get();
      function idx(i) { var x = rows[i]; return a.indexOf(a.filter(function (l) { return l.id === x.l.id && l.size === x.l.size && l.colour === x.l.colour; })[0]); }
      if (q) { var k = idx(+q.dataset.i); a[k].qty += +q.dataset.q; if (a[k].qty < 1) a.splice(k, 1); Cart.set(a); render(); }
      if (r) { a.splice(idx(+r.dataset.rm), 1); Cart.set(a); render(); }
    });
    render();
  }
  function buildOrder(rows, total, unpriced) {
    var t = "Hello " + S.shop.name + ", I would like to order:\n\n";
    rows.forEach(function (x, i) {
      var p = x.p, l = x.l;
      t += (i + 1) + ". " + p.name + (p.brand ? " (" + p.brand + ")" : "") + "\n   " + [l.size ? "Size: " + l.size : "", l.colour ? "Colour: " + l.colour : "", "Qty: " + l.qty, p.price != null ? inr(p.price) + " each = " + inr(p.price * l.qty) : "Price: please confirm"].filter(Boolean).join(" | ") + "\n";
    });
    t += "\n" + (unpriced ? (total ? "Total (priced items): " + inr(total) + " + other items to be confirmed" : "Total: to be confirmed (prices not listed)") : "Total: " + inr(total)) + "\n\nPlease confirm availability and delivery.";
    return t;
  }

  /* ---------- WISHLIST ---------- */
  function wishlistPage() {
    var m = $("#main");
    function render() {
      var list = Wish.get().map(byId).filter(Boolean);
      m.innerHTML = '<div class="wrap"><h1 class="ptitle">Your Wishlist</h1>' + (list.length ? grid(list) : '<div class="empty"><p>Nothing saved yet. Tap the heart on any product to save it here.</p><a class="btn" href="category.html">Browse products</a></div>') + "</div>";
    }
    m.addEventListener("click", function (e) { if (e.target.closest("[data-wish]")) setTimeout(render, 0); });
    render();
  }

  /* ---------- HELP pages ---------- */
  function helpPage() {
    var m = $("#main"), k = params.get("p") || "contact", sh = S.shop;
    function ph(txt, field) { return txt ? "<p>" + esc(txt) + "</p>" : '<div class="placeholder">[ADD: ' + field + "]</div><p class=\"muted\">Until then, please ask us on WhatsApp.</p>"; }
    var addr = "<address>" + sh.addressLines.map(esc).join("<br>") + "</address>";
    var hours = '<ul class="hours">' + sh.hours.map(function (h) { return "<li><span>" + esc(h.label) + "</span><b>" + esc(h.time) + "</b></li>"; }).join("") + "</ul>";
    var waBtn = '<a class="btn wa" target="_blank" rel="noopener" href="' + wa("Hello " + sh.name + ", I have a question.") + '">' + I.wa + " WhatsApp " + esc(sh.phoneDisplay) + "</a>";
    var pages = {
      store: ["Our Store", addr + hours + '<p><a class="btn line" target="_blank" rel="noopener" href="' + esc(sh.mapsUrl) + '">Get directions</a></p><iframe class="map" title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + esc(sh.mapEmbed) + '"></iframe>'],
      track: ["Track Order", ph(S.trackInfo, "how customers can track their order, in js/products.js → trackInfo") + waBtn],
      contact: ["Contact Us", addr + hours + '<p>Phone and WhatsApp: <a href="tel:+' + esc(sh.whatsapp) + '">' + esc(sh.phoneDisplay) + "</a></p>" + waBtn],
      shipping: ["Shipping", ph(S.shippingInfo, "your shipping / delivery details, in js/products.js → shippingInfo") + waBtn],
      returns: ["Returns", ph(S.returnsInfo, "your returns / exchange policy, in js/products.js → returnsInfo") + waBtn],
      privacy: ["Privacy", "<p>This website has no accounts and no online payment. Your cart and wishlist are saved only in your own browser. When you order, the message goes to the shop on WhatsApp.</p>" + ph(S.privacyInfo, "your full privacy policy, in js/products.js → privacyInfo")],
      terms: ["Terms", ph(S.termsInfo, "your terms & conditions, in js/products.js → termsInfo")]
    };
    var pg = pages[k] || pages.contact; document.title = pg[0] + " | " + sh.name;
    m.innerHTML = '<div class="wrap narrow"><nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><span aria-current="page">' + pg[0] + "</span></nav><h1 class=\"ptitle\">" + pg[0] + '</h1><div class="prose">' + pg[1] + "</div></div>";
  }

  function notFoundPage() {
    $("#main").innerHTML = '<div class="wrap empty"><h1>Page not found</h1><a class="btn" href="index.html">Go to home</a></div>';
  }

  /* ---------- global events ---------- */
  function wire() {
    document.addEventListener("click", function (e) {
      var t = e.target;
      var w = t.closest("[data-wish]");
      if (w && !t.closest("#wbtn")) { var on = Wish.toggle(w.dataset.wish); w.classList.toggle("on", on); w.setAttribute("aria-pressed", on); toast(on ? "Added to wishlist" : "Removed from wishlist"); }
      if (t.closest("[data-sizeguide]")) { var dw = $(".drawer-wrap"); if (dw) dw.hidden = true; sizeGuide(); }
      if (t.closest("[data-close]")) closeModal();
      if (t.closest("[data-account]")) modal('<div class="mhead"><h2>My Account</h2><button class="x" data-close aria-label="Close">×</button></div><div class="mbody"><div class="placeholder">[ADD: customer accounts are not set up yet]</div><p class="muted">For now, order on WhatsApp. Your cart and wishlist are saved in this browser.</p></div>');
      if (t.closest("[data-menu]")) { $(".drawer-wrap").hidden = false; document.body.classList.add("lock"); }
      if (t.closest("[data-menu-close]") || (t.closest(".drawer a") && !t.closest("[data-sizeguide]"))) { $(".drawer-wrap").hidden = true; document.body.classList.remove("lock"); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); var dw = $(".drawer-wrap"); if (dw && !dw.hidden) { dw.hidden = true; document.body.classList.remove("lock"); } } });
  }

  /* ---------- boot ---------- */
  function boot() {
    S = window.STORE;
    document.documentElement.classList.add("js");
    header(); footer(); wire(); counts();
    var pg = document.body.dataset.page;
    ({ home: homePage, category: categoryPage, product: productPage, cart: cartPage, wishlist: wishlistPage, help: helpPage, notfound: notFoundPage }[pg] || notFoundPage)();
    counts();
  }
  if (DEMO) { var s = document.createElement("script"); s.src = "js/products.demo.js"; s.onload = boot; s.onerror = boot; document.head.appendChild(s); } else boot();
})();
