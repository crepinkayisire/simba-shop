# Simba Supermarket – Online Store (prototype)

A Walmart-inspired online grocery store for Simba Supermarket in Kigali. It's plain HTML, CSS and JS with no build step, published on GitHub Pages at `/simba-shop/`.

## Run it
Open `index.html` in a browser, or serve the parent folder so the URL matches GitHub Pages:

    cd .. && python3 -m http.server 8080   # then visit http://localhost:8080/simba-shop/

## What's included
- **Header:** two rows. Row one has the lion logo, a delivery/pickup selector showing the free-delivery threshold (RWF 30,000), a large search box, My Items, Account and the cart with its running total. Row two has Departments and short department links.
- **Desktop homepage:** five photo tiles. The main tile reads "Groceries delivered in as little as 2 hours" with a "Shop groceries" button; the four smaller tiles are Fresh Produce, Pantry & Breakfast, Household and Beauty. Below them are department icons and product shelves.
- **Mobile homepage (390px):** logo and cart, a full-width "Search Simba" box and a compact delivery selector, followed by the main promotion. Next come a scrollable row of departments and a two-column product shelf. The other campaign tiles sit further down.
- **Product cards:** photo, bold RWF price (with "/kg" for items sold by weight), product name, pack size, then "+ Add". Once an item is added, the card shows a − / + stepper that stays in sync with the cart and the header total.
- **Departments drawer:** the full catalogue, with every subcategory.
- **Other pages:** category and search pages with filters and sorting; product pages; a cart with a free-delivery progress bar, VAT and accepted payment methods; and checkout with MTN MoMo, Airtel Money, card or pay on delivery.
- **Accessibility:** skip link, visible focus rings, keyboard-managed drawer and dialog, descriptive alt text, 44px touch targets, and colours that pass WCAG AA.

## Files
- `products.js`: the catalogue, generated from the Google Sheet **Simba Supermarket Catalog (Dec 2026)** (Catalog tab). Don't edit it by hand. To refresh it, export the Catalog tab as Sheets API values JSON and run
  `python3 tools/build_catalog.py <export.json> products.js`.
  The script also:
  - fixes obvious spelling mistakes in names (for example "Simba Cabbege" becomes "Simba Cabbage" and "Garilic Pilled" becomes "Garlic Peeled");
  - splits names into `title` and `size` (for example "Bigtree Corn Flakes" and "500 g");
  - adds short department labels.

  Product IDs, prices and categories are kept unchanged.
- `images/promo/`: lifestyle photos for the homepage tiles, in two widths each (WebP).
- `images/products/<id>-400.webp` and `<id>-800.webp`: square packshots on a white background.
  - Record each photo in `tools/product-images.json` with its source and licence.
  - Re-run `build_catalog.py`, which sets `img` on the product.
  - Run `python3 tools/build_images.py images.js`, which generates the credits data.

  Products without a photo show a neutral "Photo coming soon" placeholder. Never use another brand's packaging for a branded product.
- `images.js`: generated photo metadata and credits, shown at `#/credits` (linked in the footer).
- `fonts/figtree-latin.woff2`: the Figtree typeface (SIL Open Font License, `fonts/OFL.txt`), self-hosted. It's a free stand-in for Walmart's Everyday Sans, which is proprietary and can't be used. To switch fonts, change the `@font-face` block at the top of `styles.css`.
- `styles.css`: brand colours are variables at the top (`--brand`, `--accent`, …).
- `app.js`: pages, cart and checkout logic.
- `tools/smoke-test.js`: Playwright checks at 1440px and 390px (`node tools/smoke-test.js [screenshotDir]`). It serves the site under `/simba-shop/` with request routing, so no server is needed.

## To go live you'll need
1. **More product photography:** most branded items still use the placeholder (see the image list in the handoff).
2. **A backend** (for example Node/Express, Django or Laravel) for products, stock, orders and customer accounts.
3. **Payments:** MTN MoMo API, Airtel Money API, and a card gateway (for example Flutterwave or DPO). See the `TODO` in `checkout()` in `app.js`.
4. **SMS notifications** for order updates, and an admin dashboard for staff to pick and dispatch orders.
5. **Real store branches:** the store list is still a placeholder. You'll also need Simba's permission to use the brand.

## Weekly deals

`deals.js` holds real promotions as `{ id, was }` entries (product id from `products.js`, previous price higher than the current catalog price). It ships empty, so the site shows no discounts. Add entries and the "Weekly Deals" pill, the home deals band (with crossed-out prices) and `#/deals` switch on automatically.
