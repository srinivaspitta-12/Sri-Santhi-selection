/* Data layer: Supabase when configured, otherwise DEMO MODE (data/sample.json + this browser's localStorage). */
(function () {
  const C = window.SSS, LS = "sss_demo_v1";
  const live = !!(C.supabaseUrl && C.supabaseAnonKey);
  let sb = null;

  function getSb() {
    if (sb || !live) return Promise.resolve(sb);
    return new Promise((res, rej) => {
      const done = () => { sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey); res(sb); };
      if (window.supabase) return done();
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = done; s.onerror = () => rej(new Error("Could not load Supabase")); document.head.appendChild(s);
    });
  }
  const base = (location.pathname.includes("/admin/") ? "../" : "");
  async function sample() { const r = await fetch(base + "data/sample.json"); return r.json(); }
  function demoRead() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
  function demoWrite(d) { localStorage.setItem(LS, JSON.stringify(d)); }
  async function demoData() { return demoRead() || sample(); }

  const norm = p => ({ sizes: [], images: [], offer_tag: "", is_new: false, in_stock: true, mrp: 0, ...p,
    price: Number(p.price) || 0, mrp: Number(p.mrp) || 0 });

  window.Store = {
    live,
    async products() {
      if (!live) return (await demoData()).products.map(norm);
      const c = await getSb();
      const { data, error } = await c.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error; return data.map(norm);
    },
    async product(id) { return (await this.products()).find(p => String(p.id) === String(id)); },
    async settings() {
      const def = { payment: { enabled: false }, banners: [], offers: [], testimonials: [] };
      if (!live) return { ...def, ...(await demoData()).settings };
      const c = await getSb();
      const { data, error } = await c.from("settings").select("key,value");
      if (error) throw error;
      const out = { ...def }; data.forEach(r => out[r.key] = r.value); return out;
    },
    /* ---- admin only ---- */
    async saveProduct(p) {
      if (!live) {
        const d = await demoData(); const i = d.products.findIndex(x => x.id === p.id);
        if (!p.id) p.id = "d" + Date.now();
        i >= 0 ? d.products[i] = p : d.products.unshift(p); demoWrite(d); return p;
      }
      const c = await getSb(); const row = { ...p }; if (!row.id) delete row.id;
      const { data, error } = await c.from("products").upsert(row).select().single();
      if (error) throw error; return data;
    },
    async deleteProduct(id) {
      if (!live) { const d = await demoData(); d.products = d.products.filter(p => p.id !== id); return demoWrite(d); }
      const c = await getSb(); const { error } = await c.from("products").delete().eq("id", id); if (error) throw error;
    },
    async saveSetting(key, value) {
      if (!live) { const d = await demoData(); d.settings[key] = value; return demoWrite(d); }
      const c = await getSb(); const { error } = await c.from("settings").upsert({ key, value }); if (error) throw error;
    },
    async uploadImage(file) {
      const blob = await shrink(file, 1000);
      if (!live) return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
      const c = await getSb(); const path = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
      const { error } = await c.storage.from("product-images").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error; return c.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    },
    async auth() { return getSb(); },
    resetDemo() { localStorage.removeItem(LS); }
  };

  /* Compress photos in the browser so phone photos (5 MB) become ~100 KB. */
  function shrink(file, max) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        cv.toBlob(b => b ? res(b) : rej(new Error("Image error")), "image/jpeg", 0.82);
      };
      img.onerror = () => rej(new Error("Could not read that photo")); img.src = url;
    });
  }
})();
