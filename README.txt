TAU LOUNGE RESTAURANT — STATIC WEBSITE

Contents
- index.html — the main page and page-like sections
- style.css — responsive layout, gold/brown visual theme and animations
- app.js — navigation, menu filters, slide pagination, cart, language toggle and WhatsApp checkout
- menu.js — the supplied TAU menu source (118 items, 21 categories)
- assets/ — TAU logo, gallery, supplied dish photographs and page backgrounds
- favicon.ico / assets/favicon.png — TAU browser icon

Run locally
1. Extract the ZIP.
2. Open the folder in a local static server (recommended) or deploy the folder contents to the root of a GitHub Pages repository.
3. For local testing with Python: python -m http.server 8000
4. Open http://localhost:8000

GitHub Pages
Repository -> Settings -> Pages -> Deploy from a branch -> main -> / (root) -> Save.

Menu and photos
The menu data is kept in menu.js without changing the supplied names, descriptions or prices. The project includes the photo mappings present in the source data. Where the source does not provide a dish photo, the site uses a TAU-branded placeholder rather than inventing a dish image.

Orders and security
The checkout creates a prefilled WhatsApp message to the restaurant for confirmation. It does not process card payments or connect to a courier API. No private API keys are embedded in the front-end. GitHub Pages is static hosting: private keys, payment secrets and privileged API tokens must stay on a secure server and must never be placed in HTML, CSS or browser JavaScript. A real card-payment gateway requires a separate trusted backend and provider integration.

The order form asks for customer contact and delivery details only when the customer chooses to submit an order. The static website does not store these form details in a database.
