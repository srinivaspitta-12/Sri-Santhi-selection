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
    return `<a class="card ${p.in_stock ? "" : "oos"}" href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="card-img">${img(p.images[0], name)}
        <div class="badges">${p.is_new ? `<span class="b b-new">${t("new")}</span>` : ""}${p.offer_tag ? `<span class="b b-off">${esc(p.offer_tag)}</span>` : ""}${!p.in_stock ? `<span class="b b-oos">${t("outOfStock")}</span>` : ""}</div></div>
      <div class="card-body"><p class="card-t">${esc(name)}</p>
      <p class="price"><strong>${rupee(p.price)}</strong>${off ? ` <s>${rupee(p.mrp)}</s> <span class="save">${off}%</span>` : ""}</p></div></a>`;
  }

  function isOpen() {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const hm = now.getHours() * 60 + now.getMinutes(), d = now.getDay();
    return S.hours.some(h => h.days.includes(d) && hm >= toM(h.open) && hm < toM(h.close));
  }
  const toM = s => { const [a, b] = s.split(":"); return +a * 60 + +b; };

  function header() {
    const page = document.body.dataset.page;
    const nav = [["home", "index.html"], ["shop", "shop.html"], ["offers", "shop.html?tag=offer"], ["about", "about.html"], ["contact", "contact.html"]];
    $("#site-header").innerHTML = `
      <div class="topbar"><span data-i18n="tagline"></span></div>
      <header class="hdr"><div class="wrap hdr-in">
        <a class="logo" href="index.html" aria-label="${esc(S.name)}"><span class="logo-te">${esc(S.nameTe)}</span><span class="logo-en">${esc(S.name)}</span></a>
        <nav id="nav" class="nav" aria-label="Main">${nav.map(([k, h]) => `<a href="${h}" data-i18n="${k}" ${page === k ? 'aria-current="page"' : ""}></a>`).join("")}</nav>
        <div class="hdr-act">
          <button class="lang" id="langBtn" type="button" data-i18n="lang" lang="en"></button>
          <a class="btn btn-sm btn-wa hide-m" href="${waLink("Hello Sri Santhi Selection, I would like to know about your products.")}" target="_blank" rel="noopener" data-i18n="waOrder"></a>
          <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="nav" data-i18n-aria="menu"><span></span><span></span><span></span></button>
        </div></div></header>`;
    $("#langBtn").onclick = () => setLang(lang === "te" ? "en" : "te");
    $("#burger").onclick = e => { const o = $("#nav").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
  }

  function footer() {
    const so = S.social;
    $("#site-footer").innerHTML = `
      <footer class="ftr"><div class="wrap ftr-grid">
        <div><div class="logo-te light">${esc(S.nameTe)}</div><div class="logo-en light">${esc(S.name)}</div>
          <p class="muted-l">${esc(S.address)}</p>
          <p><a href="tel:+91${S.phone}">+91 ${S.phone}</a></p></div>
        <div><h2 data-i18n="quickLinks"></h2><ul class="plain">
          <li><a href="index.html" data-i18n="home"></a></li><li><a href="shop.html" data-i18n="shop"></a></li>
          <li><a href="shop.html?tag=offer" data-i18n="offers"></a></li><li><a href="about.html" data-i18n="about"></a></li><li><a href="contact.html" data-i18n="contact"></a></li></ul></div>
        <div><h2 data-i18n="followUs"></h4><ul class="plain soc">
          <li><a href="${esc(so.facebook)}" target="_blank" rel="noopener">Facebook</a></li>
          <li><a href="${esc(so.instagram)}" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="${esc(so.youtube)}" target="_blank" rel="noopener">YouTube</a></li></ul></div>
      </div><div class="wrap copy">© ${new Date().getFullYear()} ${esc(S.name)}. <span data-i18n="rights"></span></div></footer>
      <div class="stickybar" role="group" aria-label="Quick contact">
        <a class="btn btn-wa" href="${waLink("Hello Sri Santhi Selection, I would like to know about your products.")}" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.2 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.2.1.400 0 .5l-.3.500-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1.100c.2-.3.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg><span data-i18n="waOrder"></span></a>
        <a class="btn btn-call" href="tel:+91${S.phone}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.600 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z"/></svg><span data-i18n="callNow"></span></a>
      </div>`;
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

  window.UI = { $, esc, t, pick, rupee, waLink, img, placeholder, catName, subName, productCard, isOpen, applyLang, setMeta, jsonld, get lang() { return lang; } };
  document.addEventListener("DOMContentLoaded", () => { header(); footer(); applyLang(); ga(); });
})();
