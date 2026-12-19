// Regenerates sitemap.xml with every product page. Run:  node tools/build-sitemap.mjs
// Uses Supabase if js/config.js has keys, otherwise data/sample.json.
import fs from "node:fs";
const cfg = fs.readFileSync("js/config.js", "utf8");
const get = k => (cfg.match(new RegExp(k + ':\\s*"([^"]*)"')) || [])[1] || "";
const url = get("supabaseUrl"), key = get("supabaseAnonKey"), site = get("siteUrl") || "https://srisanthiselection.com";
let products;
if (url && key) {
  const r = await fetch(`${url}/rest/v1/products?select=id,created_at`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  products = await r.json();
} else products = JSON.parse(fs.readFileSync("data/sample.json", "utf8")).products;
const u = (p, pr) => `  <url><loc>${site}${p}</loc><priority>${pr}</priority></url>`;
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [u("/", "1.0"), u("/shop", "0.9"), u("/about", "0.6"), u("/contact", "0.7"), ...products.map(p => u("/product?id=" + encodeURIComponent(p.id), "0.8"))].join("\n") + "\n</urlset>\n";
fs.writeFileSync("sitemap.xml", xml); console.log("sitemap.xml written with", products.length, "products");
