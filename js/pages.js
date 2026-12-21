/* Page logic. Each page is chosen by <body data-page="...">. */
(function () {
  const { $, esc, t, pick, rupee, waLink, img, catName, subName, productCard, isOpen, setMeta, jsonld } = UI;
  const C = window.SSS, S = C.shop, page = document.body.dataset.page;
  const qs = new URLSearchParams(location.search);
  const fail = el => { if (el) el.innerHTML = `<p class="center">Could not load products. Please refresh or WhatsApp us.</p>`; };

  const pages = {
    async home() {
      const [prods, set] = await Promise.all([Store.products(), Store.settings()]);
      let tab = "";
      const banners = (set.banners || []).filter(b => b.active !== false);
      const track = $("#slides"), dots = $("#dots");
      let cur = 0, paused = matchMedia("(prefers-reduced-motion: reduce)").matches, timer;
      const drawSlides = () => {
        track.innerHTML = banners.map((b, i) => `<div class="slide ${b.image ? "has-img" : ""} v${i % 3}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${banners.length}" ${b.image ? `style="background-image:linear-gradient(90deg,rgba(60,6,22,.78),rgba(60,6,22,.25)),url('${esc(b.image)}')"` : ""}>
          <div class="wrap sin"><div class="stext"><h1>${esc(pick(b.title, b.title_te))}</h1><p>${esc(pick(b.subtitle, b.subtitle_te))}</p>
          <a class="btn btn-gold btn-lg" href="${esc(b.link || "shop.html")}" ${i ? 'tabindex="-1"' : ""}>${t("shopNow")}</a></div></div></div>`).join("");
        dots.innerHTML = banners.map((_, i) => `<button type="button" class="dot" aria-label="${t("slide")} ${i + 1}" aria-current="${i === cur}" data-i="${i}"></button>`).join("");
      };
      const go = i => { cur = (i + banners.length) % banners.length; track.scrollTo({ left: cur * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); mark(); };
      const mark = () => { dots.querySelectorAll(".dot").forEach((d, i) => d.setAttribute("aria-current", i === cur)); track.querySelectorAll(".slide").forEach((sl, i) => { sl.setAttribute("aria-hidden", i !== cur); sl.querySelector("a").tabIndex = i === cur ? 0 : -1; }); };
      const tick = () => { clearInterval(timer); if (!paused && banners.length > 1) timer = setInterval(() => go(cur + 1), 6000); };
      const setPause = p => { paused = p; const b = $("#pauseBtn"); b.setAttribute("aria-pressed", p); b.setAttribute("aria-label", t(p ? "play" : "pause")); b.innerHTML = p ? "&#9654;" : "&#10074;&#10074;"; tick(); };
      track.addEventListener("scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== cur) { cur = i; mark(); } }, { passive: true });
      $("#prevBtn").onclick = () => { go(cur - 1); tick(); }; $("#nextBtn").onclick = () => { go(cur + 1); tick(); };
      dots.onclick = e => { const d = e.target.closest(".dot"); if (d) { go(+d.dataset.i); tick(); } };
      $("#pauseBtn").onclick = () => setPause(!paused);
      $("#hero").addEventListener("mouseenter", () => clearInterval(timer)); $("#hero").addEventListener("mouseleave", tick);
      $("#hero").addEventListener("focusin", () => clearInterval(timer)); $("#hero").addEventListener("focusout", tick);
      if (banners.length < 2) $("#heroCtl").hidden = true;

      const render = () => {
        drawSlides(); mark(); setPause(paused);
        $("#catGrid").innerHTML = C.categories.map(c => `<a class="catcard" href="shop.html?cat=${c.slug}"><span class="cat-art" aria-hidden="true"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M12 6a2 2 0 1 0-2-2M12 6v2l8 6a1.500 1.500 0 0 1-1 2.700H5A1.500 1.500 0 0 1 4 14l8-6"/></svg></span><span class="cat-name">${esc(pick(c.en, c.te))}</span><span class="cat-sub">${esc(pick(c.blurb, c.blurbTe))}</span></a>`).join("");
        $("#tabs").innerHTML = [`<button class="chip" data-c="" aria-pressed="${!tab}">${t("all")}</button>`].concat(C.categories.map(c => `<button class="chip" data-c="${c.slug}" aria-pressed="${tab === c.slug}">${esc(pick(c.en, c.te))}</button>`)).join("");
        const list = prods.filter(p => !tab || p.category === tab).slice(0, 8);
        $("#colGrid").innerHTML = list.length ? list.map(productCard).join("") : `<p class="center">${t("noProducts")}</p>`;
        $("#colMore").href = "shop.html" + (tab ? "?cat=" + tab : "");
        const nw = prods.filter(p => p.is_new).slice(0, 4);
        $("#newGrid").innerHTML = nw.map(productCard).join(""); $("#newSec").hidden = !nw.length;
        const off = prods.filter(p => p.offer_tag).slice(0, 4);
        $("#offerGrid").innerHTML = off.map(productCard).join("");
        $("#offerNotes").innerHTML = (set.offers || []).filter(o => o.active).map(o => `<div class="offer"><h3>${esc(pick(o.title, o.title_te))}</h3><p>${esc(pick(o.text, o.text_te))}</p></div>`).join("");
        $("#offersSec").hidden = !off.length && !$("#offerNotes").children.length;
        $("#testi").innerHTML = (set.testimonials || []).map(x => `<figure class="testi"><blockquote>“${esc(pick(x.text, x.text_te))}”</blockquote><figcaption>— ${esc(x.name)}</figcaption></figure>`).join("");
        $("#openState").textContent = isOpen() ? t("openNow") : t("closedNow"); $("#openState").className = "pill " + (isOpen() ? "ok" : "no");
      };
      $("#tabs").onclick = e => { const b = e.target.closest(".chip"); if (b) { tab = b.dataset.c; render(); } };
      render(); document.addEventListener("langchange", render);
    },

    async shop() {
      const prods = await Store.products(), grid = $("#grid");
      let cat = qs.get("cat") || "", sub = qs.get("sub") || "", tag = qs.get("tag") || "", q = (qs.get("q") || "").trim(), sort = "new";
      const render = () => {
        const chips = [`<button class="chip" data-k="" aria-pressed="${!cat && !tag && !q}">${t("all")}</button>`, `<button class="chip" data-k="tag:new" aria-pressed="${tag === "new"}">${t("newArrivalsM")}</button>`]
          .concat(C.categories.map(c => `<button class="chip" data-k="cat:${c.slug}" aria-pressed="${cat === c.slug && !sub}">${esc(pick(c.en, c.te))}</button>`))
          .concat([`<button class="chip chip-sale" data-k="tag:offer" aria-pressed="${tag === "offer"}">${t("sale")}</button>`]);
        $("#chips").innerHTML = chips.join("");
        const cobj = C.categories.find(c => c.slug === cat);
        $("#subchips").innerHTML = cobj && cobj.subs.length ? cobj.subs.map(s => `<button class="chip chip-s" data-k="sub:${s.slug}" aria-pressed="${sub === s.slug}">${esc(pick(s.en, s.te))}</button>`).join("") : "";
        const ql = q.toLowerCase();
        const hit = p => !ql || [p.name, p.name_te, p.description, catName(p.category), (C.categories.find(c => c.slug === p.category) || {}).en].join(" ").toLowerCase().includes(ql);
        let list = prods.filter(p => (!cat || p.category === cat) && (!sub || p.sub === sub) && (tag !== "new" || p.is_new) && (tag !== "offer" || p.offer_tag) && hit(p));
        list.sort((a, b) => sort === "lo" ? a.price - b.price : sort === "hi" ? b.price - a.price : 0);
        grid.innerHTML = list.length ? list.map(productCard).join("") : `<p class="center">${t("noProducts")}</p>`;
        const title = q ? `${list.length} ${t("results")} “${q}”` : tag === "offer" ? t("sale") : tag === "new" ? t("newArrivalsM") : sub ? subName(cat, sub) : cat ? catName(cat) : t("allProducts");
        $("#shopTitle").textContent = title;
        const co = C.categories.find(c => c.slug === cat);
        setMeta({ title: `${q ? "Search" : tag === "offer" ? "Sale & Offers" : co ? co.en : "Nightwear, Bras, Panties & More"} in Rajahmundry | SriSanthiSelection.com` });
      };
      document.addEventListener("click", e => {
        const b = e.target.closest(".chip"); if (!b || b.dataset.k === undefined) return; const [k, v] = b.dataset.k.split(":");
        q = ""; $("#searchInput").value = "";
        if (!k) { cat = sub = tag = ""; } else if (k === "cat") { cat = v; sub = ""; tag = ""; } else if (k === "sub") sub = v; else if (k === "tag") { tag = v; cat = sub = ""; }
        history.replaceState(null, "", "?" + new URLSearchParams(Object.entries({ cat, sub, tag }).filter(([, v]) => v)).toString()); render();
      });
      $("#sort").onchange = e => { sort = e.target.value; render(); };
      render(); document.addEventListener("langchange", render);
    },

    async product() {
      const [p, set] = await Promise.all([Store.product(qs.get("id")), Store.settings()]), box = $("#pd");
      if (!p) { box.innerHTML = `<p class="center">${t("noProducts")} <a href="shop.html">${t("back")}</a></p>`; return; }
      let size = "", cur = 0;
      const msg = () => `Hello Sri Santhi Selection, I want to order:\n*${p.name}*\nSize: ${size}\nPrice: ${rupee(p.price)}\n${location.origin}${location.pathname}?id=${p.id}`;
      const upi = () => {
        const pay = set.payment || {}; if (!pay.enabled || !pay.upi_id) return "";
        return "upi://pay?pa=" + encodeURIComponent(pay.upi_id) + "&pn=" + encodeURIComponent(pay.payee_name || S.name) + "&am=" + p.price + "&cu=INR&tn=" + encodeURIComponent(p.name);
      };
      const render = () => {
        const name = pick(p.name, p.name_te), desc = pick(p.description, p.description_te), imgs = p.images.length ? p.images : [""];
        const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
        box.innerHTML = `
          <div class="gal"><div class="gal-main">${img(imgs[cur], name, { lazy: false, w: 600, h: 750 })}</div>
            ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((s, i) => `<button type="button" data-i="${i}" aria-label="Photo ${i + 1}" aria-pressed="${i === cur}">${img(s, "", { w: 80, h: 100 })}</button>`).join("")}</div>` : ""}</div>
          <div class="info">
            <p class="crumb"><a href="shop.html?cat=${p.category}">${esc(catName(p.category))}</a> › ${esc(subName(p.category, p.sub))}</p>
            <div class="title-row"><h1>${esc(name)}</h1><button type="button" class="heart heart-lg" data-wish="${esc(p.id)}" aria-pressed="${UI.wish.has(p.id)}" aria-label="${t("saveFav")}">${UI.ic.heart}</button></div>
            <p class="price big"><strong>${rupee(p.price)}</strong>${off ? ` <s>${rupee(p.mrp)}</s> <span class="save">${off}% OFF</span>` : ""}${p.offer_tag && !off ? ` <span class="b b-off">${esc(p.offer_tag)}</span>` : ""}</p>
            <p class="stock ${p.in_stock ? "ok" : "no"}">${p.in_stock ? t("inStock") : t("outOfStock")}</p>
            <p class="desc">${esc(desc)}</p>
            ${p.sizes.length ? `<fieldset class="sizes"><legend>${t("sizes")}</legend>${p.sizes.map(s => `<button type="button" class="size" data-s="${esc(s)}" aria-pressed="${s === size}">${esc(s)}</button>`).join("")}</fieldset>` : ""}
            <p id="sizeErr" class="err" role="alert" hidden>${t("pickSize")}</p>
            <div class="cta">
              <a id="waBtn" class="btn btn-wa btn-lg ${p.in_stock ? "" : "disabled"}" href="#" ${p.in_stock ? "" : 'aria-disabled="true"'}>${t("orderWa")}</a>
              ${p.in_stock ? `<button id="cartAdd" class="btn btn-maroon btn-lg" type="button">${t("addToCart")}</button>` : ""}
              <a class="btn btn-call btn-lg" href="tel:+91${S.phone}">${t("call")}</a>
              ${upi() && p.in_stock ? `<a id="upiBtn" class="btn btn-upi btn-lg" href="#">${t("payUpi")} · ${rupee(p.price)}</a>` : ""}
            </div>
            <p class="note">${t("payAtShop")}</p>
          </div>`;
        setMeta({ title: `${p.name} – Price ${rupee(p.price)} | SriSanthiSelection.com, Rajahmundry`, desc: `${p.name} at SriSanthiSelection.com, Rajahmundry. ${p.description}`.slice(0, 160), image: p.images[0] || "" });
      };
      render();
      box.addEventListener("click", e => {
        const th = e.target.closest(".thumbs button"); if (th) { cur = +th.dataset.i; render(); return; }
        const sz = e.target.closest(".size"); if (sz) { size = sz.dataset.s; box.querySelectorAll(".size").forEach(b => b.setAttribute("aria-pressed", b === sz)); $("#sizeErr").hidden = true; return; }
        const go = e.target.closest("#waBtn,#upiBtn,#cartAdd"); if (!go) return; e.preventDefault();
        if (go.classList.contains("disabled")) return;
        if (p.sizes.length && !size) { const er = $("#sizeErr"); er.hidden = false; er.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
        if (go.id === "cartAdd") { UI.cart.add(p, size); UI.toast(t("added")); return; }
        if (go.id === "waBtn") window.open(waLink(msg()), "_blank", "noopener"); else location.href = upi();
      });
      document.addEventListener("langchange", render);
      jsonld({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: p.images.length ? p.images : undefined,
        category: catName(p.category), brand: { "@type": "Brand", name: S.name },
        offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: "https://schema.org/" + (p.in_stock ? "InStock" : "OutOfStock"), url: location.href, seller: { "@type": "Organization", name: S.name } } });
    },

    async wishlist() {
      const prods = await Store.products(), g = $("#grid");
      const render = () => { const ids = UI.wish.ids(), list = prods.filter(p => ids.includes(String(p.id)));
        g.innerHTML = list.length ? list.map(productCard).join("") : `<p class="center">${t("wishlistEmpty")}</p>`; };
      render(); document.addEventListener("langchange", render);
      document.addEventListener("wishchange", () => setTimeout(render, 0));
    },
    contact() {
      const f = $("#enq");
      f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f);
        window.open(waLink(`Hello Sri Santhi Selection,\nName: ${d.get("name")}\nPhone: ${d.get("phone")}\n${d.get("message")}`), "_blank", "noopener"); });
      const render = () => { $("#hoursList").innerHTML = S.hours.map(h => `<li><span>${esc(pick(h.en, h.te))}</span><strong>${h.time}</strong></li>`).join("");
        $("#openState").textContent = isOpen() ? t("openNow") : t("closedNow"); $("#openState").className = "pill " + (isOpen() ? "ok" : "no"); };
      render(); document.addEventListener("langchange", render);
    },
    about() {}
  };

  document.addEventListener("DOMContentLoaded", () => { try { const r = pages[page] && pages[page](); if (r && r.catch) r.catch(e => { console.error(e); fail($("#grid") || $("#pd")); }); } catch (e) { console.error(e); } });
})();
