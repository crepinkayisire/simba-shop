/* Simba Supermarket – storefront prototype (vanilla JS, hash routing, localStorage cart) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const app = $("#app");
  const CATS = window.CATEGORIES, PRODUCTS = window.PRODUCTS, STORES = window.STORES;
  const IMG = window.IMAGES || { promo: {}, products: {} };
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const catById = Object.fromEntries(CATS.map(c => [c.id, c]));
  const subName = {}; CATS.forEach(c => c.subs.forEach(x => { subName[c.id + "/" + x.id] = x.name; }));
  const subOf = p => subName[p.cat + "/" + p.sub] || "";
  const AGE_RESTRICTED = new Set(["alcohol", "smoking"]);
  const PAGE = 48;
  const MOBILE = window.matchMedia("(max-width: 700px)");

  const FREE_DELIVERY_MIN = 30000;
  const DELIVERY_FEE = 1500;

  // ---------- Icons (inline SVG line icons, no emoji) ----------
  const svg = (d, size = 24, cls = "i") => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICON = {
    truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    store: '<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6z"/><path d="M10 20v-5h4v5"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12l2-8H6.2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
  };
  const CAT_ICON = {
    fresh: '<path d="M12 7c-3-2-8-1-8 5 0 4 3 9 6 9 1 0 1.5-.5 2-.5s1 .5 2 .5c3 0 6-5 6-9 0-6-5-7-8-5z"/><path d="M12 7c0-2 1-4 3-4"/>',
    food: '<rect x="6" y="8" width="12" height="13" rx="2"/><path d="M7 4h10v4H7zM6 13h12"/>',
    drinks: '<path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><path d="M8 13h8"/>',
    cleaning: '<path d="M9 9h5v3l2 2v7H7v-7l2-2z"/><path d="M9 9V5h6l2 2M18 3h2M19 6h2"/>',
    cosmetics: '<rect x="8" y="11" width="8" height="10" rx="1.5"/><path d="M10 11V6l4-3v8"/>',
    alcohol: '<path d="M7 3h10l-1 6a4 4 0 0 1-8 0z"/><path d="M12 13v8M8 21h8"/>',
    kitchen: '<circle cx="10" cy="12" r="6"/><path d="M16 12h6"/>',
    electronics: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
    pets: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5c0 2-2 3-4 2-2 1-4 0-4-2z"/>',
    toys: '<rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="4" width="8" height="8" rx="1"/>',
    smoking: '<path d="M2 15h15v4H2zM19 15v4M22 15v4M17 11c0-2 2-2 2-4s-2-2-2-4"/>',
  };
  const catIcon = (id, size = 24) => svg(CAT_ICON[id] || CAT_ICON.food, size);

  const FULFIL = {
    delivery: { icon: "truck", label: "Delivery", note: "Today, from 2 hrs · free over RWF 30,000" },
    pickup:   { icon: "store", label: "Pickup",   note: "Free · ready in 1 hr" },
    shipping: { icon: "box",   label: "Shipping", note: "Up-country, 1–3 days" },
  };
  const PAYMENTS = [
    ["momo", "MTN MoMo", "MTN Mobile Money", "You'll get a prompt on your phone to approve"],
    ["airtel", "Airtel Money", "Airtel Money", "Approve the payment on your phone"],
    ["card", "Visa / Mastercard", "Visa / Mastercard", "Secure card payment"],
    ["cod", "Pay on delivery", "Pay on delivery or pickup", "Cash or MoMo when you receive your order"],
  ];

  // ---------- State ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const state = {
    cart: load("simba.cart.v2", {}),
    favs: load("simba.favs.v2", []),
    fulfil: load("simba.fulfil", { mode: "delivery", store: STORES[0] }),
    orders: load("simba.orders", []),
  };
  const DEFAULT_ADDRESS = "KG 123 St, Nyarutarama";
  if (!state.fulfil.address) state.fulfil.address = DEFAULT_ADDRESS;
  if (!STORES.includes(state.fulfil.store)) state.fulfil.store = STORES[0];
  const save = () => {
    localStorage.setItem("simba.cart.v2", JSON.stringify(state.cart));
    localStorage.setItem("simba.favs.v2", JSON.stringify(state.favs));
    localStorage.setItem("simba.fulfil", JSON.stringify(state.fulfil));
    localStorage.setItem("simba.orders", JSON.stringify(state.orders));
  };

  // ---------- Helpers ----------
  const rwf = n => "RWF " + Math.round(n).toLocaleString("en-US");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cartLines = () => Object.entries(state.cart).filter(([id]) => byId[id]).map(([id, qty]) => ({ p: byId[id], qty }));
  const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
  const subtotal = () => cartLines().reduce((a, l) => a + l.p.price * l.qty, 0);
  const deliveryFee = () => state.fulfil.mode === "pickup" ? 0 : subtotal() >= FREE_DELIVERY_MIN || subtotal() === 0 ? 0 : DELIVERY_FEE;
  const byKg = p => p.unit === "Kg";
  const qtyText = (p, q) => byKg(p) ? `${q} kg` : String(q);

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2200);
  }
  const live = Object.assign(document.createElement("div"), { className: "sr-only" });
  live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
  const announce = msg => { live.textContent = ""; setTimeout(() => { live.textContent = msg; }, 30); };

  function setQty(id, qty) {
    const p = byId[id];
    if (qty <= 0) delete state.cart[id]; else state.cart[id] = Math.min(qty, 99);
    save(); updateHeader(); refreshControls(id);
    announce(qty > 0 ? `${p.title}: ${qtyText(p, state.cart[id])} in cart. Cart total ${rwf(subtotal())}.` : `${p.title} removed from cart. Cart total ${rwf(subtotal())}.`);
  }

  function updateHeader() {
    const n = cartCount();
    $("#cartCount").textContent = n;
    $("#cartCount").classList.toggle("zero", !n);
    $("#cartTotalHeader").textContent = rwf(subtotal());
    $("#cartLink").setAttribute("aria-label", `Cart, ${n} item${n === 1 ? "" : "s"}, ${rwf(subtotal())}`);
    const m = state.fulfil.mode;
    $("#deliveryKicker").textContent = m === "pickup" ? "Pickup · free" : m === "shipping" ? "Shipping to" : `Delivery · free over ${rwf(FREE_DELIVERY_MIN)}`;
    $("#deliveryLabel").textContent = m === "pickup" ? state.fulfil.store : state.fulfil.address;
    $("#deliveryBtn .ic").innerHTML = svg(ICON[FULFIL[m].icon]);
    $("#deliveryBtn").setAttribute("aria-label", `${$("#deliveryKicker").textContent}. ${m === "pickup" ? "Store" : "Address"}: ${$("#deliveryLabel").textContent}. Change`);
  }

  // ---------- Components ----------
  function badge(p) {
    return AGE_RESTRICTED.has(p.cat) ? `<span class="badge adult" title="Sold to adults aged 18 and over only">18+</span>` : "";
  }
  function priceHtml(p) {
    const fig = Math.round(p.price).toLocaleString("en-US");
    return `<div class="price"><span class="cur">RWF</span> ${fig}${byKg(p) ? `<span class="per"><span aria-hidden="true">/kg</span><span class="sr-only"> per kg</span></span>` : ""}</div>`;
  }
  function sizeText(p) {
    if (byKg(p)) return p.size ? `${p.size} · price per kg` : "Price per kg";
    if (p.size) return p.size;
    return { Pck: "Per pack", Bot: "Per bottle" }[p.unit] || "Each";
  }
  const imgAlt = p => p.title + (p.size ? `, ${p.size}` : "");
  function productImg(p, sizes = "(max-width: 700px) 45vw, 200px", eager = false) {
    if (p.img) {
      const b = `images/products/${p.img}`;
      return `<img src="${b}-400.webp" srcset="${b}-400.webp 400w, ${b}-800.webp 800w" sizes="${sizes}" width="400" height="400" alt="${esc(imgAlt(p))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    }
    return `<span class="noimg" role="img" aria-label="${esc(p.title)}: photo coming soon">${catIcon(p.cat, 40)}<small aria-hidden="true">Photo coming soon</small></span>`;
  }
  function control(p) {
    const q = state.cart[p.id] || 0, n = esc(p.title);
    return q
      ? `<div class="stepper" data-ctl="${p.id}" role="group" aria-label="Quantity of ${n}">
          <button type="button" data-dec="${p.id}" aria-label="${q === 1 ? `Remove ${n} from cart` : `Decrease quantity of ${n}`}">${svg(q === 1 ? ICON.trash : ICON.minus, 18)}</button>
          <span class="q">${qtyText(p, q)}<span class="sr-only"> in cart</span></span>
          <button type="button" data-inc="${p.id}" aria-label="Increase quantity of ${n}" ${q >= 99 ? "disabled" : ""}>${svg(ICON.plus, 18)}</button>
        </div>`
      : `<button type="button" class="add-btn" data-ctl="${p.id}" data-inc="${p.id}" aria-label="Add ${n} to cart">${svg(ICON.plus, 16)}Add</button>`;
  }
  const pick = (el, sel) => el.matches(sel) ? el : el.querySelector(sel);
  function refreshControls(id) {
    const a = document.activeElement;
    const ctl = a && a.closest ? a.closest(`[data-ctl="${id}"]`) : null;
    const key = ctl ? (a.hasAttribute("data-dec") && !a.hasAttribute("data-inc") ? "[data-dec]" : "[data-inc]") : null;
    if (location.hash.startsWith("#/cart") || location.hash.startsWith("#/checkout")) {
      render();
      if (ctl) {
        const n = $(`[data-ctl="${id}"]`);
        const target = n ? (pick(n, key) || pick(n, "[data-inc]")) : $("#app h1");
        target && target.focus();
      }
      return;
    }
    document.querySelectorAll(`[data-ctl="${id}"]`).forEach(el => {
      const tmp = document.createElement("div"); tmp.innerHTML = control(byId[id]);
      const n = tmp.firstElementChild; el.replaceWith(n);
      if (el === ctl) (pick(n, key) || pick(n, "[data-inc]")).focus();
    });
  }
  function favBtn(p) {
    const on = state.favs.includes(p.id);
    return `<button type="button" class="fav ${on ? "on" : ""}" data-fav="${p.id}" aria-pressed="${on}" aria-label="Save ${esc(p.title)} to My Items">${svg(ICON.heart, 20)}</button>`;
  }
  function card(p, eager) {
    return `<article class="card">
      <a href="#/p/${p.id}" class="thumb" tabindex="-1">${productImg(p, undefined, eager)}</a>
      ${favBtn(p)}
      ${badge(p)}
      ${priceHtml(p)}
      <h3 class="pname"><a href="#/p/${p.id}">${esc(p.title)}</a></h3>
      <div class="size">${esc(sizeText(p))}</div>
      <div class="add">${control(p)}</div>
    </article>`;
  }
  const shelf = (title, items, link, cls = "") => `<section class="section ${cls}">
      <div class="section-head"><h2>${title}</h2>${link ? `<a href="${link}">View all<span class="sr-only"> ${title}</span></a>` : ""}</div>
      <div class="shelf">${items.map(p => card(p)).join("")}</div></section>`;

  // ---------- Pages ----------
  const promoImg = (key, sizes, eager) => {
    const m = IMG.promo[key]; if (!m) return "";
    const set = m.widths.map(w => `images/promo/${key}-${w}.webp ${w}w`).join(", ");
    return `<img src="images/promo/${key}-${m.widths[0]}.webp" srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(m.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  const TILES = [
    { key: "fresh", h: "Fresh Produce", p: "Vegetables & fruit, by the kilo or piece", link: "#/c/fresh", tone: "t1" },
    { key: "breakfast", h: "Pantry & Breakfast", p: "Cereals, muesli, tea & coffee", link: "#/c/food", tone: "t2" },
    { key: "household", h: "Household", p: "Cleaners, detergents & tissues", link: "#/c/cleaning", tone: "t3" },
    { key: "beauty", h: "Beauty", p: "Shower gels, lotions & make-up", link: "#/c/cosmetics", tone: "t4" },
  ];
  const tile = t => `<article class="tile ${t.tone}">
      <div class="tile-img">${promoImg(t.key, "(max-width: 700px) 50vw, 25vw")}</div>
      <div class="tile-copy"><h2><a href="${t.link}">${t.h}</a></h2><p>${t.p}</p><span class="tile-cta" aria-hidden="true">Shop now ${svg(ICON.chev, 14)}</span></div>
    </article>`;

  function home() {
    const sel = (f, n = 12) => PRODUCTS.filter(f).sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0)).slice(0, n);
    const fresh = sel(p => p.cat === "fresh");
    const breakfast = sel(p => p.sub === "breakfast-cereals");
    app.innerHTML = `
      <section class="hero" aria-label="Featured">
        <div class="tile main">
          ${promoImg("main", "(max-width: 700px) 52vw, (max-width: 1000px) 56vw, 30vw", true)}
          <div class="tile-copy">
            <h1>Groceries delivered in as little as 2 hours</h1>
            <a href="#/c/food" class="btn accent">Shop groceries</a>
          </div>
        </div>
        ${TILES.map(tile).join("")}
      </section>
      <section class="section depts-sec" aria-labelledby="deptHead">
        <div class="section-head"><h2 id="deptHead">Shop by department</h2><button type="button" class="link" data-open-depts>All departments</button></div>
        <ul class="depts">${CATS.map(c => `<li><a class="dept" href="#/c/${c.id}"><span class="bubble">${catIcon(c.id, 28)}</span><span>${esc(c.short)}</span></a></li>`).join("")}</ul>
      </section>
      ${shelf("Fresh Produce", fresh, "#/c/fresh", "first-shelf")}
      ${shelf("Breakfast cereals & muesli", breakfast, "#/c/food?sub=breakfast-cereals")}
      <section class="section promo-more" aria-label="More to shop">${TILES.map(tile).join("")}</section>
      ${shelf("Drinks", sel(p => p.cat === "drinks"), "#/c/drinks")}
      ${shelf("Household essentials", sel(p => p.cat === "cleaning"), "#/c/cleaning")}
    `;
  }

  const PRICE_BANDS = [["", "Any price"], ["1000", "Under RWF 1,000"], ["5000", "Under RWF 5,000"], ["10000", "Under RWF 10,000"], ["50000", "Under RWF 50,000"]];
  const SUB_PREVIEW = 8;
  const FILTER_PANEL = window.matchMedia("(max-width: 1000px)");
  const chev = svg('<path d="m6 9 6 6 6-6"/>', 18, "i chev");

  function listing(title, items, crumbs, cat) {
    const sort = listing.sort || "featured";
    const maxP = listing.maxP || "";
    const sub = listing.sub || "";
    const fcat = !cat && catById[listing.fcat] ? listing.fcat : "";
    const shown = listing.shown || PAGE;
    const c = cat && catById[cat];
    const scoped = items.filter(p => (!sub || p.sub === sub) && (!fcat || p.cat === fcat));   // before price
    let list = scoped.filter(p => !maxP || p.price <= +maxP);
    if (sort !== "featured") list = [...list].sort({
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      name: (a, b) => a.title.localeCompare(b.title),
    }[sort]);
    const n = list.length.toLocaleString("en-US");
    const base = c ? `#/c/${c.id}` : "";

    // Active filters as removable chips
    const chips = [];
    if (sub && c) chips.push(`<a class="chip" href="${base}">${esc(subName[cat + "/" + sub])}<span class="sr-only">: remove filter</span>${svg(ICON.x, 14)}</a>`);
    if (fcat) chips.push(`<button type="button" class="chip" data-clear="fcat">${esc(catById[fcat].short)}<span class="sr-only">: remove filter</span>${svg(ICON.x, 14)}</button>`);
    if (maxP) chips.push(`<button type="button" class="chip" data-clear="maxp">${PRICE_BANDS.find(b => b[0] === maxP)[1]}<span class="sr-only">: remove filter</span>${svg(ICON.x, 14)}</button>`);
    const active = chips.length;

    const sec = (key, heading, body, open = true) => `<section class="f-sec"><details ${listing.closed && listing.closed[key] ? "" : open ? "open" : ""} data-sec="${key}"><summary><h3>${heading}</h3>${chev}</summary><div class="f-body">${body}</div></details></section>`;
    let catSec = "";
    if (c && c.subs.length > 1) {
      const idx = c.subs.findIndex(x => x.id === sub);
      const showAll = listing.allSubs || idx >= SUB_PREVIEW;
      const subs = showAll ? c.subs : c.subs.slice(0, SUB_PREVIEW);
      catSec = sec("cat", "Category", `<ul class="f-list">
          <li><a href="${base}" ${!sub ? 'aria-current="page"' : ""}><span>All ${esc(c.short)}</span><span class="count">${items.length.toLocaleString("en-US")}</span></a></li>
          ${subs.map(x => `<li><a href="${base}?sub=${x.id}" ${sub === x.id ? 'aria-current="page"' : ""}><span>${esc(x.name)}</span><span class="count">${x.count}</span></a></li>`).join("")}
        </ul>
        ${c.subs.length > SUB_PREVIEW ? `<button type="button" class="link f-more" id="moreSubs" aria-expanded="${showAll}">${showAll ? "Show fewer" : `Show all ${c.subs.length}`}</button>` : ""}`);
    } else if (!c) {
      const counts = {}; items.forEach(p => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
      const present = CATS.filter(x => counts[x.id]);
      if (present.length > 1) catSec = sec("dept", "Department", `<ul class="f-list">
          <li><button type="button" data-fcat="" aria-pressed="${!fcat}"><span>All departments</span><span class="count">${items.length}</span></button></li>
          ${present.map(x => `<li><button type="button" data-fcat="${x.id}" aria-pressed="${fcat === x.id}"><span>${esc(x.short)}</span><span class="count">${counts[x.id]}</span></button></li>`).join("")}</ul>`);
    }
    const priceSec = sec("price", "Price", `<fieldset><legend class="sr-only">Price</legend>${PRICE_BANDS.map(([v, l]) => {
        const k = v ? scoped.filter(p => p.price <= +v).length : scoped.length;
        return `<label class="f-radio ${!k ? "dim" : ""}"><input type="radio" name="maxp" value="${v}" ${maxP === v ? "checked" : ""}><span>${l}</span><span class="count">${k.toLocaleString("en-US")}</span></label>`;
      }).join("")}</fieldset>`);
    const deptSec = sec("depts", "All departments", `<ul class="f-list f-depts">${CATS.map(x => `<li><a href="#/c/${x.id}" ${x.id === cat ? 'aria-current="page"' : ""}>${catIcon(x.id, 20)}<span>${esc(x.short)}</span></a></li>`).join("")}</ul>`, !c);

    app.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> / ${crumbs}</nav>
      <div class="listing">
        <aside class="filters" id="filters" aria-labelledby="filtersTitle">
          <div class="f-head"><h2 id="filtersTitle">Filters</h2>
            ${active ? `<button type="button" class="link" data-clear="all">Clear all</button>` : ""}
            <button type="button" class="x f-close" data-close aria-label="Close filters">${svg(ICON.x, 20)}</button></div>
          ${active ? `<div class="chips" aria-label="Active filters">${chips.join("")}</div>` : ""}
          ${catSec}${priceSec}${deptSec}
          <div class="f-foot"><button type="button" class="btn primary block" data-close>Show ${n} result${list.length === 1 ? "" : "s"}</button></div>
        </aside>
        <div class="results">
          <div class="list-head">
            <h1>${sub && c ? esc(subName[cat + "/" + sub] || title) : title} <small>(${n} results)</small></h1>
            <div class="list-tools">
              <button type="button" class="btn filters-btn" id="filtersBtn" aria-controls="filters" aria-expanded="false">${svg('<path d="M4 6h16M7 12h10M10 18h4"/>', 18)}Filters${active ? ` <span class="badge-n">${active}</span>` : ""}</button>
              <label>Sort by <select id="sortSel">
                <option value="featured">Featured</option><option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option><option value="name">Name: A to Z</option>
              </select></label>
            </div>
          </div>
          ${c && c.subs.length > 1 ? `<nav class="subchips" aria-label="${esc(c.short)} categories"><a href="${base}" ${!sub ? 'aria-current="page"' : ""}>All</a>${c.subs.map(x => `<a href="${base}?sub=${x.id}" ${sub === x.id ? 'aria-current="page"' : ""}>${esc(x.name)}</a>`).join("")}</nav>` : ""}
          ${list.length ? `<div class="grid">${list.slice(0, shown).map(p => card(p)).join("")}</div>
            ${list.length > shown ? `<div class="more"><p>Showing ${shown} of ${n}</p><button class="btn" id="loadMore">Load more</button></div>` : ""}`
            : `<div class="empty"><h2>No results</h2><p>Try a different search or clear your filters.</p>${active ? `<button type="button" class="btn" data-clear="all">Clear filters</button>` : ""}</div>`}
        </div>
      </div>`;

    const aside = $("#filters");
    const cur = app.querySelector('.subchips [aria-current]'); if (cur) cur.scrollIntoView({ block: "nearest", inline: "center" });
    aside.querySelectorAll("details[data-sec]").forEach(d => d.ontoggle = () => { listing.closed = { ...listing.closed, [d.dataset.sec]: !d.open }; });
    $("#sortSel").value = sort;
    $("#sortSel").onchange = e => { listing.sort = e.target.value; listing.shown = 0; render(); };
    const refocus = sel => { const el = $(sel); el && el.focus(); };
    aside.querySelectorAll('[name="maxp"]').forEach(r => r.onchange = e => { listing.maxP = e.target.value; listing.shown = 0; render(); refocus(`#filters [name="maxp"][value="${e.target.value}"]`); });
    aside.querySelectorAll("[data-fcat]").forEach(b => b.onclick = () => { listing.fcat = b.dataset.fcat; listing.shown = 0; render(); refocus(`#filters [data-fcat="${b.dataset.fcat}"]`); });
    const more = $("#moreSubs");
    if (more) more.onclick = () => { listing.allSubs = !listing.allSubs; render(); refocus("#moreSubs"); };
    app.querySelectorAll("[data-clear]").forEach(b => b.onclick = () => {
      const k = b.dataset.clear;
      if (k === "maxp" || k === "all") listing.maxP = "";
      if (k === "fcat" || k === "all") listing.fcat = "";
      listing.shown = 0;
      if (k === "all" && sub) location.hash = base; else { render(); refocus(listing.panelOpen ? "#filters .f-close" : "#filtersTitle"); }
    });
    $("#filtersBtn").onclick = e => { listing.panelOpen = true; openPanel(aside, e.currentTarget); };
    if (listing.panelOpen && FILTER_PANEL.matches) openPanel(aside, $("#filtersBtn"), false);
    const loadMore = $("#loadMore");
    if (loadMore) loadMore.onclick = () => {
      const y = window.scrollY; listing.shown = shown + PAGE; render(); window.scrollTo(0, y);
      const next = app.querySelectorAll(".grid .card")[shown]; next && next.querySelector(".pname a").focus({ preventScroll: true });
    };
  }

  function product(id) {
    const p = byId[id];
    if (!p) return notFound();
    const c = catById[p.cat];
    let related = PRODUCTS.filter(x => x.sub === p.sub && x.cat === p.cat && x.id !== p.id);
    if (related.length < 4) related = related.concat(PRODUCTS.filter(x => x.cat === p.cat && x.sub !== p.sub)).slice(0, 12);
    related = related.slice(0, 12);
    app.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> / <a href="#/c/${c.id}">${esc(c.short)}</a> / <a href="#/c/${c.id}?sub=${p.sub}">${esc(subOf(p))}</a> / <span aria-current="page">${esc(p.title)}</span></nav>
      <div class="pdp">
        <div class="gallery">${productImg(p, "(max-width: 700px) 90vw, 480px", true)}</div>
        <div class="info">
          ${badge(p)}
          <h1>${esc(p.title)}</h1>
          <div class="size">${esc(sizeText(p))}</div>
          ${priceHtml(p)}
          ${byKg(p) ? `<p class="ship">Weighed when your order is picked. Each step adds 1 kg.</p>` : ""}
          ${AGE_RESTRICTED.has(p.cat) ? `<p class="ship">Sold to adults aged 18 and over only. ID may be checked on delivery or pickup.</p>` : ""}
          <div class="pdp-actions">${control(p)} ${favBtn(p)}</div>
          <h2 class="h-sm">How do you want your item?</h2>
          <div class="fulfil">${Object.entries(FULFIL).map(([k, f]) => `<div class="${state.fulfil.mode === k ? "sel" : ""}">${svg(ICON[f.icon])}<b>${f.label}</b><span>${f.note}</span></div>`).join("")}</div>
          <p class="ship">Sold and fulfilled by <b>Simba Supermarket</b> · ${esc(state.fulfil.store)} · Item #${p.id}</p>
        </div>
      </div>
      ${related.length ? shelf("Similar items", related, `#/c/${c.id}?sub=${p.sub}`) : ""}`;
  }

  const thumb = p => `<a href="#/p/${p.id}" class="thumb" tabindex="-1">${productImg(p, "80px")}</a>`;
  const payBadges = () => `<div class="pay-methods"><h3>We accept</h3><ul>${PAYMENTS.map(x => `<li class="pm pm-${x[0]}">${x[1]}</li>`).join("")}</ul></div>`;

  function cart() {
    const lines = cartLines();
    if (!lines.length) {
      app.innerHTML = `<div class="panel empty"><div class="empty-ic">${svg(ICON.cart, 56)}</div><h1>Your cart is empty</h1><p>Fill it with groceries, household essentials and more.</p><a class="btn primary" href="#/">Start shopping</a>${payBadges()}</div>`;
      return;
    }
    const sub = subtotal(), left = Math.max(0, FREE_DELIVERY_MIN - sub);
    const f = FULFIL[state.fulfil.mode];
    app.innerHTML = `
      <h1 class="page-h" tabindex="-1">Cart <small>(${cartCount()} item${cartCount() === 1 ? "" : "s"})</small></h1>
      <div class="cart-page">
        <div class="panel">
          <h2 class="with-ic">${svg(ICON[f.icon])} ${f.label}${state.fulfil.mode === "pickup" ? " from " + esc(state.fulfil.store) : " to " + esc(state.fulfil.address)}</h2>
          ${lines.map(({ p, qty }) => `
            <div class="line">
              ${thumb(p)}
              <div><a href="#/p/${p.id}" class="pname">${esc(p.title)}</a>${badge(p)}
                <div class="size">${esc(sizeText(p))} · ${rwf(p.price)}${byKg(p) ? "/kg" : " each"}</div>
                <button type="button" class="link" data-remove="${p.id}">Remove<span class="sr-only"> ${esc(p.title)}</span></button> · <button type="button" class="link" data-fav="${p.id}">Save for later<span class="sr-only">: ${esc(p.title)}</span></button></div>
              <div class="right"><b>${rwf(p.price * qty)}</b>${control(p)}</div>
            </div>`).join("")}
        </div>
        <div class="panel summary">
          <a class="btn primary block" href="#/checkout">Continue to checkout</a>
          ${state.fulfil.mode !== "pickup" ? `<div class="progress">${left ? `Add <b>${rwf(left)}</b> more for free delivery` : "Your order qualifies for <b>free delivery</b>"}<div class="bar" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="${FREE_DELIVERY_MIN}" aria-valuenow="${Math.min(sub, FREE_DELIVERY_MIN)}"><i style="width:${Math.min(100, sub / FREE_DELIVERY_MIN * 100)}%"></i></div></div>` : ""}
          ${summaryRows()}
          ${payBadges()}
        </div>
      </div>`;
  }

  function summaryRows() {
    return `
      <div class="row"><span>Subtotal (${cartCount()} items)</span><span>${rwf(subtotal())}</span></div>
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
      <h1 class="page-h">Checkout</h1>
      <form class="cart-page" id="coForm">
        <div>
          <div class="panel" style="margin-bottom:16px">
            <h2>1. ${mode === "pickup" ? "Pickup store & time" : "Delivery address & time"}</h2>
            ${mode === "pickup"
              ? `<label class="field">Pickup store<select name="store">${STORES.map(x => `<option ${x === state.fulfil.store ? "selected" : ""}>${x}</option>`).join("")}</select></label>`
              : `<div class="two"><label class="field">Full name<input name="name" required autocomplete="name" placeholder="e.g. Uwase Aline"></label>
                   <label class="field">Phone number<input name="phone" required type="tel" autocomplete="tel" pattern="^(\\+?250)?0?7[2389]\\d{7}$" placeholder="07X XXX XXXX"></label></div>
                 <div class="two"><label class="field">District<select name="district"><option>Gasabo</option><option>Kicukiro</option><option>Nyarugenge</option>${mode === "shipping" ? "<option>Musanze</option><option>Huye</option><option>Rubavu</option><option>Rwamagana</option><option>Other</option>" : ""}</select></label>
                   <label class="field">Sector / Street<input name="street" required value="${esc(state.fulfil.address)}" autocomplete="street-address" placeholder="e.g. KG 123 St, Nyarutarama"></label></div>
                 <label class="field">Delivery instructions (optional)<textarea name="notes" rows="2" placeholder="Gate colour, landmark…"></textarea></label>`}
            ${mode !== "shipping" ? `<fieldset class="slots-fs"><legend>Choose a time slot</legend><div class="slots">${s.map((x, i) => `<label class="slot"><input type="radio" name="slot" value="${esc(x)}" ${i === 0 ? "checked" : ""}><span>${x}</span></label>`).join("")}</div></fieldset>` : `<p class="ship">Estimated arrival: 1–3 business days.</p>`}
          </div>
          <fieldset class="panel">
            <legend><h2>2. Payment method</h2></legend>
            ${PAYMENTS.map(([v, , name, note], i) => `<label class="choice"><input type="radio" name="pay" value="${v}" ${i === 0 ? "checked" : ""}><span class="pm pm-${v}" aria-hidden="true"></span><div><b>${v === "cod" ? `Pay on ${mode === "pickup" ? "pickup" : "delivery"}` : name}</b><small>${note}</small></div></label>`).join("")}
            <label class="field" id="momoField">Mobile money number<input name="momo" type="tel" autocomplete="tel" placeholder="07X XXX XXXX"></label>
          </fieldset>
        </div>
        <div class="panel summary">
          <h2>Order summary</h2>
          ${summaryRows()}
          <button class="btn primary block" style="margin-top:14px" type="submit">Place order</button>
          <p class="ship" style="margin-top:10px">By placing your order you agree to Simba Supermarket's terms and privacy policy.</p>
        </div>
      </form>`;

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
        items: cartLines().map(({ p, qty }) => ({ id: p.id, name: p.title, qty, price: p.price })),
        total: subtotal() + deliveryFee(),
        mode, slot: fd.slot || "", pay: fd.pay, store: state.fulfil.store,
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
      <div class="check">${svg(ICON.check, 64)}</div><h1>Order placed</h1><p>Thanks for shopping with Simba.</p>
      <p>Order <b>${o.id}</b> · ${o.items.length} items · <b>${rwf(o.total)}</b></p>
      <p>${FULFIL[o.mode].label}${o.slot ? " · " + esc(o.slot) : ""} · ${esc(o.store)}</p>
      <p class="ship">${["momo", "airtel"].includes(o.pay) ? "Check your phone to approve the mobile money payment." : "We'll send updates by SMS."}</p>
      <a class="btn primary" href="#/">Continue shopping</a></div>`;
  }

  function account() {
    const favs = state.favs.map(id => byId[id]).filter(Boolean);
    app.innerHTML = `
      <h1 class="page-h">My Items &amp; Account</h1>
      ${favs.length ? shelf("My Items", favs) : `<div class="panel" style="margin-bottom:16px"><h2>My Items</h2><p>Tap the heart on any product to save it here.</p></div>`}
      <div class="panel" style="margin:16px 0"><h2>Recent orders</h2>
        ${state.orders.length ? state.orders.map(o => `<div class="line order-line"><div><b>${o.id}</b><div class="ship">${new Date(o.date).toLocaleString()} · ${o.items.length} items · ${FULFIL[o.mode].label}</div></div>
          <div class="right"><b>${rwf(o.total)}</b><button type="button" class="link" data-reorder="${o.id}">Reorder<span class="sr-only"> ${o.id}</span></button></div></div>`).join("") : "<p>No orders yet.</p>"}
      </div>
      <div class="panel"><h2>Sign in</h2><p>Sign in for faster checkout, order tracking and reorders. <i>(Accounts need a backend – see README.)</i></p></div>`;
  }

  function credits() {
    const rows = [...Object.entries(IMG.promo).map(([k, m]) => ({ where: `Homepage tile: ${m.label || k}`, ...m })),
      ...Object.entries(IMG.products).map(([id, m]) => ({ where: byId[id] ? `Product: ${byId[id].title}${byId[id].size ? ", " + byId[id].size : ""} (#${id})` : `Product #${id}`, ...m }))];
    app.innerHTML = `<div class="panel credits"><h1>Image credits</h1>
      <p>Photos are used under the licences below. Product photos were cropped and placed on a white background; promotional photos were cropped and resized.</p>
      <ul>${rows.map(r => `<li><b>${esc(r.where)}</b><br>“${esc(r.title)}” by ${r.creator_url ? `<a href="${esc(r.creator_url)}" rel="noopener">${esc(r.creator)}</a>` : esc(r.creator)},
        <a href="${esc(r.source_url)}" rel="noopener">source</a>, licensed <a href="${esc(r.license_url)}" rel="noopener">${esc(r.license)}</a>${r.changes ? `. ${esc(r.changes)}` : ""}.</li>`).join("")}</ul></div>`;
  }

  function notFound() {
    app.innerHTML = `<div class="panel empty"><h1>Page not found</h1><a class="btn primary" href="#/">Back to home</a></div>`;
  }

  // ---------- Router ----------
  let lastRoute = "";
  function render() {
    const h = location.hash.slice(1) || "/";
    const [path, query = ""] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    const sub = new URLSearchParams(query).get("sub") || "";
    const routeChanged = h !== lastRoute;
    if (routeChanged) { if (path !== lastRoute.split("?")[0]) { if ($(".filters.on")) closeAll(false); listing.sort = listing.maxP = undefined; listing.allSubs = false; listing.panelOpen = false; } listing.fcat = ""; listing.shown = 0; window.scrollTo(0, 0); }
    listing.sub = sub;
    document.body.classList.toggle("is-home", !parts.length);

    if (!parts.length) home();
    else if (parts[0] === "c" && catById[parts[1]]) {
      const c = catById[parts[1]];
      const crumbs = sub ? `<a href="#/c/${c.id}">${esc(c.short)}</a> / <span aria-current="page">${esc(subName[c.id + "/" + sub] || "")}</span>` : `<span aria-current="page">${esc(c.short)}</span>`;
      listing(esc(c.short), PRODUCTS.filter(p => p.cat === c.id), crumbs, c.id);
    }
    else if (parts[0] === "search") {
      const q = new URLSearchParams(query).get("q") || "";
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      const res = PRODUCTS.filter(p => {
        const c = catById[p.cat];
        const hay = [p.title, p.name, p.size || "", c.name, c.short, subOf(p)].join(" ").toLowerCase();
        return terms.every(t => hay.includes(t));
      });
      listing.sub = "";
      listing(`Results for “${esc(q)}”`, res, "Search");
      $("#searchInput").value = q;
    }
    else if (parts[0] === "p") product(parts[1]);
    else if (parts[0] === "cart") cart();
    else if (parts[0] === "checkout") checkout();
    else if (parts[0] === "order") orderDone(parts[1]);
    else if (parts[0] === "account") account();
    else if (parts[0] === "credits") credits();
    else notFound();

    document.querySelectorAll("#subnav a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + path));
    // Move focus to the new page for keyboard and screen-reader users (not on first load).
    if (routeChanged && lastRoute) { const h1 = $("#app h1"); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }
    if (routeChanged) lastRoute = h;
  }

  // ---------- Global events ----------
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-inc],[data-dec],[data-fav],[data-remove],[data-reorder],[data-close],[data-open-depts]");
    if (!t) return;
    if (t.dataset.inc) { const id = +t.dataset.inc; const first = !state.cart[id]; setQty(id, (state.cart[id] || 0) + 1); if (first) toast(`Added to cart: ${byId[id].title}`); }
    else if (t.dataset.dec) { const id = +t.dataset.dec; setQty(id, (state.cart[id] || 0) - 1); }
    else if (t.dataset.remove) { setQty(+t.dataset.remove, 0); toast("Item removed"); }
    else if (t.dataset.fav) {
      const id = +t.dataset.fav, i = state.favs.indexOf(id);
      i >= 0 ? state.favs.splice(i, 1) : state.favs.push(id);
      save(); toast(i >= 0 ? "Removed from My Items" : "Saved to My Items");
      document.querySelectorAll(`.fav[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", String(i < 0)); });
    }
    else if (t.dataset.reorder) {
      const o = state.orders.find(x => x.id === t.dataset.reorder);
      o.items.forEach(it => { if (byId[it.id]) state.cart[it.id] = Math.min(99, (state.cart[it.id] || 0) + it.qty); });
      save(); updateHeader(); location.hash = "#/cart";
    }
    else if (t.hasAttribute("data-open-depts")) openPanel($("#deptDrawer"), t);
    else if (t.hasAttribute("data-close")) closeAll();
  });

  // Search: shorter placeholder on phones
  const setPlaceholder = () => { $("#searchInput").placeholder = MOBILE.matches ? "Search Simba" : "Search everything at Simba online and in store"; };
  setPlaceholder(); MOBILE.addEventListener("change", setPlaceholder);
  $("#searchForm").onsubmit = e => {
    e.preventDefault();
    const q = $("#searchInput").value.trim();
    if (q) { location.hash = "#/search?q=" + encodeURIComponent(q); $("#searchInput").blur(); }
  };

  // Departments drawer (full catalog) + subnav (short, shopper-friendly labels)
  $("#deptList").innerHTML = CATS.map(c => `<li><details><summary>${catIcon(c.id)}<span><b>${esc(c.short)}</b>${c.short !== c.name ? `<small>${esc(c.name)}</small>` : ""}</span><span class="count">${c.subs.reduce((a, x) => a + x.count, 0)}</span></summary>
      <ul><li><a href="#/c/${c.id}" data-close>All ${esc(c.short)}</a></li>${c.subs.map(x => `<li><a href="#/c/${c.id}?sub=${x.id}" data-close>${esc(x.name)}</a></li>`).join("")}</ul></details></li>`).join("");
  $("#subnav").innerHTML = CATS.filter(c => c.id !== "smoking").map(c => `<a href="#/c/${c.id}">${esc(c.short)}</a>`).join("");

  // Drawer / modal open-close with focus management
  const overlay = $("#overlay");
  let opener = null;
  // Panels (departments drawer, delivery dialog, mobile filters). While one is open, everything
  // else on the page is made inert so keyboard and screen-reader focus stays inside it.
  const PANELS = ".drawer.on,.modal.on,.filters.on";
  let inerted = [];
  function inertOutside(el) {
    for (let node = el; node && node !== document.body; node = node.parentElement)
      for (const sib of node.parentElement.children)
        if (sib !== node && !sib.hasAttribute("inert") && !["SCRIPT", "STYLE"].includes(sib.tagName) && sib.id !== "overlay") { sib.setAttribute("inert", ""); inerted.push(sib); }
  }
  function openPanel(el, from, focus = true) {
    closeAll(false);
    opener = from || document.activeElement;
    el.classList.add("on");
    if (!el.classList.contains("filters")) { el.removeAttribute("inert"); el.setAttribute("aria-hidden", "false"); }
    else { el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); listing.panelOpen = true; }
    overlay.classList.add("on"); inertOutside(el);
    document.querySelectorAll(`[aria-controls="${el.id}"][aria-expanded]`).forEach(b => b.setAttribute("aria-expanded", "true"));
    if (focus) (el.querySelector(".x") || el).focus();
  }
  function closeAll(restore = true) {
    const wasOpen = document.querySelector(PANELS);
    document.querySelectorAll(".drawer,.modal").forEach(x => { x.classList.remove("on"); x.setAttribute("inert", ""); x.setAttribute("aria-hidden", "true"); });
    document.querySelectorAll(".filters").forEach(x => { x.classList.remove("on"); x.removeAttribute("role"); x.removeAttribute("aria-modal"); });
    listing.panelOpen = false;
    document.querySelectorAll("[aria-expanded][aria-controls]").forEach(b => b.setAttribute("aria-expanded", "false"));
    overlay.classList.remove("on"); inerted.forEach(x => x.removeAttribute("inert")); inerted = [];
    if (wasOpen && restore && opener && document.contains(opener)) opener.focus();
  }
  FILTER_PANEL.addEventListener("change", () => { if (!FILTER_PANEL.matches && $(".filters.on")) closeAll(false); });
  overlay.onclick = () => closeAll();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(PANELS)) closeAll(); });
  $("#deptBtn").onclick = e => openPanel($("#deptDrawer"), e.currentTarget);
  $("#menuBtn").onclick = e => openPanel($("#deptDrawer"), e.currentTarget);
  $("#deptList").addEventListener("click", e => { if (e.target.closest("a[data-close]")) opener = null; });

  // Fulfilment dialog
  function drawFulfil() {
    $("#fulfilOptions").innerHTML = Object.entries(FULFIL).map(([k, f]) =>
      `<button type="button" role="radio" aria-checked="${state.fulfil.mode === k}" data-mode="${k}" class="${state.fulfil.mode === k ? "sel" : ""}">${svg(ICON[f.icon])}<b>${f.label}</b><span>${f.note}</span></button>`).join("");
    $("#fulfilOptions").querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      state.fulfil.mode = b.dataset.mode; save(); drawFulfil(); updateHeader(); render();
      $(`#fulfilOptions [data-mode="${b.dataset.mode}"]`).focus();
    });
    const pickup = state.fulfil.mode === "pickup";
    $("#addressField").style.display = pickup ? "none" : "";
    $("#storeLabel").textContent = pickup ? "Pickup store" : "Nearest store";
    $("#addressInput").value = state.fulfil.address;
    $("#fulfilNote").textContent = pickup ? "Pickup is always free." : `Delivery is free on orders over ${rwf(FREE_DELIVERY_MIN)}; otherwise ${rwf(DELIVERY_FEE)}.`;
  }
  $("#storeSelect").innerHTML = STORES.map(s => `<option>${s}</option>`).join("");
  $("#storeSelect").onchange = e => { state.fulfil.store = e.target.value; save(); updateHeader(); render(); };
  $("#deliveryBtn").onclick = e => { drawFulfil(); $("#storeSelect").value = state.fulfil.store; openPanel($("#deliveryModal"), e.currentTarget); };
  $("#addressInput").oninput = e => { state.fulfil.address = e.target.value.trim() || DEFAULT_ADDRESS; save(); updateHeader(); };
  $("#deliveryModal").onclick = e => { if (e.target.id === "deliveryModal") closeAll(); };

  window.addEventListener("hashchange", render);
  updateHeader();
  render();
})();
