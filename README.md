# Sri Santhi Selection – website (preview build)

Plain HTML/CSS/JS, no build step. Open `index.html` through any static server (e.g. `python3 -m http.server`).
Old versions of the site are kept untouched in `legacy/`.

- `index.html shop.html product.html about.html contact.html` – public pages (Telugu/English toggle)
- `admin/` – owner's admin panel (phone friendly). Demo mode until Supabase is connected (see `docs/SETUP.md`)
- `js/config.js` – shop details, categories, Supabase keys, GA4 ID
- `data/sample.json` – sample products used in demo mode
- `supabase/schema.sql` – database, login rules and photo storage
- `docs/SETUP.md` – step-by-step: Supabase, hosting, GoDaddy DNS, Google Search Console, Business Profile, payment

## Storefront layout (v2)
Header, category menu, hero carousel, cart (sends order to WhatsApp), wishlist (saved on the visitor's phone) and Size Guide live in `js/common.js`. Categories are defined in `js/config.js`.
