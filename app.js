/* Simba Supermarket – storefront prototype (vanilla JS, hash routing, localStorage cart) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const app = $("#app");
  const CATS = window.CATEGORIES, PRODUCTS = window.PRODUCTS, STORES = window.STORES;
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const catById = Object.fromEntries(CATS.map(c => [c.id, c]));

  const FREE_DELIVERY_MIN = 30000;
  const DELIVERY_FEE = 1500;
  const FULFIL = {
    delivery: { icon: "🚚", label: "Delivery", note: "Today, from 2 hrs" },
    pickup:   { icon: "🏬", label: "Pickup",   note: "Free · ready in 1 hr" },
    shipping: { icon: "📦", label: "Shipping", note: "Up-country, 1–3 days" },
  };

  // ---------- State ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const state = {
    cart: load("simba.cart", {}),
    favs: load("simba.favs", []),
    fulfil: load("simba.fulfil", { mode: "delivery", store: STORES[0] }),
    orders: load("simba.orders", []),
  };
  const DEFAULT_ADDRESS = "KG 123 St, Nyarutarama";
  if (!state.fulfil.address) state.fulfil.address = DEFAULT_ADDRESS;
  const save = () => {
    localStorage.setItem("simba.cart", JSON.stringify(state.cart));
    localStorage.setItem("simba.favs", JSON.stringify(state.favs));
    localStorage.setItem("simba.fulfil", JSON.stringify(state.fulfil));
    localStorage.setItem("simba.orders", JSON.stringify(state.orders));
  };

  // ---------- Helpers ----------
  const rwf = n => "RWF " + Math.round(n).toLocaleString("en-US");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stars = r => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));
  const cartLines = () => Object.entries(state.cart).filter(([id]) => byId[id]).map(([id, qty]) => ({ p: byId[id], qty }));
  const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
  const subtotal = () => cartLines().reduce((a, l) => a + l.p.price * l.qty, 0);
  const savings = () => cartLines().reduce((a, l) => a + ((l.p.was || l.p.price) - l.p.price) * l.qty, 0);
  const deliveryFee = () => state.fulfil.mode === "pickup" ? 0 : subtotal() >= FREE_DELIVERY_MIN || subtotal() === 0 ? 0 : DELIVERY_FEE;

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2000);
  }

  function setQty(id, qty) {
    if (qty <= 0) delete state.cart[id]; else state.cart[id] = Math.min(qty, 99);
    save(); updateHeader(); refreshControls(id);
  }

  function updateHeader() {
    $("#cartCount").textContent = cartCount();
    $("#cartTotalHeader").textContent = rwf(subtotal());
    const m = state.fulfil.mode;
    $("#deliveryKicker").textContent = m === "pickup" ? "Pickup from" : m === "shipping" ? "Ship to" : "Deliver to";
    $("#deliveryLabel").textContent = m === "pickup" ? state.fulfil.store : state.fulfil.address;
  }

  // ---------- Components ----------
  function badge(p) {
    if (!p.badge) return "";
    const cls = p.badge === "Rollback" ? "rollback" : p.badge === "Made in Rwanda" ? "rw" : "";
    return `<span class="badge ${cls}">${esc(p.badge)}</span>`;
  }
  function priceHtml(p) {
    return `<div class="price ${p.was ? "now" : ""}">${p.was ? "<small>Now </small>" : ""}${rwf(p.price)}${p.was ? `<span class="was">${rwf(p.was)}</span>` : ""}</div>`;
  }
  function control(p) {
    const q = state.cart[p.id] || 0;
    return q
      ? `<div class="stepper" data-ctl="${p.id}"><button data-dec="${p.id}" aria-label="Decrease">${q === 1 ? "🗑" : "−"}</button><span>${q}</span><button data-inc="${p.id}" aria-label="Increase">+</button></div>`
      : `<button class="add-btn" data-ctl="${p.id}" data-inc="${p.id}">+ Add</button>`;
  }
  function refreshControls(id) {
    document.querySelectorAll(`[data-ctl="${id}"]`).forEach(el => { el.outerHTML = control(byId[id]); });
    if (location.hash.startsWith("#/cart") || location.hash.startsWith("#/checkout")) render();
  }
  function card(p) {
    const c = catById[p.cat];
    const fav = state.favs.includes(p.id);
    return `<article class="card">
      <a href="#/p/${p.id}" class="thumb" style="background:${c.color}">${p.icon}</a>
      <button class="fav ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="Favourite">${fav ? "♥" : "♡"}</button>
      ${badge(p)}
      ${priceHtml(p)}
      <a href="#/p/${p.id}" class="pname">${esc(p.name)}</a>
      <div class="stars"><b>${stars(p.rating)}</b> ${p.reviews}</div>
      <div class="ship"><b>Delivery</b> today · <b>Pickup</b> in 1 hr</div>
      <div class="add">${control(p)}</div>
    </article>`;
  }
  const shelf = (title, items, link) => `<section class="section">
      <div class="section-head"><h2>${title}</h2>${link ? `<a href="${link}">View all</a>` : ""}</div>
      <div class="shelf">${items.map(card).join("")}</div></section>`;

  // ---------- Pages ----------
  function home() {
    const rollbacks = PRODUCTS.filter(p => p.was);
    const best = [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, 12);
    const local = PRODUCTS.filter(p => p.badge === "Made in Rwanda" || ["fresh", "dairy"].includes(p.cat)).slice(0, 12);
    app.innerHTML = `
      <section class="hero">
        <a class="tile yellow" href="#/c/fresh"><div><h3>Fresh from Rwandan farms</h3><p>Fruit & veg picked daily</p></div><span class="btn">Shop now</span><span class="big-emoji">🥑</span></a>
        <div class="tile main"><div><h3>Groceries delivered in as little as 2 hours</h3><p>Free delivery on orders over ${rwf(FREE_DELIVERY_MIN)} across Kigali. Pay with MoMo, Airtel Money or card.</p></div><a href="#/deals" class="btn accent">Shop deals</a><span class="big-emoji">🛒</span></div>
        <a class="tile blue" href="#/c/electronics"><div><h3>Tech for less</h3><p>TVs, speakers & more</p></div><span class="btn">Shop now</span><span class="big-emoji">📺</span></a>
        <a class="tile green" href="#/c/pantry"><div><h3>Stock up the pantry</h3><p>Rice, flour, oil & beans</p></div><span class="btn">Shop now</span><span class="big-emoji">🍚</span></a>
        <a class="tile pink" href="#/c/baby"><div><h3>Baby savings</h3><p>Diapers, wipes & formula</p></div><span class="btn">Shop now</span><span class="big-emoji">🍼</span></a>
      </section>
      <section class="section">
        <div class="section-head"><h2>Shop by department</h2></div>
        <div class="cats">${CATS.map(c => `<a class="cat" href="#/c/${c.id}"><div class="bubble" style="background:${c.color}">${c.icon}</div><span>${c.name}</span></a>`).join("")}</div>
      </section>
      ${shelf("🔥 Rollbacks & deals", rollbacks, "#/deals")}
      ${shelf("Best sellers", best)}
      ${shelf("Fresh & local picks", local, "#/c/fresh")}
    `;
  }

  function listing(title, items, crumbs) {
    const sort = listing.sort || "best";
    const maxP = listing.maxP || "";
    const deals = listing.deals || false;
    let list = items.filter(p => (!maxP || p.price <= +maxP) && (!deals || p.was));
    list = [...list].sort({
      best: (a, b) => b.reviews - a.reviews,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    }[sort]);
    app.innerHTML = `
      <div class="crumbs"><a href="#/">Home</a> / ${crumbs}</div>
      <div class="listing">
        <aside class="filters">
          <h4>Department</h4>
          ${CATS.map(c => `<label><a href="#/c/${c.id}">${c.icon} ${c.name}</a></label>`).join("")}
          <h4>Price</h4>
          ${[["", "Any price"], ["2000", "Under RWF 2,000"], ["5000", "Under RWF 5,000"], ["10000", "Under RWF 10,000"], ["50000", "Under RWF 50,000"]]
            .map(([v, l]) => `<label><input type="radio" name="maxp" value="${v}" ${maxP === v ? "checked" : ""}> ${l}</label>`).join("")}
          <h4>Special offers</h4>
          <label><input type="checkbox" id="dealsOnly" ${deals ? "checked" : ""}> Rollback only</label>
        </aside>
        <div>
          <div class="list-head">
            <h1>${title} <small style="font-weight:400;font-size:15px;color:var(--muted)">(${list.length} results)</small></h1>
            <label>Sort by <select id="sortSel">
              <option value="best">Best seller</option><option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option><option value="rating">Customer rating</option>
            </select></label>
          </div>
          ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty"><h3>No results</h3><p>Try a different search or clear your filters.</p></div>`}
        </div>
      </div>`;
    $("#sortSel").value = sort;
    $("#sortSel").onchange = e => { listing.sort = e.target.value; render(); };
    document.querySelectorAll('[name="maxp"]').forEach(r => r.onchange = e => { listing.maxP = e.target.value; render(); });
    $("#dealsOnly").onchange = e => { listing.deals = e.target.checked; render(); };
  }

  function product(id) {
    const p = byId[id];
    if (!p) return notFound();
    const c = catById[p.cat];
    const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id);
    app.innerHTML = `
      <div class="crumbs"><a href="#/">Home</a> / <a href="#/c/${c.id}">${c.name}</a> / ${esc(p.name)}</div>
      <div class="pdp">
        <div class="gallery" style="background:${c.color}">${p.icon}</div>
        <div class="info">
          ${badge(p)}
          <h1>${esc(p.name)}</h1>
          <div class="stars"><b>${stars(p.rating)}</b> ${p.rating} (${p.reviews} reviews)</div>
          ${priceHtml(p)}
          ${p.was ? `<div class="save">You save ${rwf(p.was - p.price)}</div>` : ""}
          <b>How do you want your item?</b>
          <div class="fulfil">${Object.entries(FULFIL).map(([k, f]) => `<div class="${state.fulfil.mode === k ? "sel" : ""}">${f.icon}<br><b>${f.label}</b><br>${f.note}</div>`).join("")}</div>
          <div class="ship">Sold and fulfilled by <b>Simba Supermarket</b> · ${esc(state.fulfil.store)}</div>
          <div>${control(p)}</div>
          <p style="color:var(--muted);font-size:14px;margin:0">Quality guaranteed. Not happy with fresh items? We'll refund or replace them at delivery.</p>
        </div>
      </div>
      ${related.length ? shelf("Similar items you might like", related, `#/c/${c.id}`) : ""}`;
  }

  function cart() {
    const lines = cartLines();
    if (!lines.length) {
      app.innerHTML = `<div class="panel empty"><div style="font-size:64px">🛒</div><h2>Your cart is empty</h2><p>Fill it with groceries, household essentials and more.</p><a class="btn primary" href="#/">Start shopping</a></div>`;
      return;
    }
    const sub = subtotal(), left = Math.max(0, FREE_DELIVERY_MIN - sub);
    app.innerHTML = `
      <h1 style="margin:0 0 16px">Cart <small style="font-weight:400;font-size:16px">(${cartCount()} items)</small></h1>
      <div class="cart-page">
        <div class="panel">
          <h2>${FULFIL[state.fulfil.mode].icon} ${FULFIL[state.fulfil.mode].label} from ${esc(state.fulfil.store)}</h2>
          ${lines.map(({ p, qty }) => `
            <div class="line">
              <a href="#/p/${p.id}" class="thumb" style="background:${catById[p.cat].color}">${p.icon}</a>
              <div><a href="#/p/${p.id}" class="pname">${esc(p.name)}</a>${badge(p)}<div class="ship">${rwf(p.price)} each</div>
                <button class="link" data-remove="${p.id}">Remove</button> · <button class="link" data-fav="${p.id}">Save for later</button></div>
              <div class="right"><b>${rwf(p.price * qty)}</b>${p.was ? `<span class="was">${rwf(p.was * qty)}</span>` : ""}${control(p)}</div>
            </div>`).join("")}
        </div>
        <div class="panel summary">
          <a class="btn primary block" href="#/checkout">Continue to checkout</a>
          ${state.fulfil.mode !== "pickup" ? `<div class="progress" style="margin-top:14px">${left ? `Add <b>${rwf(left)}</b> more for FREE delivery` : "🎉 You've unlocked <b>FREE delivery</b>"}<div class="bar"><i style="width:${Math.min(100, sub / FREE_DELIVERY_MIN * 100)}%"></i></div></div>` : ""}
          ${summaryRows()}
        </div>
      </div>`;
  }

  function summaryRows() {
    const sv = savings();
    return `
      <div class="row"><span>Subtotal (${cartCount()} items)</span><span>${rwf(subtotal() + sv)}</span></div>
      ${sv ? `<div class="row save"><span>Savings</span><span>−${rwf(sv)}</span></div>` : ""}
      <div class="row"><span>${FULFIL[state.fulfil.mode].label}</span><span>${deliveryFee() ? rwf(deliveryFee()) : "Free"}</span></div>
      <div class="row"><span>VAT (included)</span><span>${rwf(subtotal() * 18 / 118)}</span></div>
      <div class="row total"><span>Estimated total</span><span>${rwf(subtotal() + deliveryFee())}</span></div>`;
  }

  function slots() {
    const out = [], now = new Date();
    for (let d = 0; d < 4; d++) {
      const day = new Date(now); day.setDate(now.getDate() + d);
      const dl = d === 0 ? "Today" : d === 1 ? "Tomorrow" : day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
      for (const h of [9, 12, 15, 18]) {
        if (d === 0 && h < now.getHours() + 2) continue;
        out.push(`${dl}, ${h}:00–${h + 2}:00`);
      }
    }
    return out;
  }

  function checkout() {
    if (!cartLines().length) { location.hash = "#/cart"; return; }
    const mode = state.fulfil.mode;
    const s = slots();
    app.innerHTML = `
      <h1 style="margin:0 0 16px">Checkout</h1>
      <form class="cart-page" id="coForm">
        <div>
          <div class="panel" style="margin-bottom:16px">
            <h2>1. ${mode === "pickup" ? "Pickup store & time" : "Delivery address & time"}</h2>
            ${mode === "pickup"
              ? `<label class="field">Pickup store<select name="store">${STORES.map(x => `<option ${x === state.fulfil.store ? "selected" : ""}>${x}</option>`).join("")}</select></label>`
              : `<div class="two"><label class="field">Full name<input name="name" required placeholder="e.g. Uwase Aline"></label>
                   <label class="field">Phone number<input name="phone" required type="tel" pattern="^(\\+?250)?0?7[2389]\\d{7}$" placeholder="07X XXX XXXX"></label></div>
                 <div class="two"><label class="field">District<select name="district"><option>Gasabo</option><option>Kicukiro</option><option>Nyarugenge</option>${mode === "shipping" ? "<option>Musanze</option><option>Huye</option><option>Rubavu</option><option>Rwamagana</option><option>Other</option>" : ""}</select></label>
                   <label class="field">Sector / Street<input name="street" required value="${esc(state.fulfil.address)}" placeholder="e.g. KG 123 St, Nyarutarama"></label></div>
                 <label class="field">Delivery instructions (optional)<textarea name="notes" rows="2" placeholder="Gate colour, landmark…"></textarea></label>`}
            ${mode !== "shipping" ? `<b style="font-size:14px">Choose a time slot</b><div class="slots" style="margin-top:8px">${s.map((x, i) => `<button type="button" class="slot ${i === 0 ? "sel" : ""}" data-slot="${esc(x)}">${x}</button>`).join("")}</div>` : `<p class="ship">Estimated arrival: 1–3 business days.</p>`}
          </div>
          <div class="panel">
            <h2>2. Payment method</h2>
            <label class="choice"><input type="radio" name="pay" value="momo" checked><span class="ic">📱</span><div><b>MTN Mobile Money</b><small>You'll get a prompt on your phone to approve</small></div></label>
            <label class="choice"><input type="radio" name="pay" value="airtel"><span class="ic">📲</span><div><b>Airtel Money</b><small>Approve the payment on your phone</small></div></label>
            <label class="choice"><input type="radio" name="pay" value="card"><span class="ic">💳</span><div><b>Visa / Mastercard</b><small>Secure card payment</small></div></label>
            <label class="choice"><input type="radio" name="pay" value="cod"><span class="ic">💵</span><div><b>Pay on ${mode === "pickup" ? "pickup" : "delivery"}</b><small>Cash or MoMo when you receive your order</small></div></label>
            <label class="field" id="momoField">Mobile money number<input name="momo" type="tel" placeholder="07X XXX XXXX"></label>
          </div>
        </div>
        <div class="panel summary">
          <h2>Order summary</h2>
          ${summaryRows()}
          <button class="btn primary block" style="margin-top:14px" type="submit">Place order</button>
          <p class="ship" style="margin-top:10px">By placing your order you agree to Simba Supermarket's terms and privacy policy.</p>
        </div>
      </form>`;

    let slot = s[0] || "";
    app.querySelectorAll("[data-slot]").forEach(b => b.onclick = () => {
      app.querySelectorAll(".slot").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); slot = b.dataset.slot;
    });
    const momo = $("#momoField");
    app.querySelectorAll('[name="pay"]').forEach(r => r.onchange = () => {
      momo.style.display = ["momo", "airtel"].includes($('[name="pay"]:checked').value) ? "" : "none";
    });
    $("#coForm").onsubmit = e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      if (fd.store) { state.fulfil.store = fd.store; }
      if (fd.street) { state.fulfil.address = fd.street.trim(); }
      const order = {
        id: "SMB-" + Date.now().toString().slice(-8),
        date: new Date().toISOString(),
        items: cartLines().map(({ p, qty }) => ({ id: p.id, name: p.name, qty, price: p.price })),
        total: subtotal() + deliveryFee(),
        mode, slot, pay: fd.pay, store: state.fulfil.store,
      };
      // TODO: POST order to your backend and trigger MoMo / Airtel / card payment here.
      state.orders.unshift(order);
      state.cart = {}; save(); updateHeader();
      location.hash = "#/order/" + order.id;
    };
  }

  function orderDone(id) {
    const o = state.orders.find(x => x.id === id);
    if (!o) return notFound();
    app.innerHTML = `<div class="panel success">
      <div class="check">✅</div><h1>Thanks for shopping with Simba!</h1>
      <p>Order <b>${o.id}</b> · ${o.items.length} items · <b>${rwf(o.total)}</b></p>
      <p>${FULFIL[o.mode].icon} ${FULFIL[o.mode].label}${o.slot ? " · " + esc(o.slot) : ""} · ${esc(o.store)}</p>
      <p class="ship">${["momo", "airtel"].includes(o.pay) ? "Check your phone to approve the mobile money payment." : "We'll send updates by SMS."}</p>
      <a class="btn primary" href="#/">Continue shopping</a></div>`;
  }

  function account() {
    const favs = state.favs.map(id => byId[id]).filter(Boolean);
    app.innerHTML = `
      <div class="panel" style="margin-bottom:16px"><h2>👤 Hi there!</h2><p>Sign in for faster checkout, order tracking and reorders. <i>(Accounts need a backend – see README.)</i></p></div>
      <div class="panel" style="margin-bottom:16px"><h2>Recent orders</h2>
        ${state.orders.length ? state.orders.map(o => `<div class="line" style="grid-template-columns:1fr auto"><div><b>${o.id}</b><div class="ship">${new Date(o.date).toLocaleString()} · ${o.items.length} items · ${FULFIL[o.mode].label}</div></div>
          <div class="right"><b>${rwf(o.total)}</b><button class="link" data-reorder="${o.id}">Reorder</button></div></div>`).join("") : "<p>No orders yet.</p>"}
      </div>
      ${favs.length ? shelf("♥ My items", favs) : `<div class="panel"><h2>♥ My items</h2><p>Tap the heart on any product to save it here.</p></div>`}`;
  }

  function notFound() {
    app.innerHTML = `<div class="panel empty"><h2>Page not found</h2><a class="btn primary" href="#/">Back to home</a></div>`;
  }

  // ---------- Router ----------
  let lastRoute = "";
  function render() {
    const h = location.hash.slice(1) || "/";
    const [path, query = ""] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    if (path !== lastRoute) { listing.sort = listing.maxP = listing.deals = undefined; lastRoute = path; window.scrollTo(0, 0); }

    if (!parts.length) home();
    else if (parts[0] === "c" && catById[parts[1]]) { const c = catById[parts[1]]; listing(c.name, PRODUCTS.filter(p => p.cat === c.id), c.name); }
    else if (parts[0] === "deals") listing("Rollbacks & deals", PRODUCTS.filter(p => p.was), "Deals");
    else if (parts[0] === "search") {
      const q = new URLSearchParams(query).get("q") || "";
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      const res = PRODUCTS.filter(p => { const hay = (p.name + " " + catById[p.cat].name).toLowerCase(); return terms.every(t => hay.includes(t)); });
      listing(`Results for "${esc(q)}"`, res, "Search");
      $("#searchInput").value = q;
    }
    else if (parts[0] === "p") product(parts[1]);
    else if (parts[0] === "cart") cart();
    else if (parts[0] === "checkout") checkout();
    else if (parts[0] === "order") orderDone(parts[1]);
    else if (parts[0] === "account") account();
    else notFound();
  }

  // ---------- Global events ----------
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-inc],[data-dec],[data-fav],[data-remove],[data-reorder],[data-close]");
    if (!t) return;
    if (t.dataset.inc) { const id = +t.dataset.inc; const first = !state.cart[id]; setQty(id, (state.cart[id] || 0) + 1); if (first) toast(`Added to cart: ${byId[id].name}`); }
    else if (t.dataset.dec) { const id = +t.dataset.dec; setQty(id, (state.cart[id] || 0) - 1); }
    else if (t.dataset.remove) { setQty(+t.dataset.remove, 0); toast("Item removed"); }
    else if (t.dataset.fav) {
      const id = +t.dataset.fav, i = state.favs.indexOf(id);
      i >= 0 ? state.favs.splice(i, 1) : state.favs.push(id);
      save(); toast(i >= 0 ? "Removed from My Items" : "Saved to My Items");
      if (t.classList.contains("fav")) { t.classList.toggle("on", i < 0); t.textContent = i < 0 ? "♥" : "♡"; }
    }
    else if (t.dataset.reorder) {
      const o = state.orders.find(x => x.id === t.dataset.reorder);
      o.items.forEach(it => { if (byId[it.id]) state.cart[it.id] = (state.cart[it.id] || 0) + it.qty; });
      save(); updateHeader(); location.hash = "#/cart";
    }
    else if (t.hasAttribute("data-close")) closeAll();
  });

  // Search
  $("#searchForm").onsubmit = e => {
    e.preventDefault();
    const q = $("#searchInput").value.trim();
    if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
  };

  // Departments drawer + subnav
  $("#deptList").innerHTML = CATS.map(c => `<li><a href="#/c/${c.id}" data-close>${c.icon} ${c.name}</a></li>`).join("");
  $("#subnav").innerHTML = `<a href="#/deals">Deals</a>` + CATS.slice(0, 8).map(c => `<a href="#/c/${c.id}">${c.name}</a>`).join("");
  const overlay = $("#overlay");
  function closeAll() { document.querySelectorAll(".drawer,.modal").forEach(x => x.classList.remove("on")); overlay.classList.remove("on"); }
  overlay.onclick = closeAll;
  document.addEventListener("keydown", e => e.key === "Escape" && closeAll());
  $("#deptBtn").onclick = () => { $("#deptDrawer").classList.add("on"); overlay.classList.add("on"); };

  // Fulfilment modal
  function drawFulfil() {
    $("#fulfilOptions").innerHTML = Object.entries(FULFIL).map(([k, f]) =>
      `<button type="button" data-mode="${k}" class="${state.fulfil.mode === k ? "sel" : ""}"><span>${f.icon}</span><b>${f.label}</b><br>${f.note}</button>`).join("");
    $("#fulfilOptions").querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      state.fulfil.mode = b.dataset.mode; save(); drawFulfil(); updateHeader(); render();
    });
    const pickup = state.fulfil.mode === "pickup";
    $("#addressField").style.display = pickup ? "none" : "";
    $("#storeLabel").textContent = pickup ? "Pickup store" : "Nearest store";
    $("#addressInput").value = state.fulfil.address;
  }
  $("#storeSelect").innerHTML = STORES.map(s => `<option>${s}</option>`).join("");
  $("#storeSelect").onchange = e => { state.fulfil.store = e.target.value; save(); updateHeader(); render(); };
  $("#deliveryBtn").onclick = () => { drawFulfil(); $("#storeSelect").value = state.fulfil.store; $("#deliveryModal").classList.add("on"); overlay.classList.add("on"); };
  $("#addressInput").oninput = e => { state.fulfil.address = e.target.value.trim() || DEFAULT_ADDRESS; save(); updateHeader(); };
  $("#deliveryModal").onclick = e => { if (e.target.id === "deliveryModal") closeAll(); };

  window.addEventListener("hashchange", render);
  updateHeader();
  render();
})();
