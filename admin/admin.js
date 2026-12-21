(function () {
  const $ = s => document.querySelector(s), C = window.SSS, esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SIZES = ["S", "M", "L", "XL", "XXL", "XXXL", "28B", "30B", "32B", "34B", "36B", "38B", "40B", "32C", "34C", "36C", "Free Size"];
  let products = [], settings = {}, editing = null, photos = [], sizes = [];
  const toast = m => { const t = $("#toast"); t.textContent = m; t.hidden = false; setTimeout(() => t.hidden = true, 2200); };

  /* ---------- login ---------- */
  async function start() {
    if (!Store.live) { $("#demoBar").hidden = false; $("#em").required = false; $("#em").closest("form").querySelectorAll("[for=em],#em").forEach(x => x.hidden = true); }
    let ok = !Store.live ? sessionStorage.getItem("sss_demo_in") === "1" : false;
    if (Store.live) { const c = await Store.auth(); ok = !!(await c.auth.getSession()).data.session; }
    ok ? show() : ($("#login").hidden = false, $("#app").hidden = true);
  }
  $("#loginForm").onsubmit = async e => {
    e.preventDefault(); $("#loginErr").textContent = "";
    if (!Store.live) { if ($("#pw").value === "demo") { sessionStorage.setItem("sss_demo_in", "1"); show(); } else $("#loginErr").textContent = "Wrong password (demo password is: demo)"; return; }
    const c = await Store.auth(); const { error } = await c.auth.signInWithPassword({ email: $("#em").value, password: $("#pw").value });
    error ? $("#loginErr").textContent = "Wrong email or password" : show();
  };
  $("#logout").onclick = async () => { sessionStorage.removeItem("sss_demo_in"); if (Store.live) await (await Store.auth()).auth.signOut(); location.reload(); };
  async function show() { $("#login").hidden = true; $("#app").hidden = false; await load(); }
  async function load() { [products, settings] = await Promise.all([Store.products(), Store.settings()]); list(); fillOffers(); fillPay(); }

  document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
    document.querySelectorAll(".tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
    document.querySelectorAll(".pane").forEach(p => p.hidden = p.id !== "t-" + b.dataset.t);
  });

  /* ---------- products ---------- */
  function list() {
    const q = $("#q").value.toLowerCase();
    $("#plist").innerHTML = products.filter(p => p.name.toLowerCase().includes(q)).map(p => `<li>
      <img src="${esc(p.images[0] || "")}" alt="" onerror="this.style.visibility='hidden'">
      <div class="t"><b>${esc(p.name)}</b><small>₹${p.price} · ${p.in_stock ? "In stock" : "OUT OF STOCK"}${p.is_new ? " · New" : ""}${p.offer_tag ? " · " + esc(p.offer_tag) : ""}</small></div>
      <div class="acts"><button class="mini" data-a="stock" data-id="${esc(p.id)}">${p.in_stock ? "Mark sold out" : "Mark in stock"}</button>
      <button class="mini" data-a="edit" data-id="${esc(p.id)}">Edit</button><button class="mini del" data-a="del" data-id="${esc(p.id)}">Delete</button></div></li>`).join("") || "<li>No products yet. Tap “+ Add product”.</li>";
  }
  $("#q").oninput = list;
  $("#plist").onclick = async e => {
    const b = e.target.closest("button"); if (!b) return; const p = products.find(x => String(x.id) === b.dataset.id);
    try {
      if (b.dataset.a === "edit") openForm(p);
      if (b.dataset.a === "stock") { p.in_stock = !p.in_stock; await Store.saveProduct(p); toast("Saved"); list(); }
      if (b.dataset.a === "del" && confirm(`Delete “${p.name}”? This cannot be undone.`)) { await Store.deleteProduct(p.id); toast("Deleted"); await load(); }
    } catch (err) { alert("Could not save: " + err.message); }
  };
  $("#addBtn").onclick = () => openForm(null);

  function fillCats(cat, sub) {
    $("#f-cat").innerHTML = C.categories.map(c => `<option value="${c.slug}">${esc(c.en)}</option>`).join(""); $("#f-cat").value = cat;
    const subs = C.categories.find(c => c.slug === $("#f-cat").value).subs;
    $("#f-sub").innerHTML = subs.map(s => `<option value="${s.slug}">${esc(s.en)}</option>`).join(""); if (sub) $("#f-sub").value = sub;
  }
  $("#f-cat").onchange = () => fillCats($("#f-cat").value);
  function drawSizes() { $("#sizeChips").innerHTML = SIZES.map(s => `<button type="button" aria-pressed="${sizes.includes(s)}" data-s="${esc(s)}">${s}</button>`).join(""); }
  $("#sizeChips").onclick = e => { const b = e.target.closest("button"); if (!b) return; const s = b.dataset.s; sizes = sizes.includes(s) ? sizes.filter(x => x !== s) : [...sizes, s]; drawSizes(); };
  function drawPhotos() { $("#photos").innerHTML = photos.map((u, i) => `<div><img src="${esc(u)}" alt="Photo ${i + 1}"><button type="button" data-i="${i}" aria-label="Remove photo">×</button></div>`).join(""); }
  $("#photos").onclick = e => { const b = e.target.closest("button"); if (b) { photos.splice(+b.dataset.i, 1); drawPhotos(); } };
  $("#pickPhoto").onclick = () => $("#f-file").click();
  $("#f-file").onchange = async e => {
    $("#ferr").textContent = "Uploading photos…";
    try { for (const f of e.target.files) photos.push(await Store.uploadImage(f)); drawPhotos(); $("#ferr").textContent = ""; }
    catch (err) { $("#ferr").textContent = err.message; } e.target.value = "";
  };
  function openForm(p) {
    editing = p; $("#dtitle").textContent = p ? "Edit product" : "Add product"; $("#ferr").textContent = "";
    fillCats(p ? p.category : C.categories[0].slug, p && p.sub);
    $("#f-name").value = p ? p.name : ""; $("#f-nate").value = p ? p.name_te || "" : ""; $("#f-price").value = p ? p.price : ""; $("#f-mrp").value = p && p.mrp ? p.mrp : "";
    $("#f-desc").value = p ? p.description || "" : ""; $("#f-dte").value = p ? p.description_te || "" : ""; $("#f-offer").value = p ? p.offer_tag || "" : "";
    $("#f-new").checked = p ? !!p.is_new : true; $("#f-stock").checked = p ? p.in_stock : true;
    photos = p ? [...p.images] : []; sizes = p ? p.sizes.filter(s => SIZES.includes(s)) : []; $("#f-extra").value = p ? p.sizes.filter(s => !SIZES.includes(s)).join(", ") : "";
    drawSizes(); drawPhotos(); $("#dlg").showModal();
  }
  $("#cancel").onclick = () => $("#dlg").close();
  $("#pform").onsubmit = async e => {
    e.preventDefault();
    const extra = $("#f-extra").value.split(",").map(s => s.trim()).filter(Boolean);
    const p = { ...(editing || {}), name: $("#f-name").value.trim(), name_te: $("#f-nate").value.trim(), category: $("#f-cat").value, sub: $("#f-sub").value,
      price: +$("#f-price").value, mrp: +$("#f-mrp").value || 0, sizes: [...sizes, ...extra], images: photos, description: $("#f-desc").value.trim(), description_te: $("#f-dte").value.trim(),
      offer_tag: $("#f-offer").value.trim(), is_new: $("#f-new").checked, in_stock: $("#f-stock").checked };
    try { await Store.saveProduct(p); $("#dlg").close(); toast("Saved ✓"); await load(); } catch (err) { $("#ferr").textContent = "Could not save: " + err.message; }
  };

  /* ---------- offers / banner / reviews ---------- */
  let offers = [], testis = [], banners = [];
  const row = (o, i, k, f) => `<div class="box rowx" data-k="${k}" data-i="${i}">${f.map(([n, l, tx]) => `<label>${l}</label>${tx ? `<textarea rows="2" data-f="${n}">${esc(o[n] || "")}</textarea>` : `<input data-f="${n}" value="${esc(o[n] || "")}">`}`).join("")}
    ${k === "o" ? `<label class="sw"><input type="checkbox" data-f="active" ${o.active ? "checked" : ""}> <span>Show this offer</span></label>` : ""}<button class="mini del" data-rm="${k}${i}" type="button">Remove</button></div>`;
  function fillOffers() {
    offers = (settings.offers || []).map(x => ({ ...x })); testis = (settings.testimonials || []).map(x => ({ ...x })); banners = (settings.banners || []).map(x => ({ ...x }));
    drawOffers();
  }
  function drawOffers() {
    $("#bannerBox").innerHTML = banners.map((b, i) => `<div class="rowx" data-bi="${i}">` + [["title", "Headline (English)"], ["title_te", "Headline (Telugu)"], ["subtitle", "Sub-text (English)"], ["subtitle_te", "Sub-text (Telugu)"], ["link", "Button goes to (e.g. shop.html?cat=bras)"]].map(([n, l]) => `<label>${l}</label><input data-b="${n}" value="${esc(b[n] || "")}">`).join("") +
      `<label>Banner photo (optional)</label><div class="photos">${b.image ? `<div><img src="${esc(b.image)}" alt="Banner ${i + 1}"><button type="button" data-rmimg="${i}" aria-label="Remove photo">×</button></div>` : ""}</div><input type="file" data-bfile="${i}" accept="image/*">
      <label class="sw"><input type="checkbox" data-b="active" ${b.active !== false ? "checked" : ""}> <span>Show this slide</span></label><button class="mini del" type="button" data-rmb="${i}">Remove slide</button></div>`).join("") + `<button id="addBanner" class="btn btn-o" type="button">+ Add slide</button>`;
    $("#offerBox").innerHTML = offers.map((o, i) => row(o, i, "o", [["title", "Title (English)"], ["title_te", "Title (Telugu)"], ["text", "Text (English)", 1], ["text_te", "Text (Telugu)", 1]])).join("");
    $("#testiBox").innerHTML = testis.map((o, i) => row(o, i, "t", [["name", "Customer name"], ["text", "Review (English)", 1], ["text_te", "Review (Telugu)", 1]])).join("");
  }
  function collect() {
    document.querySelectorAll("#bannerBox [data-bi]").forEach(r => { const b = banners[+r.dataset.bi];
      r.querySelectorAll("[data-b]").forEach(i => b[i.dataset.b] = i.type === "checkbox" ? i.checked : i.value); });
    document.querySelectorAll("#offerBox .rowx,#testiBox .rowx").forEach(r => { const a = r.dataset.k === "o" ? offers : testis, o = a[+r.dataset.i];
      r.querySelectorAll("[data-f]").forEach(f => o[f.dataset.f] = f.type === "checkbox" ? f.checked : f.value); });
  }
  $("#t-offers").addEventListener("click", e => {
    const d = e.target.dataset;
    if (d.rmimg !== undefined) { collect(); banners[+d.rmimg].image = ""; drawOffers(); }
    if (d.rmb !== undefined) { collect(); banners.splice(+d.rmb, 1); drawOffers(); }
    if (e.target.id === "addBanner") { collect(); banners.push({ active: true, link: "shop.html" }); drawOffers(); }
    if (d.rm) { collect(); (d.rm[0] === "o" ? offers : testis).splice(+d.rm.slice(1), 1); drawOffers(); }
  });
  $("#t-offers").addEventListener("change", async e => { const i = e.target.dataset.bfile; if (i !== undefined) { collect(); try { banners[+i].image = await Store.uploadImage(e.target.files[0]); drawOffers(); } catch (err) { alert(err.message); } } });
  $("#addOffer").onclick = () => { collect(); offers.push({ active: true }); drawOffers(); };
  $("#addTesti").onclick = () => { collect(); testis.push({}); drawOffers(); };
  $("#saveOffers").onclick = async () => { collect(); try { await Store.saveSetting("banners", banners); await Store.saveSetting("offers", offers); await Store.saveSetting("testimonials", testis); toast("Saved ✓"); } catch (err) { alert("Could not save: " + err.message); } };

  /* ---------- payment ---------- */
  function fillPay() { const p = settings.payment || {}; $("#payOn").checked = !!p.enabled; $("#upi").value = p.upi_id || ""; $("#payee").value = p.payee_name || C.shop.name; }
  $("#savePay").onclick = async () => {
    const v = { enabled: $("#payOn").checked, upi_id: $("#upi").value.trim(), payee_name: $("#payee").value.trim() };
    if (v.enabled && !/^[\w.\-]{2,}@[\w]{2,}$/.test(v.upi_id)) return alert("Please enter a valid UPI ID like name@bank");
    try { await Store.saveSetting("payment", v); toast("Saved ✓"); } catch (err) { alert("Could not save: " + err.message); }
  };
  start();
})();
