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
- `products.js` – catalog, categories, store list (**placeholder data: replace with real products, prices, photos and branches**)
- `styles.css` – brand colours are variables at the top (`--brand`, `--accent`…)
- `app.js` – pages, cart and checkout logic

## To go live you'll need
1. **Real product data and photos.** Load them from Simba's inventory/POS system through an API. Each product's `icon` emoji becomes an `<img>`.
2. **A backend** (e.g. Node/Express, Django or Laravel) for products, stock, orders and customer accounts.
3. **Payments:** MTN MoMo API, Airtel Money API, and a card gateway (e.g. Flutterwave or DPO). See the `TODO` in `checkout()` in `app.js`.
4. **SMS notifications** for order updates, and an admin dashboard for staff to pick and dispatch orders.
5. **Simba's official logo, colours and permission to use the brand.**
