TAU LOUNGE RESTAURANT — STATIC GITHUB PAGES SITE

PROJECT
- index.html: complete single-page site and all sections
- style.css: responsive premium chocolate / bronze / gold styling
- app.js: drawer, menu search/categories, cart, checkout handoff to WhatsApp, gallery lightbox, language UI, cursor dust and scroll reveals
- menu.js: source menu data (118 items / 21 categories). Keep this file unchanged unless the restaurant provides an updated source.
- assets/: supplied TAU logos, restaurant photographs and dish photographs

RUN LOCALLY
Open index.html through a local static server (recommended):
  python -m http.server 8000
Then visit http://localhost:8000

GITHUB PAGES
1. Upload the contents of this folder to the repository root (index.html must be at the root).
2. In GitHub: Settings -> Pages -> Deploy from a branch.
3. Select branch main and folder /(root), then Save.
4. Wait for deployment and open the published URL.

ORDERS
The checkout prepares an order and opens WhatsApp to +7 700 424 2607. No online card acquiring is connected. Payment choice is included in the WhatsApp message for confirmation with the restaurant.

SECURITY NOTES
This is a static GitHub Pages site. It contains no API keys, private credentials, database credentials or server secrets. Do not add secret keys to HTML, CSS, JavaScript or this public repository. A static front-end cannot guarantee that a site is impossible to hack; real payment processing, order storage and protected admin access require a trusted backend or payment provider. The site does not collect or store payment-card details.

MENU PHOTOS
The source menu contains 118 items and 21 categories. Only dishes with a confirmed photo mapping in the supplied source/assets display a dish photo; missing source photos are intentionally not replaced with invented or unrelated images.

LANGUAGE
The interface switches Russian/Kazakh labels and categories. Dish names/descriptions are preserved from the supplied source; the supplied menu data does not contain verified Kazakh translations for every dish.


PERFORMANCE UPDATE
- Raster assets are converted to WebP and resized for web delivery.
- Below-the-fold images use lazy loading and asynchronous decoding.
- Golden thread canvas animation is visibility-aware, capped at about 30 FPS, and paused when tabs are hidden.
- Floating dust animation is lighter, capped at about 25 FPS, and disabled for reduced-motion preferences.
- Original menu data, page sections, interactions, and visual animations are retained.

CINEMATIC TAU REFRESH
- Added a cinematic editorial showcase inspired by the supplied reference video, recolored and typeset in TAU's existing chocolate / bronze / gold palette with Playfair Display and Montserrat.
- Added an interactive evening selector for dining, karaoke, banquets and sport/billiards; each option opens a prefilled WhatsApp enquiry.
- Menu now renders 24 cards at a time with a Show More control, reducing initial DOM work while keeping all menu items searchable and available.
- Existing cart, checkout handoff, 118 menu items, 21 categories, gallery, language toggle, contact details and original visual assets remain in place.
