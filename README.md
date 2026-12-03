# Sri Santhi Selection – website

Static site (plain HTML, CSS, JS – no build step) for GitHub Pages. Orders go to WhatsApp via a cart.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
(A local server is needed because the page loads `content/content.json`.)

## Edit content
Everything (shop name, address, timings, WhatsApp number, map, categories, products, FAQ, hero text) is in `content/content.json`.
- Add a photo: put the file in `images/` and set the matching `"image"` (or `"images": [...]`) path, e.g. `"image": "images/nighties.webp"`. Empty = a marked `[ADD: …]` placeholder is shown.
- Phone: `contact.phone` uses the same number as WhatsApp (+917207634772); change it there if the call number differs.
- Add social links: `"social": [{"name": "Instagram", "url": "https://…"}]`.
- Add a product: copy an entry in `products` with a new unique `id`.

## Deploy (GitHub Pages)
Repo Settings → Pages → Source: "Deploy from a branch" → choose the branch and `/ (root)`. All links are relative, so it works under `/<repo>/`.

## Assumptions
- Catalogue + WhatsApp cart (no online payment). No prices are shown because none were supplied; "ask on WhatsApp" is shown.
- Contact form and feedback box open WhatsApp with the typed message (no backend needed).
- Sections without content (testimonials, blog, brands, video, sale badges, popup, gallery, policies) are left out.

## Missing content checklist
- [ ] Logo (header currently uses the shop name as text)
- [ ] Hero photos (2), category/product photos (8), lifestyle photo for the hotspot section, featured product photo, shop-front photo
- [ ] Prices / offers (to show prices and Sale badges)
- [x] Phone = WhatsApp number (confirmed)
- [ ] Social media links, email
- [ ] Return / exchange policy (policies page), customer reviews, video – add if wanted
- [ ] Convert photos to WebP and add `srcset` sizes when photos arrive
