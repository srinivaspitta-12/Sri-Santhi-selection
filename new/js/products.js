/* ==========================================================================
   Sri Santhi Selection - ALL STORE DATA LIVES HERE.
   Edit this file to change products, categories, banners, prices, etc.
   Keep the quotes and commas valid. Nothing here is invented: every
   "[ADD: ...]" or empty value is a placeholder waiting for your real detail.
   Tip: open any page with ?demo=1 to preview the full design with SAMPLE data.
   ========================================================================== */
window.STORE = {

  /* ---------- Shop details ---------- */
  shop: {
    name: "Sri Santhi Selection",          // [CONFIRM spelling: Santhi or Shanti?]
    tagline: "Comfortable everyday wear for women, in the heart of Rajahmundry.",
    logo: "",                              // e.g. "images/logo.png". Empty = text logo is shown.
    whatsapp: "917207634772",
    phoneDisplay: "72076 34772",
    addressLines: ["Kandakam Road", "Opposite Durgamma Temple", "Rajahmundry, Andhra Pradesh"],
    hours: [
      { label: "Monday – Saturday", time: "10:00 AM – 9:30 PM" },
      { label: "Sunday", time: "4:00 PM – 8:30 PM" }
    ],
    mapsUrl: "https://www.google.com/maps/place/SRI+SANTHI+SELECTION/@17.0057411,81.7716952,17z",
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.3653304377376!2d81.7716952!3d17.0057411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a40ccb0007e3%3A0x45d2044d30000000!2sSRI%20SANTHI%20SELECTION!5e0!3m2!1sen!2sin!4v1795773639622!5m2!1sen!2sin"
  },

  /* ---------- Store-wide texts (leave empty until you have the real wording) ---------- */
  taxNote: "Inclusive of all taxes",        // [CONFIRM: is GST included in your prices? Edit or clear.]
  returnsInfo: "",                          // [ADD: your real returns / exchange policy]
  shippingInfo: "",                         // [ADD: your real shipping / delivery details]
  privacyInfo: "",                          // [ADD: your privacy policy text]
  termsInfo: "",                            // [ADD: your terms & conditions text]
  trackInfo: "",                            // [ADD: how customers can track an order]
  delivery: {
    pincodes: [],                           // [ADD: pincodes you deliver to, e.g. ["533101","533103"]]. Empty = "ask on WhatsApp".
    message: ""                             // [ADD: delivery time text for those pincodes]
  },

  /* ---------- Menu (top navigation). "types" = product.type values it contains ---------- */
  menu: [
    { slug: "new-arrivals", label: "New Arrivals", flag: "new", offer: "", blurb: "Products you mark newArrival: true." },
    { slug: "nightwear",    label: "Nightwear",    types: ["nighties", "night-suits", "night-pants"], offer: "", blurb: "Nighties, night suits and night pants." },
    { slug: "bras",         label: "Bras",         types: ["bras"], offer: "", blurb: "Everyday and sports styles." },
    { slug: "panties",      label: "Panties",      types: ["panties"], offer: "", blurb: "Soft, comfortable fits." },
    { slug: "camis-slips",  label: "Camis & Slips", types: ["slips-camisoles"], offer: "", blurb: "For layering under any outfit." },
    { slug: "shapewear",    label: "Shapewear",    types: ["shapewear"], offer: "", blurb: "Coming soon. Ask us on WhatsApp." },
    { slug: "activewear",   label: "Activewear",   types: ["leggings-shorts"], offer: "", blurb: "Leggings and shorts for daily comfort." },
    { slug: "maternity",    label: "Maternity",    types: ["feeding-nighties"], offer: "", blurb: "Easy-feeding styles for mothers." },
    { slug: "sale",         label: "Sale",         flag: "sale", offer: "", blurb: "Products where MRP is higher than price." }
  ],
  /* Product "type" -> label shown in sub-category chips */
  types: {
    "nighties": "Nighties", "night-suits": "Night Suits", "night-pants": "Night Pants",
    "feeding-nighties": "Feeding Nighties", "bras": "Bras", "panties": "Panties",
    "slips-camisoles": "Slips & Camisoles", "leggings-shorts": "Leggings & Shorts", "shapewear": "Shapewear"
  },

  /* ---------- Home page ---------- */
  banners: [
    { title: "Soft Nights, Easy Days", sub: "Nighties, night suits and more, chosen for comfort.", cta: "Shop Now", href: "category.html?c=nightwear", image: "", imageLabel: "banner 1 (night wear photo)" },
    { title: "Comfortable Fits For Daily Wear", sub: "Bras, panties, camisoles and everyday essentials.", cta: "Shop Now", href: "category.html?c=bras", image: "", imageLabel: "banner 2 (inner wear photo)" }
  ],
  /* Brands you ACTUALLY stock, with a real offer if any. Empty = a placeholder card is shown. */
  brandOffers: [
    // { brand: "Your Brand", offer: "Real offer text", href: "category.html?brand=Your%20Brand", image: "" }
  ],

  /* ---------- Filters ---------- */
  priceBands: [
    { label: "Under ₹500", min: 0, max: 499 }, { label: "₹500 – ₹999", min: 500, max: 999 },
    { label: "₹1000 – ₹1999", min: 1000, max: 1999 }, { label: "₹2000 and above", min: 2000, max: 1e9 }
  ],
  discountSteps: [10, 20, 30, 40, 50],      // shown as "10% and above" etc., only when products have a real MRP

  /* ---------- Product page helpers ---------- */
  /* Short explanation per feature chip, e.g. "Wire-free": "Explanation". Missing = "Ask us for details". */
  featureInfo: {},
  /* Size chart: headers + rows. null = placeholder shown. Example:
     { headers: ["Size","Bust (in)","Waist (in)"], rows: [["S","32","26"]] } */
  sizeChart: null,

  /* ---------- Products (EMPTY OF INVENTED DATA) ----------
     One entry per product. Fields:
       id        unique, no spaces          name       product name
       type      one of STORE.types keys    brand      real brand (or "")
       price     number or null             mrp        number or null (shows struck-through + discount %)
       newArrival true/false                bestseller true/false
       images    ["images/x.webp", ...]     colours    [{name:"Maroon", hex:"#7b1230"}]
       sizes     [{label:"M", inStock:true}, {label:"L", inStock:false}]
       style, fabric, length, neck   short text (used by the filters)
       features  ["Wire-free", ...]        description  text
     Prices are null until you supply them: the site then says "Ask price on WhatsApp". */
  products: [
    { id: "nighties",         name: "Nighties",          type: "nighties",         brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Cotton and daily-wear styles. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "night-suits",      name: "Night Suits",       type: "night-suits",      brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Matching top and bottom sets. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "night-pants",      name: "Night Pants",       type: "night-pants",      brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Pyjamas and lounge pants. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "feeding-nighties", name: "Feeding Nighties",  type: "feeding-nighties", brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Easy-feeding styles for mothers. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "bras",             name: "Bras",              type: "bras",             brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Everyday and sports styles. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "panties",          name: "Panties",           type: "panties",          brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Soft, comfortable fits. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "slips-camisoles",  name: "Slips & Camisoles", type: "slips-camisoles",  brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "For layering under any outfit. Ask us about sizes, colours and prices on WhatsApp." },
    { id: "leggings-shorts",  name: "Leggings & Shorts", type: "leggings-shorts",  brand: "", price: null, mrp: null, newArrival: false, bestseller: false, images: [], colours: [], sizes: [], description: "Stretch wear for daily comfort. Ask us about sizes, colours and prices on WhatsApp." }
  ]
};
