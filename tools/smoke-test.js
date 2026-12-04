// Smoke test for the storefront. Serves the site from disk under the GitHub Pages base path
// (/simba-shop/) through Playwright request routing, so no web server is needed.
//   node tools/smoke-test.js [screenshotDir]
// Requires Playwright with Chromium. Exits non-zero if any check fails.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BASE = "https://simba.test/simba-shop/";
const SHOTS = process.argv[2];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`); if (!ok) failures++; };

async function open(browser, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.route("https://simba.test/**", route => {
    const u = new URL(route.request().url());
    if (!u.pathname.startsWith("/simba-shop/")) return route.fulfill({ status: 404, body: "outside base path" });
    let rel = decodeURIComponent(u.pathname.slice("/simba-shop/".length)) || "index.html";
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: "not found" });
    route.fulfill({ status: 200, body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || "application/octet-stream" });
  });
  const page = await ctx.newPage();
  const problems = [];
  page.on("pageerror", e => problems.push("JS error: " + e.message));
  page.on("console", m => m.type() === "error" && problems.push("console: " + m.text()));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  return { page, problems, ctx };
}
const shot = async (page, name, full = false) => SHOTS && page.screenshot({ path: path.join(SHOTS, name + ".png"), fullPage: full });

async function brokenImages(page) {
  return page.evaluate(async () => {
    const imgs = [...document.images];
    imgs.forEach(i => { i.loading = "eager"; });
    await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    return imgs.filter(i => !i.naturalWidth).map(i => i.currentSrc || i.src);
  });
}
async function missingAlt(page) {
  return page.evaluate(() => [...document.querySelectorAll("#app img")].filter(i => !i.hasAttribute("alt") || (!i.alt.trim() && !i.closest("[aria-hidden]"))).map(i => i.src));
}

(async () => {
  const browser = await chromium.launch();

  // ---------------- Desktop 1440 ----------------
  {
    const { page, problems, ctx } = await open(browser, { width: 1440, height: 900 });
    await page.goto(BASE + "#/");
    await page.waitForSelector(".hero .tile.main img");
    check(await page.locator(".hero > .tile").count() === 5, "desktop: five promo tiles");
    check(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 16px "Figtree"') && [...document.fonts].some(f => f.family.replace(/"/g, "") === "Figtree" && f.status === "loaded"); }), "font: Figtree loaded from /simba-shop/fonts/");
    check((await page.textContent(".tile.main h1")).includes("Groceries delivered in as little as 2 hours"), "desktop: main headline");
    check(await page.locator(".tile.main a.btn").count() === 1 && (await page.textContent(".tile.main a.btn")).trim() === "Shop groceries", "desktop: one Shop groceries button");
    const tiles = await page.$$eval(".hero > .tile:not(.main) h2 a", as => as.map(a => a.textContent + "→" + a.getAttribute("href")));
    check(tiles.join("|") === "Fresh Produce→#/c/fresh|Pantry & Breakfast→#/c/food|Household→#/c/cleaning|Beauty→#/c/cosmetics", "desktop: secondary tiles " + tiles.join(", "));
    check(!/products|MoMo|Airtel/.test(await page.textContent(".hero")), "desktop: no product count or payment list in hero");
    check((await page.textContent("#deliveryBtn")).includes("free over RWF 30,000"), "desktop: free-delivery threshold by the delivery selector");
    const widths = await page.$$eval(".header-inner > *", els => els.map(e => [e.id || e.className, Math.round(e.getBoundingClientRect().width)]));
    const widest = widths.reduce((a, b) => b[1] > a[1] ? b : a);
    check(widest[0] === "searchForm", `desktop: search is the widest header element (${widest[1]}px)`);
    for (const t of ["My Items", "Account"]) check(await page.locator(".header-link", { hasText: t }).isVisible(), `desktop: ${t} visible`);
    check(await page.locator("#cartLink").isVisible(), "desktop: cart visible");
    const sub = await page.$$eval("#subnav a", as => as.map(a => a.textContent));
    check(["Fresh Produce", "Pantry", "Drinks", "Household", "Beauty"].every(s => sub.includes(s)), "desktop: short department labels " + sub.slice(0, 6).join(", "));
    const bi = await brokenImages(page); check(!bi.length, "desktop home: images load " + bi.join(" "));
    const ma = await missingAlt(page); check(!ma.length, "desktop home: images have alt text " + ma.join(" "));
    await shot(page, "d-home", true);

    // Card anatomy for Bigtree Corn Flakes 500 g
    await page.goto(BASE + "#/search?q=bigtree");
    await page.waitForSelector(".grid .card");
    const c = page.locator(".card", { has: page.locator('a[href="#/p/81631"]') }).first();
    const parts = await c.evaluate(el => [...el.children].map(x => x.className + "=" + x.textContent.trim().replace(/\s+/g, " ")));
    check(parts.some(s => s.startsWith("price=RWF 5,100")) && parts.some(s => s === "pname=Bigtree Corn Flakes") && parts.some(s => s === "size=500 g"), "card: Bigtree Corn Flakes shows RWF 5,100 / name / 500 g separately");
    const order = parts.map(s => s.split("=")[0].split(" ")[0]);
    check(order.join(",") === "thumb,fav,price,pname,size,add", "card: visual order image, price, name, size, add (" + order.join(",") + ")");

    // Weighed item shows per-kg pricing
    await page.goto(BASE + "#/p/72954");
    await page.waitForSelector(".pdp");
    check((await page.textContent(".pdp .price")).replace(/\s+/g, " ").includes("RWF 2,300/kg"), "pdp: carrots show RWF 2,300/kg");
    check((await page.textContent(".pdp .size")).includes("per kg"), "pdp: weighed item says price per kg");
    check(!(await page.textContent("body")).includes("Cabbege"), "no 'Cabbege' spelling");

    // Add to cart, adjust on card, header + cart totals stay in sync
    await page.goto(BASE + "#/c/food?sub=breakfast-cereals");
    await page.waitForSelector(".grid .card");
    const add = page.locator('.card [data-inc="81631"]').first();
    await add.click();
    await page.locator('.card [data-ctl="81631"] [data-inc]').click();
    check((await page.textContent('.card [data-ctl="81631"] .q')).startsWith("2"), "card: quantity 2 after add + increase");
    check((await page.textContent("#cartTotalHeader")) === "RWF 10,200" && (await page.textContent("#cartCount")) === "2", "header: count 2, total RWF 10,200");
    await page.locator('.card [data-ctl="81631"] [data-dec]').click();
    check((await page.textContent("#cartTotalHeader")) === "RWF 5,100", "header: total RWF 5,100 after decrease");
    // Keyboard: focus stays on the stepper after a change
    await page.locator('.card [data-ctl="81631"] [data-inc]').focus();
    await page.keyboard.press("Enter");
    check(await page.evaluate(() => document.activeElement.matches('[data-inc="81631"]')), "keyboard: focus kept on + after Enter");
    // Favourite
    await page.locator('.card .fav[data-fav="81631"]').click();
    check(await page.getAttribute('.card .fav[data-fav="81631"]', "aria-pressed") === "true", "favourite: toggled on");
    await page.goto(BASE + "#/account");
    check(await page.locator('#app .card a[href="#/p/81631"]').count() > 0, "favourite: listed under My Items");
    // Cart
    await page.goto(BASE + "#/cart");
    await page.waitForSelector(".summary");
    check((await page.textContent(".summary .row.total")).includes("RWF 11,700"), "cart: total RWF 10,200 + RWF 1,500 delivery = RWF 11,700");
    check(await page.locator(".summary .pay-methods li").count() === 4, "cart: payment methods visible");
    await page.locator('.line [data-ctl="81631"] [data-inc]').click();
    check((await page.textContent(".summary .row.total")).includes("RWF 16,800") && (await page.textContent("#cartTotalHeader")) === "RWF 15,300", "cart: + updates line, total and header");
    await shot(page, "d-cart");

    // Keyboard navigation: skip link and visible focus
    await page.goto(BASE + "#/"); await page.reload(); await page.waitForSelector(".hero");
    await page.keyboard.press("Tab");
    check(await page.evaluate(() => document.activeElement.classList.contains("skip")), "keyboard: first Tab reaches skip link");
    await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check(outline !== "none", "keyboard: focused header control shows an outline");
    // Departments drawer opens, traps, and closes with Escape
    await page.click("#deptBtn");
    check(await page.evaluate(() => document.activeElement.closest("#deptDrawer") !== null), "drawer: focus moves into Departments");
    check(await page.locator("#deptList > li").count() === 11, "drawer: all 11 departments listed");
    await page.keyboard.press("Escape");
    check(await page.evaluate(() => document.activeElement.id === "deptBtn"), "drawer: Escape returns focus to Departments button");
    // Department links render
    for (const href of await page.$$eval("#subnav a", as => as.map(a => a.getAttribute("href")))) {
      await page.goto(BASE + href); await page.waitForSelector(".grid .card");
    }
    check(true, "all subnav department pages render");
    // Search
    await page.fill("#searchInput", "corn flakes"); await page.press("#searchInput", "Enter");
    await page.waitForSelector("h1:has-text('Results for')");
    check(/Results for/.test(await page.textContent("h1")), "search: results page for 'corn flakes'");
    // Filters sidebar: short category list, price filter with chips, clear all
    await page.goto(BASE + "#/c/food"); await page.waitForSelector(".grid .card");
    check(await page.locator("#filters .f-list:not(.f-depts) li").count() === 9, "sidebar: Pantry shows All + 8 categories before 'Show all'");
    await page.click("#moreSubs");
    check(await page.locator("#filters .f-list:not(.f-depts) li").count() === 46 && await page.evaluate(() => document.activeElement.id === "moreSubs"), "sidebar: 'Show all 45' expands and keeps focus");
    await page.check('#filters [name="maxp"][value="1000"]');
    const under = await page.$$eval(".grid .card .price", ps => ps.length > 0 && ps.every(p => +p.textContent.replace(/[^0-9]/g, "") <= 1000));
    check(under && await page.locator("#filters .chip").count() === 1, "sidebar: price filter applies and shows a removable chip");
    await page.click('#filters [data-clear="all"]');
    check(await page.locator("#filters .chip").count() === 0 && /\(872 results\)/.test(await page.textContent("h1")), "sidebar: Clear all restores 872 results");
    await page.goto(BASE + "#/search?q=lemon"); await page.waitForSelector(".grid .card");
    const deptBtns = await page.locator("#filters [data-fcat]").count();
    if (deptBtns > 2) { await page.locator("#filters [data-fcat]").nth(1).click(); check(await page.getAttribute("#filters [data-fcat] >> nth=1", "aria-pressed") === "true", "sidebar: search results filter by department"); }
    else check(true, "sidebar: search department filter (single department, hidden)");
    check(!(await page.locator("#filtersBtn").isVisible()) && !(await page.locator(".subchips").isVisible()), "sidebar: desktop shows sidebar, not the mobile Filters button");
    await page.goto(BASE + "#/credits"); await page.waitForSelector(".credits li");
    check(await page.locator(".credits li").count() >= 6, "credits page lists photo credits");
    check(!problems.length, "desktop: no JS errors or failed requests " + problems.join(" | "));
    await ctx.close();
  }

  // ---------------- Mobile 390 ----------------
  {
    const { page, problems, ctx } = await open(browser, { width: 390, height: 844 });
    await page.goto(BASE + "#/");
    await page.waitForSelector(".hero .tile.main img");
    check(await page.getAttribute("#searchInput", "placeholder") === "Search Simba", "mobile: placeholder 'Search Simba'");
    const sw = await page.$eval("#searchForm", e => e.getBoundingClientRect().width);
    check(sw >= 360, `mobile: full-width search (${Math.round(sw)}px)`);
    check(await page.locator(".logo-mark").isVisible() && await page.locator("#cartLink").isVisible() && await page.locator("#deliveryBtn").isVisible(), "mobile: logo, cart and delivery selector visible");
    check(!(await page.locator(".subbar").isVisible()), "mobile: second header row hidden (menu button instead)");
    check(await page.locator(".hero > .tile:not(.main):visible").count() === 0, "mobile: only the main promotion before products");
    const firstCardTop = await page.$eval(".first-shelf .card", e => e.getBoundingClientRect().top + window.scrollY);
    const addBottom = await page.$eval(".first-shelf .card .add", e => e.getBoundingClientRect().bottom + window.scrollY);
    check(addBottom < 844 + 450, `mobile: first product + Add ends at ${Math.round(addBottom)}px (photo starts ${Math.round(firstCardTop)}px)`);
    const cols = await page.$eval(".first-shelf .shelf", e => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    check(cols === 2, "mobile: two-column product shelf");
    const deptScroll = await page.$eval(".depts", e => e.scrollWidth > e.clientWidth);
    check(deptScroll, "mobile: department row scrolls horizontally");
    const promoTop = await page.$eval(".promo-more", e => e.getBoundingClientRect().top);
    check(promoTop > firstCardTop, "mobile: secondary campaign tiles come after products");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(overflow <= 0, "mobile: no horizontal page overflow");
    const small = await page.$$eval("#app button, #app .add-btn, .header button, .header a", els => els.filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.height < 40 && r.width < 40); }).map(e => e.outerHTML.slice(0, 60)));
    check(!small.length, "mobile: touch targets at least 40px " + small.slice(0, 3).join(" "));
    const bi = await brokenImages(page); check(!bi.length, "mobile home: images load " + bi.join(" "));
    await shot(page, "m-home");
    await page.evaluate(() => window.scrollTo(0, 320)); await shot(page, "m-home-swipe");
    await shot(page, "m-home-full", true);
    await page.locator(".first-shelf .add-btn").first().click();
    check(await page.locator(".first-shelf .stepper").count() === 1, "mobile: + Add turns into a stepper");
    await page.click("#menuBtn");
    check(await page.locator("#deptDrawer.on").count() === 1, "mobile: menu opens departments");
    await page.keyboard.press("Escape");
    // Mobile filters panel and category chips
    await page.goto(BASE + "#/c/food"); await page.waitForSelector(".grid .card");
    check(await page.locator(".subchips a").count() === 46, "mobile: category chips above results");
    check(!(await page.locator("#filters").isVisible()), "mobile: filters hidden until requested");
    await page.click("#filtersBtn");
    check(await page.evaluate(() => document.activeElement.classList.contains("f-close")), "mobile: Filters panel opens with focus inside");
    await page.check('#filters [name="maxp"][value="5000"]');
    check(await page.locator("#filters.on").count() === 1, "mobile: panel stays open after choosing a price");
    const label = await page.textContent("#filters .f-foot .btn");
    await page.click("#filters .f-foot .btn");
    check(await page.locator("#filters.on").count() === 0 && await page.evaluate(() => document.activeElement.id === "filtersBtn"), `mobile: '${label.trim()}' closes panel and returns focus`);
    check(await page.evaluate(() => !document.querySelector(".header").inert), "mobile: page interactive again after closing filters");
    await shot(page, "m-list");
    await page.goto(BASE + "#/p/81631"); await page.waitForSelector(".pdp"); await shot(page, "m-pdp");
    await page.goto(BASE + "#/cart"); await page.waitForSelector(".summary"); await shot(page, "m-cart", true);
    check(!problems.length, "mobile: no JS errors or failed requests " + problems.join(" | "));
    await ctx.close();
  }

  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
