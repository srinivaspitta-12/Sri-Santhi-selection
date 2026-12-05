/* SAMPLE / DEMO DATA ONLY. Loaded when a page is opened with ?demo=1.
   Every name, price, brand and attribute here is a FAKE placeholder to preview the layout.
   Real data goes in js/products.js. Remove this file whenever you like. */
(function () {
  var S = window.STORE;
  S.demo = true;
  var C = {
    maroon: { name: "Maroon", hex: "#7b1230" }, pink: { name: "Pink", hex: "#e8a0b4" }, navy: { name: "Navy", hex: "#23305c" },
    black: { name: "Black", hex: "#222222" }, skin: { name: "Skin", hex: "#e9c9b0" }, white: { name: "White", hex: "#f4f1ee" }, green: { name: "Green", hex: "#3d7a62" }
  };
  function sz(list, oos) { return list.map(function (l) { return { label: l, inStock: !(oos || []).includes(l) }; }); }
  var L = ["S", "M", "L", "XL", "XXL"];
  function P(id, name, type, brand, price, mrp, o) {
    o = o || {};
    return Object.assign({ id: id, name: name, type: type, brand: brand, price: price, mrp: mrp, newArrival: false, bestseller: false, images: [],
      colours: [C.maroon, C.pink, C.navy], sizes: sz(L), style: "Regular", fabric: "Cotton", length: "", neck: "", features: [], description: "SAMPLE description. Replace with your real product details." }, o);
  }
  S.featureInfo = {
    "Wire-free": "SAMPLE text: a short explanation of this feature goes here.",
    "Soft fabric": "SAMPLE text: a short explanation of this feature goes here.",
    "Button front": "SAMPLE text: a short explanation of this feature goes here.",
    "Feeding access": "SAMPLE text: a short explanation of this feature goes here."
  };
  S.sizeChart = { headers: ["Size", "Bust (in)", "Waist (in)", "Hip (in)"], rows: [["S", "00", "00", "00"], ["M", "00", "00", "00"], ["L", "00", "00", "00"], ["XL", "00", "00", "00"]] };
  S.returnsInfo = "SAMPLE returns text. Replace with your real policy.";
  S.brandOffers = [
    { brand: "Brand A (sample)", offer: "SAMPLE offer text", href: "category.html?brand=Brand%20A", image: "" },
    { brand: "Brand B (sample)", offer: "SAMPLE offer text", href: "category.html?brand=Brand%20B", image: "" }
  ];
  S.menu.forEach(function (m) { if (m.slug === "nightwear") m.offer = "SAMPLE offer line"; if (m.slug === "bras") m.offer = "SAMPLE offer line"; });
  S.products = [
    P("d1", "Sample Cotton Nighty 1", "nighties", "Brand A", 599, 799, { bestseller: true, newArrival: true, length: "Long", neck: "Round", style: "Printed", features: ["Soft fabric"] }),
    P("d2", "Sample Cotton Nighty 2", "nighties", "Brand B", 649, 649, { bestseller: true, length: "Midi", neck: "V-neck", style: "Solid", colours: [C.pink, C.green] }),
    P("d3", "Sample Night Suit 1", "night-suits", "Brand A", 899, 1199, { bestseller: true, length: "Full", neck: "Collar", style: "Printed", features: ["Button front", "Soft fabric"], sizes: sz(L, ["XXL"]) }),
    P("d4", "Sample Night Suit 2", "night-suits", "Brand B", 949, 1249, { newArrival: true, length: "Capri", neck: "Round", style: "Solid", fabric: "Rayon" }),
    P("d5", "Sample Night Pant", "night-pants", "Brand A", 349, 449, { length: "Full", style: "Solid" }),
    P("d6", "Sample Feeding Nighty", "feeding-nighties", "Brand B", 749, 949, { bestseller: true, length: "Long", neck: "Round", features: ["Feeding access", "Soft fabric"], sizes: sz(L, ["S"]) }),
    P("d7", "Sample Everyday Bra", "bras", "Brand A", 399, 499, { bestseller: true, style: "T-shirt", fabric: "Cotton blend", features: ["Wire-free"], colours: [C.skin, C.black, C.white], sizes: sz(["30B", "32B", "34B", "36B", "32C", "34C"], ["30B", "34C"]) }),
    P("d8", "Sample Sports Bra", "bras", "Brand B", 549, 549, { newArrival: true, style: "Sports", fabric: "Polyester blend", colours: [C.black, C.navy], sizes: sz(["32B", "34B", "36B"]) }),
    P("d9", "Sample Panty Pack", "panties", "Brand A", 299, 399, { style: "Brief", fabric: "Cotton", colours: [C.skin, C.white, C.black], sizes: sz(["S", "M", "L", "XL"]) }),
    P("d10", "Sample Hipster Panty", "panties", "Brand B", 149, 149, { style: "Hipster", fabric: "Cotton blend", colours: [C.pink, C.skin], sizes: sz(["S", "M", "L"]) }),
    P("d11", "Sample Camisole", "slips-camisoles", "Brand A", 349, 449, { bestseller: true, style: "Camisole", fabric: "Cotton", neck: "Square", colours: [C.white, C.skin, C.black] }),
    P("d12", "Sample Slip", "slips-camisoles", "Brand B", 399, 399, { style: "Slip", fabric: "Satin", length: "Knee", neck: "V-neck", colours: [C.maroon, C.navy] }),
    P("d13", "Sample Legging", "leggings-shorts", "Brand A", 399, 549, { newArrival: true, style: "Ankle length", fabric: "Cotton lycra", length: "Ankle", colours: [C.black, C.navy, C.maroon] }),
    P("d14", "Sample Shorts", "leggings-shorts", "Brand B", 249, 249, { style: "Shorts", fabric: "Cotton lycra", length: "Short", colours: [C.black, C.pink] }),
    P("d15", "Sample Nighty 3", "nighties", "Brand A", 699, 999, { style: "Printed", length: "Long", neck: "Round", fabric: "Rayon", colours: [C.green, C.maroon] }),
    P("d16", "Sample Night Suit 3", "night-suits", "Brand A", 1099, 1499, { style: "Solid", length: "Full", neck: "Collar", fabric: "Rayon", features: ["Button front"] })
  ];
})();
