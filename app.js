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
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-5 6-8 10-10"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    scale: '<path d="M5 8h14l-2 12H7z"/><path d="M9 8a3 3 0 0 1 6 0"/><path d="M12 13v3"/>',
    tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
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
    saved: load("simba.saved", {}),          // "Save for later": moved out of the cart, kept with its quantity
    favs: load("simba.favs.v2", []),
    fulfil: load("simba.fulfil", { mode: "delivery", store: STORES[0] }),
    co: load("simba.co", { day: "", slot: "", pay: "momo" }),
    orders: load("simba.orders", []),
  };
  const DEFAULT_ADDRESS = "KG 123 St, Nyarutarama";
  if (!state.fulfil.address) state.fulfil.address = DEFAULT_ADDRESS;
  if (!STORES.includes(state.fulfil.store)) state.fulfil.store = STORES[0];
  const save = () => {
    localStorage.setItem("simba.cart.v2", JSON.stringify(state.cart));
    localStorage.setItem("simba.saved", JSON.stringify(state.saved));
    localStorage.setItem("simba.favs.v2", JSON.stringify(state.favs));
    localStorage.setItem("simba.fulfil", JSON.stringify(state.fulfil));
    localStorage.setItem("simba.co", JSON.stringify(state.co));
    localStorage.setItem("simba.orders", JSON.stringify(state.orders));
  };
  const pend = {};   // quantity chosen on a card before the item is added

  // Deals only appear when real promotions are entered in deals.js (current price must be below "was").
  const DEALS = (window.DEALS || []).filter(d => byId[d.id] && d.was > byId[d.id].price);
  const dealOf = Object.fromEntries(DEALS.map(d => [d.id, d]));

  // ---------- Helpers ----------
  const rwf = n => "RWF " + Math.round(n).toLocaleString("en-US");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cartLines = () => Object.entries(state.cart).filter(([id]) => byId[id]).map(([id, qty]) => ({ p: byId[id], qty }));
  const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
  const subtotal = () => cartLines().reduce((a, l) => a + l.p.price * l.qty, 0);
  const deliveryFee = () => state.fulfil.mode === "pickup" ? 0 : subtotal() >= FREE_DELIVERY_MIN || subtotal() === 0 ? 0 : DELIVERY_FEE;
  const byKg = p => p.unit === "Kg";
  const qtyText = (p, q) => byKg(p) ? `${q} kg` : String(q);
  const plural = (n, w) => `${n.toLocaleString("en-US")} ${w}${n === 1 ? "" : "s"}`;
  const UNIT = { each: "Each", kg: "Per kg", pack: "Per pack", bottle: "Per bottle" };
  const unitKey = p => ({ Kg: "kg", Pck: "pack", Bot: "bottle" }[p.unit] || "each");
  const perText = p => ({ kg: "per kg", pack: "per pack", bottle: "per bottle", each: "each" }[unitKey(p)]);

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
    $("#cartLink").setAttribute("aria-label", `Cart, ${plural(n, "item")}, ${rwf(subtotal())}`);
    const m = state.fulfil.mode;
    $("#deliveryKicker").textContent = m === "pickup" ? "Pickup from · free" : m === "shipping" ? "Shipping to" : "Delivering to";
    $("#deliveryLabel").textContent = m === "pickup" ? state.fulfil.store : state.fulfil.address;
    $("#deliveryBtn .ic").innerHTML = svg(ICON[FULFIL[m].icon]);
    $("#deliveryBtn").setAttribute("aria-label", `${$("#deliveryKicker").textContent} ${$("#deliveryLabel").textContent}. ${m === "delivery" ? `Free delivery over ${rwf(FREE_DELIVERY_MIN)}. ` : ""}Change`);
  }

  // ---------- Components ----------
  function badge(p) {
    return AGE_RESTRICTED.has(p.cat) ? `<span class="badge adult" title="Sold to adults aged 18 and over only">18+</span>` : "";
  }
  function priceHtml(p, per = false) {
    const fig = Math.round(p.price).toLocaleString("en-US"), d = dealOf[p.id];
    const unit = byKg(p) ? `<span class="per"><span aria-hidden="true">/kg</span><span class="sr-only"> per kg</span></span>` : "";
    return `<div class="price"><span class="cur">RWF</span> ${fig}${per ? `<span class="per">${perText(p)}</span>` : unit}${d ? `<s class="was"><span class="sr-only">was </span>${rwf(d.was)}</s>` : ""}</div>`;
  }
  function sizeText(p) {
    if (byKg(p)) return p.size ? `${p.size} · price per kg` : "Price per kg";
    if (p.size) return p.size;
    return { Pck: "Per pack", Bot: "Per bottle" }[p.unit] || "Each";
  }
  const imgAlt = p => p.title + (p.size ? `, ${p.size}` : "");
  function productImg(p, sizes = "(max-width: 700px) 45vw, 220px", eager = false) {
    if (p.img) {
      const b = `images/products/${p.img}`;
      return `<img src="${b}-400.webp" srcset="${b}-400.webp 400w, ${b}-800.webp 800w" sizes="${sizes}" width="400" height="400" alt="${esc(imgAlt(p))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    }
    return `<span class="noimg" role="img" aria-label="${esc(p.title)}: photo coming soon">${catIcon(p.cat, 40)}<small aria-hidden="true">Photo coming soon</small></span>`;
  }
  // Buy control: a quantity selector and an Add button. Before adding, the selector sets how many to add;
  // once the item is in the cart it edits the cart quantity and the button becomes "In cart".
  function control(p, o = {}) {
    const inCart = state.cart[p.id] || 0, q = inCart || pend[p.id] || 1, n = esc(p.title), label = o.label || "Add";
    const qty = `<div class="qty" role="group" aria-label="Quantity of ${n}${inCart ? " in cart" : ""}">
        <button type="button" data-dec="${p.id}" aria-label="${inCart && q === 1 ? `Remove ${n} from cart` : `Decrease quantity of ${n}`}" ${!inCart && q <= 1 ? "disabled" : ""}>${svg(inCart && q === 1 ? ICON.trash : ICON.minus, 16)}</button>
        <span class="q">${qtyText(p, q)}<span class="sr-only">${inCart ? " in cart" : " selected"}</span></span>
        <button type="button" data-inc="${p.id}" aria-label="Increase quantity of ${n}" ${q >= 99 ? "disabled" : ""}>${svg(ICON.plus, 16)}</button>
      </div>`;
    const btn = o.noBtn ? "" : inCart
      ? `<a class="add-btn added" href="#/cart">${svg(ICON.check, 18)}<span>In cart</span></a>`
      : `<button type="button" class="add-btn" data-add="${p.id}" aria-label="${label} ${qtyText(p, q)} ${n}${o.label ? "" : " to cart"}">${svg(ICON.cart, 18)}<span>${label}</span></button>`;
    return `<div class="buy ${o.cls || ""}" data-ctl="${p.id}" data-o='${esc(JSON.stringify(o))}'>${o.btnFirst ? btn + qty : qty + btn}</div>`;
  }
  function refreshControls(id) {
    const a = document.activeElement;
    const ctl = a && a.closest ? a.closest(`[data-ctl="${id}"]`) : null;
    const FOC = "button:not(:disabled),a[href]";
    const idx = ctl ? [...ctl.querySelectorAll(FOC)].indexOf(a) : -1;
    const tag = ctl && a.dataset.inc ? "[data-inc]" : ctl && a.dataset.dec ? "[data-dec]" : null;
    const refocus = n => { const t = (tag && n.querySelector(tag + ":not(:disabled)")) || n.querySelectorAll(FOC)[idx] || n.querySelector(FOC); t && t.focus(); };
    if (location.hash.startsWith("#/cart")) {
      render();
      if (ctl) { const n = $(`[data-ctl="${id}"]`); n ? refocus(n) : $("#app h1").focus(); }
      return;
    }
    document.querySelectorAll(`[data-ctl="${id}"]`).forEach(el => {
      const tmp = document.createElement("div"); tmp.innerHTML = control(byId[id], JSON.parse(el.dataset.o || "{}"));
      const n = tmp.firstElementChild; el.replaceWith(n);
      if (el === ctl) refocus(n);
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
  function mini(p) {
    return `<article class="mini">
      <a href="#/p/${p.id}" class="thumb" tabindex="-1">${productImg(p, "88px")}</a>
      <div class="mini-body">
        <h3 class="pname"><a href="#/p/${p.id}">${esc(p.title)}</a></h3>
        <div class="size">${esc(sizeText(p))}</div>
        ${priceHtml(p)}
        ${control(p, { cls: "compact" })}
      </div>
    </article>`;
  }
  const head = (title, link, icon) => `<div class="section-head"><h2>${icon ? `<span class="h-ic">${svg(icon, 22)}</span>` : ""}${title}</h2>${link ? `<a class="view-all" href="${link}">View all<span class="sr-only"> ${title}</span>${svg(ICON.arrow, 16)}</a>` : ""}</div>`;
  const shelf = (title, items, link, cls = "", icon) => `<section class="section ${cls}">
      ${head(title, link, icon)}
      <div class="shelf">${items.map(p => card(p)).join("")}</div></section>`;
  const feats = (cls = "") => `<ul class="feats ${cls}">
      <li>${svg(ICON.truck, 22)}<span><b>Delivery from 2 hours</b><small>Across Kigali, 7 days a week</small></span></li>
      <li>${svg(ICON.tag, 22)}<span><b>Free delivery</b><small>On orders over ${rwf(FREE_DELIVERY_MIN)}</small></span></li>
      <li>${svg(ICON.store, 22)}<span><b>Free in-store pickup</b><small>Ready in about 1 hour</small></span></li>
    </ul>`;

  // ---------- Pages ----------
  const promoImg = (key, sizes, eager) => {
    const m = IMG.promo[key]; if (!m) return "";
    const set = m.widths.map(w => `images/promo/${key}-${w}.webp ${w}w`).join(", ");
    return `<img src="images/promo/${key}-${m.widths[0]}.webp" srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(m.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  const SLIDES = [
    { img: "main", h: "Freshness every day.", p: "Fruit and vegetables by the kilo or piece, delivered across Kigali.", cta: ["Shop Fresh Produce", "#/c/fresh"], pos: "62% 50%" },
    { img: "breakfast", h: "Breakfast, sorted.", p: "Corn flakes, muesli, granola, tea and coffee from the pantry aisle.", cta: ["Shop Pantry", "#/c/food"], pos: "70% 50%" },
    { img: "household", h: "A cleaner home.", p: "Cleaners, detergents, tissues and laundry care.", cta: ["Shop Household", "#/c/cleaning"], pos: "70% 50%" },
  ];
  // Two banners beside the hero, laid out as in the design: Weekly Savings and Simba Rewards.
  const SPARK = `<svg class="spark" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 22 14 18M16 12 18 4M24 16 31 9" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>`;
  const QR = '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>';
  function promoCards(cls) {
    const pic = (id, c) => { const p = byId[id]; return p && p.img ? `<img class="${c}" src="images/products/${p.img}-400.webp" alt="" width="400" height="400" loading="lazy" decoding="async">` : ""; };
    return `<div class="hero-side ${cls}">
        <article class="pcard yellow">
          <div class="pc-copy"><h2>Weekly<br>Savings</h2><p>More value for<br>your basket.</p><a class="btn pc-btn" href="#/deals">Explore Offers${svg(ICON.arrow, 18)}</a></div>
          <div class="pc-art basket" aria-hidden="true">
            ${pic(84987, "pp pp-gran")}
            <span class="bag"><span class="bag-fold"></span><img src="lion.png" alt="" width="40" height="40"><b>SIMBA</b><small>SUPERMARKET</small></span>
            ${pic(72956, "pp pp-mango")}${pic(72962, "pp pp-apple")}${pic(72998, "pp pp-melon")}
            <span class="pc-badge">%</span>${SPARK}
          </div>
        </article>
        <article class="pcard blue">
          <div class="pc-copy"><h2>Join<br><span class="nw">Simba Rewards</span></h2><p>Shop, earn points<br>and get exclusive deals.</p><a class="btn pc-btn dark" href="#/account">Join Now${svg(ICON.arrow, 18)}</a></div>
          <div class="pc-art" aria-hidden="true"><span class="ticket"><img src="lion-white.png" alt="" width="44" height="44"><b>SIMBA</b><small>Rewards</small>${svg(QR, 30, "i t-ic")}</span>${SPARK}</div>
        </article>
      </div>`;
  }
  // Department tiles: a photo where Simba has one, otherwise the department's line icon.
  const DEPT_IMG = { fresh: "fresh", food: "breakfast", cleaning: "household", cosmetics: "beauty", kitchen: "kitchen" };
  const deptArt = (c, sizes = "120px") => DEPT_IMG[c.id] ? promoImg(DEPT_IMG[c.id], sizes).replace(/alt="[^"]*"/, 'alt=""') : `<span class="d-ic">${catIcon(c.id, 40)}</span>`;
  const TILE_CATS = CATS.filter(c => c.id !== "smoking");

  function home() {
    const sel = (f, n = 12) => PRODUCTS.filter(f).sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0)).slice(0, n);
    const fresh = sel(p => p.cat === "fresh");
    const breakfast = sel(p => p.sub === "breakfast-cereals", 4);
    const slide = (s, i) => `<div class="slide ${i ? "" : "on"}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}" ${i ? "hidden" : ""}>
        ${promoImg(s.img, "(max-width: 700px) 100vw, 64vw", !i).replace("<img ", `<img style="object-position:${s.pos}" `)}
        <div class="slide-copy">
          <h2>${esc(s.h)}</h2>
          <p class="lede">${esc(s.p)}</p>
          <a href="${s.cta[1]}" class="btn primary lg">${s.cta[0]}${svg(ICON.arrow, 18)}</a>
        </div>
      </div>`;
    const band = DEALS.length
      ? { kicker: "This week only", h: "Weekly Deals", p: `${plural(DEALS.length, "product")} with lower prices this week.`, cta: ["See all deals", "#/deals"], items: DEALS.slice(0, 4).map(d => byId[d.id]) }
      : { kicker: "From the pantry aisle", h: "Breakfast favourites", p: "Corn flakes, muesli and granola for the week ahead.", cta: ["Shop breakfast", "#/c/food?sub=breakfast-cereals"], items: breakfast };
    app.innerHTML = `
      <h1 class="sr-only">Simba Supermarket online</h1>
      <div class="hero-wrap">
        <section class="hero" aria-roledescription="carousel" aria-label="Featured">
          ${SLIDES.map(slide).join("")}
          <div class="hero-nav">${SLIDES.map((s, i) => `<button type="button" class="dot" data-dot="${i}" aria-label="Show slide ${i + 1}: ${esc(s.h)}" aria-current="${!i}"></button>`).join("")}</div>
        </section>
        ${promoCards("on-desk")}
      </div>
      <section class="section depts-sec" aria-labelledby="deptHead">
        <div class="section-head"><h2 id="deptHead">Shop by Department</h2><button type="button" class="view-all" data-open-depts>View all departments${svg(ICON.arrow, 16)}</button></div>
        <ul class="depts">${TILE_CATS.map(c => `<li><a class="dept t-${c.id}" href="#/c/${c.id}"><span class="d-art" aria-hidden="true">${deptArt(c)}</span><span class="d-name">${esc(c.short)}</span></a></li>`).join("")}</ul>
      </section>
      ${shelf("Fresh Produce", fresh, "#/c/fresh", "first-shelf", ICON.leaf)}
      ${promoCards("on-mob")}
      <section class="section band" aria-labelledby="bandHead">
        <div class="band-intro">
          <p class="kicker">${band.kicker}</p>
          <h2 id="bandHead">${band.h}</h2>
          <p>${band.p}</p>
          <a class="btn primary" href="${band.cta[1]}">${band.cta[0]}${svg(ICON.arrow, 18)}</a>
        </div>
        <div class="band-items">${band.items.map(mini).join("")}</div>
      </section>
      ${shelf("Drinks", sel(p => p.cat === "drinks"), "#/c/drinks")}
      <section class="strip" aria-labelledby="stripHead">
        <span class="strip-ic">${svg(ICON.store, 32)}</span>
        <div><h2 id="stripHead">Free in-store pickup</h2><p>Order online and collect at your nearest Simba, ready in about an hour. No minimum order.</p></div>
        <button type="button" class="btn accent" data-open-delivery>Choose a store</button>
      </section>
      ${shelf("Household essentials", sel(p => p.cat === "cleaning"), "#/c/cleaning")}
    `;
    const slides = [...app.querySelectorAll(".slide")], dots = [...app.querySelectorAll(".dot")];
    let cur = 0;
    const go = i => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("on", k === cur); s.hidden = k !== cur; });
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === cur)));
    };
    dots.forEach(d => d.onclick = () => go(+d.dataset.dot));
  }

  const SUB_PREVIEW = 8;
  const FILTER_PANEL = window.matchMedia("(max-width: 1000px)");
  const chev = svg('<path d="m6 9 6 6 6-6"/>', 18, "i chev");
  const crumbsHtml = parts => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="#/">${svg(ICON.home, 16)}<span>Home</span></a></li>${parts.map((x, i) => `<li>${svg(ICON.chev, 14)}${i === parts.length - 1 ? `<span aria-current="page">${x[0]}</span>` : `<a href="${x[1]}">${x[0]}</a>`}</li>`).join("")}</ol></nav>`;

  function deptBanner(c) {
    const subs = c.subs.slice().sort((a, b) => b.count - a.count).slice(0, 3).map(x => x.name.toLowerCase());
    const total = c.subs.reduce((a, x) => a + x.count, 0);
    const desc = `${plural(total, "product")}${c.subs.length > 1 ? ` across ${c.subs.length} categories, including ${subs.slice(0, -1).join(", ")} and ${subs[subs.length - 1]}` : ""}.`;
    return `<section class="dept-hero">
        <div class="dh-copy">
          <p class="kicker">Department</p>
          <h1>${esc(c.short)}</h1>
          <p class="lede">${esc(desc)}</p>
          ${feats("row")}
        </div>
        <div class="dh-art">${DEPT_IMG[c.id] ? promoImg(DEPT_IMG[c.id], "(max-width: 700px) 40vw, 30vw", true) : `<span class="d-ic">${catIcon(c.id, 96)}</span>`}</div>
      </section>`;
  }

  function listing(title, items, crumbs, cat) {
    const L = listing;
    const sort = L.sort || "featured", sub = L.sub || "", view = L.view || "grid";
    const fcat = !cat && catById[L.fcat] ? L.fcat : "";
    const units = (L.units || []).filter(u => UNIT[u]);
    const shown = L.shown || PAGE;
    const c = cat && catById[cat];
    const scoped = items.filter(p => (!sub || p.sub === sub) && (!fcat || p.cat === fcat));
    const lo = scoped.length ? Math.min(...scoped.map(p => p.price)) : 0, hi = scoped.length ? Math.max(...scoped.map(p => p.price)) : 0;
    const minP = L.minP != null && L.minP > lo ? Math.min(L.minP, hi) : null;
    const maxP = L.maxP != null && L.maxP < hi ? Math.max(L.maxP, minP ?? lo) : null;
    const inPrice = p => (minP == null || p.price >= minP) && (maxP == null || p.price <= maxP);
    let list = scoped.filter(p => inPrice(p) && (!units.length || units.includes(unitKey(p))));
    if (sort !== "featured") list = [...list].sort({
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      name: (a, b) => a.title.localeCompare(b.title),
    }[sort]);
    const n = list.length.toLocaleString("en-US");
    const base = c ? `#/c/${c.id}` : "";
    const X = svg(ICON.x, 14);

    // Active filters as removable chips
    const chips = [];
    if (sub && c) chips.push(`<a class="chip" href="${base}">${esc(subName[cat + "/" + sub])}<span class="sr-only">: remove filter</span>${X}</a>`);
    if (fcat) chips.push(`<button type="button" class="chip" data-clear="fcat">${esc(catById[fcat].short)}<span class="sr-only">: remove filter</span>${X}</button>`);
    if (minP != null || maxP != null) chips.push(`<button type="button" class="chip" data-clear="price">${rwf(minP ?? lo)} – ${rwf(maxP ?? hi)}<span class="sr-only">: remove price filter</span>${X}</button>`);
    units.forEach(u => chips.push(`<button type="button" class="chip" data-clear="unit:${u}">${UNIT[u]}<span class="sr-only">: remove filter</span>${X}</button>`));
    const active = chips.length;

    const sec = (key, heading, body, open = true) => `<section class="f-sec"><details ${L.closed && L.closed[key] ? "" : open ? "open" : ""} data-sec="${key}"><summary><h3>${heading}</h3>${chev}</summary><div class="f-body">${body}</div></details></section>`;
    let catSec = "";
    if (c && c.subs.length > 1) {
      const idx = c.subs.findIndex(x => x.id === sub);
      const showAll = L.allSubs || idx >= SUB_PREVIEW;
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
    const step = hi - lo > 20000 ? 500 : 100;
    const priceSec = hi > lo ? sec("price", "Price range", `<div class="range" style="--a:${((minP ?? lo) - lo) / (hi - lo) * 100}%;--b:${((maxP ?? hi) - lo) / (hi - lo) * 100}%">
          <input type="range" id="rMin" min="${lo}" max="${hi}" step="${step}" value="${minP ?? lo}" aria-label="Minimum price, RWF">
          <input type="range" id="rMax" min="${lo}" max="${hi}" step="${step}" value="${maxP ?? hi}" aria-label="Maximum price, RWF">
        </div>
        <div class="range-in">
          <label>Min<span class="ri"><small>RWF</small><input type="number" inputmode="numeric" id="nMin" min="${lo}" max="${hi}" value="${minP ?? lo}"></span></label>
          <span aria-hidden="true">–</span>
          <label>Max<span class="ri"><small>RWF</small><input type="number" inputmode="numeric" id="nMax" min="${lo}" max="${hi}" value="${maxP ?? hi}"></span></label>
        </div>`) : "";
    const uCounts = {}; scoped.filter(inPrice).forEach(p => { const k = unitKey(p); uCounts[k] = (uCounts[k] || 0) + 1; });
    const unitKeys = Object.keys(UNIT).filter(u => uCounts[u] || units.includes(u));
    const unitSec = unitKeys.length > 1 ? sec("unit", "Size / Unit", `<fieldset><legend class="sr-only">Size or unit</legend>${unitKeys.map(u =>
        `<label class="f-check ${!uCounts[u] ? "dim" : ""}"><input type="checkbox" name="unit" value="${u}" ${units.includes(u) ? "checked" : ""}><span>${UNIT[u]}</span><span class="count">${(uCounts[u] || 0).toLocaleString("en-US")}</span></label>`).join("")}</fieldset>`) : "";
    const deptSec = sec("depts", "All departments", `<ul class="f-list f-depts">${CATS.map(x => `<li><a href="#/c/${x.id}" ${x.id === cat ? 'aria-current="page"' : ""}>${catIcon(x.id, 20)}<span>${esc(x.short)}</span></a></li>`).join("")}</ul>`, !c);

    // "Shop <dept> by category": photo chips, using a product photo from that category when there is one
    const subArt = x => { const p = PRODUCTS.find(q => q.cat === cat && q.sub === x.id && q.img); return p ? `<img src="images/products/${p.img}-400.webp" alt="" width="56" height="56" loading="lazy" decoding="async">` : catIcon(cat, 26); };
    const catChips = c && c.subs.length > 1 ? `<section class="subcats" aria-labelledby="subcatHead"><h2 id="subcatHead">Shop ${esc(c.short)} by category</h2>
        <nav class="subchips" aria-label="${esc(c.short)} categories"><a href="${base}" ${!sub ? 'aria-current="page"' : ""}><span class="sc-art">${catIcon(cat, 26)}</span><span>All</span></a>${c.subs.map(x => `<a href="${base}?sub=${x.id}" ${sub === x.id ? 'aria-current="page"' : ""}><span class="sc-art">${subArt(x)}</span><span>${esc(x.name)}</span></a>`).join("")}</nav></section>` : "";

    app.innerHTML = `
      ${crumbsHtml(crumbs)}
      ${c && !sub ? deptBanner(c) : ""}
      <div class="listing">
        <aside class="filters" id="filters" aria-labelledby="filtersTitle">
          <div class="f-head"><h2 id="filtersTitle">Filter by</h2>
            ${active ? `<button type="button" class="link" data-clear="all">Clear all</button>` : ""}
            <button type="button" class="x f-close" data-close aria-label="Close filters">${svg(ICON.x, 20)}</button></div>
          ${active ? `<div class="chips" aria-label="Active filters">${chips.join("")}</div>` : ""}
          ${priceSec}${unitSec}${catSec}${deptSec}
          <div class="f-foot"><button type="button" class="btn primary block" data-close>Show ${n} result${list.length === 1 ? "" : "s"}</button></div>
        </aside>
        <div class="results">
          ${c && !sub ? "" : `<h1 class="list-title">${sub && c ? esc(subName[cat + "/" + sub] || title) : title}</h1>`}
          ${catChips}
          <div class="list-head">
            <p class="n-results" id="nResults"><b>${n}</b> product${list.length === 1 ? "" : "s"}</p>
            <div class="list-tools">
              <button type="button" class="btn filters-btn" id="filtersBtn" aria-controls="filters" aria-expanded="false">${svg('<path d="M4 6h16M7 12h10M10 18h4"/>', 18)}Filters${active ? ` <span class="badge-n">${active}</span>` : ""}</button>
              <label class="sort">Sort by <select id="sortSel">
                <option value="featured">Featured</option><option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option><option value="name">Name: A to Z</option>
              </select></label>
              <div class="views" role="group" aria-label="View">
                <button type="button" data-view="grid" aria-pressed="${view === "grid"}" aria-label="Grid view">${svg(ICON.grid, 18)}</button>
                <button type="button" data-view="list" aria-pressed="${view === "list"}" aria-label="List view">${svg(ICON.list, 18)}</button>
              </div>
            </div>
          </div>
          ${active ? `<div class="chips top" aria-label="Active filters">${chips.join("")}<button type="button" class="link" data-clear="all">Clear all</button></div>` : ""}
          ${list.length ? `<div class="grid ${view === "list" ? "as-list" : ""}">${list.slice(0, shown).map(p => card(p)).join("")}</div>
            ${list.length > shown ? `<div class="more"><p>Showing ${shown} of ${n}</p><button class="btn" id="loadMore">Load more</button></div>` : ""}`
            : `<div class="empty"><h2>No results</h2><p>Try a different search or clear your filters.</p>${active ? `<button type="button" class="btn" data-clear="all">Clear filters</button>` : ""}</div>`}
        </div>
      </div>`;

    const aside = $("#filters");
    const cur = app.querySelector('.subchips [aria-current]'); if (cur && sub) cur.scrollIntoView({ block: "nearest", inline: "center" });
    aside.querySelectorAll("details[data-sec]").forEach(d => d.ontoggle = () => { L.closed = { ...L.closed, [d.dataset.sec]: !d.open }; });
    $("#sortSel").value = sort;
    $("#sortSel").onchange = e => { L.sort = e.target.value; L.shown = 0; render(); $("#sortSel").focus(); };
    const refocus = sel => { const el = $(sel); el && el.focus(); };
    app.querySelectorAll("[data-view]").forEach(b => b.onclick = () => { L.view = b.dataset.view; render(); refocus(`[data-view="${b.dataset.view}"]`); });
    // Price range: sliders preview while dragging and apply on release; number boxes apply on change
    const rMin = $("#rMin"), rMax = $("#rMax");
    if (rMin) {
      const box = rMin.parentElement;
      const paint = () => {
        if (+rMin.value > +rMax.value) (document.activeElement === rMin ? rMin : rMax).value = document.activeElement === rMin ? rMax.value : rMin.value;
        box.style.setProperty("--a", (rMin.value - lo) / (hi - lo) * 100 + "%"); box.style.setProperty("--b", (rMax.value - lo) / (hi - lo) * 100 + "%");
        $("#nMin").value = rMin.value; $("#nMax").value = rMax.value;
      };
      const apply = (a, b, focusSel) => {
        a = Math.max(lo, Math.min(+a || lo, hi)); b = Math.max(lo, Math.min(+b || hi, hi)); if (a > b) [a, b] = [b, a];
        L.minP = a > lo ? a : null; L.maxP = b < hi ? b : null; L.shown = 0; render(); refocus(focusSel);
      };
      rMin.oninput = rMax.oninput = paint;
      rMin.onchange = () => apply(rMin.value, rMax.value, "#rMin");
      rMax.onchange = () => apply(rMin.value, rMax.value, "#rMax");
      $("#nMin").onchange = () => apply($("#nMin").value, $("#nMax").value, "#nMin");
      $("#nMax").onchange = () => apply($("#nMin").value, $("#nMax").value, "#nMax");
    }
    aside.querySelectorAll('[name="unit"]').forEach(x => x.onchange = () => {
      L.units = [...aside.querySelectorAll('[name="unit"]:checked')].map(i => i.value); L.shown = 0; render(); refocus(`#filters [name="unit"][value="${x.value}"]`);
    });
    aside.querySelectorAll("[data-fcat]").forEach(b => b.onclick = () => { L.fcat = b.dataset.fcat; L.shown = 0; render(); refocus(`#filters [data-fcat="${b.dataset.fcat}"]`); });
    const more = $("#moreSubs");
    if (more) more.onclick = () => { L.allSubs = !L.allSubs; render(); refocus("#moreSubs"); };
    app.querySelectorAll("[data-clear]").forEach(b => b.onclick = () => {
      const k = b.dataset.clear;
      if (k === "price" || k === "all") L.minP = L.maxP = null;
      if (k === "fcat" || k === "all") L.fcat = "";
      if (k === "all") L.units = [];
      if (k.startsWith("unit:")) L.units = units.filter(u => u !== k.slice(5));
      L.shown = 0;
      if (k === "all" && sub) location.hash = base; else { render(); refocus(L.panelOpen ? "#filters .f-close" : "#nResults"); }
    });
    $("#nResults").tabIndex = -1;
    $("#filtersBtn").onclick = e => { L.panelOpen = true; openPanel(aside, e.currentTarget); };
    if (L.panelOpen && FILTER_PANEL.matches) openPanel(aside, $("#filtersBtn"), false);
    const loadMore = $("#loadMore");
    if (loadMore) loadMore.onclick = () => {
      const y = window.scrollY; L.shown = shown + PAGE; render(); window.scrollTo(0, y);
      const next = app.querySelectorAll(".grid .card")[shown]; next && next.querySelector(".pname a").focus({ preventScroll: true });
    };
  }

  function product(id) {
    const p = byId[id];
    if (!p) return notFound();
    const c = catById[p.cat];
    let related = PRODUCTS.filter(x => x.sub === p.sub && x.cat === p.cat && x.id !== p.id);
    if (related.length < 4) related = related.concat(PRODUCTS.filter(x => x.cat === p.cat && x.sub !== p.sub));
    related = related.sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0)).slice(0, 12);
    const rows = [["Product", esc(p.title)], p.size ? ["Size", esc(p.size)] : null, ["Department", `<a href="#/c/${c.id}">${esc(c.short)}</a>`],
      ["Category", `<a href="#/c/${c.id}?sub=${p.sub}">${esc(subOf(p))}</a>`], ["Sold", byKg(p) ? "By weight, price per kg" : perText(p).replace(/^./, m => m.toUpperCase())], ["Item #", p.id]].filter(Boolean);
    app.innerHTML = `
      ${crumbsHtml([[esc(c.short), `#/c/${c.id}`], [esc(subOf(p)), `#/c/${c.id}?sub=${p.sub}`], [esc(p.title)]])}
      <div class="pdp">
        <div class="gallery">
          <span class="g-chip">${catIcon(p.cat, 16)}${esc(subOf(p))}</span>
          ${favBtn(p)}
          ${productImg(p, "(max-width: 700px) 90vw, 520px", true)}
        </div>
        <div class="info">
          <p class="kicker">${esc(c.short)}</p>
          <h1>${esc(p.title)}</h1>
          ${badge(p)}
          ${priceHtml(p, true)}
          ${byKg(p) ? `<div class="note">${svg(ICON.scale, 22)}<div><b>Sold by weight</b><span>Each step adds 1 kg. Your item is weighed when your order is picked.</span></div></div>` : p.size ? `<p class="size">${esc(p.size)}</p>` : ""}
          ${AGE_RESTRICTED.has(p.cat) ? `<div class="note">${svg(ICON.check, 22)}<div><b>Adults 18+ only</b><span>ID may be checked on delivery or pickup.</span></div></div>` : ""}
          <div class="pdp-buy">${control(p, { label: "Add to Cart", cls: "big" })}<button type="button" class="btn buy-now" data-buy="${p.id}">Buy Now</button></div>
          ${feats("row")}
          <p class="ship">Sold and fulfilled by <b>Simba Supermarket</b> · ${esc(state.fulfil.mode === "pickup" ? "Pickup from " + state.fulfil.store : "Delivering to " + state.fulfil.address)}</p>
        </div>
        <aside class="pdp-side">
          <a class="side-promo" href="#/c/${c.id}">
            <span class="sp-art" aria-hidden="true">${DEPT_IMG[c.id] ? promoImg(DEPT_IMG[c.id], "300px").replace(/alt="[^"]*"/, 'alt=""') : catIcon(c.id, 56)}</span>
            <span class="sp-copy"><small>More from the department</small><b>Shop all ${esc(c.short)}</b><span class="sp-n">${plural(c.subs.reduce((a, x) => a + x.count, 0), "product")}</span></span>
          </a>
          <div class="tabs">
            <div role="tablist" aria-label="Product information">
              <button type="button" role="tab" id="tab-d" aria-controls="pane-d" aria-selected="true">Product details</button>
              <button type="button" role="tab" id="tab-f" aria-controls="pane-f" aria-selected="false" tabindex="-1">Delivery &amp; pickup</button>
            </div>
            <div role="tabpanel" id="pane-d" aria-labelledby="tab-d" tabindex="0"><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
            <div role="tabpanel" id="pane-f" aria-labelledby="tab-f" tabindex="0" hidden>
              <ul class="terms">${Object.values(FULFIL).map(f => `<li>${svg(ICON[f.icon], 20)}<span><b>${f.label}</b>${f.note}</span></li>`).join("")}</ul>
              <p class="ship">Delivery costs ${rwf(DELIVERY_FEE)}, or nothing on orders over ${rwf(FREE_DELIVERY_MIN)}. Prices include 18% VAT.</p>
            </div>
          </div>
        </aside>
      </div>
      ${related.length ? shelf("You may also like", related, `#/c/${c.id}?sub=${p.sub}`) : ""}`;
    const tabs = [...app.querySelectorAll('[role="tab"]')];
    const select = t => tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
    tabs.forEach((t, i) => {
      t.onclick = () => select(t);
      t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); } };
    });
  }

  // ---------- Cart & checkout (step 1: cart, step 2: details & payment, step 3: confirmation) ----------
  const thumb = p => `<a href="#/p/${p.id}" class="thumb" tabindex="-1">${productImg(p, "96px")}</a>`;
  const STEPS = ["Cart", "Delivery & Payment", "Order Confirmation"];
  const steps = n => `<ol class="steps" aria-label="Checkout progress">${STEPS.map((s, i) => `<li class="${i < n ? "done" : i === n ? "cur" : ""}" ${i === n ? 'aria-current="step"' : ""}><span class="st-n">${i < n ? svg(ICON.tick, 16) : i + 1}</span><span>${s}</span></li>`).join("")}</ol>`;
  const coHead = (n, sub) => `<div class="co-head"><h1 class="page-h" tabindex="-1"><span class="h-ic">${svg(ICON.leaf, 26)}</span>Checkout</h1><p>${sub}</p></div>${steps(n)}`;
  const payName = (v, mode) => v === "cod" ? `Pay on ${mode === "pickup" ? "pickup" : "delivery"}` : PAYMENTS.find(x => x[0] === v)[2];

  function slotDays() {
    const out = [], now = new Date();
    for (let d = 0; d < 5; d++) {
      const day = new Date(now); day.setDate(now.getDate() + d);
      const hours = [9, 12, 15, 18].filter(h => d || h >= now.getHours() + 2);
      if (!hours.length) continue;
      out.push({ label: d === 0 ? "Today" : d === 1 ? "Tomorrow" : day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }), times: hours.map(h => `${h}:00–${h + 2}:00`) });
    }
    return out;
  }
  function slotState() {
    const days = slotDays();
    const day = days.find(d => d.label === state.co.day) || days[0];
    const slot = day.times.includes(state.co.slot) ? state.co.slot : day.times[0];
    return { days, day, slot };
  }

  function cart() {
    const lines = cartLines();
    const saved = Object.entries(state.saved).filter(([id]) => byId[id]).map(([id, qty]) => ({ p: byId[id], qty }));
    const savedHtml = saved.length ? `<section class="panel saved" aria-labelledby="savedHead">
        <h2 id="savedHead">Saved for Later <small>(${plural(saved.length, "item")})</small></h2>
        ${saved.map(({ p, qty }) => `<div class="line">${thumb(p)}
          <div class="l-info"><a href="#/p/${p.id}" class="pname">${esc(p.title)}</a><div class="size">${esc(sizeText(p))}</div><div class="unit-p">${rwf(p.price)} ${perText(p)} · qty ${qtyText(p, qty)}</div></div>
          <div class="l-acts"><button type="button" class="btn sm" data-move="${p.id}">${svg(ICON.cart, 16)}Move to Cart<span class="sr-only">: ${esc(p.title)}</span></button>
            <button type="button" class="link-ic" data-unsave="${p.id}">${svg(ICON.trash, 16)}Remove<span class="sr-only"> ${esc(p.title)}</span></button></div></div>`).join("")}
      </section>` : "";
    if (!lines.length) {
      app.innerHTML = `${coHead(0, "Your cart is waiting to be filled.")}
        <div class="panel empty"><div class="empty-ic">${svg(ICON.cart, 56)}</div><h2>Your cart is empty</h2><p>Fill it with groceries, household essentials and more.</p><a class="btn primary" href="#/">Start shopping</a></div>
        ${savedHtml}`;
      return;
    }
    const sub = subtotal(), left = Math.max(0, FREE_DELIVERY_MIN - sub), mode = state.fulfil.mode;
    const { days, day, slot } = slotState();
    const n = cartCount();
    app.innerHTML = `
      ${coHead(0, "Review your items, then choose delivery and payment.")}
      <div class="cart-page">
        <div class="cart-main">
          <section class="panel" aria-labelledby="cartHead">
            <div class="panel-head"><h2 id="cartHead">Your Cart <small>(${plural(n, "item")})</small></h2>
              <div class="ph-acts"><button type="button" class="link-ic" data-save-all>${svg(ICON.heart, 16)}Save All for Later</button><button type="button" class="link-ic danger" data-clear-cart>${svg(ICON.trash, 16)}Clear Cart</button></div></div>
            ${lines.map(({ p, qty }) => `
              <div class="line">
                ${thumb(p)}
                <div class="l-info"><a href="#/p/${p.id}" class="pname">${esc(p.title)}</a>${badge(p)}
                  <div class="size">${esc(sizeText(p))}</div><div class="unit-p">${rwf(p.price)} ${perText(p)}</div></div>
                ${control(p, { noBtn: true, cls: "boxed" })}
                <b class="l-total">${rwf(p.price * qty)}</b>
                <div class="l-acts"><button type="button" class="link-ic" data-save="${p.id}">${svg(ICON.heart, 16)}Save for Later<span class="sr-only">: ${esc(p.title)}</span></button>
                  <button type="button" class="link-ic" data-remove="${p.id}">${svg(ICON.trash, 16)}Remove<span class="sr-only"> ${esc(p.title)}</span></button></div>
              </div>`).join("")}
          </section>
          <div class="banner">${svg(mode === "pickup" ? ICON.store : ICON.truck, 26)}<div>${mode === "pickup" ? `<b>Pickup is free.</b> Collect from ${esc(state.fulfil.store)}, ready in about 1 hour.`
            : left ? `Add <b>${rwf(left)}</b> more to get <b>free delivery</b>.` : `<b>Your order qualifies for free delivery.</b>`}
            ${mode !== "pickup" ? `<div class="bar" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="${FREE_DELIVERY_MIN}" aria-valuenow="${Math.min(sub, FREE_DELIVERY_MIN)}"><i style="width:${Math.min(100, sub / FREE_DELIVERY_MIN * 100)}%"></i></div>` : ""}</div></div>
          ${savedHtml}
        </div>
        <aside class="summary" aria-label="Order summary and options">
          <section class="panel">
            <h2>Order Summary</h2>
            ${summaryRows()}
          </section>
          <section class="panel">
            <div class="panel-head"><h2>${mode === "pickup" ? "Pickup Store" : "Delivery Address"}</h2><button type="button" class="link" data-open-delivery>Change</button></div>
            <p class="addr">${svg(ICON[FULFIL[mode].icon], 22)}<span><b>${esc(mode === "pickup" ? state.fulfil.store : state.fulfil.address)}</b><small>${FULFIL[mode].label} · ${FULFIL[mode].note}</small></span></p>
          </section>
          ${mode !== "shipping" ? `<section class="panel">
            <h2>${mode === "pickup" ? "Pickup" : "Delivery"} Time</h2>
            <div class="two"><label class="field">Day<select id="daySel">${days.map(d => `<option ${d === day ? "selected" : ""}>${d.label}</option>`).join("")}</select></label>
              <label class="field">Time<select id="slotSel">${day.times.map(t => `<option ${t === slot ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
          </section>` : ""}
          <fieldset class="panel">
            <legend><h2>Payment Method</h2></legend>
            <div class="pay-grid">${PAYMENTS.map(([v, short, , note]) => `<label class="pay"><input type="radio" name="pay" value="${v}" ${state.co.pay === v ? "checked" : ""}><span class="pm pm-${v}" aria-hidden="true">${{ momo: "MoMo", airtel: "Airtel", card: "VISA", cod: "Cash" }[v]}</span><b>${v === "cod" ? payName(v, mode) : short}</b><small>${note}</small></label>`).join("")}</div>
          </fieldset>
          <a class="btn primary block" href="#/checkout">Continue to Payment${svg(ICON.arrow, 18)}</a>
          <p class="ship center">${svg(ICON.lock, 14)} Secure checkout · Prices include VAT</p>
        </aside>
      </div>`;
    const day$ = $("#daySel");
    if (day$) {
      day$.onchange = () => { state.co.day = day$.value; state.co.slot = ""; save(); render(); $("#daySel").focus(); };
      $("#slotSel").onchange = e => { state.co.slot = e.target.value; save(); };
    }
    app.querySelectorAll('[name="pay"]').forEach(r => r.onchange = () => { state.co.pay = r.value; save(); });
  }

  function summaryRows() {
    const n = cartCount();
    return `<div class="rows">
      <div class="row"><span>Subtotal (${plural(n, "item")})</span><span>${rwf(subtotal())}</span></div>
      <div class="row"><span>${state.fulfil.mode === "pickup" ? "Pickup" : "Delivery fee"}</span><span>${deliveryFee() ? rwf(deliveryFee()) : "Free"}</span></div>
      <div class="row muted"><span>VAT (18%, included)</span><span>${rwf(subtotal() * 18 / 118)}</span></div>
      <div class="row total"><span>Total</span><span>${rwf(subtotal() + deliveryFee())}</span></div></div>`;
  }

  function checkout() {
    if (!cartLines().length) { location.hash = "#/cart"; return; }
    const mode = state.fulfil.mode;
    const { slot, day } = slotState();
    const when = mode === "shipping" ? "Estimated arrival in 1–3 business days" : `${day.label}, ${slot}`;
    const pay = state.co.pay || "momo";
    app.innerHTML = `
      ${coHead(1, "Tell us where to bring your order and how you'll pay.")}
      <form class="cart-page" id="coForm">
        <div class="cart-main">
          <section class="panel">
            <h2>${mode === "pickup" ? "Pickup details" : "Delivery details"}</h2>
            <div class="two"><label class="field">Full name<input name="name" required autocomplete="name" placeholder="e.g. Uwase Aline"></label>
              <label class="field">Phone number<input name="phone" required type="tel" autocomplete="tel" pattern="^(\\+?250)?0?7[2389]\\d{7}$" placeholder="07X XXX XXXX"></label></div>
            ${mode === "pickup"
              ? `<label class="field">Pickup store<select name="store">${STORES.map(x => `<option ${x === state.fulfil.store ? "selected" : ""}>${x}</option>`).join("")}</select></label>`
              : `<div class="two"><label class="field">District<select name="district"><option>Gasabo</option><option>Kicukiro</option><option>Nyarugenge</option>${mode === "shipping" ? "<option>Musanze</option><option>Huye</option><option>Rubavu</option><option>Rwamagana</option><option>Other</option>" : ""}</select></label>
                   <label class="field">Sector / Street<input name="street" required value="${esc(state.fulfil.address)}" autocomplete="street-address" placeholder="e.g. KG 123 St, Nyarutarama"></label></div>
                 <label class="field">Delivery instructions (optional)<textarea name="notes" rows="2" placeholder="Gate colour, landmark…"></textarea></label>`}
            <p class="addr">${svg(ICON.clock, 22)}<span><b>${esc(when)}</b><small><a href="#/cart">Change time</a></small></span></p>
          </section>
          <section class="panel">
            <h2>Payment</h2>
            <p class="addr"><span class="pm pm-${pay}" aria-hidden="true">${{ momo: "MoMo", airtel: "Airtel", card: "VISA", cod: "Cash" }[pay]}</span><span><b>${payName(pay, mode)}</b><small><a href="#/cart">Change payment method</a></small></span></p>
            ${["momo", "airtel"].includes(pay) ? `<label class="field">Mobile money number<input name="momo" type="tel" required autocomplete="tel" placeholder="07X XXX XXXX"></label><p class="ship">You'll get a prompt on your phone to approve the payment.</p>`
              : pay === "card" ? `<p class="ship">You'll enter your card details on the secure payment page after placing the order.</p>` : `<p class="ship">Pay with cash or mobile money when you receive your order.</p>`}
          </section>
        </div>
        <aside class="summary">
          <section class="panel">
            <h2>Order Summary</h2>
            <ul class="mini-lines">${cartLines().map(({ p, qty }) => `<li><span>${esc(p.title)} <small>× ${qtyText(p, qty)}</small></span><span>${rwf(p.price * qty)}</span></li>`).join("")}</ul>
            ${summaryRows()}
            <button class="btn primary block" type="submit">Place order${svg(ICON.arrow, 18)}</button>
            <p class="ship" style="margin-top:10px">By placing your order you agree to Simba Supermarket's terms and privacy policy.</p>
          </section>
          <a class="link back" href="#/cart">${svg('<path d="m15 6-6 6 6 6"/>', 16)}Back to cart</a>
        </aside>
      </form>`;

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
        mode, slot: mode === "shipping" ? "" : when, pay, store: state.fulfil.store,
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
    app.innerHTML = `${coHead(2, "Thanks for shopping with Simba.")}
      <div class="panel success">
      <div class="check">${svg(ICON.check, 64)}</div><h2>Order placed</h2>
      <p>Order <b>${o.id}</b> · ${plural(o.items.length, "item")} · <b>${rwf(o.total)}</b></p>
      <p>${FULFIL[o.mode].label}${o.slot ? " · " + esc(o.slot) : ""} · ${esc(o.store)}</p>
      <p class="ship">${["momo", "airtel"].includes(o.pay) ? "Check your phone to approve the mobile money payment." : "We'll send updates by SMS."}</p>
      <a class="btn primary" href="#/">Continue shopping</a></div>`;
  }

  function offers() {
    const fresh = PRODUCTS.filter(p => p.cat === "fresh").sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0)).slice(0, 12);
    app.innerHTML = `${crumbsHtml([["Offers"]])}
      <div class="panel empty"><div class="empty-ic">${svg(ICON.tag, 56)}</div><h1>Weekly Savings</h1><p>This week's offers will appear here as soon as they're published.</p><a class="btn primary" href="#/">Keep shopping</a></div>
      ${shelf("Fresh Produce", fresh, "#/c/fresh", "", ICON.leaf)}`;
  }

  function account() {
    const favs = state.favs.map(id => byId[id]).filter(Boolean);
    app.innerHTML = `
      <h1 class="page-h">My Items &amp; Account</h1>
      <div class="panel" style="margin:16px 0"><h2>Simba Rewards</h2><p>Create a Simba account to join Simba Rewards. <i>(Accounts and rewards need a backend – see README.)</i></p></div>
      ${favs.length ? shelf("My Items", favs) : `<div class="panel" style="margin-bottom:16px"><h2>My Items</h2><p>Tap the heart on any product to save it here.</p></div>`}
      <div class="panel" style="margin:16px 0"><h2>Recent orders</h2>
        ${state.orders.length ? state.orders.map(o => `<div class="line order-line"><div><b>${o.id}</b><div class="ship">${new Date(o.date).toLocaleString()} · ${plural(o.items.length, "item")} · ${FULFIL[o.mode].label}</div></div>
          <div class="right"><b>${rwf(o.total)}</b><button type="button" class="link" data-reorder="${o.id}">Reorder<span class="sr-only"> ${o.id}</span></button></div></div>`).join("") : "<p>No orders yet.</p>"}
      </div>
      <div class="panel"><h2>Sign in</h2><p>Sign in for faster checkout, order tracking and reorders. <i>(Accounts need a backend – see README.)</i></p></div>`;
  }

  function credits() {
    const rows = [...Object.entries(IMG.promo).map(([k, m]) => ({ where: `Homepage and department photo: ${m.label || k}`, ...m })),
      ...Object.entries(IMG.products).map(([id, m]) => ({ where: byId[id] ? `Product: ${byId[id].title}${byId[id].size ? ", " + byId[id].size : ""} (#${id})` : `Product #${id}`, ...m }))];
    app.innerHTML = `<div class="panel credits"><h1>Image credits</h1>
      <p>Photos are used under the licences below. Product photos were cropped and placed on a white background; promotional photos were cropped and resized.</p>
      <ul>${rows.map(r => `<li><b>${esc(r.where)}</b><br>“${esc(r.title)}” by ${r.creator_url ? `<a href="${esc(r.creator_url)}" rel="noopener">${esc(r.creator)}</a>` : esc(r.creator)},
        <a href="${esc(r.source_url)}" rel="noopener">source</a>, licensed <a href="${esc(r.license_url)}" rel="noopener">${esc(r.license)}</a>${r.changes ? `. ${esc(r.changes)}` : ""}.</li>`).join("")}</ul></div>`;
  }

  function help() {
    app.innerHTML = `<h1 class="page-h">Help</h1>
      <div class="help">
        <section class="panel"><h2>Delivery &amp; pickup</h2>
          <ul class="terms">${Object.values(FULFIL).map(f => `<li>${svg(ICON[f.icon], 20)}<span><b>${f.label}</b>${f.note}</span></li>`).join("")}</ul>
          <p class="ship">Delivery costs ${rwf(DELIVERY_FEE)}, or nothing on orders over ${rwf(FREE_DELIVERY_MIN)}. Pickup is always free.</p>
          <button type="button" class="btn" data-open-delivery>Change delivery or store</button></section>
        <section class="panel"><h2>Paying</h2>
          <ul class="terms">${PAYMENTS.map(([v, short, , note]) => `<li><span class="pm pm-${v}" aria-hidden="true">${{ momo: "MoMo", airtel: "Airtel", card: "VISA", cod: "Cash" }[v]}</span><span><b>${short}</b>${note}</span></li>`).join("")}</ul></section>
        <section class="panel"><h2>Prices &amp; age limits</h2>
          <p>All prices are in Rwandan francs (RWF) and include 18% VAT. Items sold by weight are priced per kg and weighed when your order is picked.</p>
          <p>Wine, spirits and tobacco are sold to adults aged 18 and over only. ID may be checked on delivery or pickup.</p></section>
      </div>`;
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
    if (routeChanged) {
      if (path !== lastRoute.split("?")[0]) { if ($(".filters.on")) closeAll(false); listing.sort = undefined; listing.minP = listing.maxP = null; listing.units = []; listing.allSubs = false; listing.panelOpen = false; }
      listing.fcat = ""; listing.shown = 0; window.scrollTo(0, 0);
    }
    listing.sub = sub;
    document.body.classList.toggle("is-home", !parts.length);

    if (!parts.length) home();
    else if (parts[0] === "c" && catById[parts[1]]) {
      const c = catById[parts[1]];
      const crumbs = sub ? [[esc(c.short), `#/c/${c.id}`], [esc(subName[c.id + "/" + sub] || "")]] : [[esc(c.short)]];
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
      listing(`Results for “${esc(q)}”`, res, [["Search"]]);
      $("#searchInput").value = q;
    }
    else if (parts[0] === "deals" && DEALS.length) { listing.sub = ""; listing("Weekly Savings", DEALS.map(d => byId[d.id]), [["Offers"]]); }
    else if (parts[0] === "deals") offers();
    else if (parts[0] === "p") product(parts[1]);
    else if (parts[0] === "cart") cart();
    else if (parts[0] === "checkout") checkout();
    else if (parts[0] === "order") orderDone(parts[1]);
    else if (parts[0] === "account") account();
    else if (parts[0] === "credits") credits();
    else if (parts[0] === "help") help();
    else notFound();

    document.querySelectorAll("#subnav a, #subbarPill a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + path));
    // Move focus to the new page for keyboard and screen-reader users (not on first load).
    if (routeChanged && lastRoute) { const h1 = $("#app h1:not(.sr-only)") || $("#app h1"); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }
    if (routeChanged) lastRoute = h;
  }

  // ---------- Global events ----------
  const move = (from, to, id) => { const q = state[from][id]; if (!q) return; state[to][id] = Math.min(99, (state[to][id] || 0) + q); delete state[from][id]; };
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-inc],[data-dec],[data-add],[data-buy],[data-fav],[data-remove],[data-save],[data-save-all],[data-clear-cart],[data-move],[data-unsave],[data-reorder],[data-close],[data-open-depts],[data-open-delivery]");
    if (!t) return;
    const d = t.dataset;
    if (d.inc || d.dec) {
      const id = +(d.inc || d.dec), step = d.inc ? 1 : -1;
      if (state.cart[id]) setQty(id, state.cart[id] + step);
      else { pend[id] = Math.max(1, Math.min(99, (pend[id] || 1) + step)); refreshControls(id); announce(`${qtyText(byId[id], pend[id])} selected`); }
    }
    else if (d.add) { const id = +d.add; setQty(id, pend[id] || 1); delete pend[id]; toast(`Added to cart: ${byId[id].title}`); }
    else if (d.buy) { const id = +d.buy; if (!state.cart[id]) { setQty(id, pend[id] || 1); delete pend[id]; } location.hash = "#/cart"; }
    else if (d.remove) { setQty(+d.remove, 0); toast("Item removed"); }
    else if (d.save) { move("cart", "saved", +d.save); save(); updateHeader(); render(); toast("Saved for later"); $("#app h1").focus(); }
    else if (t.hasAttribute("data-save-all")) { Object.keys(state.cart).forEach(id => move("cart", "saved", id)); save(); updateHeader(); render(); toast("All items saved for later"); $("#app h1").focus(); }
    else if (t.hasAttribute("data-clear-cart")) { if (confirm("Remove all items from your cart?")) { state.cart = {}; save(); updateHeader(); render(); toast("Cart cleared"); $("#app h1").focus(); } }
    else if (d.move) { move("saved", "cart", +d.move); save(); updateHeader(); render(); toast("Moved to cart"); $("#app h1").focus(); }
    else if (d.unsave) { delete state.saved[+d.unsave]; save(); render(); toast("Item removed"); $("#app h1").focus(); }
    else if (d.fav) {
      const id = +d.fav, i = state.favs.indexOf(id);
      i >= 0 ? state.favs.splice(i, 1) : state.favs.push(id);
      save(); toast(i >= 0 ? "Removed from My Items" : "Saved to My Items");
      document.querySelectorAll(`.fav[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", String(i < 0)); });
    }
    else if (d.reorder) {
      const o = state.orders.find(x => x.id === d.reorder);
      o.items.forEach(it => { if (byId[it.id]) state.cart[it.id] = Math.min(99, (state.cart[it.id] || 0) + it.qty); });
      save(); updateHeader(); location.hash = "#/cart";
    }
    else if (t.hasAttribute("data-open-depts")) openPanel($("#deptDrawer"), t);
    else if (t.hasAttribute("data-open-delivery")) openDelivery(t);
    else if (t.hasAttribute("data-close")) closeAll();
  });

  // Search: shorter placeholder on phones
  const setPlaceholder = () => { $("#searchInput").placeholder = MOBILE.matches ? "Search Simba" : "Search for products, brands and more"; };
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
  // Yellow pill: Weekly Deals once real deals exist in deals.js, otherwise the (real) free pickup offer
  if (DEALS.length) $("#subbarPill").outerHTML = `<a class="pill" id="subbarPill" href="#/deals">${svg(ICON.tag, 18)}Offers</a>`;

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
  function openDelivery(from) { drawFulfil(); $("#storeSelect").value = state.fulfil.store; openPanel($("#deliveryModal"), from); }
  $("#deliveryBtn").onclick = e => openDelivery(e.currentTarget);
  $("#addressInput").oninput = e => { state.fulfil.address = e.target.value.trim() || DEFAULT_ADDRESS; save(); updateHeader(); };
  $("#deliveryModal").onclick = e => { if (e.target.id === "deliveryModal") closeAll(); };

  window.addEventListener("hashchange", render);
  updateHeader();
  render();
})();
