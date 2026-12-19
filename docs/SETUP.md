# Setup guide (do these only after you approve the preview)

> Today srisanthiselection.com is served by a different platform (not this repo). **Do not change DNS until you are ready to switch.**
> Before switching, write down every existing DNS record at GoDaddy (especially MX/email records) so nothing is lost.

## 1. Why this stack
Static site + **Supabase** (free): login, database and photo storage in one place, no server to maintain, free tier is plenty for one shop.
The public pages only *read* products; only the logged-in owner can change them (enforced by database rules in `supabase/schema.sql`).

## 2. Turn on the admin (Supabase)
1. supabase.com → sign up → New project (region: Mumbai / South Asia). Save the database password.
2. SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
3. Authentication → Providers → Email: **turn OFF "Allow new users to sign up"**. Authentication → Users → *Add user* → owner's email + a strong password.
4. Project Settings → API → copy **Project URL** and **anon public key** into `supabase*` in `js/config.js`. (The anon key is meant to be public; the rules protect the data.)
5. Open `/admin/`, log in, add products from your phone. Photos are shrunk automatically before upload.
Never put the `service_role` key in the website.

## 3. Hosting (recommended: Cloudflare Pages, free)
Free, fast in India, automatic HTTPS, clean URLs (`/shop`), and www → non-www redirect.
1. dash.cloudflare.com → Workers & Pages → Create → Pages → connect GitHub repo `srinivaspitta-12/Sri-Santhi-selection`, branch = the one you approved, build command empty, output directory `/`.
2. Add custom domain `srisanthiselection.com` (Cloudflare shows the exact steps).
3. GoDaddy cannot point the bare domain to Cloudflare Pages with a CNAME, so **change the nameservers at GoDaddy** to the two Cloudflare nameservers Cloudflare shows you (GoDaddy → My Products → Domain → DNS → Nameservers → Change → "I'll use my own nameservers"). Re-create any existing records (MX etc.) in Cloudflare first.
4. In Cloudflare: SSL/TLS → Edge Certificates → turn on **Always Use HTTPS**. Rules → Redirect Rules → `www.srisanthiselection.com/*` → `https://srisanthiselection.com/$1` (301).

Alternative that keeps DNS at GoDaddy (GitHub Pages): Repo Settings → Pages; add `CNAME` file with `srisanthiselection.com`. At GoDaddy add four **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` and a **CNAME** `www` → `srinivaspitta-12.github.io`; tick "Enforce HTTPS" in Pages settings. (Confirm these values on GitHub's current docs when you do it.)
Clean URLs on GitHub Pages need `.html`; Cloudflare Pages is simpler.

## 4. Google Search Console
1. search.google.com/search-console → Add property → **Domain** → `srisanthiselection.com`.
2. Google shows a TXT record → add it at your DNS host (GoDaddy or Cloudflare) → Verify.
3. Sitemaps → enter `sitemap.xml` → Submit.
4. URL Inspection → test `https://srisanthiselection.com/` → Request indexing.
Product pages are not in the sitemap yet; once real products exist, ask me to add an automatic sitemap generator.

## 5. Google Business Profile
1. business.google.com → find "Sri Santhi Selection" (a Maps listing already exists) → *Claim / Manage this business*; verify by the postcard/phone/video Google offers.
2. Fill: category "Women's clothing store" (+ "Lingerie store"), address, phone 7207634772, website `https://srisanthiselection.com`, hours (Mon–Sat 10:00–21:30, Sun 16:00–20:30).
3. Add 10+ real photos (shop front, inside, products). Ask happy customers for reviews: Get reviews → copy the link → share on WhatsApp / print a QR at the counter.
4. Put the review link and real social links into `js/config.js`.

## 6. Google Analytics 4
analytics.google.com → create property → Web stream → copy ID `G-XXXXXXXXXX` → paste in `ga4Id` in `js/config.js`.

## 7. Online payment
Built in now: **UPI "Pay with UPI" button** (admin → Payment → ON/OFF). Needs only your UPI ID. It opens the customer's UPI app with amount filled in. Limitation: no automatic confirmation – check your UPI app / bank SMS, then confirm on WhatsApp. WhatsApp order / pay-at-shop is always available.
For automatic confirmation and cards/netbanking later, use **Razorpay** (Payment Links are simplest). Documents: PAN of owner/business, bank account (current account preferred; savings accepted for proprietors), Aadhaar/ID, shop address proof, business proof (GST certificate or Udyam/Shop & Establishment licence), cancelled cheque, website URL with contact page and refund policy. KYC takes a few days.

## 8. Quality checks
Run Lighthouse in Chrome (DevTools → Lighthouse) on Mobile after real photos are added. Keep photos < 150 KB (the admin does this automatically).
