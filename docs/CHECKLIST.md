# What you must do yourself (simple steps)

**Before launch**
1. [ ] Review the preview and tell me what to change. Nothing goes live until you say so.
2. [ ] Take real photos: shop front, inside, 10–20 products (daylight, plain background). Upload products via `/admin/`.
3. [ ] Send me real Facebook / Instagram / YouTube links (or create the pages) – currently placeholders.
4. [ ] Replace the sample review with real customer reviews (admin → Offers & Banner).
5. [ ] Confirm prices, timings, phone number are correct.

**Accounts you create (free)**
6. [ ] Supabase – follow `docs/SETUP.md` §2, give me the Project URL + anon key (never the service_role key).
7. [ ] Cloudflare Pages (or Netlify) – `docs/SETUP.md` §3.
8. [ ] Google Analytics 4 → send me the `G-…` ID.

**Domain (GoDaddy) – only when you approve going live**
9. [ ] Write down all existing DNS records first (the domain is currently served by another platform; keep email/MX records).
10. [ ] Change nameservers (Cloudflare) or add the A/CNAME records (GitHub Pages) from `docs/SETUP.md` §3.
11. [ ] Wait up to a few hours; check https://srisanthiselection.com and that www redirects to non-www.

**Google**
12. [ ] Search Console: add Domain property, add the TXT record, verify, submit `sitemap.xml` (§4).
13. [ ] Google Business Profile: claim, verify, add photos/hours, copy review link (§5).
14. [ ] After adding products run `node tools/build-sitemap.mjs`, commit, redeploy.

**Payment (optional)**
15. [ ] Quick option: admin → Payment → enter UPI ID → ON.
16. [ ] Automatic payments later: Razorpay KYC – PAN, bank account/cancelled cheque, ID + address proof, GST or Udyam/shop licence, website with contact + refund policy.
