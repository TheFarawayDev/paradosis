#!/usr/bin/env bash
# One-time setup for Paradosis payments. Run from the repo:  bash server/setup.sh
# Claude Code can run this for you on your computer. You only sign in when a browser opens
# and paste two secrets when asked (they're hidden as you type and never saved in the repo).
set -euo pipefail
cd "$(dirname "$0")"
WR="npx --yes wrangler@4"
say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing $1. Install it first: $2"; exit 1; }; }
need node "https://nodejs.org (version 18 or newer)"
need stripe "npm install -g @stripe/cli"

say "1/6  Sign in to Cloudflare (a browser window opens)"
$WR whoami >/dev/null 2>&1 || $WR login

say "2/6  Deploy the payments server"
OUT=$($WR deploy 2>&1 | tee /dev/stderr)
URL=$(printf '%s' "$OUT" | grep -Eo 'https://[A-Za-z0-9.-]+\.workers\.dev' | tail -1 || true)
[ -n "$URL" ] || { read -r -p "Paste the worker URL Cloudflare printed above: " URL; }
echo "Server: $URL"

say "3/6  Secrets (what you paste is hidden and stored encrypted in Cloudflare)"
echo "Paste your Stripe RESTRICTED key (rk_live_...). Make it in Stripe → Developers → API keys →"
echo "Create restricted key, with Write on Checkout Sessions, Customers, and Invoices."
$WR secret put STRIPE_SECRET_KEY
echo "Paste your Firebase database secret (Firebase → Project settings → Service accounts → Database secrets)."
$WR secret put FIREBASE_DB_SECRET

say "4/6  Stripe webhook (marks repairs paid)"
stripe whoami >/dev/null 2>&1 || stripe login
WH=$(stripe webhook_endpoints create --live --url "$URL/webhook" \
  -d "enabled_events[]=checkout.session.completed" \
  -d "enabled_events[]=checkout.session.async_payment_succeeded" \
  -d "enabled_events[]=checkout.session.async_payment_failed" \
  -d "enabled_events[]=invoice.paid" 2>/dev/null || true)
SECRET=$(printf '%s' "$WH" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).secret||"")}catch(e){}})')
if [ -n "$SECRET" ]; then
  printf '%s' "$SECRET" | $WR secret put STRIPE_WEBHOOK_SECRET >/dev/null && echo "Webhook added and its secret saved."
else
  echo "Couldn't add it from here. In Stripe → Developers → Webhooks, add $URL/webhook with events"
  echo "checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, invoice.paid,"
  echo "then paste its signing secret (whsec_...):"
  $WR secret put STRIPE_WEBHOOK_SECRET
fi

say "5/6  Point the website at the server"
sed -i.bak "s#endpoint: \"[^\"]*\"#endpoint: \"$URL\"#" ../assets/js/paradosis.js && rm -f ../assets/js/paradosis.js.bak
grep -n "endpoint:" ../assets/js/paradosis.js
echo "Commit and push assets/js/paradosis.js to put it live."

say "6/6  Optional settings"
read -r -p "Return shipping price for mailed repairs, in dollars (blank to skip): " SHIP
if [ -n "$SHIP" ]; then sed -i.bak "s#^SHIPPING_FLAT = \"[^\"]*\"#SHIPPING_FLAT = \"$SHIP\"#" wrangler.toml && rm -f wrangler.toml.bak; fi
read -r -p "Have you registered with Indiana (Registered Retail Merchant Certificate) and want Stripe Tax on? [y/N] " TAX
if [[ "$TAX" =~ ^[Yy]$ ]]; then
  read -r -p "Head office street address: " ST; read -r -p "ZIP: " ZIP
  stripe tax settings update --live -d "head_office[address][line1]=$ST" -d "head_office[address][city]=Fort Wayne" \
    -d "head_office[address][state]=IN" -d "head_office[address][postal_code]=$ZIP" -d "head_office[address][country]=US" \
    -d "defaults[tax_behavior]=exclusive" >/dev/null && echo "Tax settings saved."
  stripe tax registrations create --live -d country=US -d "country_options[us][state]=IN" \
    -d "country_options[us][type]=state_sales_tax" -d active_from=now >/dev/null && echo "Indiana registration added in Stripe."
  sed -i.bak 's#^STRIPE_AUTOMATIC_TAX = "[^"]*"#STRIPE_AUTOMATIC_TAX = "true"#' wrangler.toml && rm -f wrangler.toml.bak
fi
$WR deploy >/dev/null && echo "Server updated."

say "Done. Last steps in the Stripe Dashboard:"
echo " - Settings → Payment methods: turn on the methods you want (Apple Pay, Google Pay, Link, Cash App Pay, Klarna…)."
echo " - Settings → Payment method domains: add paradosis.farostechnologiesinc.com (for Apple Pay and Google Pay)."
