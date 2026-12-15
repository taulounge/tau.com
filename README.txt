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


CART MOTION / HERO CTA UPDATE
- Added a centered lower-hero "SCROLL TO EXPLORE" neon-gold button, positioned around the cursor location shown in the supplied screenshot; it smoothly scrolls to the welcome section.
- Added a lightweight product-to-cart flight animation when a priced dish is added. It clones the dish image, animates it toward the visible navigation tab, pulses the target, then removes the temporary clone.
- Honors prefers-reduced-motion and leaves cart quantities, local storage, checkout and menu data logic unchanged.


TAU VIDEO-INSPIRED REDESIGN
- Reworked the menu into a two-part editorial selector: category chooser + featured dish panel, inspired by the interaction layout in the supplied reference video.
- Added a featured dish selection state using only existing verified menu entries, descriptions, prices and mapped photos. No ingredients, prices or dish images were invented.
- Added a quick-select action on dish cards; the original direct Add to Cart action remains available.
- Preserved all original menu data, language toggle, category filters, search, cart storage, quantity controls, checkout form, WhatsApp order handoff, gallery lightbox, navigation and contact links.
- Kept TAU logo, Playfair Display / Montserrat typography and the chocolate / bronze / gold palette.
- Performance: mobile-specific two-column card layout, no fixed background attachment, removed continuously rotating card borders in favor of a lightweight static gold edge, limited decorative canvas to visible area and 30fps, reduced particle count/opacity on phones, disabled cursor glow on touch devices, and honors reduced-motion preferences.

PUBLISHING
Upload the contents of the extracted TAU-Lounge-from-scratch folder to the GitHub repository root (index.html must be at root).


CINEMATIC SCROLL UPDATE
- Added a thin gold page-progress indicator.
- Added scroll-linked gallery depth/parallax with subtle image scale and angle shifts.
- Added restrained pointer depth to the featured menu panel on desktop.
- Added cinematic staggered hero text entrance and premium hover states.
- Kept existing TAU colors, typography, assets, menu data, cart, WhatsApp checkout and navigation.
- Motion respects prefers-reduced-motion; touch layouts avoid hover-only interactions.
- The update uses requestAnimationFrame and passive scroll listeners to keep scrolling responsive.


ULTRA PREMIUM CINEMATIC PASS
- Added a pinned scroll-storytelling signature-dish scene for the verified "Тянь-Шаньский веер" entry.
- Added five separate transparent ingredient assets based only on the source description: fried eggplant, tomatoes, mozzarella, walnut and herbs. The layers independently rise and return as the visitor scrolls.
- Added a bronze skillet composition, editorial labels, metallic framing, steam and responsive mobile layout.
- Cart flight now uses a sharp clone of the original dish image and runs for 2500ms. The cart is updated once after the animation; repeated taps for the same dish are locked during flight.
- Respects prefers-reduced-motion: reduced-motion users skip the flight and receive the cart update without waiting.
- Original menu.js remains unchanged: 118 dish entries and 21 named categories.
- Note: the skillet scene is a layered CSS 2.5D composition, not a real-time Three.js/WebGL simulation. Ingredient assets are separate and independently animated.


LUXE UPDATE (ультра-премиум слой)
- luxe.css / luxe.js — весь новый слой. app.js, menu.js, корзина, WhatsApp-заказ и меню не изменены.
- 3D (Three.js r128 с cdnjs, как в примере Golden Crown): бокал, клош, приборы, бутылка, чашка — процедурные модели
  с золотым/стальным металлом и стеклом. При скролле переворачиваются, клош поднимает крышку, объекты можно вращать мышью/пальцем.
  Если Three.js не загрузился или нет WebGL — сайт работает без 3D.
  Размеры и позиции объектов: классы .a-* в luxe.css, режим разметки: открыть index.html?debug3d
- Прелоадер с логотипом, плавающая шапка (меню, язык, корзина, «Забронировать»), бегущая строка, счётчики,
  раздел «Бронь стола» (отправка в WhatsApp), золотой блик на заголовках, построчное появление заголовков,
  наклон/подсветка карточек, магнитные кнопки, ripple, курсор-кольцо, кнопка «Наверх» с прогрессом.
- Оптимизация: убран дублирующий @import шрифтов, JSON-LD (Restaurant) + Open Graph, 3D рендерится только пока объекты в кадре,
  пауза при скрытой вкладке, DPR ограничен, prefers-reduced-motion учтён.
