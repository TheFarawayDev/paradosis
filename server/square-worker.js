/* Paradosis card payments: a tiny Cloudflare Worker that charges a Square card token.
 *
 * Why a server: Square needs the secret access token to take a payment, and that token
 * must never sit in the website's files. The site's card form (Square's own iframe) turns
 * the card into a one-time token; this worker charges it.
 *
 * It never trusts the amount the browser sends. It reads the repair from the public
 * tracking record and charges what's actually due:
 *   deposit = the fee lines (once the price is approved)
 *   balance = the item lines (once the repair is ready)
 * and refuses if the lines don't add up to the price staff posted.
 *
 * Secrets and settings (Cloudflare → Workers → this worker → Settings → Variables):
 *   SQUARE_ACCESS_TOKEN  (secret)  from Square Developer Console → your app → Credentials
 *   SQUARE_LOCATION_ID              from Square Developer Console → Locations
 *   SQUARE_ENV                      "production" or "sandbox"
 *   FIREBASE_DB                     https://fti-tools-default-rtdb.firebaseio.com
 *   ALLOWED_ORIGIN                  https://paradosis.farostechnologiesinc.com
 */
const CODE = /^RX-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const cents = n => Math.round(Number(n || 0) * 100);
const lines = v => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [])
  .filter(l => l && typeof l === "object")
  .map(l => ({ kind: l.kind === "fee" ? "fee" : "part", amount: Math.max(0, Number(l.amount) || 0) }));

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return reply(405, { ok: false, error: "Use POST." });
    if (allowed.length && !allowed.includes(origin)) return reply(403, { ok: false, error: "Not allowed from this site." });

    let body;
    try { body = await req.json(); } catch { return reply(400, { ok: false, error: "Bad request." }); }
    const { token, code, stage } = body || {};
    if (typeof token !== "string" || token.length < 10 || token.length > 2000) return reply(400, { ok: false, error: "Missing card token." });
    if (typeof code !== "string" || !CODE.test(code)) return reply(400, { ok: false, error: "That repair code isn't valid." });
    if (stage !== "deposit" && stage !== "balance") return reply(400, { ok: false, error: "Unknown payment step." });

    // What's actually due, from the tracking record staff keep up to date
    const tr = await fetch(`${env.FIREBASE_DB}/PARADOSIS/track/${code}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
    if (!tr || tr.kind !== "repair") return reply(404, { ok: false, error: "We couldn't find that repair." });
    const ls = lines(tr.lines);
    const fees = ls.filter(l => l.kind === "fee").reduce((a, l) => a + cents(l.amount), 0);
    const items = ls.filter(l => l.kind === "part").reduce((a, l) => a + cents(l.amount), 0);
    const posted = cents(String(tr.quote || "").replace(/[^0-9.]/g, ""));
    if (!ls.length || posted !== fees + items) return reply(409, { ok: false, error: "The price changed. Refresh the page and try again." });

    let amount = 0;
    if (stage === "deposit") {
      if (!["approved", "repairing", "ready"].includes(tr.status) || tr.depositPaid) return reply(409, { ok: false, error: "The down payment isn't due right now." });
      amount = fees;
    } else {
      if (tr.status !== "ready" || tr.balancePaid || !tr.depositPaid) return reply(409, { ok: false, error: "The balance isn't due yet." });
      amount = items;
    }
    if (amount <= 0) return reply(409, { ok: false, error: "Nothing is due for this step." });

    const host = env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
    const sq = await fetch(`${host}/v2/payments`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.SQUARE_ACCESS_TOKEN}`, "Content-Type": "application/json", "Square-Version": "2024-10-17" },
      body: JSON.stringify({
        source_id: token,
        idempotency_key: crypto.randomUUID(),
        amount_money: { amount, currency: "USD" },
        location_id: env.SQUARE_LOCATION_ID,
        reference_id: code,
        note: `Paradosis ${code} ${stage === "deposit" ? "down payment" : "balance"}`
      })
    }).then(r => r.json()).catch(() => null);

    const p = sq && sq.payment;
    if (!p || !["COMPLETED", "APPROVED"].includes(p.status)) {
      const why = sq && sq.errors && sq.errors[0] ? sq.errors[0].detail || sq.errors[0].code : "";
      return reply(402, { ok: false, error: why ? `The card was declined: ${why}` : "The payment didn't go through. Your card wasn't charged." });
    }
    return reply(200, { ok: true, id: p.id, status: p.status, amount: amount / 100, receiptUrl: p.receipt_url || "" });
  }
};
