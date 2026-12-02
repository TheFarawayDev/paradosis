/* Paradosis payments server: a small Cloudflare Worker for Stripe.
 *
 * The website is static (GitHub Pages), so anything that needs a secret runs here:
 *   POST /checkout        create a Checkout Session (Elements) for what a repair owes now
 *   GET  /session-status  tell the return page whether a Checkout Session was paid
 *   POST /invoice         (staff only) create and send a Stripe invoice for a repair
 *   POST /webhook         Stripe events: mark the repair paid in Firebase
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
 * Mailed repairs: when the balance is paid (that's when we mail it back), Checkout asks for
 * the return address and adds return shipping. The address is saved to the repair's notes.
 */
const STRIPE_VERSION = "2026-11-18.endive";
const INTEGRATION_ID = "paradosis-repair-desk-kqzvtrmw";
const CODE = /^RX-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const cents = n => Math.round(Number(n || 0) * 100);
const asLines = v => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : [])
  .filter(l => l && typeof l === "object")
  .map(l => ({ kind: l.kind === "fee" ? "fee" : "part", name: String(l.name || (l.kind === "fee" ? "Fee" : "Part")).slice(0, 120), amount: cents(l.amount) }))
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
const DB_URL = env => (env.FIREBASE_DB || "https://fti-tools-default-rtdb.firebaseio.com").replace(/\/+$/, "");
const db = (env, path, init) => fetch(`${DB_URL(env)}/PARADOSIS/${path}.json${env.FIREBASE_DB_SECRET ? `?auth=${encodeURIComponent(env.FIREBASE_DB_SECRET)}` : ""}`, init)
  .then(r => r.ok ? r.json() : null).catch(() => null);

/* What a repair owes right now, from its tracking record */
async function due(env, code, stage) {
  if (typeof code !== "string" || !CODE.test(code)) throw new Error("That repair code isn't valid.");
  const tr = await db(env, `track/${code}`);
  if (!tr || tr.kind !== "repair") throw new Error("We couldn't find that repair.");
  const ls = asLines(tr.lines);
  const sum = k => ls.filter(l => !k || l.kind === k).reduce((a, l) => a + l.amount, 0);
  const posted = cents(String(tr.quote || "").replace(/[^0-9.]/g, ""));
  if (!ls.length || posted !== sum()) throw new Error("The price changed. Refresh the page and try again.");
  const live = ["approved", "repairing", "ready"].includes(tr.status);
  if (stage === "deposit") {
    if (!live || tr.depositPaid) throw new Error("The down payment isn't due right now.");
    return { tr, lines: ls.filter(l => l.kind === "fee"), label: "down payment" };
  }
  if (stage === "balance") {
    if (tr.status !== "ready" || tr.balancePaid || !tr.depositPaid) throw new Error("The balance isn't due yet.");
    return { tr, lines: ls.filter(l => l.kind === "part"), label: "balance" };
  }
  if (stage === "full") {
    if (!live || (tr.depositPaid && tr.balancePaid)) throw new Error("Nothing is due on this repair.");
    return { tr, lines: ls.filter(l => (l.kind === "fee" && !tr.depositPaid) || (l.kind === "part" && !tr.balancePaid)), label: "repair" };
  }
  throw new Error("Unknown payment step.");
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
  : kind === "fee" ? (env.STRIPE_TAX_CODE_FEE || "txcd_20080005") : (env.STRIPE_TAX_CODE_PART || "txcd_99999999");
/* Without Stripe Tax, add the state sales tax on the parts as its own line (matches the site's price). */
function withTax(env, lines) {
  if (autoTax(env)) return lines;
  const parts = lines.filter(l => l.kind === "part").reduce((a, l) => a + l.amount, 0);
  const rate = env.SALES_TAX_RATE !== undefined ? Number(env.SALES_TAX_RATE) : 0.07;
  const tax = Math.round(parts * rate);
  return tax > 0 ? lines.concat([{ kind: "tax", name: `Indiana sales tax (${+(rate * 100).toFixed(2)}% on parts)`, amount: tax }]) : lines;
}

/* Mark a repair paid (from a verified Stripe event). Needs FIREBASE_DB_SECRET. */
async function markPaid(env, code, stage, amount, ref) {
  if (!CODE.test(code || "") || !env.FIREBASE_DB_SECRET) return;
  const tr = await db(env, `track/${code}`);
  if (!tr) return;
  const now = new Date().toISOString(), flags = {};
  if (stage === "deposit" || stage === "full") flags.depositPaid = true;
  if (stage === "balance" || stage === "full") flags.balancePaid = true;
  const send = (method, b) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  await db(env, `track/${code}`, send("PATCH", { ...flags, updatedAt: now }));
  if (tr.uid) {
    await db(env, `repairs/${tr.uid}`, send("PATCH", flags));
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
  const list = [env.ALLOWED_ORIGIN, env.SITE_URL, SITE].join(",").split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);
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
      if ((ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") && o.payment_status !== "unpaid") {
        await markPaid(env, md.code, md.stage, (o.amount_total || 0) / 100, o.id);
        const sd = (o.collected_information && o.collected_information.shipping_details) || o.shipping_details;
        if (sd && sd.address) await noteAddress(env, md.code, sd, (o.shipping_cost && o.shipping_cost.amount_total) || 0);
      } else if (ev.type === "invoice.paid") {
        await markPaid(env, md.code, md.stage, (o.amount_paid || 0) / 100, o.id);
      }
      return new Response("ok");
    }

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    // Opening the server in a browser shows a setup check: only yes/no for each setting, never the values.
    if (req.method === "GET" && ["/", "/health", "/checkout", "/invoice", "/webhook"].includes(url.pathname)) {
      const key = String(env.STRIPE_SECRET_KEY || "");
      return reply(200, {
        service: "Paradosis payments",
        note: url.pathname === "/" || url.pathname === "/health" ? "Setup check." : `${url.pathname} only accepts POST requests from the website or Stripe. Opening it in a browser won't do anything.`,
        ready: !!(key && env.STRIPE_WEBHOOK_SECRET && env.FIREBASE_DB_SECRET),
        checks: {
          STRIPE_SECRET_KEY: key ? (key.startsWith("rk_live_") ? "set (restricted, live)" : key.startsWith("rk_test_") ? "set (restricted, test)" : key.startsWith("sk_") ? "set (full secret key: use a restricted key instead)" : "set, but doesn't look like a Stripe key") : "missing",
          STRIPE_WEBHOOK_SECRET: env.STRIPE_WEBHOOK_SECRET ? (String(env.STRIPE_WEBHOOK_SECRET).startsWith("whsec_") ? "set" : "set, but doesn't start with whsec_") : "missing",
          FIREBASE_DB_SECRET: env.FIREBASE_DB_SECRET ? "set" : "missing (repairs won't be marked paid automatically)",
          FIREBASE_DB: DB_URL(env),
          FIREBASE_API_KEY: env.FIREBASE_API_KEY ? "set" : "default (site's public key)",
          SITE_URL: env.SITE_URL || `${SITE} (default)`,
          allowedSites: originsFor(env),
          tax: autoTax(env) ? "Stripe Tax" : `flat ${env.SALES_TAX_RATE !== undefined ? env.SALES_TAX_RATE : 0.07} on parts`,
          returnShipping: env.STRIPE_SHIPPING_RATES ? "shipping rates" : env.SHIPPING_FLAT ? `flat $${env.SHIPPING_FLAT}` : "address only, no charge"
        }
      });
    }
    if (allowed.length && origin && !allowed.includes(origin)) return reply(403, { error: "Not allowed from this site." });

    try {
      if (url.pathname === "/checkout" && req.method === "POST") {
        const { code, stage } = await req.json();
        if (stage !== "deposit" && stage !== "balance") throw new Error("Unknown payment step.");
        const d = await due(env, code, stage);
        const ship = stage === "balance" && (await isMailed(env, d.tr));
        const rep = d.tr.uid ? await db(env, `repairs/${d.tr.uid}`) : null;
        const email = rep && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(rep.contact || "").trim()) ? String(rep.contact).trim() : undefined;
        const s = await stripe(env, "POST", "/v1/checkout/sessions", {
          mode: "payment", ui_mode: "elements", customer_email: email,
          return_url: `${(env.SITE_URL || SITE).replace(/\/+$/, "")}/?checkout={CHECKOUT_SESSION_ID}#track`,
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
      if (url.pathname === "/invoice" && req.method === "POST") {
        if (!(await isStaff(env, req))) return reply(401, { error: "Staff sign-in required." });
        const { code, stage, email, name } = await req.json();
        const d = await due(env, code, stage);
        const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "") ? email.trim() : "";
        let cust = mail ? (await stripe(env, "GET", `/v1/customers?limit=1&email=${encodeURIComponent(mail)}`)).data[0] : null;
        if (!cust) cust = await stripe(env, "POST", "/v1/customers", { email: mail || undefined, name: String(name || "").slice(0, 80) || undefined, metadata: { source: "paradosis" } });
        const shipOpt = stage !== "deposit" && (await isMailed(env, d.tr)) ? shippingOptions(env)[0] : null;
        const inv = await stripe(env, "POST", "/v1/invoices", {
          customer: cust.id, collection_method: "send_invoice", days_until_due: 3, pending_invoice_items_behavior: "exclude",
          description: `Paradosis repair ${code}`, automatic_tax: autoTax(env) ? { enabled: "true" } : undefined, metadata: { code, stage },
          shipping_cost: shipOpt || undefined
        });
        for (const l of withTax(env, d.lines)) await stripe(env, "POST", "/v1/invoiceitems", { customer: cust.id, invoice: inv.id, currency: "usd", amount: l.amount,
          description: l.name, tax_code: taxCode(env, l.kind), tax_behavior: autoTax(env) ? "exclusive" : undefined });
        let fin = await stripe(env, "POST", `/v1/invoices/${inv.id}/finalize`, {});
        if (mail) fin = await stripe(env, "POST", `/v1/invoices/${inv.id}/send`, {});
        return reply(200, { id: fin.id, url: fin.hosted_invoice_url, emailed: !!mail, amount: (fin.amount_due || 0) / 100 });
      }
      return reply(404, { error: "Not found." });
    } catch (e) {
      return reply(400, { error: e.message || "Something went wrong." });
    }
  }
}
