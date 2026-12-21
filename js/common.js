/* Shared: language, header/footer, sticky mobile bar, helpers. */
(function () {
  const S = window.SSS.shop, CATS = window.SSS.categories;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let lang = localStorage.getItem("sss_lang") || "te";
  const t = k => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const pick = (en, te) => (lang === "te" && te) ? te : en;
  const rupee = n => "₹" + Number(n).toLocaleString("en-IN");
  const waLink = msg => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg);

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(e => e.textContent = t(e.dataset.i18n));
    document.querySelectorAll("[data-i18n-ph]").forEach(e => e.placeholder = t(e.dataset.i18nPh));
    document.querySelectorAll("[data-i18n-aria]").forEach(e => e.setAttribute("aria-label", t(e.dataset.i18nAria)));
    document.querySelectorAll("[data-en]").forEach(e => e.textContent = lang === "te" ? e.dataset.te : e.dataset.en);
    document.documentElement.classList.add("i18n-ready");
  }
  function setLang(l) { lang = l; localStorage.setItem("sss_lang", l); applyLang(); document.dispatchEvent(new Event("langchange")); }

  /* Photo or a soft placeholder (so the site looks complete before real photos arrive). */
  function placeholder(label) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#f7dfe4'/><stop offset='1' stop-color='#fbf1de'/></linearGradient></defs><rect width='400' height='500' fill='url(#g)'/><circle cx='200' cy='210' r='46' fill='none' stroke='#c9a24b' stroke-width='3'/><path d='M178 210l16 16 30-34' fill='none' stroke='#c9a24b' stroke-width='3'/><text x='200' y='320' font-family='Georgia,serif' font-size='22' fill='#7b1230' text-anchor='middle'>Sri Santhi Selection</text><text x='200' y='352' font-family='Arial,sans-serif' font-size='16' fill='#8a6a1c' text-anchor='middle'>${label}</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  function img(src, alt, { lazy = true, cls = "", label = "Photo coming soon", w = 400, h = 500 } = {}) {
    return `<img class="${cls}" src="${esc(src || placeholder(label))}" alt="${esc(alt)}" width="${w}" height="${h}" ${lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'}>`;
  }

  function catName(slug) { const c = CATS.find(c => c.slug === slug); return c ? pick(c.en, c.te) : slug; }
  function subName(cat, sub) { const c = CATS.find(c => c.slug === cat); const s = c && c.subs.find(s => s.slug === sub); return s ? pick(s.en, s.te) : ""; }

  function productCard(p) {
    const name = pick(p.name, p.name_te), off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    return `<article class="card ${p.in_stock ? "" : "oos"}">
      <button type="button" class="heart" data-wish="${esc(p.id)}" aria-pressed="${wish.has(p.id)}" aria-label="${t("saveFav")}">${ic.heart}</button>
      <a class="card-link" href="product.html?id=${encodeURIComponent(p.id)}">
        <div class="card-img">${img(p.images[0], name)}
          <div class="badges">${p.is_new ? `<span class="b b-new">${t("new")}</span>` : ""}${p.offer_tag ? `<span class="b b-off">${esc(p.offer_tag)}</span>` : ""}${!p.in_stock ? `<span class="b b-oos">${t("outOfStock")}</span>` : ""}</div></div>
        <div class="card-body"><p class="card-t">${esc(name)}</p>
        <p class="price"><strong>${rupee(p.price)}</strong>${off ? ` <s>${rupee(p.mrp)}</s> <span class="save">${off}%</span>` : ""}</p></div></a></article>`;
  }

  function isOpen() {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const hm = now.getHours() * 60 + now.getMinutes(), d = now.getDay();
    return S.hours.some(h => h.days.includes(d) && hm >= toM(h.open) && hm < toM(h.close));
  }
  const toM = s => { const [a, b] = s.split(":"); return +a * 60 + +b; };

  /* ---------- wishlist + cart (stored on this phone only; no accounts) ---------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const wish = {
    ids: () => store.get("sss_wish"),
    has: id => wish.ids().includes(String(id)),
    toggle(id) { id = String(id); const l = wish.ids(); const n = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; store.set("sss_wish", n); badges(); document.dispatchEvent(new Event("wishchange")); return n.includes(id); }
  };
  const cart = {
    items: () => store.get("sss_cart"),
    add(p, size) {
      const l = cart.items(), k = p.id + "|" + size, f = l.find(x => x.k === k);
      f ? f.qty++ : l.push({ k, id: p.id, name: p.name, size, price: p.price, qty: 1 });
      store.set("sss_cart", l); badges(); drawCart();
    },
    change(k, d) { let l = cart.items(); const f = l.find(x => x.k === k); if (!f) return; f.qty += d; if (f.qty < 1) l = l.filter(x => x.k !== k); store.set("sss_cart", l); badges(); drawCart(); },
    clear() { store.set("sss_cart", []); badges(); drawCart(); },
    message() {
      const l = cart.items(); let tot = 0;
      const lines = l.map((x, i) => { tot += x.price * x.qty; return `${i + 1}. ${x.name}${x.size ? " | Size: " + x.size : ""} | Qty: ${x.qty} | ${rupee(x.price * x.qty)}`; });
      return `Hello Sri Santhi Selection, I would like to order:\n${lines.join("\n")}\nTotal: ${rupee(tot)}\nPlease confirm availability.`;
    }
  };
  function badges() {
    const c = cart.items().reduce((n, x) => n + x.qty, 0), w = wish.ids().length;
    document.querySelectorAll("[data-badge=cart]").forEach(e => { e.textContent = c; e.hidden = !c; });
    document.querySelectorAll("[data-badge=wish]").forEach(e => { e.textContent = w; e.hidden = !w; });
  }
  const ic = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.400-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.600-9 9-9 9z"/></svg>',
    bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    user: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6 8-6s7 1.500 8 6"/></svg>',
    ruler: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="8" width="20" height="8" rx="1.500"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/></svg>',
    wa: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2zm5.200 13.900c-.2.600-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.200-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.400 0 .5l-.3.500-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1.100c.2-.3.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg>',
    call: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200c.3-.3.700-.4 1-.2 1.100.4 2.300.6 3.600.6.600 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z"/></svg>'
  };

  const catLinks = () => CATS.map(c => `<a href="shop.html?cat=${c.slug}">${esc(pick(c.en, c.te))}</a>`).join("");

  function header() {
    const q = new URLSearchParams(location.search).get("q") || "";
    $("#site-header").innerHTML = `
      <div class="topbar"><div class="wrap tb-in"><a href="contact.html" data-i18n="ourStore"></a><a href="contact.html#contact" data-i18n="contactUs"></a>
        <button class="tb-lang" id="langBtn" type="button" lang="en"><span data-i18n="lang"></span></button></div></div>
      <header class="hdr"><div class="wrap hdr-grid">
        <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="drawer" data-i18n-aria="menu"><span></span><span></span><span></span></button>
        <a class="logo" href="index.html"><span class="logo-main">SriSanthiSelection.com</span><span class="logo-te">${esc(S.nameTe)}</span></a>
        <form class="search" id="searchForm" role="search" action="shop.html"><input id="searchInput" name="q" type="search" value="${esc(q)}" data-i18n-ph="searchPh" data-i18n-aria="search" autocomplete="off"><button type="submit" data-i18n-aria="search">${ic.search}</button></form>
        <button class="sg-btn" id="sgBtn" type="button">${ic.ruler}<span data-i18n="sizeGuide"></span></button>
        <div class="icons">
          <a class="ibtn" href="wishlist.html" data-i18n-aria="wishlist">${ic.heart}<b class="badge" data-badge="wish" hidden>0</b></a>
          <button class="ibtn" id="cartBtn" type="button" data-i18n-aria="cart">${ic.bag}<b class="badge" data-badge="cart" hidden>0</b></button>
          <button class="ibtn" id="accBtn" type="button" data-i18n-aria="account">${ic.user}</button>
        </div></div>
        <nav class="cats" aria-label="Categories"><div class="wrap cats-in"><a href="shop.html?tag=new" data-i18n="newArrivalsM"></a>${catLinks()}<a class="sale" href="shop.html?tag=offer" data-i18n="sale"></a></div></nav>
      </header>
      <div class="drawer" id="drawer" hidden><div class="drawer-bg" data-close></div><nav class="drawer-in" aria-label="Menu">
        <a href="shop.html?tag=new" data-i18n="newArrivalsM"></a>${catLinks()}<a class="sale" href="shop.html?tag=offer" data-i18n="sale"></a>
        <hr><a href="index.html" data-i18n="home"></a><a href="about.html" data-i18n="about"></a><a href="contact.html" data-i18n="ourStore"></a><a href="contact.html#contact" data-i18n="contactUs"></a>
        <a href="#" id="sgBtn2" data-i18n="sizeGuide"></a><a href="#" id="accBtn2" data-i18n="account"></a></nav></div>
      <dialog id="cartDlg" class="side"><div class="dlg-h"><h2 data-i18n="cart"></h2><button type="button" class="x" data-x aria-label="Close">×</button></div><div id="cartBody"></div></dialog>
      <dialog id="accDlg" class="modal"><div class="dlg-h"><h2 data-i18n="helpTitle"></h2><button type="button" class="x" data-x aria-label="Close">×</button></div>
        <p data-i18n="helpText"></p><div class="stack">
          <a class="btn btn-wa" href="${waLink("Hello Sri Santhi Selection, I need help.")}" target="_blank" rel="noopener">${ic.wa}<span data-i18n="waOrder"></span></a>
          <a class="btn btn-call" href="tel:+91${S.phone}">${ic.call}<span data-i18n="callNow"></span></a>
          <a class="btn btn-outline" href="contact.html" data-i18n="visitUs"></a></div></dialog>
      <dialog id="sgDlg" class="modal"><div class="dlg-h"><h2 data-i18n="sgTitle"></h2><button type="button" class="x" data-x aria-label="Close">×</button></div>
        <h3 class="h3" data-i18n="sgMeasure"></h3><p data-i18n="sgBra"></p><p data-i18n="sgWear"></p><p class="note" data-i18n="sgNote"></p>
        <a class="btn btn-wa" id="sgAsk" href="#" target="_blank" rel="noopener">${ic.wa}<span data-i18n="sgAsk"></span></a></dialog>
      <p id="toast" class="toast" role="status" hidden></p>`;
    $("#langBtn").onclick = () => setLang(lang === "te" ? "en" : "te");
    const dr = $("#drawer"), open = o => { dr.hidden = !o; $("#burger").setAttribute("aria-expanded", o); document.body.classList.toggle("lock", o); };
    $("#burger").onclick = () => open(dr.hidden);
    dr.addEventListener("click", e => { if (e.target.closest("[data-close]") || e.target.closest("a")) open(false); });
    const sg = e => { e.preventDefault(); $("#sgAsk").href = waLink(t("sgMsg")); $("#sgDlg").showModal(); };
    $("#sgBtn").onclick = sg; $("#sgBtn2").onclick = e => { open(false); sg(e); };
    $("#accBtn").onclick = () => $("#accDlg").showModal();
    $("#accBtn2").onclick = e => { e.preventDefault(); open(false); $("#accDlg").showModal(); };
    $("#cartBtn").onclick = () => { drawCart(); $("#cartDlg").showModal(); };
    document.querySelectorAll("dialog").forEach(d => { d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-x]")) d.close(); }); });
    $("#cartDlg").addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (b) return cart.change(b.dataset.k, +b.dataset.d);
      if (e.target.closest("#sendCart")) { window.open(waLink(cart.message()), "_blank", "noopener"); }
    });
    badges();
  }
  function drawCart() {
    const box = $("#cartBody"); if (!box) return; const l = cart.items();
    if (!l.length) { box.innerHTML = `<p class="center pad">${t("cartEmpty")}</p><p class="center"><a class="btn btn-maroon" href="shop.html" data-i18n="continueShop">${t("continueShop")}</a></p>`; return; }
    const tot = l.reduce((n, x) => n + x.price * x.qty, 0);
    box.innerHTML = `<ul class="cart-l">${l.map(x => `<li><div class="ci"><strong>${esc(x.name)}</strong><small>${x.size ? t("size") + ": " + esc(x.size) + " · " : ""}${rupee(x.price)}</small></div>
      <div class="qty"><button type="button" data-k="${esc(x.k)}" data-d="-1" aria-label="-">−</button><span>${x.qty}</span><button type="button" data-k="${esc(x.k)}" data-d="1" aria-label="+">+</button></div></li>`).join("")}</ul>
      <p class="cart-t"><span>${t("total")}</span><strong>${rupee(tot)}</strong></p><p class="note">${t("cartNote")}</p>
      <button id="sendCart" class="btn btn-wa btn-lg wide" type="button">${ic.wa}<span>${t("sendOrder")}</span></button>`;
  }
  function toast(m) { const e = $("#toast"); if (!e) return; e.textContent = m; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 2200); }

  function footer() {
    const so = S.social;
    $("#site-footer").innerHTML = `
      <footer class="ftr"><div class="wrap ftr-grid">
        <div><div class="ftr-brand"><b>SriSanthiSelection.com</b><span>${esc(S.nameTe)}</span></div><h2 data-i18n="topCategories"></h2><ul class="plain">${CATS.map(c => `<li><a href="shop.html?cat=${c.slug}">${esc(pick(c.en, c.te))}</a></li>`).join("")}</ul></div>
        <div><h2 data-i18n="helpT"></h2><ul class="plain">
          <li><a href="contact.html#contact" data-i18n="footContact"></a></li><li><a href="#" id="sgLink" data-i18n="sizeGuide"></a></li>
          <li><a href="about.html" data-i18n="footAbout"></a></li><li><a href="contact.html" data-i18n="footStore"></a></li><li><a href="wishlist.html" data-i18n="wishlist"></a></li></ul></div>
        <div><h2 data-i18n="visitUsF"></h2><address>${esc(S.address)}</address>
          <p><a href="${esc(S.directionsUrl)}" target="_blank" rel="noopener" data-i18n="getDirections"></a></p>
          <p><a class="btn btn-wa" href="${waLink("Hello Sri Santhi Selection, I would like to know about your products.")}" target="_blank" rel="noopener">${ic.wa}WhatsApp +91 ${S.phone}</a></p>
          <ul class="plain soc"><li><a href="${esc(so.facebook)}" target="_blank" rel="noopener">Facebook</a></li><li><a href="${esc(so.instagram)}" target="_blank" rel="noopener">Instagram</a></li><li><a href="${esc(so.youtube)}" target="_blank" rel="noopener">YouTube</a></li></ul></div>
      </div><div class="wrap copy">© ${new Date().getFullYear()} SriSanthiSelection.com, Rajahmundry. <span data-i18n="rights"></span></div></footer>
      <div class="stickybar" role="group" aria-label="Quick contact">
        <a class="btn btn-wa" href="${waLink("Hello Sri Santhi Selection, I would like to know about your products.")}" target="_blank" rel="noopener">${ic.wa}<span data-i18n="waOrder"></span></a>
        <a class="btn btn-call" href="tel:+91${S.phone}">${ic.call}<span data-i18n="callNow"></span></a></div>`;
    $("#sgLink").onclick = e => { e.preventDefault(); $("#sgBtn").click(); };
  }

  function ga() {
    const id = window.SSS.ga4Id; if (!id) return;
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + id; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", id);
  }

  function setMeta({ title, desc, image, url }) {
    if (title) { document.title = title; setTag('meta[property="og:title"]', title); }
    if (desc) { setTag('meta[name="description"]', desc); setTag('meta[property="og:description"]', desc); }
    if (image) setTag('meta[property="og:image"]', image);
    if (url) { setTag('link[rel="canonical"]', url, "href"); setTag('meta[property="og:url"]', url); }
  }
  function setTag(sel, val, attr = "content") { const e = document.querySelector(sel); if (e) e.setAttribute(attr, val); }
  function jsonld(obj) { const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(obj); document.head.appendChild(s); }

  window.UI = { $, esc, t, pick, rupee, waLink, img, placeholder, catName, subName, productCard, isOpen, applyLang, setMeta, jsonld, wish, cart, toast, ic, get lang() { return lang; } };
  document.addEventListener("click", e => { const h = e.target.closest("[data-wish]"); if (!h) return; e.preventDefault(); const on = wish.toggle(h.dataset.wish); document.querySelectorAll(`[data-wish="${h.dataset.wish}"]`).forEach(x => x.setAttribute("aria-pressed", on)); });
  document.addEventListener("DOMContentLoaded", () => { header(); footer(); applyLang(); drawCart(); ga(); });
  document.addEventListener("langchange", () => { drawCart(); });
})();
