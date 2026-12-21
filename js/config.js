/* Shop settings + backend keys. Safe to be public (the Supabase "anon" key is meant to be public;
   security comes from the Row Level Security rules in supabase/schema.sql). */
window.SSS = {
  shop: {
    name: "Sri Santhi Selection",
    nameTe: "శ్రీ శాంతి సెలక్షన్",
    siteUrl: "https://srisanthiselection.com",
    whatsapp: "917207634772",          // wa.me number
    phone: "7207634772",               // Call button
    address: "Kandakam Road, opposite Durgamma Temple, Rajahmundry (Rajamahendravaram), Andhra Pradesh",
    lat: 17.0057411, lng: 81.7716952,
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.3653304377376!2d81.7716952!3d17.0057411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a40ccb0007e3%3A0x45d2044d30000000!2sSRI%20SANTHI%20SELECTION!5e0!3m2!1sen!2sin!4v1795773639622!5m2!1sen!2sin",
    mapsUrl: "https://www.google.com/maps/place/SRI+SANTHI+SELECTION/@17.0057411,81.7716952,17z/data=!3m1!4b1!4m6!3m5!1s0x3a37a40ccb0007e3:0x45d2044d30000000!8m2!3d17.0057411!4d81.7716952!16s%2Fg%2F11s0fk_900",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.0057411,81.7716952",
    hours: [
      { en: "Monday – Saturday", te: "సోమవారం – శనివారం", time: "10:00 AM – 9:30 PM", days: [1,2,3,4,5,6], open: "10:00", close: "21:30" },
      { en: "Sunday", te: "ఆదివారం", time: "4:00 PM – 8:30 PM", days: [0], open: "16:00", close: "20:30" }
    ],
    social: { facebook: "#", instagram: "#", youtube: "#" }   // TODO: replace "#" with real page links
  },
  // Categories shown in the menu, cards and admin. "sub" lists are optional.
  categories: [
    { slug: "nightwear", en: "Nightwear", te: "నైట్‌వేర్", blurb: "Nighties, night suits and night pants.", blurbTe: "నైటీలు, నైట్ సూట్లు, నైట్ ప్యాంట్లు.",
      subs: [ { slug: "nighties", en: "Nighties", te: "నైటీలు" }, { slug: "night-suits", en: "Night Suits", te: "నైట్ సూట్లు" }, { slug: "night-pants", en: "Night Pants", te: "నైట్ ప్యాంట్లు" } ] },
    { slug: "bras", en: "Bras", te: "బ్రాలు", blurb: "Everyday, padded and comfort bras.", blurbTe: "రోజువారీ, ప్యాడెడ్, కంఫర్ట్ బ్రాలు.", subs: [] },
    { slug: "panties", en: "Panties", te: "పాంటీలు", blurb: "Soft cotton panties, singles and packs.", blurbTe: "మృదువైన కాటన్ పాంటీలు.", subs: [] },
    { slug: "camis-slips", en: "Camis & Slips", te: "కామిసోల్స్ & స్లిప్స్", blurb: "Camisoles and slips for everyday wear.", blurbTe: "రోజువారీ కామిసోల్స్, స్లిప్స్.", subs: [] },
    { slug: "shapewear", en: "Shapewear", te: "షేప్‌వేర్", blurb: "Smooth, comfortable support.", blurbTe: "సౌకర్యవంతమైన సపోర్ట్ వేర్.", subs: [] },
    { slug: "activewear", en: "Activewear", te: "యాక్టివ్‌వేర్", blurb: "Leggings and activewear.", blurbTe: "లెగ్గింగ్స్, యాక్టివ్‌వేర్.",
      subs: [ { slug: "leggings", en: "Leggings", te: "లెగ్గింగ్స్" }, { slug: "activewear", en: "Activewear", te: "యాక్టివ్‌వేర్" } ] },
    { slug: "maternity", en: "Maternity", te: "మెటర్నిటీ", blurb: "Maternity and feeding wear.", blurbTe: "మెటర్నిటీ, ఫీడింగ్ వేర్.", subs: [] }
  ],
  // ---- Backend (Supabase). Leave blank = DEMO MODE (sample products, admin saves only in this browser). ----
  supabaseUrl: "",
  supabaseAnonKey: "",
  // ---- Google Analytics 4: paste your Measurement ID (G-XXXXXXXXXX) ----
  ga4Id: ""
};
