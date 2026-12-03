/* Paradosis payments server: a small Cloudflare Worker for Stripe.
 *
 * The website is static (GitHub Pages), so anything that needs a secret runs here:
 *   POST /checkout        create a Checkout Session (Elements) for what a repair owes now
 *   GET  /session-status  tell the return page whether a Checkout Session was paid
 *   POST /invoice         (staff) create a Stripe invoice now, or schedule it to email on a date
 *   POST /invoice/plan    (staff) schedule one invoice per unpaid plan payment, emailed before each due date
 *   POST /invoice/action  (staff) resend, send now, or cancel/void one invoice
 *   POST /invoice/close   (staff) cancel whatever invoice is still out for a payment staff took in cash
 *   GET  /invoices?code=  (staff) every Stripe invoice for a ticket, synced into Firebase
 *   POST /webhook         Stripe events: mark it paid, and keep PARADOSIS/billing/{code} in step
 *
 * Invoices: each one is dressed for the hosted invoice page (ticket, device, which payment, a tracking
 * link, the guarantee in the footer, US Letter PDF) and recorded under PARADOSIS/billing/{code}/{invoice id}
 * so the Track page can show "Invoice emails Dec 13" or a Pay invoice button. Scheduled invoices are
 * drafts with automatically_finalizes_at; Stripe finalizes and emails them on the day.
 * Add these events to the webhook endpoint in Stripe: checkout.session.completed,
 * checkout.session.async_payment_succeeded, invoice.finalized, invoice.sent, invoice.paid, invoice.overdue,
 * invoice.voided, invoice.deleted, invoice.marked_uncollectible, invoice.finalization_failed, invoice.updated.
 * For scheduled invoices to be emailed, turn on "Send finalized invoices to customers" in
 * Stripe → Settings → Billing → Subscriptions and emails (live mode only), and set reminders there too.
 *
 * Amounts never come from the browser. They come from the repair's tracking record in
 * Firebase, and only when its lines add up to the price staff posted:
 *   deposit = the fee lines (due once the price is approved)
 *   balance = the item lines (due once the repair is ready)
 *
 * Settings (Cloudflare → Workers → this worker → Settings → Variables and Secrets).
 * Only the three secrets are required; the rest have working defaults for paradosis.farostechnologiesinc.com.
 *   STRIPE_SECRET_KEY      secret  restricted key (rk_live_...) with write access to
 *                                  Checkout Sessions, Customers, and Invoices
 *   STRIPE_WEBHOOK_SECRET  secret  whsec_... from the webhook endpoint you add in Stripe
 *   FIREBASE_DB_SECRET     secret  Firebase → Project settings → Service accounts → Database secrets
 *   FIREBASE_DB                    https://fti-tools-default-rtdb.firebaseio.com
 *   FIREBASE_API_KEY               the web apiKey from the site's settings block
 *   SITE_URL                       https://paradosis.farostechnologiesinc.com
 *   ALLOWED_ORIGIN                 https://paradosis.farostechnologiesinc.com
 *
 * Sales tax (Indiana charges 7% on the parts; separately listed repair labor isn't taxed):
 *   STRIPE_AUTOMATIC_TAX           "true" = Stripe Tax works out the tax (needs your Indiana
 *                                  registration added in Stripe → Tax). Otherwise the worker adds
 *                                  a SALES_TAX_RATE line on the parts, the same way the site shows it.
 *   SALES_TAX_RATE                 default 0.07
 *   STRIPE_TAX_CODE_PART           default txcd_99999999 (General - Tangible Goods)
 *   STRIPE_TAX_CODE_FEE            default txcd_20080005 (Repair of Tangible Personal Property, labor only)
 *   STRIPE_SHIPPING_RATES          for mailed repairs: shipping rate IDs (shr_...,shr_...) made in
 *                                  Dashboard → Product catalog → Shipping rates. The first is preselected.
 *   SHIPPING_FLAT                  or a flat return-shipping price in dollars, like "12.50"
 *
 * Laptop orders (PD- codes): the price is worked out again from the store's prices in settings and
 * must match the order. Once staff mark an order "Being prepared" its saved total is charged.
 * STRIPE_TAX_CODE_SERVICE (default txcd_20030000, General - Services) is used for "Setup and transfer".
 *
 * Mailed repairs: when the balance is paid (that's when we mail it back), Checkout asks for
 * the return address and adds return shipping. The address is saved to the repair's notes.
 */
const STRIPE_VERSION = "2026-11-18.endive";
const INTEGRATION_ID = "paradosis-repair-desk-kqzvtrmw";
const CODE = /^RX-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const ORDER = /^PD-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const cents = n => Math.round(Number(n || 0) * 100);
const asLines = v => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : [])
  .filter(l => l && typeof l === "object")
  .map(l => ({ kind: l.kind === "fee" || l.kind === "discount" ? l.kind : "part", name: String(l.name || (l.kind === "fee" ? "Fee" : l.kind === "discount" ? "Discount" : "Part")).slice(0, 120), amount: cents(l.amount) }))
  .filter(l => l.amount > 0);

/* Stripe takes form-encoded bodies with bracketed keys */
function form(obj, prefix, out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v, key, out); else out.append(key, String(v));
  }
  return out;
}
async function stripe(env, method, path, params) {
  const r = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers: { "Authorization": `Bearer ${env.STRIPE_SECRET_KEY}`, "Stripe-Version": STRIPE_VERSION,
      ...(method === "GET" ? {} : { "Content-Type": "application/x-www-form-urlencoded" }) },
    body: method === "GET" ? undefined : form(params || {}).toString()
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error && j.error.message ? j.error.message : `Stripe error ${r.status}`);
  return j;
}
/* Settings may be typed without https:// or with a trailing slash. Stripe and fetch need full URLs. */
const fixUrl = u => { u = String(u || "").trim().replace(/\/+$/, ""); return u && !/^https?:\/\//i.test(u) ? `https://${u}` : u; };
const DB_URL = env => fixUrl(env.FIREBASE_DB) || "https://fti-tools-default-rtdb.firebaseio.com";
const SITE_URL = env => fixUrl(env.SITE_URL) || SITE;
const db = (env, path, init) => fetch(`${DB_URL(env)}/PARADOSIS/${path}.json${env.FIREBASE_DB_SECRET ? `?auth=${encodeURIComponent(env.FIREBASE_DB_SECRET)}` : ""}`, init)
  .then(r => r.ok ? r.json() : null).catch(() => null);

/* What a repair owes right now, from its tracking record */
async function due(env, code, stage) {
  if (typeof code !== "string" || !CODE.test(code)) throw new Error("That repair code isn't valid.");
  const tr = await db(env, `track/${code}`);
  if (!tr || tr.kind !== "repair") throw new Error("We couldn't find that repair.");
  const ls = asLines(tr.lines);
  const sum = k => ls.filter(l => !k || l.kind === k).reduce((a, l) => a + l.amount, 0);
  // Discounts (promo codes and the like) come off the labor and fees only, never the parts.
  const off = sum("discount"), fees = sum("fee");
  if (off > fees) throw new Error("The discount is more than the fees. We'll fix the price and message you.");
  const posted = cents(String(tr.quote || "").replace(/[^0-9.]/g, ""));
  if (!ls.length || posted !== sum("part") + fees - off) throw new Error("The price changed. Refresh the page and try again.");
  const feeLines = () => spread(ls.filter(l => l.kind === "fee").map(l => ({ ...l, name: off ? `${l.name} (after discount)`.slice(0, 120) : l.name })), off).filter(l => l.amount > 0);
  const live = ["approved", "repairing", "ready"].includes(tr.status);
  if (stage === "deposit") {
    if (!live || tr.depositPaid) throw new Error("The down payment isn't due right now.");
    if (!(fees - off > 0)) throw new Error("There's no down payment on this price.");
    return { tr, lines: feeLines(), label: "down payment" };
  }
  if (stage === "balance") {
    if (tr.status !== "ready" || tr.balancePaid || !tr.depositPaid) throw new Error("The balance isn't due yet.");
    return { tr, lines: ls.filter(l => l.kind === "part"), label: "balance" };
  }
  if (stage === "full") {
    if (!live || (tr.depositPaid && tr.balancePaid)) throw new Error("Nothing is due on this repair.");
    return { tr, lines: (tr.depositPaid ? [] : feeLines()).concat(tr.balancePaid ? [] : ls.filter(l => l.kind === "part")), label: "repair" };
  }
  throw new Error("Unknown payment step.");
}
/* What a laptop order owes. The site saves the price; here it's worked out again from the store's
   own prices (settings), so a changed number in the browser can't lower it. Once staff mark an order
   "Being prepared" the customer can't edit it anymore, so that saved total is the one we charge. */
const LAPTOP_ADDONS = { case: "UZBL Air clear case", charger: "Spare 45W USB-C charger", protector: "Screen protector, installed",
  setup: "Setup and transfer", plan: "1-year protection plan" };
const ADDON_FITS = { case: ["hp-g9", "dell-3100"] };
/* The site fills in any store price that isn't saved in settings with these defaults, so the server must too.
   Keep them the same as DEFAULTS in assets/js/paradosis.js. */
const STORE_DEFAULTS = { amazon: { "hp-g9": 127.00, "dell-3100": 114.99, "yoga-500w": 447.95 }, discount: 5,
  addonPrices: { case: 39.99, charger: 19.99, protector: 9.99, setup: 9.99, plan: 29.99 }, kitSave: 5 };
const MODEL_IDS = { "HP Chromebook 11 G9 EE": "hp-g9", "Dell Chromebook 3100 2-in-1": "dell-3100", "Lenovo Yoga 500w Gen 3": "yoga-500w" };
const ADDON_IDS = Object.fromEntries(Object.entries(LAPTOP_ADDONS).map(([k, v]) => [v, k]));
const KIT = ["case", "charger", "protector"];
const UNTAXED_ADDONS = ["setup"];   // a separately stated service, no goods
const r2 = n => Math.round(n * 100) / 100;
async function dueOrder(env, code, staff) {
  if (typeof code !== "string" || !ORDER.test(code)) throw new Error("That order code isn't valid.");
  const tr = await db(env, `track/${code}`);
  if (!tr || tr.kind !== "order" || !tr.uid) throw new Error("We couldn't find that order.");
  const o = await db(env, `orders/${tr.uid}`);
  if (!o || o.number !== code) throw new Error("We couldn't find that order.");
  if (o.pay !== "online" && !staff) throw new Error("This order is paid in cash at hand-off.");
  if (o.paid) throw new Error("This order is already paid.");
  if (!["new", "prep"].includes(o.status)) throw new Error("Nothing is due on this order.");
  const items = Array.isArray(o.items) ? o.items : Object.values(o.items || {});
  const saved0 = await db(env, "settings") || {};
  const set = { ...STORE_DEFAULTS, ...saved0, amazon: { ...STORE_DEFAULTS.amazon, ...(saved0.amazon || {}) },
    addonPrices: { ...STORE_DEFAULTS.addonPrices, ...(saved0.addonPrices || {}) }, promos: Array.isArray(saved0.promos) ? saved0.promos : Object.values(saved0.promos || {}) };
  const priceOf = id => Math.max(0, r2((Number((set.amazon || {})[id]) || 0) - (Number(set.discount) || 0)));
  const addonPrice = a => r2(Number((set.addonPrices || {})[a]) || 0);
  const lines = [];
  let sub = 0, taxable = 0, known = true;
  for (const it of items) {
    // orders from before ids were saved: match by the names
    const id = String(it.id || MODEL_IDS[it.model] || ""), ad = (it.addonIds ? (Array.isArray(it.addonIds) ? it.addonIds : Object.values(it.addonIds))
      : (Array.isArray(it.addons) ? it.addons : Object.values(it.addons || {})).map(n => ADDON_IDS[n]))
      .filter(a => LAPTOP_ADDONS[a] && (!ADDON_FITS[a] || ADDON_FITS[a].includes(id)));
    if (!id || !(id in (set.amazon || {}))) known = false;
    const kit = KIT.every(k => ad.includes(k)) ? Number(set.kitSave) || 0 : 0;
    const p = priceOf(id), item = r2(p + ad.reduce((s2, a) => s2 + addonPrice(a), 0) - kit), free = ad.filter(a => UNTAXED_ADDONS.includes(a)).reduce((s2, a) => s2 + addonPrice(a), 0);
    sub = r2(sub + item); taxable = r2(taxable + item - free);
    lines.push({ kind: "part", name: String(it.model || "Laptop").slice(0, 120), amount: cents(p) });
    const mine = ad.map(a => ({ kind: UNTAXED_ADDONS.includes(a) ? "service" : "part", name: LAPTOP_ADDONS[a], amount: cents(addonPrice(a)), kit: KIT.includes(a) }));
    if (kit) spread(mine.filter(l => l.kit), cents(kit));   // the backpack kit savings come off the case, charger, and protector
    mine.forEach(l => { l.name += l.kit && kit ? " (backpack kit)" : ""; delete l.kit; lines.push(l); });
  }
  const promo = (set.promos || []).find(p => p && p.code === String(o.promo || "").toUpperCase() && p.on !== "repairs");
  const off = promo ? r2(Math.min(sub, promo.type === "pct" ? sub * promo.amount / 100 : promo.amount)) : 0;
  const rate = env.SALES_TAX_RATE !== undefined ? Number(env.SALES_TAX_RATE) : 0.07;
  const tax = Math.round((sub ? taxable - off * taxable / sub : 0) * rate * 100) / 100;
  const worked = r2(sub - off + tax), saved = r2(Number(o.total) || 0);
  if (staff && o.status === "new" && (!known || Math.abs(worked - saved) > 0.01)) throw new Error(`This order's saved total (${saved.toFixed(2)}) doesn't match the store's prices (${worked.toFixed(2)}). Check it, then mark it "Being prepared" to invoice the saved total.`);
  if (o.status === "new" && o.tax === undefined && known && Math.abs(r2(sub - off) - saved) <= 0.01)
    throw new Error("This order was placed before sales tax was added to checkout. Cancel it and place it again to pay online, or pay in cash.");
  if (o.status === "new" && (!known || Math.abs(worked - saved) > 0.01))
    throw new Error(`The price on this order (${saved.toFixed(2)}) doesn't match the store's current price (${worked.toFixed(2)}). We'll check it and message you, then you can pay.`);
  if (known && Math.abs(worked - saved) <= 0.01) return { tr, o, totalCents: cents(saved), lines: foldDiscounts(lines, off), label: "laptop order" };
  // Staff-confirmed order whose prices have since changed: charge the confirmed total as saved.
  const savedTax = cents(Number(o.tax) || 0);
  return { tr, o, totalCents: cents(saved), label: "laptop order",
    lines: [{ kind: "part", name: `Laptop order ${code}: ${items.map(i => i.model).filter(Boolean).join(", ")}`.slice(0, 120), amount: cents(saved) - savedTax }] };
}
/* Checkout can't take negative lines, so a discount is spread over the lines it applies to. */
function spread(ls, cut) {
  const base = ls.reduce((a, l) => a + l.amount, 0);
  if (!(cut > 0) || !(base > 0)) return ls;
  let left = Math.min(cut, base);
  const total = left;
  ls.forEach((l, i) => { const c = Math.min(l.amount, i === ls.length - 1 ? left : Math.round(total * l.amount / base)); l.amount -= c; left -= c; });
  for (const l of ls) { if (left <= 0) break; const c = Math.min(l.amount, left); l.amount -= c; left -= c; }
  return ls;
}
const foldDiscounts = (lines, off) => spread(lines, cents(off)).filter(l => l.amount > 0);
/* An order's lines for Stripe. Without Stripe Tax, the tax line is whatever's left of the saved total,
   so the charge matches the site to the cent. */
function orderLines(env, d) {
  if (autoTax(env)) return d.lines;
  const rest = d.totalCents - d.lines.reduce((a, l) => a + l.amount, 0);
  if (rest < 0) throw new Error("The price changed. We'll check your order and message you, then you can pay.");
  const rate = env.SALES_TAX_RATE !== undefined ? Number(env.SALES_TAX_RATE) : 0.07;
  return rest > 0 ? d.lines.concat([{ kind: "tax", name: `Indiana sales tax (${+(rate * 100).toFixed(2)}%)`, amount: rest }]) : d.lines;
}
/* Payment plans: 2 to 4 payments, no interest or fees. Staff set the plan on the tracking record
   (the rules let only staff write it), so the amount comes from there. The next unpaid payment is due. */
function planOf(tr) {
  const p = tr && tr.plan;
  if (!p || typeof p !== "object") return null;
  const n = Math.max(0, Math.min(4, Number(p.n) || 0));
  if (n < 2) return null;
  const rows = Array.from({ length: n }, (_, i) => ({ i, amount: cents(p["a" + i]), date: String(p["d" + i] || ""), paid: !!p["p" + i] }));
  return { n, rows, next: rows.find(r => !r.paid) || null };
}
async function duePlan(env, code, want) {
  const isOrder = ORDER.test(code || "");
  if (typeof code !== "string" || !(isOrder || CODE.test(code))) throw new Error("That code isn't valid.");
  const tr = await db(env, `track/${code}`);
  if (!tr) throw new Error("We couldn't find that.");
  const pl = planOf(tr);
  if (!pl) throw new Error("There's no payment plan on this yet.");
  if (!pl.next) throw new Error("This plan is paid in full.");
  if (want !== undefined && want !== null && want !== "") {
    const row = pl.rows[Number(want)];
    if (!row) throw new Error("That plan payment doesn't exist.");
    if (row.paid) throw new Error(`Payment ${row.i + 1} is already paid.`);
    pl.next = row;
  }
  if (!(pl.next.amount > 0)) throw new Error("That payment amount isn't set.");
  if (isOrder ? !["new", "prep", "delivered"].includes(tr.status) : !["approved", "repairing", "ready", "returned"].includes(tr.status)) throw new Error("Nothing is due on this right now.");
  const what = isOrder ? "Laptop order" : "Repair";
  return { tr, idx: pl.next.i, n: pl.n, date: pl.next.date, label: `payment ${pl.next.i + 1} of ${pl.n}`,
    lines: [{ kind: "plan", name: `${what} ${code}: payment ${pl.next.i + 1} of ${pl.n} (sales tax included)`, amount: pl.next.amount }] };
}
/* Return shipping for mailed repairs */
async function isMailed(env, tr) {
  if (tr.drop) return tr.drop === "mail";
  const rep = tr.uid ? await db(env, `repairs/${tr.uid}`) : null;
  return !!rep && rep.drop === "mail";
}
function shippingOptions(env) {
  const ids = String(env.STRIPE_SHIPPING_RATES || "").split(",").map(s => s.trim()).filter(s => /^shr_/.test(s));
  if (ids.length) return ids.slice(0, 5).map(id => ({ shipping_rate: id }));
  const flat = cents(env.SHIPPING_FLAT);
  if (flat > 0) return [{ shipping_rate_data: {
    type: "fixed_amount", display_name: "Return shipping (USPS)",
    fixed_amount: { amount: flat, currency: "usd" },
    delivery_estimate: { minimum: { unit: "business_day", value: 2 }, maximum: { unit: "business_day", value: 5 } },
    ...(autoTax(env) ? { tax_behavior: "exclusive", tax_code: env.STRIPE_TAX_CODE_SHIPPING || "txcd_92010001" } : {})
  } }];
  return [];
}
const autoTax = env => String(env.STRIPE_AUTOMATIC_TAX || "").toLowerCase() === "true";
const taxCode = (env, kind) => kind === "tax" ? "txcd_00000000"
  : kind === "fee" ? (env.STRIPE_TAX_CODE_FEE || "txcd_20080005")
  : kind === "service" ? (env.STRIPE_TAX_CODE_SERVICE || "txcd_20030000") : (env.STRIPE_TAX_CODE_PART || "txcd_99999999");
/* Without Stripe Tax, add the state sales tax on the parts as its own line (matches the site's price). */
function withTax(env, lines) {
  if (autoTax(env)) return lines;
  const parts = lines.filter(l => l.kind === "part").reduce((a, l) => a + l.amount, 0);
  const rate = env.SALES_TAX_RATE !== undefined ? Number(env.SALES_TAX_RATE) : 0.07;
  const tax = Math.round(parts * rate);
  return tax > 0 ? lines.concat([{ kind: "tax", name: `Indiana sales tax (${+(rate * 100).toFixed(2)}% on parts)`, amount: tax }]) : lines;
}

/* Mark a repair paid (from a verified Stripe event). Needs FIREBASE_DB_SECRET. */
async function markPaid(env, code, stage, amount, ref, idx) {
  if (!env.FIREBASE_DB_SECRET) return;
  if (stage === "plan") return markPlanPaid(env, code, Number(idx), amount, ref);
  if (ORDER.test(code || "")) return markOrderPaid(env, code, amount, ref);
  if (!CODE.test(code || "")) return;
  const tr = await db(env, `track/${code}`);
  if (!tr) return;
  const now = new Date().toISOString(), flags = {};
  if (stage === "deposit" || stage === "full") flags.depositPaid = true;
  if (stage === "balance" || stage === "full") flags.balancePaid = true;
  const send = (method, b) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  await db(env, `track/${code}`, send("PATCH", { ...flags, updatedAt: now }));
  await closeOthers(env, code, stage, -1, ref).catch(() => {});
  if (tr.uid) {
    await db(env, `repairs/${tr.uid}`, send("PATCH", flags));
    await db(env, `payments/${tr.uid}/${ref.replace(/[.#$\[\]\/]/g, "")}`,
      send("PUT", { order: code, amount, status: "paid", at: now, method: "stripe", ref: ref.slice(0, 60) }));
  }
}

/* One plan payment came in: tick it on the tracking record and the customer's record. When the last
   one is paid, the repair or order is paid in full. */
async function markPlanPaid(env, code, idx, amount, ref) {
  if (!(ORDER.test(code || "") || CODE.test(code || "")) || !(idx >= 0 && idx < 4)) return;
  const tr = await db(env, `track/${code}`);
  const pl = planOf(tr);
  if (!pl) return;
  const now = new Date().toISOString(), send = (method, b) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  const done = pl.rows.every(r => r.paid || r.i === idx);
  const isOrder = ORDER.test(code), full = !done ? {} : isOrder ? { paid: true } : { depositPaid: true, balancePaid: true };
  await db(env, `track/${code}/plan`, send("PATCH", { ["p" + idx]: true }));
  await db(env, `track/${code}`, send("PATCH", { ...full, updatedAt: now }));
  await closeOthers(env, code, "plan", idx, ref).catch(() => {});
  if (tr.uid) {
    const col = isOrder ? "orders" : "repairs";
    const rec = await db(env, `${col}/${tr.uid}`);
    if (rec && rec.number === code) {
      await db(env, `${col}/${tr.uid}/plan`, send("PATCH", { ["p" + idx]: true }));
      if (done) await db(env, `${col}/${tr.uid}`, send("PATCH", full));
    }
    await db(env, `payments/${tr.uid}/${ref.replace(/[.#$\[\]\/]/g, "")}`,
      send("PUT", { order: code, amount, status: "paid", at: now, method: "stripe", ref: ref.slice(0, 60), plan: idx + 1 }));
  }
}

async function markOrderPaid(env, code, amount, ref) {
  const tr = await db(env, `track/${code}`);
  if (!tr || tr.kind !== "order") return;
  const now = new Date().toISOString(), send = (method, b) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  await db(env, `track/${code}`, send("PATCH", { paid: true, updatedAt: now }));
  await closeOthers(env, code, "order", -1, ref).catch(() => {});
  if (tr.uid) {
    const o = await db(env, `orders/${tr.uid}`);
    if (o && o.number === code) await db(env, `orders/${tr.uid}`, send("PATCH", { paid: true }));
    await db(env, `payments/${tr.uid}/${ref.replace(/[.#$\[\]\/]/g, "")}`,
      send("PUT", { order: code, amount, status: "paid", at: now, method: "stripe", ref: ref.slice(0, 60) }));
  }
}

/* Put the return address in the repair's notes so staff can ship it */
async function noteAddress(env, code, sd, shipCents) {
  if (!CODE.test(code || "") || !env.FIREBASE_DB_SECRET) return;
  const tr = await db(env, `track/${code}`); if (!tr || !tr.uid) return;
  const rep = await db(env, `repairs/${tr.uid}`) || {};
  const a = sd.address, line = [sd.name, a.line1, a.line2, `${a.city || ""}, ${a.state || ""} ${a.postal_code || ""}`].filter(Boolean).join(", ");
  const log = (Array.isArray(rep.log) ? rep.log : Object.values(rep.log || {})).concat([{ at: new Date().toISOString(),
    text: `Mail back to: ${line}${shipCents ? ` (shipping paid $${(shipCents / 100).toFixed(2)})` : ""}`.slice(0, 300) }]).slice(-50);
  await db(env, `repairs/${tr.uid}/log`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(log) });
}

/* ---------- invoices ---------- */
const TZ = "America/Indiana/Indianapolis";
const isMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
const json = (method, b) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
const YMD = /^\d{4}-\d{2}-\d{2}$/;
/* A wall-clock time in Fort Wayne (Eastern, with daylight saving) as a Unix timestamp. */
function etTime(ymd, hour) {
  const [y, m, d] = String(ymd).split("-").map(Number);
  let t = Date.UTC(y, m - 1, d, hour + 5);
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(new Date(t)));
  t -= (h - hour) * 3600e3;
  return Math.round(t / 1000);
}
const etYmd = ts => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts * 1000));
const addYmd = (ymd, days) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10); };
const LIVE = ["scheduled", "draft", "open", "overdue", "failed"];

/* What the hosted invoice page and PDF show beside the lines */
function dress(env, code, tr, payLabel, memo, plan, auto) {
  const isOrder = tr && tr.kind === "order";
  const what = isOrder ? (Array.isArray(tr.items) ? tr.items : Object.values(tr.items || {})).map(i => (i && i.model) || i).filter(x => typeof x === "string").join(", ")
    : [tr && tr.model, tr && tr.issue].filter(Boolean).join(" · ");
  const site = SITE_URL(env).replace(/^https?:\/\//, "");
  const fields = [{ name: isOrder ? "Order" : "Repair ticket", value: code }];
  if (what) fields.push({ name: isOrder ? "Laptop" : "Device", value: what.slice(0, 140) });
  fields.push({ name: "This invoice", value: payLabel.slice(0, 140) });
  fields.push({ name: "Track it", value: `${site}/?track=${code}`.slice(0, 140) });
  const note = String(memo || "").trim().slice(0, 500);
  return {
    custom_fields: fields,
    description: auto ? `${note ? note + "\n\n" : ""}Autopay: this payment is charged to the card saved under the Autopay Authorization (PD-06) on its due date. Turn autopay off any time on the Track page.`
      : `${note ? note + "\n\n" : ""}Thanks for choosing Paradosis. Pay securely online from this page. You can also pay in cash at the Commons at lunch; tell us and we'll cancel this invoice.`,
    footer: `Paradosis is a Faros Technologies Inc. company. Parts are charged at exactly what we paid, plus our base fee, never anything more. Every repair is guaranteed for 30 days.${plan ? " Payment plans have no interest and no fees (Payment Plan Agreement, PD-04)." : ""} Questions: developer@farostechnologiesinc.com · 260-494-9344`,
    rendering: { pdf: { page_size: "letter" } }
  };
}
async function customerFor(env, email, name) {
  const mail = isMail(email) ? String(email).trim() : "";
  let cust = mail ? (await stripe(env, "GET", `/v1/customers?limit=1&email=${encodeURIComponent(mail)}`)).data[0] : null;
  if (!cust) cust = await stripe(env, "POST", "/v1/customers", { email: mail || undefined, name: String(name || "").slice(0, 80) || undefined, metadata: { source: "paradosis" } });
  return { cust, mail };
}
/* Finalize now and email it, then turn on Stripe's reminders for it (they follow the Dashboard's reminder settings). */
async function finalizeAndSend(env, id, mail, send) {
  let fin = await stripe(env, "POST", `/v1/invoices/${id}/finalize`, { auto_advance: "false" });
  let emailed = false;
  if (mail && send !== false) {
    fin = await stripe(env, "POST", `/v1/invoices/${id}/send`, {}); emailed = true;
    try { fin = await stripe(env, "POST", `/v1/invoices/${id}`, { auto_advance: "true" }); } catch (e) { /* reminders are a nice-to-have */ }
  }
  return { fin, emailed };
}
/* One invoice. o: { code, tr, stage, idx, lines, label, email, name, memo, send, sendAt (unix), due (unix), dueDays, shipOpt, taxed, plan,
   auto: { cust, pm } to charge the saved autopay card instead of emailing a Pay link } */
async function createInvoice(env, o) {
  const { cust, mail } = o.auto ? { cust: { id: o.auto.cust }, mail: "" } : await customerFor(env, o.email, o.name);
  const now = Math.floor(Date.now() / 1000);
  const sched = !!o.sendAt && o.sendAt > now + 600;
  const start = sched ? o.sendAt : now;
  const days = Math.max(1, Math.min(30, Number(o.dueDays) || 3));
  const due = o.due && o.due > start + 3600 ? o.due : (sched ? start + days * 86400 : 0);
  const inv = await stripe(env, "POST", "/v1/invoices", {
    customer: cust.id, pending_invoice_items_behavior: "exclude",
    ...(o.auto ? { collection_method: "charge_automatically", default_payment_method: o.auto.pm }
      : { collection_method: "send_invoice", ...(due ? { due_date: due } : { days_until_due: days }) }),
    automatic_tax: o.taxed && autoTax(env) ? { enabled: "true" } : undefined,
    shipping_cost: o.shipOpt || undefined,
    metadata: { code: o.code, stage: o.stage, idx: o.idx >= 0 ? String(o.idx) : undefined, src: "paradosis", autopay: o.auto ? "1" : undefined },
    ...dress(env, o.code, o.tr, o.label, o.memo, o.plan, !!o.auto),
    ...(sched ? { auto_advance: "true", automatically_finalizes_at: o.sendAt } : { auto_advance: o.auto ? "true" : "false" })
  });
  try {
    for (const l of o.lines) await stripe(env, "POST", "/v1/invoiceitems", { customer: cust.id, invoice: inv.id, currency: "usd", amount: l.amount, description: l.name,
      tax_code: o.taxed ? taxCode(env, l.kind) : undefined, tax_behavior: o.taxed && autoTax(env) ? "exclusive" : undefined });
  } catch (e) { await stripe(env, "DELETE", `/v1/invoices/${inv.id}`).catch(() => {}); throw e; }
  let fin, emailed = false;
  if (sched) fin = await stripe(env, "GET", `/v1/invoices/${inv.id}`);
  else if (o.auto) {
    // Due now: finalize and charge the saved card right away. A decline comes back as invoice.payment_failed.
    fin = await stripe(env, "POST", `/v1/invoices/${inv.id}/finalize`, { auto_advance: "true" });
    try { fin = await stripe(env, "POST", `/v1/invoices/${inv.id}/pay`, { off_session: "true" }); }
    catch (e) { fin = await stripe(env, "GET", `/v1/invoices/${inv.id}`); fin._fail = e.message; }
  }
  else ({ fin, emailed } = await finalizeAndSend(env, inv.id, mail, o.send));
  const rec = await saveBill(env, fin, { emailed, emailTo: !!mail, ...(fin._fail ? { status: "failed", error: String(fin._fail).slice(0, 200) } : {}) });
  return { ...rec, url: fin.hosted_invoice_url || "", emailed, amount: (fin.amount_due || 0) / 100 };
}
/* The public record of an invoice for the Track page and the back office. No email or name in it. */
function billOf(inv) {
  const md = inv.metadata || {};
  const late = inv.status === "open" && inv.due_date && inv.due_date * 1000 < Date.now();
  const auto = inv.collection_method === "charge_automatically";
  const failed = auto && inv.status === "open" && (inv.attempt_count || 0) > 0;
  const status = inv.status === "draft" ? (inv.automatically_finalizes_at ? "scheduled" : "draft") : failed ? "failed" : late ? "overdue" : inv.status;
  return { id: inv.id, stage: String(md.stage || ""), idx: md.idx !== undefined && md.idx !== "" ? Number(md.idx) : -1, status,
    amount: (inv.status === "paid" ? inv.amount_paid : inv.amount_due || inv.total || 0) / 100,
    auto, due: inv.due_date ? etYmd(inv.due_date) : auto && inv.automatically_finalizes_at ? etYmd(inv.automatically_finalizes_at) : "", sendAt: inv.automatically_finalizes_at ? new Date(inv.automatically_finalizes_at * 1000).toISOString() : "",
    url: inv.hosted_invoice_url || "", pdf: inv.invoice_pdf || "", number: inv.number || "",
    at: new Date((inv.created || 0) * 1000).toISOString(), updatedAt: new Date().toISOString() };
}
async function saveBill(env, inv, extra) {
  const code = (inv.metadata || {}).code || "";
  const rec = { ...billOf(inv), ...(extra || {}) };
  if (env.FIREBASE_DB_SECRET && (CODE.test(code) || ORDER.test(code)) && /^in_[A-Za-z0-9]+$/.test(inv.id || ""))
    await db(env, `billing/${code}/${inv.id}`, json("PATCH", rec));
  return rec;
}
const billsFor = async (env, code) => Object.values((await db(env, `billing/${code}`)) || {}).filter(b => b && b.id);
const sameSlot = (b, stage, idx) => stage === "plan" ? b.stage === "plan" && Number(b.idx) === Number(idx)
  : stage === "full" ? ["deposit", "balance", "full"].includes(b.stage)
  : b.stage === stage || (b.stage === "full" && ["deposit", "balance"].includes(stage));
/* Cancel a draft (it's deleted) or void an open invoice. Paid ones are left alone. */
async function closeInvoice(env, id) {
  const inv = await stripe(env, "GET", `/v1/invoices/${id}`);
  if (inv.status === "draft") { await stripe(env, "DELETE", `/v1/invoices/${id}`); return saveBill(env, inv, { status: "cancelled" }); }
  if (inv.status === "open") return saveBill(env, await stripe(env, "POST", `/v1/invoices/${id}/void`, {}));
  return saveBill(env, inv);
}
/* After a payment comes in another way, cancel anything still out for that same payment. */
async function closeOthers(env, code, stage, idx, keepId) {
  if (!env.FIREBASE_DB_SECRET) return [];
  const out = [];
  for (const b of await billsFor(env, code)) {
    if (b.id === keepId || !LIVE.includes(b.status) || !sameSlot(b, stage, idx)) continue;
    try { out.push(await closeInvoice(env, b.id)); } catch (e) { /* already gone */ }
  }
  return out;
}
/* An open invoice for what the customer is about to pay on the site, so they aren't charged twice */
async function openBill(env, code, stage, idx) {
  if (!env.FIREBASE_DB_SECRET) return null;
  return (await billsFor(env, code)).find(b => ["open", "overdue", "failed"].includes(b.status) && b.url && sameSlot(b, stage, idx)) || null;
}
const ownInvoice = inv => { const md = inv.metadata || {}; return md.src === "paradosis" || CODE.test(md.code || "") || ORDER.test(md.code || ""); };

/* ---------- Autopay for payment plans ----------
   The payer saves a card with a Checkout Session in setup mode under the Autopay Authorization (PD-06). Each unpaid plan
   payment then becomes an invoice that charges that card on its due date at 8 a.m. Fort Wayne time. What the Track page
   shows (card brand, last four, who authorized it) is saved at autopay/{code}; the Stripe customer and card ids, which
   only this server uses, at autopayx/{code}. */
const AUTOPAY_VERSION = "PD-06 2026-12-03";
async function autopayOf(env, code) { const [pub, x] = await Promise.all([db(env, `autopay/${code}`), db(env, `autopayx/${code}`)]); return pub && pub.on && x && x.cust && x.pm ? { ...pub, ...x } : null; }
function activePlan(tr, code) {
  const pl = planOf(tr);
  if (!pl) throw new Error("There's no payment plan on this yet.");
  if (!pl.next) throw new Error("This plan is paid in full.");
  const ok = ORDER.test(code) ? ["new", "prep", "delivered"].includes(tr.status) : ["approved", "repairing", "ready", "returned"].includes(tr.status);
  if (!ok) throw new Error("This plan isn't active right now.");
  return pl;
}
/* Every unpaid plan payment as an invoice. With autopay it charges the card on the due date (now, if that's passed);
   without, it emails a Pay link `lead` days before. Anything already out for a payment is replaced. */
async function schedulePlan(env, code, opt) {
  const tr = await db(env, `track/${code}`), pl = activePlan(tr, code), isOrder = ORDER.test(code);
  const ap = opt.auto === false ? null : await autopayOf(env, code);
  const have = await billsFor(env, code), made = [], skipped = [];
  const today = etYmd(Math.floor(Date.now() / 1000));
  for (const row of pl.rows) {
    if (row.paid || !(row.amount > 0)) continue;
    const live = have.filter(x => LIVE.includes(x.status) && sameSlot(x, "plan", row.i));
    if (live.length && !opt.replace) { skipped.push(row.i + 1); continue; }
    for (const b of live) await closeInvoice(env, b.id).catch(() => {});
    const dated = YMD.test(row.date);
    const label = `Payment ${row.i + 1} of ${pl.n}${dated ? `, due ${row.date}` : ""} (payment plan${ap ? ", autopay" : ""})`;
    const lines = [{ kind: "plan", name: `${isOrder ? "Laptop order" : "Repair"} ${code}: payment ${row.i + 1} of ${pl.n} (sales tax included)`, amount: row.amount }];
    if (ap) {
      const sendAt = dated && row.date > today ? etTime(row.date, 8) : 0;
      made.push(await createInvoice(env, { code, tr, stage: "plan", idx: row.i, lines, label, plan: true, sendAt, auto: { cust: ap.cust, pm: ap.pm }, memo: opt.memo }));
    } else {
      const lead = Math.max(0, Math.min(7, Number(opt.lead ?? 3)));
      const due = dated ? etTime(row.date, 23) : 0, sendAt = dated ? etTime(addYmd(row.date, -lead), 8) : 0;
      made.push(await createInvoice(env, { code, tr, stage: "plan", idx: row.i, email: opt.email, name: opt.name, memo: opt.memo, send: true, sendAt, due, plan: true, lines, label }));
    }
  }
  return { made, skipped, autopay: !!ap };
}
/* A saved card came back from Stripe: make it the plan's autopay card and schedule the charges. */
async function autopayReady(env, session) {
  const md = session.metadata || {}, code = md.code;
  if (!(CODE.test(code || "") || ORDER.test(code || "")) || !env.FIREBASE_DB_SECRET) return;
  let pm, cust;
  if (session.mode === "setup") { const si = await stripe(env, "GET", `/v1/setup_intents/${session.setup_intent}?expand[]=payment_method`); pm = si.payment_method || {}; cust = session.customer || si.customer; }
  else { const pi = await stripe(env, "GET", `/v1/payment_intents/${session.payment_intent}?expand[]=payment_method`); pm = pi.payment_method || {}; cust = session.customer || pi.customer; }
  const card = pm.card || {};
  if (!pm.id || !cust) return;
  const old = await db(env, `autopayx/${code}`);
  await stripe(env, "POST", `/v1/customers/${cust}`, { invoice_settings: { default_payment_method: pm.id } });
  if (old && old.pm && old.pm !== pm.id) await stripe(env, "POST", `/v1/payment_methods/${old.pm}/detach`, {}).catch(() => {});
  const now = new Date().toISOString();
  await db(env, `autopayx/${code}`, json("PUT", { cust, pm: pm.id, at: now }));
  await db(env, `autopay/${code}`, json("PUT", { on: true, brand: String(card.brand || pm.type || "card").slice(0, 20), last4: String(card.last4 || "").slice(0, 4),
    exp: card.exp_month ? `${String(card.exp_month).padStart(2, "0")}/${String(card.exp_year).slice(-2)}` : "",
    payer: String(md.payer || "").slice(0, 80), rel: String(md.rel || "").slice(0, 40), version: String(md.version || AUTOPAY_VERSION).slice(0, 40), at: now }));
  try { await schedulePlan(env, code, { replace: true }); }
  catch (e) { await db(env, `autopay/${code}`, json("PATCH", { note: String(e.message || "").slice(0, 200) })); }
}
/* Turn autopay off: forget the card, cancel the scheduled charges, and go back to emailed Pay links. */
async function autopayOff(env, code, by) {
  const x = await db(env, `autopayx/${code}`);
  for (const b of await billsFor(env, code)) if (b.auto && LIVE.includes(b.status) && b.stage === "plan") await closeInvoice(env, b.id).catch(() => {});
  if (x && x.pm) await stripe(env, "POST", `/v1/payment_methods/${x.pm}/detach`, {}).catch(() => {});
  await db(env, `autopayx/${code}`, { method: "DELETE" });
  await db(env, `autopay/${code}`, json("PUT", { on: false, offAt: new Date().toISOString(), offBy: String(by || "you").slice(0, 20) }));
  const cust = x && x.cust ? await stripe(env, "GET", `/v1/customers/${x.cust}`).catch(() => null) : null;
  try { return await schedulePlan(env, code, { auto: false, replace: false, email: cust && cust.email, name: cust && cust.name }); } catch (e) { return { made: [], skipped: [] }; }
}

/* Stripe-Signature check (HMAC-SHA256, 5-minute tolerance) */
async function verify(env, raw, header) {
  const items = (header || "").split(",").map(s => s.trim());
  const t = Number((items.find(s => s.startsWith("t=")) || "").slice(2));
  const sigs = items.filter(s => s.startsWith("v1=")).map(s => s.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${raw}`)));
  const hex = [...mac].map(b => b.toString(16).padStart(2, "0")).join("");
  return sigs.some(s => s.length === hex.length && [...s].reduce((a, c, i) => a | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

/* Staff check: a Firebase ID token for an account listed under PARADOSIS/admins */
async function isStaff(env, req) {
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return false;
  const apiKey = env.FIREBASE_API_KEY || "AIzaSyDZh_GMlByZ5I7RrJxErEIyj4U5pL3cp4A";   // public web key from the site's settings
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: tok }) }).then(x => x.json()).catch(() => null);
  const uid = r && r.users && r.users[0] && r.users[0].localId;
  return !!uid && (await db(env, `admins/${uid}`)) === true;
}

const SITE = "https://paradosis.farostechnologiesinc.com";

export default {
  async fetch(req, env) {
    try { return await handle(req, env); }
    catch (e) {
      // Never let an unexpected error come back without CORS headers (browsers report that as "blocked by CORS").
      const origin = req.headers.get("Origin") || "";
      return new Response(JSON.stringify({ error: "The payment server hit an error. Try again in a minute." }), { status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": originsFor(env).includes(origin) ? origin : SITE, "Vary": "Origin" } });
    }
  }
};

/* Sites allowed to call this server: ALLOWED_ORIGIN (comma-separated), SITE_URL, and the live site. */
function originsFor(env) {
  const list = [env.ALLOWED_ORIGIN, env.SITE_URL, SITE].join(",").split(",").map(fixUrl).filter(Boolean);
  return [...new Set(list.flatMap(o => o.startsWith("https://") && !o.includes("://www.") ? [o, o.replace("https://", "https://www.")] : [o]))];
}

async function handle(req, env) {
  {
    const url = new URL(req.url);
    const origin = req.headers.get("Origin") || "";
    const allowed = originsFor(env);
    const cors = { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400", "Vary": "Origin" };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    // Stripe calls this one directly, so it's checked by signature, not origin
    if (url.pathname === "/webhook" && req.method === "POST") {
      const raw = await req.text();
      if (!env.STRIPE_WEBHOOK_SECRET || !(await verify(env, raw, req.headers.get("Stripe-Signature")))) return new Response("bad signature", { status: 400 });
      const ev = JSON.parse(raw), o = (ev.data && ev.data.object) || {}, md = o.metadata || {};
      if (ev.type === "checkout.session.completed" && o.mode === "setup") {
        if (md.src === "paradosis-autopay") await autopayReady(env, o);
      } else if ((ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") && o.payment_status !== "unpaid") {
        await markPaid(env, md.code, md.stage, (o.amount_total || 0) / 100, o.id, md.idx);
        if (md.autopay === "1" && md.stage === "plan") await autopayReady(env, o).catch(() => {});
        const sd = (o.collected_information && o.collected_information.shipping_details) || o.shipping_details;
        if (sd && sd.address) await noteAddress(env, md.code, sd, (o.shipping_cost && o.shipping_cost.amount_total) || 0);
      } else if (ev.type && ev.type.startsWith("invoice.") && o.object === "invoice") {
        if (ev.type === "invoice.paid") await markPaid(env, md.code, md.stage, (o.amount_paid || 0) / 100, o.id, md.idx);
        if (ev.type === "invoice.paid" && md.autopay === "1" && env.FIREBASE_DB_SECRET && (CODE.test(md.code || "") || ORDER.test(md.code || ""))) await db(env, `autopay/${md.code}/failed`, { method: "DELETE" });
        if (ev.type === "invoice.payment_failed" && md.autopay === "1" && env.FIREBASE_DB_SECRET && (CODE.test(md.code || "") || ORDER.test(md.code || ""))) {
          const pe = (o.last_finalization_error && o.last_finalization_error.message) || "The card was declined.";
          await db(env, `autopay/${md.code}`, json("PATCH", { failed: { at: new Date().toISOString(), idx: Number(md.idx), msg: String(pe).slice(0, 160),
            next: o.next_payment_attempt ? new Date(o.next_payment_attempt * 1000).toISOString() : "" } }));
        }
        const extra = ev.type === "invoice.deleted" ? { status: "cancelled" }
          : ev.type === "invoice.overdue" ? { status: "overdue" }
          : ev.type === "invoice.sent" ? { emailed: true }
          : ev.type === "invoice.payment_failed" ? { status: "failed", error: "The saved card was declined. Stripe will try again, or the payer can update the card on the Track page." }
          : ev.type === "invoice.finalization_failed" ? { status: "failed", error: String((o.last_finalization_error && o.last_finalization_error.message) || "Stripe couldn't finalize it.").slice(0, 200) }
          : {};
        if (ownInvoice(o)) await saveBill(env, o, extra);
      }
      return new Response("ok");
    }

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    // Opening the server in a browser shows a branded page with a setup check (yes/no only, never the values).
    if (req.method === "GET" && ["/", "/health", "/checkout", "/invoice", "/webhook", "/autopay/setup", "/autopay/off"].includes(url.pathname)) {
      const st = setupStatus(env);
      const wantsJson = url.searchParams.get("format") === "json" || !(req.headers.get("Accept") || "").includes("text/html");
      if (wantsJson) return reply(200, { service: "Paradosis payments", path: url.pathname, ready: st.ready, checks: Object.fromEntries(st.rows.map(r => [r[0], r[2]])) });
      return new Response(statusPage(env, url.pathname, st), { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
    }
    if (allowed.length && origin && !allowed.includes(origin)) return reply(403, { error: "Not allowed from this site." });

    try {
      if (url.pathname === "/checkout" && req.method === "POST") {
        const b = await req.json(), { code, stage } = b;
        if (stage === "plan") {
          const d = await duePlan(env, code);
          const ob = await openBill(env, code, "plan", d.idx);
          if (ob) return reply(409, { error: "We already sent an invoice for this payment. Pay it with the invoice so you aren't charged twice.", invoiceUrl: ob.url });
          // "Pay the rest automatically": save this card for autopay while paying (the payer signed PD-06 on the page)
          const ap = b.autopay && typeof b.autopay === "object" ? b.autopay : null;
          let apCust = null, apMeta = {};
          if (ap) {
            if (ap.agree !== true) throw new Error("Check the box to authorize autopay first.");
            if (!env.FIREBASE_DB_SECRET) throw new Error("Autopay isn't switched on yet. Uncheck it to pay this payment.");
            const payer = String(ap.payer || "").trim().slice(0, 80), mail = String(ap.email || "").trim();
            if (payer.length < 3) throw new Error("Type the cardholder's full name.");
            if (!isMail(mail)) throw new Error("Add the cardholder's email so Stripe can send receipts.");
            if (planOf(d.tr).rows.filter(r => !r.paid).length < 2) throw new Error("This is the last payment, so there's nothing for autopay to cover.");
            const x = await db(env, `autopayx/${code}`);
            apCust = x && x.cust ? await stripe(env, "GET", `/v1/customers/${x.cust}`).catch(() => null) : null;
            if (!apCust || apCust.deleted) apCust = await stripe(env, "POST", "/v1/customers", { email: mail, name: payer, metadata: { source: "paradosis", code } });
            else apCust = await stripe(env, "POST", `/v1/customers/${apCust.id}`, { email: mail, name: payer });
            apMeta = { autopay: "1", payer, rel: ["self", "parent", "guardian", "other"].includes(ap.rel) ? ap.rel : "self", version: AUTOPAY_VERSION };
          }
          const meta = { code, stage, idx: String(d.idx), ...apMeta };
          const s = await stripe(env, "POST", "/v1/checkout/sessions", {
            mode: "payment", ui_mode: "elements", ...(apCust ? { customer: apCust.id } : {}),
            return_url: `${SITE_URL(env)}/?checkout={CHECKOUT_SESSION_ID}#track`,
            client_reference_id: code, integration_identifier: INTEGRATION_ID,
            line_items: d.lines.map(l => ({ quantity: 1, price_data: { currency: "usd", unit_amount: l.amount, product_data: { name: l.name } } })),
            metadata: meta,
            payment_intent_data: { description: `Paradosis ${code} ${d.label}`, metadata: meta, ...(apCust ? { setup_future_usage: "off_session" } : {}) }
          });
          return reply(200, { clientSecret: s.client_secret, needsEmail: !apCust, shipping: false, idx: d.idx, n: d.n });
        }
        if (stage === "order") {
          const d = await dueOrder(env, code);
          const ob = await openBill(env, code, "order", -1);
          if (ob) return reply(409, { error: "We already sent an invoice for this order. Pay it with the invoice so you aren't charged twice.", invoiceUrl: ob.url });
          const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.o.contact || "").trim()) ? String(d.o.contact).trim() : undefined;
          const ls = orderLines(env, d);
          const s = await stripe(env, "POST", "/v1/checkout/sessions", {
            mode: "payment", ui_mode: "elements", customer_email: email,
            return_url: `${SITE_URL(env)}/?checkout={CHECKOUT_SESSION_ID}#track`,
            client_reference_id: code, integration_identifier: INTEGRATION_ID,
            line_items: ls.map(l => ({ quantity: 1, price_data: { currency: "usd", unit_amount: l.amount,
              tax_behavior: autoTax(env) ? "exclusive" : undefined, product_data: { name: l.name, tax_code: taxCode(env, l.kind) } } })),
            automatic_tax: autoTax(env) ? { enabled: "true" } : undefined,
            metadata: { code, stage },
            payment_intent_data: { description: `Paradosis ${code} ${d.label}`, metadata: { code, stage } }
          });
          return reply(200, { clientSecret: s.client_secret, needsEmail: !email, shipping: false });
        }
        if (stage !== "deposit" && stage !== "balance") throw new Error("Unknown payment step.");
        const d = await due(env, code, stage);
        const ob = await openBill(env, code, stage, -1);
        if (ob) return reply(409, { error: "We already sent an invoice for this payment. Pay it with the invoice so you aren't charged twice.", invoiceUrl: ob.url });
        const ship = stage === "balance" && (await isMailed(env, d.tr));
        const rep = d.tr.uid ? await db(env, `repairs/${d.tr.uid}`) : null;
        const email = rep && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(rep.contact || "").trim()) ? String(rep.contact).trim() : undefined;
        const s = await stripe(env, "POST", "/v1/checkout/sessions", {
          mode: "payment", ui_mode: "elements", customer_email: email,
          return_url: `${SITE_URL(env)}/?checkout={CHECKOUT_SESSION_ID}#track`,
          client_reference_id: code, integration_identifier: INTEGRATION_ID,
          line_items: withTax(env, d.lines).map(l => ({ quantity: 1, price_data: { currency: "usd", unit_amount: l.amount,
            tax_behavior: autoTax(env) ? "exclusive" : undefined, product_data: { name: l.name, tax_code: taxCode(env, l.kind) } } })),
          automatic_tax: autoTax(env) ? { enabled: "true" } : undefined,
          metadata: { code, stage },
          payment_intent_data: { description: `Paradosis ${code} ${d.label}`, metadata: { code, stage } },
          ...(ship ? { shipping_address_collection: { allowed_countries: ["US"] }, shipping_options: shippingOptions(env) } : {})
        });
        return reply(200, { clientSecret: s.client_secret, needsEmail: !email, shipping: !!ship });
      }
      if (url.pathname === "/session-status" && req.method === "GET") {
        const id = url.searchParams.get("session_id") || "";
        if (!/^cs_[A-Za-z0-9_]+$/.test(id)) throw new Error("Unknown checkout.");
        const s = await stripe(env, "GET", `/v1/checkout/sessions/${id}`);
        return reply(200, { status: s.status, paymentStatus: s.payment_status, amount: (s.amount_total || 0) / 100, code: (s.metadata && s.metadata.code) || "" });
      }
      // Autopay: save a card for a confirmed plan (anyone with the code; the payer signs the authorization on the page)
      if (url.pathname === "/autopay/setup" && req.method === "POST") {
        const b = await req.json(), code = String(b.code || "");
        if (!(CODE.test(code) || ORDER.test(code))) throw new Error("That code isn't valid.");
        if (!env.FIREBASE_DB_SECRET) throw new Error("Autopay isn't switched on yet. Pay each payment from this page for now.");
        if (b.agree !== true) throw new Error("Check the box to authorize autopay first.");
        const payer = String(b.payer || "").trim().slice(0, 80), mail = String(b.email || "").trim();
        if (payer.length < 3) throw new Error("Type the cardholder's full name.");
        if (!isMail(mail)) throw new Error("Add the cardholder's email so Stripe can send receipts.");
        const tr = await db(env, `track/${code}`); if (!tr) throw new Error("We couldn't find that.");
        activePlan(tr, code);
        const x = await db(env, `autopayx/${code}`);
        let cust = x && x.cust ? await stripe(env, "GET", `/v1/customers/${x.cust}`).catch(() => null) : null;
        if (!cust || cust.deleted) cust = await stripe(env, "POST", "/v1/customers", { email: mail, name: payer, metadata: { source: "paradosis", code } });
        else cust = await stripe(env, "POST", `/v1/customers/${cust.id}`, { email: mail, name: payer });
        const rel = ["self", "parent", "guardian", "other"].includes(b.rel) ? b.rel : "self";
        const meta = { code, src: "paradosis-autopay", payer, rel, version: AUTOPAY_VERSION };
        const sess = await stripe(env, "POST", "/v1/checkout/sessions", {
          mode: "setup", ui_mode: "elements", currency: "usd", customer: cust.id,
          return_url: `${SITE_URL(env)}/?autopay={CHECKOUT_SESSION_ID}#track`, client_reference_id: code, integration_identifier: INTEGRATION_ID,
          metadata: meta, setup_intent_data: { metadata: meta, description: `Paradosis ${code} payment plan autopay` }
        });
        return reply(200, { clientSecret: sess.client_secret });
      }
      if (url.pathname === "/autopay/status" && req.method === "GET") {
        const id = url.searchParams.get("session_id") || "";
        if (!/^cs_[A-Za-z0-9_]+$/.test(id)) throw new Error("Unknown checkout.");
        const sess = await stripe(env, "GET", `/v1/checkout/sessions/${id}`);
        return reply(200, { status: sess.status, code: (sess.metadata && sess.metadata.code) || "" });
      }
      if (url.pathname === "/autopay/off" && req.method === "POST") {
        const b = await req.json(), code = String(b.code || "");
        if (!(CODE.test(code) || ORDER.test(code))) throw new Error("That code isn't valid.");
        if (!env.FIREBASE_DB_SECRET) throw new Error("Autopay isn't switched on yet.");
        const staff = await isStaff(env, req);
        const r = await autopayOff(env, code, staff ? "staff" : "payer");
        return reply(200, { off: true, ...r });
      }
      if (url.pathname.startsWith("/invoice") && !(await isStaff(env, req))) return reply(401, { error: "Staff sign-in required." });
      if (url.pathname === "/invoice" && req.method === "POST") {
        const b = await req.json();
        const { code, stage, email, name, send, memo } = b;
        const sendAt = YMD.test(b.sendOn || "") ? etTime(b.sendOn, 8) : 0;
        if (sendAt && sendAt < Math.floor(Date.now() / 1000) - 86400) throw new Error("Pick a send date that hasn't passed.");
        if (sendAt && sendAt > Math.floor(Date.now() / 1000) + 180 * 86400) throw new Error("Pick a send date within six months.");
        const common = { code, email, name, memo, send, sendAt, dueDays: b.dueDays };
        if (stage === "plan") {
          const d = await duePlan(env, code, b.idx);
          const due = YMD.test(d.date || "") ? etTime(d.date, 23) : 0;
          return reply(200, await createInvoice(env, { ...common, tr: d.tr, stage, idx: d.idx, lines: d.lines, due, plan: true,
            label: `Payment ${d.idx + 1} of ${d.n}${d.date ? `, due ${d.date}` : ""} (payment plan)` }));
        }
        if (stage === "order") {
          const d = await dueOrder(env, code, true);
          return reply(200, await createInvoice(env, { ...common, name: name || d.o.name, tr: d.tr, stage, idx: -1, lines: orderLines(env, d), taxed: true, label: "Laptop order, paid in full" }));
        }
        const d = await due(env, code, stage);
        const shipOpt = stage !== "deposit" && (await isMailed(env, d.tr)) ? shippingOptions(env)[0] : null;
        return reply(200, await createInvoice(env, { ...common, tr: d.tr, stage, idx: -1, lines: withTax(env, d.lines), taxed: true, shipOpt,
          label: stage === "deposit" ? "Down payment (the fees, due when you approve)" : stage === "balance" ? "Balance (the parts plus sales tax)" : "Repair, paid in full" }));
      }
      // Schedule every unpaid plan payment: with autopay, charges on each due date; otherwise each invoice emails itself
      // `lead` days before its due date.
      if (url.pathname === "/invoice/plan" && req.method === "POST") {
        const b = await req.json();
        const code = b.code;
        if (typeof code !== "string" || !(ORDER.test(code) || CODE.test(code))) throw new Error("That code isn't valid.");
        return reply(200, await schedulePlan(env, code, { lead: b.lead, email: b.email, name: b.name, memo: b.memo }));
      }
      // One invoice: resend the email, send a scheduled one now, or cancel (draft) / void (open) it.
      if (url.pathname === "/invoice/action" && req.method === "POST") {
        const { id, action } = await req.json();
        if (!/^in_[A-Za-z0-9]+$/.test(id || "")) throw new Error("Unknown invoice.");
        const inv = await stripe(env, "GET", `/v1/invoices/${id}`);
        if (!ownInvoice(inv)) throw new Error("That invoice isn't from Paradosis.");
        if (action === "close") return reply(200, await closeInvoice(env, id));
        if (action === "retry") {
          if (inv.collection_method !== "charge_automatically" || inv.status !== "open") throw new Error("Only an unpaid autopay charge can be retried.");
          let again;
          try { again = await stripe(env, "POST", `/v1/invoices/${id}/pay`, { off_session: "true" }); }
          catch (e) { return reply(200, await saveBill(env, await stripe(env, "GET", `/v1/invoices/${id}`), { status: "failed", error: String(e.message).slice(0, 200) })); }
          return reply(200, await saveBill(env, again));
        }
        if (action === "remind") {
          if (inv.status !== "open") throw new Error("Only a sent, unpaid invoice can be emailed again.");
          if (!inv.customer_email) throw new Error("This customer has no email in Stripe. Copy the link and text it instead.");
          const again = await stripe(env, "POST", `/v1/invoices/${id}/send`, {});
          return reply(200, await saveBill(env, again, { emailed: true, remindedAt: new Date().toISOString() }));
        }
        if (action === "send-now") {
          if (inv.status !== "draft") throw new Error("This invoice was already sent.");
          const { fin, emailed } = await finalizeAndSend(env, id, inv.customer_email, true);
          return reply(200, await saveBill(env, fin, { emailed }));
        }
        throw new Error("Unknown action.");
      }
      // Staff took this payment another way (cash, PayPal): cancel the invoice still out for it.
      if (url.pathname === "/invoice/close" && req.method === "POST") {
        const { code, stage, idx } = await req.json();
        if (typeof code !== "string" || !(ORDER.test(code) || CODE.test(code))) throw new Error("That code isn't valid.");
        return reply(200, { closed: await closeOthers(env, code, String(stage || ""), Number(idx ?? -1), null) });
      }
      // Every invoice Stripe has for a ticket (catches anything a missed webhook didn't record).
      if (url.pathname === "/invoices" && req.method === "GET") {
        const code = url.searchParams.get("code") || "";
        if (!(ORDER.test(code) || CODE.test(code))) throw new Error("That code isn't valid.");
        const found = await stripe(env, "GET", `/v1/invoices/search?limit=50&query=${encodeURIComponent(`metadata['code']:'${code}'`)}`);
        const rows = [];
        for (const inv of found.data || []) rows.push(await saveBill(env, inv));
        return reply(200, { invoices: rows.sort((a, b) => String(b.at).localeCompare(String(a.at))) });
      }
      return reply(404, { error: "Not found." });
    } catch (e) {
      return reply(400, { error: e.message || "Something went wrong." });
    }
  }
}

/* ---------- the page people see if they open the server in a browser ---------- */
function setupStatus(env) {
  const key = String(env.STRIPE_SECRET_KEY || ""), wh = String(env.STRIPE_WEBHOOK_SECRET || "");
  const rows = [
    // [label, ok, shown text]
    ["Stripe key", key.startsWith("rk_") , key ? (key.startsWith("rk_live_") ? "Restricted live key" : key.startsWith("rk_test_") ? "Restricted test key" : key.startsWith("sk_") ? "Full secret key: switch to a restricted key" : "Doesn't look like a Stripe key") : "Missing"],
    ["Webhook secret", wh.startsWith("whsec_"), wh ? (wh.startsWith("whsec_") ? "Set" : "Doesn't start with whsec_") : "Missing"],
    ["Database secret", !!env.FIREBASE_DB_SECRET, env.FIREBASE_DB_SECRET ? "Set" : "Missing: repairs won't mark paid on their own"],
    ["Website", true, SITE_URL(env)],
    ["Sales tax", true, autoTax(env) ? "Stripe Tax" : `${+((env.SALES_TAX_RATE !== undefined ? Number(env.SALES_TAX_RATE) : 0.07) * 100).toFixed(2)}% on parts (Indiana)`],
    ["Return shipping", true, env.STRIPE_SHIPPING_RATES ? "Stripe shipping rates" : env.SHIPPING_FLAT ? `$${Number(env.SHIPPING_FLAT).toFixed(2)} flat` : "Address only, no charge"]
  ];
  return { rows, ready: rows.slice(0, 3).every(r => r[1]) };
}
function statusPage(env, path, st) {
  const site = SITE_URL(env);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sub = path === "/" || path === "/health" ? "This is the secure payment server for Paradosis repairs. There's nothing to do here."
    : `<code>${esc(path)}</code> is used by the Paradosis website${path === "/webhook" ? " and Stripe" : ""} behind the scenes. Opening it in a browser doesn't do anything.`;
  const mark = `<svg viewBox="-52 -52 104 104" width="40" height="40" aria-hidden="true"><g fill="none" stroke="#ece7db" stroke-width="7" stroke-linecap="round"><circle r="46"/><path d="M0 -12L45.91 2.92M7.05 -9.71L35.43 29.34M11.41 -3.71L11.41 44.56M11.41 3.71L-16.96 42.76M7.05 9.71L-38.85 24.62M0 12L-45.91 -2.92M-7.05 9.71L-35.43 -29.34M-11.41 3.71L-11.41 -44.56M-11.41 -3.71L16.96 -42.76M-7.05 -9.71L38.85 -24.62"/></g></svg>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paradosis payments</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;600&display=swap">
<style>
:root{--ground:#aecbe6;--deep:#9cbcdc;--panel:#e8f1fb;--ink:#14304a;--soft:#3c5a70;--faint:#5f7b8c;--bone:#1e4d6b;--line:#8eaed4;--gold:#9a6400;--green:#2a7a50;--rose:#a8402f;color-scheme:light}
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{background:var(--ground);color:var(--ink);font:16px/1.55 'IBM Plex Sans',system-ui,sans-serif;
 background-image:linear-gradient(rgba(20,48,74,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(20,48,74,.1) 1px,transparent 1px),linear-gradient(rgba(20,48,74,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,48,74,.05) 1px,transparent 1px);
 background-size:120px 120px,120px 120px,24px 24px,24px 24px;display:grid;place-items:center;padding:40px max(16px,env(safe-area-inset-left))}
body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(45% 40% at 12% 8%,rgba(255,255,255,.4),transparent 70%),radial-gradient(40% 36% at 90% 20%,rgba(210,228,248,.45),transparent 72%),radial-gradient(45% 40% at 70% 95%,rgba(140,180,225,.25),transparent 72%)}
main{width:min(640px,100%)}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:28px}
.brand b{font:900 30px/1 'Archivo',Arial,sans-serif;letter-spacing:2px}
.meta{font:500 12px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
.sheet{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(226,237,249,.5));-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);border:1px solid rgba(20,48,74,.2);border-radius:8px;position:relative;box-shadow:0 20px 50px -28px rgba(20,48,74,.5),inset 0 1px 0 rgba(255,255,255,.7)}
.sheet::before,.sheet::after{content:"";position:absolute;width:14px;height:14px;border-color:var(--faint);border-style:solid}
.sheet::before{left:10px;top:10px;border-width:2px 0 0 2px}.sheet::after{right:10px;bottom:10px;border-width:0 2px 2px 0}
.hd{padding:28px 30px 22px;border-bottom:1px solid rgba(20,48,74,.14)}
h1{font:800 32px/1.1 'Archivo',Arial,sans-serif;margin:10px 0 10px;letter-spacing:-.5px}
p{margin:0;color:var(--soft)}code{font:500 14px 'IBM Plex Mono',monospace;color:var(--bone)}
.stamp{display:inline-block;margin-top:18px;border-radius:0;font:500 13px 'IBM Plex Mono',monospace;letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border:2px solid}
.ok{color:var(--green);border-color:var(--green)}.no{color:var(--gold);border-color:var(--gold)}
dl{margin:0;padding:6px 28px 14px}
dl div{display:grid;grid-template-columns:150px 1fr auto;gap:12px;align-items:baseline;padding:12px 0;border-bottom:1px dashed rgba(20,48,74,.16)}
dl div:last-child{border-bottom:0}dt{font:500 12px 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)}
dd{margin:0;min-width:0;overflow-wrap:anywhere}.dot{width:10px;height:10px;border-radius:50%;background:var(--green);box-shadow:0 0 0 3px rgba(159,211,176,.18)}.dot.no{background:var(--gold);box-shadow:0 0 0 3px rgba(239,207,143,.18)}
.ft{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:18px 30px;border-top:1px solid rgba(20,48,74,.14)}
a.btn{display:inline-block;background:linear-gradient(180deg,#24496b,#14304a);color:#fff;font-weight:600;text-decoration:none;padding:10px 16px;border-radius:4px;border:1px solid #0d2338;box-shadow:0 8px 18px -10px rgba(20,48,74,.7),inset 0 1px 0 rgba(255,255,255,.2)}
a.btn:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
@media(max-width:520px){dl div{grid-template-columns:1fr auto}dt{grid-column:1/-1}.hd,dl,.ft{padding-left:18px;padding-right:18px}h1{font-size:26px}}
</style></head><body><main>
<div class="brand">${mark}<b>PARADOSIS</b></div>
<section class="sheet">
 <div class="hd"><span class="meta">Payments server · Faros Technologies Inc.</span><h1>${st.ready ? "Ready to take payments." : "Almost set up."}</h1><p>${sub}</p>
 <span class="stamp ${st.ready ? "ok" : "no"}">${st.ready ? "Ready" : "Setup incomplete"}</span></div>
 <dl>${st.rows.map(([k, ok, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd><span class="dot ${ok ? "" : "no"}" aria-label="${ok ? "OK" : "Needs attention"}"></span></div>`).join("")}</dl>
 <div class="ft"><span class="meta">Secrets are never shown here</span><a class="btn" href="${esc(site)}">Go to Paradosis →</a></div>
</section></main></body></html>`;
}
