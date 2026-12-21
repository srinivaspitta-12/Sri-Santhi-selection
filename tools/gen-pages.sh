#!/bin/bash
# Generates the public HTML pages from one shared head/foot (run once; output is committed).
U=https://srisanthiselection.com
head() { # $1 file $2 page $3 title $4 desc $5 path $6 extra-head
cat > "$1" <<EOF
<!doctype html>
<html lang="te">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$3</title>
<meta name="description" content="$4">
<meta name="keywords" content="SriSanthiSelection.com, nighties in Rajahmundry, night suits Rajahmundry, innerwear shop Rajahmundry, ladies innerwear Rajamahendravaram, Sri Santhi Selection, శ్రీ శాంతి సెలక్షన్, రాజమహేంద్రవరం నైటీలు, నైట్ సూట్లు, ఇన్నర్‌వేర్ షాప్">
<link rel="canonical" href="$U$5">
<meta name="theme-color" content="#7b1230">
<meta property="og:type" content="website"><meta property="og:site_name" content="SriSanthiSelection.com">
<meta property="og:title" content="$3"><meta property="og:description" content="$4">
<meta property="og:url" content="$U$5"><meta property="og:image" content="$U/img/og-image.svg"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="img/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;600;700&display=swap">
<link rel="stylesheet" href="css/site.css">
$6
</head>
<body data-page="$2">
<a class="skip" href="#main" data-i18n="skip">Skip to content</a>
<div id="site-header"></div>
<main id="main" tabindex="-1">
EOF
}
foot() { cat >> "$1" <<'EOF'
</main>
<div id="site-footer"></div>
<noscript><style>#main{visibility:visible!important}</style><p class="center" style="padding:20px">Please enable JavaScript. Sri Santhi Selection, Kandakam Road, opposite Durgamma Temple, Rajahmundry. WhatsApp: +91 7207634772</p></noscript>
<script src="js/config.js"></script><script src="js/i18n.js"></script><script src="js/data.js"></script><script src="js/common.js"></script><script src="js/pages.js"></script>
</body></html>
EOF
}
LB='<script type="application/ld+json">{"@context":"https://schema.org","@type":"ClothingStore","name":"Sri Santhi Selection","alternateName":["SriSanthiSelection.com","శ్రీ శాంతి సెలక్షన్"],"description":"Women'"'"'s nighties, night suits and innerwear shop in Rajahmundry, trusted for about 20 years.","url":"https://srisanthiselection.com","telephone":"+917207634772","image":"https://srisanthiselection.com/img/og-image.svg","priceRange":"₹₹","address":{"@type":"PostalAddress","streetAddress":"Kandakam Road, opposite Durgamma Temple","addressLocality":"Rajahmundry","addressRegion":"Andhra Pradesh","addressCountry":"IN"},"geo":{"@type":"GeoCoordinates","latitude":17.0057411,"longitude":81.7716952},"hasMap":"https://www.google.com/maps/place/SRI+SANTHI+SELECTION/@17.0057411,81.7716952,17z","openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"opens":"10:00","closes":"21:30"},{"@type":"OpeningHoursSpecification","dayOfWeek":"Sunday","opens":"16:00","closes":"20:30"}]}</script>'

# ---------- HOME ----------
head index.html home "SriSanthiSelection.com – Nighties, Night Suits &amp; Innerwear in Rajahmundry | శ్రీ శాంతి సెలక్షన్" "Women's nighties, night suits and innerwear shop in Rajahmundry (Rajamahendravaram). Trusted for 20 years. Kandakam Road, opposite Durgamma Temple. Order on WhatsApp." / "$LB"
cat >> index.html <<'EOF'
<section id="hero" class="hero" aria-roledescription="carousel" aria-label="Featured offers">
  <div id="slides" class="slides"><div class="slide v0"><div class="wrap sin"><div class="stext"><h1>Soft Nights, Easy Days</h1><p>Nighties, night suits and more, chosen for comfort.</p></div></div></div></div>
  <button id="prevBtn" class="arrow l" type="button" data-i18n-aria="prev">‹</button><button id="nextBtn" class="arrow r" type="button" data-i18n-aria="next">›</button>
  <div id="heroCtl" class="hero-ctl"><div id="dots" class="dots"></div><button id="pauseBtn" class="pausebtn" type="button" aria-pressed="false">&#10074;&#10074;</button></div>
</section>

<section class="sec"><div class="wrap"><h2 class="h2" data-i18n="shopByCategory"></h2><div id="catGrid" class="cats-row"></div></div></section>

<section class="sec alt"><div class="wrap"><div class="sec-head"><h2 class="h2" data-i18n="ourCollection"></h2><a id="colMore" class="more" href="shop.html" data-i18n="viewAll"></a></div>
  <div id="tabs" class="chips" role="group" aria-label="Categories"></div><div id="colGrid" class="grid"></div></div></section>

<section id="newSec" class="sec"><div class="wrap"><div class="sec-head"><h2 class="h2" data-i18n="newArrivals"></h2><a class="more" href="shop.html?tag=new" data-i18n="viewAll"></a></div><div id="newGrid" class="grid"></div></div></section>

<section id="offersSec" class="sec alt"><div class="wrap"><div class="sec-head"><h2 class="h2" data-i18n="offersTitle"></h2><a class="more" href="shop.html?tag=offer" data-i18n="viewAll"></a></div>
  <div id="offerNotes" class="offers"></div><div id="offerGrid" class="grid"></div></div></section>

<section class="sec why"><div class="wrap"><h2 class="h2 light" data-i18n="whyTitle"></h2><div class="whys">
  <div><h3 data-i18n="why1t"></h3><p data-i18n="why1"></p></div><div><h3 data-i18n="why2t"></h3><p data-i18n="why2"></p></div>
  <div><h3 data-i18n="why3t"></h3><p data-i18n="why3"></p></div><div><h3 data-i18n="why4t"></h3><p data-i18n="why4"></p></div></div></div></section>

<section class="sec"><div class="wrap"><h2 class="h2" data-i18n="testimonials"></h2><div id="testi" class="testis"></div></div></section>

<section class="sec alt"><div class="wrap loc"><div><h2 class="h2" data-i18n="visitUs"></h2>
  <p>Kandakam Road, opposite Durgamma Temple,<br>Rajahmundry, Andhra Pradesh</p><p><span id="openState" class="pill"></span></p>
  <p><a class="btn btn-maroon" href="https://www.google.com/maps/dir/?api=1&destination=17.0057411,81.7716952" target="_blank" rel="noopener" data-i18n="getDirections"></a></p></div>
  <div class="map"><iframe title="Sri Santhi Selection on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.3653304377376!2d81.7716952!3d17.0057411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a40ccb0007e3%3A0x45d2044d30000000!2sSRI%20SANTHI%20SELECTION!5e0!3m2!1sen!2sin!4v1795773639622!5m2!1sen!2sin"></iframe></div></div></section>
EOF
foot index.html

# ---------- SHOP ----------
head shop.html shop "Nighties, Night Suits &amp; Innerwear – Shop | SriSanthiSelection.com Rajahmundry" "Browse nighties, night suits, bras, panties and camisoles at SriSanthiSelection.com, Rajahmundry. Prices, sizes and easy WhatsApp ordering." /shop
cat >> shop.html <<'EOF'
<section class="sec"><div class="wrap"><h1 class="h2" id="shopTitle" data-i18n="allProducts"></h1>
  <div id="chips" class="chips" role="group" aria-label="Categories"></div><div id="subchips" class="chips"></div>
  <div class="sortbar"><label for="sort" data-i18n="sort"></label><select id="sort"><option value="new">New first</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></div>
  <div id="grid" class="grid"><p class="center" data-i18n="loading"></p></div></div></section>
EOF
foot shop.html

# ---------- WISHLIST ----------
head wishlist.html wishlist "Your favourites – SriSanthiSelection.com Rajahmundry" "Products you saved on this phone." /wishlist
cat >> wishlist.html <<'EOF'
<section class="sec"><div class="wrap"><h1 class="h2" data-i18n="wishlistTitle"></h1><div id="grid" class="grid"></div></div></section>
EOF
foot wishlist.html
sed -i 's|<meta name="description"|<meta name="robots" content="noindex"><meta name="description"|' wishlist.html

# ---------- PRODUCT ----------
head product.html product "Product – SriSanthiSelection.com Rajahmundry" "Product details, sizes and price at SriSanthiSelection.com, Rajahmundry. Order on WhatsApp." /product
cat >> product.html <<'EOF'
<section class="sec"><div class="wrap"><a class="back" href="shop.html">‹ <span data-i18n="back"></span></a><div id="pd" class="pd"><p class="center" data-i18n="loading"></p></div></div></section>
EOF
foot product.html

# ---------- ABOUT ----------
head about.html about "About SriSanthiSelection.com – 20 Years of Trust in Rajahmundry" "The story of SriSanthiSelection.com: a trusted women's nightwear and innerwear shop on Kandakam Road, Rajahmundry, serving families for about 20 years." /about
cat >> about.html <<'EOF'
<section class="sec"><div class="wrap about"><div><h1 class="h2" data-i18n="aboutTitle"></h1><p data-i18n="aboutP1"></p><p data-i18n="aboutP2"></p><p data-i18n="aboutP3"></p>
  <p><a class="btn btn-maroon" href="contact.html" data-i18n="heroCta2"></a></p></div>
  <figure class="shopphoto"><img src="img/shop-placeholder.svg" alt="Sri Santhi Selection shop front on Kandakam Road, Rajahmundry" width="640" height="480" loading="lazy"><figcaption>Sri Santhi Selection, Kandakam Road</figcaption></figure></div></section>
EOF
foot about.html

# ---------- CONTACT ----------
head contact.html contact "Contact SriSanthiSelection.com – Address, Phone, WhatsApp &amp; Map, Rajahmundry" "Visit SriSanthiSelection.com on Kandakam Road, opposite Durgamma Temple, Rajahmundry. Call or WhatsApp +91 7207634772. Shop timings and Google Maps directions." /contact "$LB"
cat >> contact.html <<'EOF'
<section class="sec"><div class="wrap"><h1 class="h2" id="contact" data-i18n="contactTitle"></h1><div class="contact">
 <div><h2 class="h3" data-i18n="address"></h2><p>Kandakam Road, opposite Durgamma Temple,<br>Rajahmundry (Rajamahendravaram), Andhra Pradesh</p>
  <h2 class="h3" data-i18n="phone"></h2><p><a href="tel:+917207634772">+91 72076 34772</a></p>
  <p class="row"><a class="btn btn-wa" href="https://wa.me/917207634772" target="_blank" rel="noopener" data-i18n="waOrder"></a><a class="btn btn-call" href="tel:+917207634772" data-i18n="callNow"></a></p>
  <h2 class="h3" data-i18n="timings"></h2><ul id="hoursList" class="hours"></ul><p><span id="openState" class="pill"></span></p></div>
 <form id="enq" class="enq"><h2 class="h3" data-i18n="enquiry"></h2>
  <label for="n" data-i18n="name"></label><input id="n" name="name" required autocomplete="name">
  <label for="p" data-i18n="yourPhone"></label><input id="p" name="phone" type="tel" inputmode="tel" required autocomplete="tel">
  <label for="m" data-i18n="message"></label><textarea id="m" name="message" rows="4" required></textarea>
  <button class="btn btn-wa btn-lg" type="submit" data-i18n="send"></button><p class="note" data-i18n="enquiryNote"></p></form></div>
 <div class="map big"><iframe title="Sri Santhi Selection on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.3653304377376!2d81.7716952!3d17.0057411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a40ccb0007e3%3A0x45d2044d30000000!2sSRI%20SANTHI%20SELECTION!5e0!3m2!1sen!2sin!4v1795773639622!5m2!1sen!2sin"></iframe></div>
 <p class="center"><a class="btn btn-maroon btn-lg" href="https://www.google.com/maps/dir/?api=1&destination=17.0057411,81.7716952" target="_blank" rel="noopener" data-i18n="getDirections"></a></p></div></section>
EOF
foot contact.html

# ---------- 404 ----------
head 404.html nf "Page not found – SriSanthiSelection.com" "Page not found." /404
cat >> 404.html <<'EOF'
<section class="sec"><div class="wrap center"><h1 class="h2">404</h1><p>Sorry, we could not find that page.</p><p><a class="btn btn-maroon" href="index.html">Home</a></p></div></section>
EOF
foot 404.html
sed -i 's|<meta name="description"|<meta name="robots" content="noindex"><meta name="description"|' 404.html
