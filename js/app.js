/* Sri Santhi Selection - static site. All shop details live in content/content.json */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page;

  let C; // content
  const CART_KEY = "ssCart.v1";

  /* ---------- helpers ---------- */
  const waUrl = (text) => `https://wa.me/${C.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
  const productById = (id) => C.products.find((p) => p.id === id);
  const catById = (id) => C.categories.find((c) => c.id === id);

  // Image or clearly-marked placeholder when no image is supplied yet.
  function pic(src, alt, label, { eager = false, srcset = "", sizes = "" } = {}) {
    if (src) {
      return `<img src="${esc(src)}" ${srcset ? `srcset="${esc(srcset)}" sizes="${esc(sizes)}"` : ""} alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    }
    return `<div class="ph" role="img" aria-label="Placeholder image: ${esc(label)}"><span>[ADD: ${esc(label)}]</span></div>`;
  }
  const cta = (label, href, cls = "") => `<a class="cta ${cls}" href="${esc(href)}"><span class="cta-t">${esc(label)}</span><span class="cta-a" aria-hidden="true">→</span></a>`;
  const head = (script, title) => `<div class="section-head">${script ? `<span class="eyebrow">${esc(script)}</span>` : ""}<h2><span class="hl">${esc(title)}</span></h2></div>`;

  const ICONS = {
    chat: '<path d="M8 40V12a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H18z"/><path d="M16 18h16M16 25h10"/>',
    pin: '<path d="M24 43s13-12.5 13-23a13 13 0 0 0-26 0c0 10.500 13 23 13 23z"/><circle cx="24" cy="20" r="5"/>',
    ruler: '<rect x="5" y="16" width="38" height="16" rx="1"/><path d="M12 16v6M19 16v8M26 16v6M33 16v8M40 16v6"/>',
    clock: '<circle cx="24" cy="24" r="18"/><path d="M24 13v11l7 5"/>',
  };
  const svgWA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 3a9 9 0 0 0-7.800 13.500L3 21l4.600-1.200A9 9 0 1 0 12 3z"/><path fill="currentColor" d="M9 7.500c.4 0 .6 0 .8.5l.8 1.900c.1.300-.4.900-.6 1.100.7 1.400 1.700 2.300 3.100 3 .3-.3.700-1 1-1 .3 0 1.600.8 1.900 1 .1.900-.7 2-1.800 2.100-1.100.2-2.700-.3-4.200-1.500-1.600-1.400-2.600-3.100-2.700-4.200-.1-1.400.9-2.900 1.700-2.900z"/></svg>';
  const svgSearch = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  const svgBag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  /* ---------- cart ---------- */
  const Cart = {
    items: [],
    load() { try { this.items = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { this.items = []; } this.items = this.items.filter((i) => productById(i.id)); },
    save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.items)); } catch { /* storage unavailable */ } renderCart(); },
    add(id, qty = 1, note = "") {
      const hit = this.items.find((i) => i.id === id && i.note === note);
      hit ? (hit.qty += qty) : this.items.push({ id, qty, note });
      this.save();
    },
    count() { return this.items.reduce((n, i) => n + i.qty, 0); },
    message(name) {
      const lines = this.items.map((i, n) => `${n + 1}. ${productById(i.id).name} × ${i.qty}${i.note ? ` (${i.note})` : ""}`);
      return `Hello ${C.business.name}, I would like to order:\n${lines.join("\n")}\n${name ? `\nName: ${name}` : ""}\nPlease confirm availability and price. Thank you!`;
    },
  };

  /* ---------- panels ---------- */
  const panels = {};
  let lastFocus;
  function makePanel(id, cls, title, bodyHtml, footHtml = "") {
    const el = document.createElement("aside");
    el.id = id; el.className = `panel ${cls}`; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title); el.inert = true;
    el.innerHTML = `<div class="panel-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Close ${esc(title)}"><span aria-hidden="true" style="font-size:1.6rem">×</span></button></div><div class="panel-body">${bodyHtml}</div>${footHtml ? `<div class="panel-foot">${footHtml}</div>` : ""}`;
    document.body.append(el);
    el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closePanels(); });
    panels[id] = el;
    return el;
  }
  const backdrop = document.createElement("div");
  backdrop.className = "backdrop";
  backdrop.addEventListener("click", () => closePanels());
  function openPanel(id) {
    closePanels(true);
    lastFocus = document.activeElement;
    const el = panels[id]; el.inert = false; el.classList.add("open"); backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    (el.querySelector("input,textarea") || el.querySelector("[data-close]")).focus();
  }
  function closePanels(keepFocus) {
    Object.values(panels).forEach((p) => { p.classList.remove("open"); p.inert = true; });
    backdrop.classList.remove("open"); document.body.style.overflow = "";
    if (!keepFocus && lastFocus) lastFocus.focus();
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanels(); });

  /* ---------- layout: header / footer ---------- */
  function renderHeader() {
    const b = C.business;
    const cur = location.pathname.split("/").pop() || "index.html";
    const marquee = C.announcements.map((t) => `<span>${esc(t)}</span>`).join("");
    $("#site-header").innerHTML = `
      <div class="announce" aria-label="Announcements"><div class="announce-track">${marquee}<span class="dup-wrap" aria-hidden="true" style="display:contents">${C.announcements.map((t) => `<span class="dup">${esc(t)}</span>`).join("")}</span></div></div>
      <header class="site-header"><div class="container header-row">
        <a class="logo" href="index.html" aria-label="${esc(b.name)} – home">${esc(b.name)}<small>${esc(b.type.split("&")[0].trim())}</small></a>
        <button class="menu-btn" aria-haspopup="dialog" aria-controls="menu-panel" id="menu-open"><span class="burger" aria-hidden="true"><i></i><i></i><i></i></span><span>Menu</span></button>
        <div class="header-icons">
          <button class="icon-btn" id="search-open" aria-label="Search products">${svgSearch}</button>
          <a class="icon-btn icon-wa" href="${esc(waUrl(C.contact.whatsappMessage))}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${svgWA}</a>
          <button class="icon-btn" id="cart-open" aria-label="Open cart">${svgBag}<span class="count" hidden>0</span></button>
        </div></div></header>`;
    const nav = C.nav.map((n) => `<a href="${esc(n.href)}" ${n.href === cur ? 'aria-current="page"' : ""}>${esc(n.label)}</a>`).join("");
    document.body.append(backdrop);
    makePanel("menu-panel", "panel-left", "Menu", `<nav class="panel-nav" aria-label="Main">${nav}</nav>`);
    makePanel("search-panel", "panel-top", "Search", `<label class="sr-only" for="q">Search products</label><input id="q" class="search-input" type="search" placeholder="Search nighties, bras…" autocomplete="off"><ul class="search-results" id="q-results"></ul>`);
    makePanel("cart-panel", "panel-right", "Your cart", `<div id="cart-body"></div>`, `<div id="cart-foot"></div>`);
    $("#menu-open").onclick = () => openPanel("menu-panel");
    $("#search-open").onclick = () => openPanel("search-panel");
    $("#cart-open").onclick = () => openPanel("cart-panel");
    $("#q").addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      const hits = q ? C.products.filter((p) => `${p.name} ${p.description} ${catById(p.category)?.name}`.toLowerCase().includes(q)) : [];
      $("#q-results").innerHTML = hits.length ? hits.map((p) => `<li><a href="product.html?id=${p.id}">${esc(p.name)}<small>${esc(catById(p.category)?.name)} · ${esc(p.description)}</small></a></li>`).join("") : q ? "<li>No products found. Ask us on WhatsApp.</li>" : "";
    });
    const hdr = $(".site-header");
    const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  function renderCart() {
    const n = Cart.count();
    const badge = $("#cart-open .count");
    if (badge) { badge.textContent = n; badge.hidden = !n; }
    const body = $("#cart-body"), foot = $("#cart-foot");
    if (!body) return;
    if (!Cart.items.length) {
      body.innerHTML = `<div class="empty-note"><p>Your cart is empty.</p>${cta("Browse the shop", "shop.html")}</div>`;
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = Cart.items.map((i, idx) => {
      const p = productById(i.id);
      return `<div class="cart-item"><div class="thumb">${pic(p.image, p.name, p.name)}</div>
        <div><h3>${esc(p.name)}</h3>
          <label class="sr-only" for="note-${idx}">Size / colour for ${esc(p.name)}</label>
          <input class="note-in" id="note-${idx}" data-note="${idx}" value="${esc(i.note)}" placeholder="Size / colour (optional)" maxlength="80">
          <button class="link-btn" data-remove="${idx}">Remove</button></div>
        <div class="qty" role="group" aria-label="Quantity of ${esc(p.name)}"><button data-dec="${idx}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-inc="${idx}" aria-label="Increase">+</button></div></div>`;
    }).join("");
    foot.innerHTML = `<label class="label" for="cust-name">Your name (optional)</label><input class="field" id="cust-name" autocomplete="name" value="${esc(sessionStorage.getItem("ssName") || "")}">
      <p class="price-note" style="margin:10px 0">Prices and availability are confirmed on WhatsApp.</p>
      <a class="btn btn--wa" id="send-order" style="display:block;text-align:center" target="_blank" rel="noopener" href="#">Send order on WhatsApp</a>`;
    const upd = () => { const name = $("#cust-name").value.trim(); sessionStorage.setItem("ssName", name); $("#send-order").href = waUrl(Cart.message(name)); };
    $("#cust-name").addEventListener("input", upd); upd();
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    const g = (a) => t.closest(`[data-${a}]`)?.dataset[a];
    let i;
    if ((i = g("inc")) != null) { Cart.items[i].qty++; Cart.save(); }
    else if ((i = g("dec")) != null) { Cart.items[i].qty = Math.max(1, Cart.items[i].qty - 1); Cart.save(); }
    else if ((i = g("remove")) != null) { Cart.items.splice(i, 1); Cart.save(); }
    else if ((i = g("add")) != null) { Cart.add(i); openPanel("cart-panel"); }
  });
  document.addEventListener("change", (e) => {
    const idx = e.target.dataset?.note;
    if (idx != null) { Cart.items[idx].note = e.target.value.trim(); Cart.save(); }
  });

  function renderFooter() {
    const b = C.business, c = C.contact, a = c.address;
    const hours = C.hours.map((h) => `<li>${esc(h.label)}: ${esc(h.display)}</li>`).join("");
    const social = C.social.length ? `<div class="social">${C.social.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${esc(s.name.slice(0, 2))}</a>`).join("")}</div>` : "";
    $("#site-footer").innerHTML = `
      ${C.home.prefooter ? `<div class="prefooter">${esc(C.home.prefooter)}</div>` : ""}
      <footer class="footer"><div class="container"><div class="footer-grid">
        <div><h3>Customer Service</h3><ul><li><a href="shop.html">Shop</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li><li><a href="${esc(waUrl(c.whatsappMessage))}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
        <div><h3>Visit us</h3><address style="font-style:normal">${esc(b.name)}<br>${esc(a.line1)}, ${esc(a.line2)}<br>${esc(a.city)}, ${esc(a.state)}</address><ul style="margin-top:10px">${hours}</ul><p style="margin-top:8px"><a href="${esc(c.mapsUrl)}" target="_blank" rel="noopener">Open in Google Maps</a></p></div>
        <div><h3>Company</h3><ul><li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li></ul>${social}</div>
        <div><h3>Send Feedback</h3><form class="fb-form" id="fb-form"><label class="sr-only" for="fb">Your message</label><input id="fb" required placeholder="Write to us on WhatsApp"><button aria-label="Send on WhatsApp">→</button></form></div>
      </div><p class="copyright">© ${new Date().getFullYear()} ${esc(b.name)}. All rights reserved.</p></div><div class="footer-wm" aria-hidden="true">${esc(b.name.split(" ").slice(0, 2).join(" "))}</div></footer>
      <a class="float-wa" href="${esc(waUrl(c.whatsappMessage))}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${svgWA}</a>
      ${c.phone ? `<a class="float-call" href="tel:${esc(c.phone)}">Call us</a>` : ""}`;
    $("#fb-form").addEventListener("submit", (e) => { e.preventDefault(); open(waUrl($("#fb").value), "_blank", "noopener"); });
  }

  /* ---------- SEO ---------- */
  function seo() {
    const c = C.contact, a = c.address;
    const ld = {
      "@context": "https://schema.org", "@type": "ClothingStore", name: C.business.name, description: C.business.description,
      url: location.origin + location.pathname.replace(/[^/]*$/, ""),
      address: { "@type": "PostalAddress", streetAddress: `${a.line1}, ${a.line2}`, addressLocality: a.city, addressRegion: a.state, addressCountry: a.country },
      geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
      hasMap: c.mapsUrl,
      openingHoursSpecification: C.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
    };
    if (c.phone) ld.telephone = c.phone;
    const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld); document.head.append(s);
  }

  /* ---------- scroll reveal ---------- */
  function reveal() {
    const els = $$("main .reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) return els.forEach((el) => el.classList.add("in"));
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- product card ---------- */
  const card = (p) => `<article class="card reveal"><div class="card-media">${pic(p.image, p.name, `${p.name} photo`)}<span class="over cta cta--box" aria-hidden="true"><span class="cta-t">Select Options</span><span class="cta-a">→</span></span></div>
    <div class="card-body"><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3><p class="price-note" style="margin:0">${esc(p.description)}</p><button class="link-btn add-btn" data-add="${p.id}">+ Add to cart</button></div></article>`;

  /* ---------- pages ---------- */
  const pages = {
    home() {
      const H = C.home;
      const slides = C.hero.map((s, i) => `<div class="slide ${i ? "" : "active"}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${C.hero.length}">
        <div class="watermark" aria-hidden="true">${esc(s.watermark)}</div>
        <div class="slide-frame"><span class="tag">${esc(s.eyebrow)}</span><span class="script">${esc(s.script)}</span>${i ? `<h2 class="h1like" style="font-size:clamp(2.2rem,6vw,4.2rem)">${esc(s.headline)}</h2>` : `<h1>${esc(s.headline)}</h1>`}${cta(s.cta.label, s.cta.href)}</div>
        <div class="slide-media">${pic(s.image, `${s.eyebrow} – ${C.business.name}`, s.imageLabel, { eager: i === 0 })}</div>
        <span class="side-text" aria-hidden="true">${esc(s.sideText)}</span></div>`).join("");
      const feats = C.features.map((f) => `<div class="feature reveal"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[f.icon] || ""}</svg><strong><span class="hl ${f.color === "blue" ? "" : f.color}">${esc(f.label)}</span></strong><p>${esc(f.text)}</p></div>`).join("");
      const sp = H.split;
      const hot = sp.hotspots.map((h) => { const p = productById(h.product); return p ? `<div class="hotspot" style="left:${h.x}%;top:${h.y}%"><button aria-label="Show ${esc(p.name)}" aria-expanded="false">+</button><div class="pop"><strong>${esc(p.name)}</strong><span class="price-note">${esc(p.description)}</span><br><a href="product.html?id=${p.id}">View →</a></div></div>` : ""; }).join("");
      const feat = C.products.find((p) => p.featured);
      const tiles = C.categories.map((c) => `<a class="tile reveal" href="shop.html?cat=${c.id}" aria-label="${esc(c.name)}">${pic(c.image, c.name, `${c.name} collection photo`)}<div class="tile-body"><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p><span class="cta"><span class="cta-t">Shop Now</span><span class="cta-a" aria-hidden="true">→</span></span></div></a>`).join("");
      return `
      <section class="hero" aria-roledescription="carousel" aria-label="Featured"><div class="slides" aria-live="off">${slides}</div>
        <div class="hero-ctrl"><span class="counter" id="h-count">1 / ${C.hero.length}</span><span class="counter-line"><i id="h-line" style="width:${100 / C.hero.length}%"></i></span>
        <div class="arrows"><button class="arrow" id="h-prev" aria-label="Previous slide">←</button><button class="arrow" id="h-next" aria-label="Next slide">→</button></div></div></section>
      <div class="container"><div class="features">${feats}</div></div>
      <section class="section" style="padding-top:24px"><div class="container">
        <div class="slider-head reveal">${head(H.collectionsHeading.script, H.collectionsHeading.title)}<div class="arrows"><button class="arrow" id="t-prev" aria-label="Previous">←</button><button class="arrow" id="t-next" aria-label="Next">→</button></div></div>
        <div class="twoup" id="twoup" tabindex="0" aria-label="Product categories">${C.products.map(card).join("")}</div></div></section>
      <section class="section" style="background:var(--cream)"><div class="container split">
        <div class="reveal"><span class="eyebrow">${esc(sp.script)}</span><h2>${esc(sp.title)}</h2>${sp.paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}${cta(sp.cta.label, sp.cta.href)}</div>
        <div class="split-img reveal">${pic(sp.image, "Outfits from Sri Santhi Selection", sp.imageLabel)}${hot}</div></div></section>
      <section class="section"><div class="container">${head(H.productsHeading.script, H.productsHeading.title)}<div class="grid-4">${C.products.map(card).join("")}</div></div></section>
      ${feat ? `<section class="featured"><div class="container featured-in"><div class="reveal"><span class="eyebrow">Featured</span><h2>${esc(feat.name)}</h2><p>${esc(feat.description)}</p><p class="price">Price on WhatsApp</p>${cta(H.featuredCta.label, `product.html?id=${feat.id}`, "cta--box")}</div><div class="featured-media reveal">${pic(feat.image, feat.name, `${feat.name} model photo`)}</div></div></section>` : ""}
      <section class="section"><div class="container"><div class="tiles">${tiles}</div></div></section>`;
    },

    shop() {
      const sel = new URLSearchParams(location.search).get("cat") || "all";
      const chips = [{ id: "all", name: "All" }, ...C.categories].map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === sel}">${esc(c.name)}</button>`).join("");
      return `<div class="page-head"><div class="container"><span class="eyebrow">Our collections</span><h1>Shop</h1></div></div>
        <section class="section"><div class="container"><div class="chips" role="group" aria-label="Filter by category">${chips}</div><div class="grid-4" id="shop-grid"></div></div></section>`;
    },

    product() {
      const p = productById(new URLSearchParams(location.search).get("id"));
      if (!p) return pages.notfound();
      document.title = `${p.name} | ${C.business.name}`;
      const imgs = p.images?.length ? p.images : [p.image, "", ""].slice(0, 3);
      const cat = catById(p.category);
      const related = C.products.filter((x) => x.category === p.category && x.id !== p.id);
      return `<section class="section" style="padding-top:32px"><div class="container">
        <p class="crumbs"><a href="index.html">Home</a> / <a href="shop.html?cat=${p.category}">${esc(cat.name)}</a> / ${esc(p.name)}</p>
        <div class="two-col"><div><div class="gallery-main" id="g-main">${pic(imgs[0], p.name, `${p.name} photo 1`, { eager: true })}</div>
          <div class="thumbs">${imgs.map((s, i) => `<button data-g="${i}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}">${pic(s, p.name, `${p.name} photo ${i + 1}`)}</button>`).join("")}</div></div>
        <div class="stack"><span class="eyebrow">${esc(cat.name)}</span><h1 style="font-size:clamp(2rem,5vw,3rem)">${esc(p.name)}</h1><p>${esc(p.description)}</p><p class="price"><strong style="color:var(--ink)">Price:</strong> ask us on WhatsApp</p>
          <div><label class="label" for="p-note">Size / colour (optional)</label><input class="field" id="p-note" maxlength="80" placeholder="e.g. size and colour you want"></div>
          <div class="buy-row"><div class="qty" role="group" aria-label="Quantity"><button id="p-dec" aria-label="Decrease">−</button><span id="p-qty">1</span><button id="p-inc" aria-label="Increase">+</button></div><button class="btn" id="p-add">Add to cart</button><a class="btn btn--wa" id="p-wa" target="_blank" rel="noopener" href="#">Enquire on WhatsApp</a></div></div></div></div></section>
        ${related.length ? `<section class="section" style="padding-top:0"><div class="container">${head("", "You may also like")}<div class="grid-4">${related.map(card).join("")}</div></div></section>` : ""}`;
    },

    about() {
      const A = C.about;
      return `<div class="page-head"><div class="container"><span class="eyebrow">${esc(A.script)}</span><h1>${esc(A.title)}</h1></div></div>
        <section class="section"><div class="container split"><div class="reveal">${A.paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}${cta("Visit us", "contact.html")}</div><div class="split-img reveal">${pic(A.image, "Sri Santhi Selection shop", A.imageLabel)}</div></div></section>`;
    },

    faq() {
      return `<div class="page-head"><div class="container"><span class="eyebrow">Questions</span><h1>FAQ</h1></div></div>
        <section class="section"><div class="container faq" style="max-width:800px">${C.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>`;
    },

    contact() {
      const P = C.contactPage, c = C.contact, a = c.address;
      return `<div class="page-head"><div class="container"><span class="eyebrow">${esc(P.script)}</span><h1>${esc(P.title)}</h1><p style="margin:12px 0 0">${esc(P.intro)}</p></div></div>
        <section class="section"><div class="container two-col">
          <div class="stack"><h2 style="font-size:1.6rem">Visit us</h2><address style="font-style:normal">${esc(C.business.name)}<br>${esc(a.line1)}, ${esc(a.line2)}<br>${esc(a.city)}, ${esc(a.state)}</address>
            <table class="hours"><caption class="sr-only">Shop timings</caption><tbody>${C.hours.map((h) => `<tr><th scope="row">${esc(h.label)}</th><td>${esc(h.display)}</td></tr>`).join("")}</tbody></table>
            <div class="buy-row"><a class="btn btn--wa" href="${esc(waUrl(c.whatsappMessage))}" target="_blank" rel="noopener">Chat on WhatsApp</a>${c.phone ? `<a class="btn btn--ghost" href="tel:${esc(c.phone)}">Call us</a>` : ""}<a class="btn btn--ghost" href="${esc(c.mapsUrl)}" target="_blank" rel="noopener">Get directions</a></div></div>
          <form class="stack" id="c-form"><h2 style="font-size:1.6rem">Send a message</h2>
            <div><label class="label" for="c-name">Name</label><input class="field" id="c-name" required autocomplete="name"></div>
            <div><label class="label" for="c-msg">Message</label><textarea class="field" id="c-msg" rows="5" required></textarea></div>
            <button class="btn" type="submit">Send on WhatsApp</button><p class="price-note">Your message opens in WhatsApp, ready to send to the shop.</p></form></div></section>
        <div class="map"><iframe title="Map showing ${esc(C.business.name)}, ${esc(a.line1)}, ${esc(a.city)}" src="${esc(c.mapEmbedUrl)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    },

    notfound() {
      document.title = `Page not found | ${C.business.name}`;
      return `<div class="nf container"><h1>404</h1><h2>Page not found</h2><p>The page you are looking for does not exist.</p>${cta("Back to home", "index.html")}</div>`;
    },
  };

  /* ---------- page behaviours ---------- */
  const behaviours = {
    home() {
      const slides = $$(".slide"), n = slides.length;
      let cur = 0, timer;
      const go = (i) => {
        slides[cur].classList.remove("active"); cur = (i + n) % n; slides[cur].classList.add("active");
        $("#h-count").textContent = `${cur + 1} / ${n}`; $("#h-line").style.width = `${((cur + 1) / n) * 100}%`;
      };
      const start = () => { if (!reduceMotion && n > 1) timer = setInterval(() => go(cur + 1), 6500); };
      const stop = () => clearInterval(timer);
      $("#h-prev").onclick = () => { stop(); go(cur - 1); };
      $("#h-next").onclick = () => { stop(); go(cur + 1); };
      const hero = $(".hero"); hero.addEventListener("mouseenter", stop); hero.addEventListener("mouseleave", start); start();
      const tw = $("#twoup"), step = () => (tw.firstElementChild?.getBoundingClientRect().width || 300) + 20;
      $("#t-prev").onclick = () => tw.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" });
      $("#t-next").onclick = () => tw.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" });
      $$(".hotspot > button").forEach((b) => b.addEventListener("click", () => {
        const h = b.parentElement, o = !h.classList.contains("open");
        $$(".hotspot.open").forEach((x) => { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); });
        h.classList.toggle("open", o); b.setAttribute("aria-expanded", o);
      }));
    },
    shop() {
      const grid = $("#shop-grid");
      const draw = (cat) => {
        const list = cat === "all" ? C.products : C.products.filter((p) => p.category === cat);
        grid.innerHTML = list.map(card).join("");
        $$(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.cat === cat));
        $$(".reveal", grid).forEach((el) => el.classList.add("in"));
      };
      $$(".chip").forEach((c) => c.addEventListener("click", () => { const u = new URL(location); u.searchParams.set("cat", c.dataset.cat); history.replaceState(null, "", u); draw(c.dataset.cat); }));
      draw(new URLSearchParams(location.search).get("cat") || "all");
    },
    product() {
      const p = productById(new URLSearchParams(location.search).get("id"));
      if (!p) return;
      const imgs = p.images?.length ? p.images : [p.image, "", ""].slice(0, 3);
      let qty = 1;
      const q = () => ($("#p-qty").textContent = qty);
      $("#p-dec").onclick = () => { qty = Math.max(1, qty - 1); q(); };
      $("#p-inc").onclick = () => { qty++; q(); };
      $("#p-add").onclick = () => { Cart.add(p.id, qty, $("#p-note").value.trim()); openPanel("cart-panel"); };
      const wa = () => { const note = $("#p-note").value.trim(); $("#p-wa").href = waUrl(`Hello ${C.business.name}, I would like to know about ${p.name}${note ? ` (${note})` : ""}.`); };
      $("#p-note").addEventListener("input", wa); wa();
      $$(".thumbs button").forEach((b) => b.addEventListener("click", () => {
        const i = +b.dataset.g; $("#g-main").innerHTML = pic(imgs[i], p.name, `${p.name} photo ${i + 1}`);
        $$(".thumbs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      }));
    },
    contact() {
      $("#c-form").addEventListener("submit", (e) => {
        e.preventDefault();
        open(waUrl(`Hello ${C.business.name}, this is ${$("#c-name").value.trim()}.\n${$("#c-msg").value.trim()}`), "_blank", "noopener");
      });
    },
  };

  /* ---------- boot ---------- */
  async function boot() {
    try {
      const res = await fetch("content/content.json");
      if (!res.ok) throw new Error(res.status);
      C = await res.json();
    } catch (err) {
      $("#main").innerHTML = `<p style="padding:48px 24px;text-align:center">Could not load shop details. If you opened this file directly, run a local server (see README).</p>`;
      return;
    }
    Cart.load();
    renderHeader();
    $("#main").innerHTML = (pages[page] || pages.notfound)();
    renderFooter();
    renderCart();
    seo();
    behaviours[page]?.();
    reveal();
  }
  boot();
})();
