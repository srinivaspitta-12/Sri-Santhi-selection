# Sri Santhi Selection - online store

Plain HTML, CSS and JavaScript. No backend, no build step. Orders go to WhatsApp (+91 72076 34772).

## Pages
`index.html` home · `category.html` (?c=nightwear, ?q=search, ?brand=) · `product.html?id=` · `cart.html` · `wishlist.html` · `help.html?p=store|track|contact|shipping|returns|privacy|terms`

## Edit your store: ONE file
Everything lives in **`js/products.js`**: shop details, menu, banners, brands, products, prices, sizes, colours, size chart, policies.
Prices are `null` until you fill them: the site then shows "Ask price on WhatsApp".
Every `[ADD: ...]` box on the site is a placeholder waiting for your real detail (logo, photos, policies, size chart, brands).

## Preview with sample data
Open any page with `?demo=1` (e.g. `index.html?demo=1`) to see the full design with FAKE sample products from `js/products.demo.js`. Use `?demo=0` to switch off. Delete the demo file any time.

## Photos
Put images in an `images/` folder and set `images: ["images/x.webp"]` on a product, `logo: "images/logo.png"` in `shop`, and `image:` on banners.

## Older pages
`landing.html` and `store.html` are earlier standalone pages that read `content/content.js`; they are unchanged.
