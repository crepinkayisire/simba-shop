# Simba Supermarket – Online Store (prototype)

A Walmart-style storefront for Simba Supermarket. Plain HTML/CSS/JS with no build step.

## Run it
Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8080   # then visit http://localhost:8080

## What's included
- Home page: promo tiles, department bubbles, shelves for "Rollbacks & deals", "Best sellers" and "Fresh & local picks"
- Departments menu, sticky search, category pages with filters (price, deals) and sorting
- Product pages with options for delivery, pickup or shipping
- Cart with + / − buttons, savings, a free-delivery progress bar (RWF 30,000 threshold) and VAT
- Checkout with Kigali address, time slots, MTN MoMo / Airtel Money / card / pay-on-delivery
- Order confirmation, order history with reorder, saved items (♥)
- Responsive layout for mobile, tablet and desktop. The cart is saved in the browser (localStorage).

## Files
- `products.js` – the catalog: 1,879 products in 11 departments and 110 subcategories, generated from the Google Sheet
  **Simba Supermarket Catalog (Dec 2026)** (Catalog tab). Don't edit by hand. To refresh it, download the Catalog tab
  and run `python3 tools/build_catalog.py <export.json> products.js`. The script expects the Sheets API values JSON
  (`{"values": [[...], ...]}`). Category/subcategory display names are tidied in the script (e.g. "Alcoholic Drinkings" → "Alcoholic Drinks").
  Store branches are still placeholders.
- `styles.css` – brand colours are variables at the top (`--brand`, `--accent`…)
- `app.js` – pages, cart and checkout logic

## To go live you'll need
1. **Product photos.** The sheet has no images, so products show a picture per subcategory. Add an image URL column and the card's `icon` becomes an `<img>`.
2. **A backend** (e.g. Node/Express, Django or Laravel) for products, stock, orders and customer accounts.
3. **Payments:** MTN MoMo API, Airtel Money API, and a card gateway (e.g. Flutterwave or DPO). See the `TODO` in `checkout()` in `app.js`.
4. **SMS notifications** for order updates, and an admin dashboard for staff to pick and dispatch orders.
5. **Simba's official logo, colours and permission to use the brand.**
