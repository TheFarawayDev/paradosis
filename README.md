# Paradosis (static site + Firebase database)

The site is one page, one stylesheet, and one script, served by GitHub Pages at https://paradosis.farostechnologiesinc.com (see `CNAME`). Data lives under `/PARADOSIS` in the fti-tools Realtime Database, so it sits alongside your other tools without touching them. No Cloud Functions and no Firebase Hosting are used.

```
index.html                    ← the whole site (pages switch by #hash)
assets/
  css/paradosis.css           ← all styles
  js/paradosis.js             ← all behavior; settings block at the top (CONFIG START … CONFIG END)
firebase/
  database.rules.json         ← merge the "PARADOSIS" block into your Realtime Database rules
server/
  stripe-worker.js            ← payments server (Cloudflare Worker); holds the Stripe secret key
CNAME                         ← custom domain for GitHub Pages
.nojekyll                     ← serve files as-is
```

## Setup (one time)

1. **Hosting:** GitHub Pages → Settings → Pages → Deploy from branch `main`, folder `/ (root)`. Add a DNS CNAME record `paradosis` → `thefarawaydev.github.io`. Then in Firebase Authentication → Settings → Authorized domains, add `paradosis.farostechnologiesinc.com`.
2. **Database rules:** open `firebase/database.rules.json` and copy the whole `"PARADOSIS": { ... }` block into your existing rules, inside `"rules"`. Keep your other tools' rules as they are. Publish from the Firebase console (Realtime Database → Rules) or run `firebase deploy --only database`.
3. **Sign-in methods:** in Authentication → Sign-in method, turn on **Anonymous** (students get a private ID automatically, no login) and **Email/Password** (for the staff account).
4. **Staff account:** in Authentication → Users → Add user, create **developer@farostechnologiesinc.com** with the staff passcode as its password. (That email is already set as `adminEmail` at the top of `assets/js/paradosis.js`. If you use a different one, change it there too.)
5. **Admin list:** copy the new user's UID (Authentication → Users). In Realtime Database → Data, add `PARADOSIS/admins/<that UID>` with the value `true` (boolean). If you skip this, the staff sign-in shows the exact path to add.
6. **Card payments with Stripe:** see [Stripe setup](#stripe-setup) below. Until the server is running, the Card tab tells the customer we'll send a Stripe invoice they can pay with any debit or credit card.
7. **PayPal checkout (optional):** paste a PayPal REST app's **Live Client ID** into `paypalClientId` to turn on PayPal checkout in the PayPal tab. Without it, the Cash App and PayPal tabs show your handle (meastwood2008@icloud.com by default; change it in Staff → Settings).

## Stripe setup

Cards (and every other method you turn on in Stripe) run through Stripe Checkout with the Payment Element, shown inside the Card tab and styled to match the site: same colors, square corners, IBM Plex type. Card and bank details go straight to Stripe and never touch this site. Anything that needs the secret key runs in a small free server, `server/stripe-worker.js` (a Cloudflare Worker). It works out what's due from the repair's posted price, never from an amount the browser sends, and it marks the repair paid when Stripe confirms the payment.

The publishable key (`pk_live_…`) is already in the settings block at the top of `assets/js/paradosis.js`. It's public by design. The secret key is not, and it never goes in this repo.

1. **Restricted key:** Stripe Dashboard → Developers → API keys → **Create restricted key**. Give it **Write** for Checkout Sessions, Customers, and Invoices, and nothing else. Copy the `rk_live_…` key.
2. **Server:** dash.cloudflare.com → Workers & Pages → Create → Worker → paste `server/stripe-worker.js` → Deploy. In the worker's Settings → Variables and Secrets add:
   - Secrets (encrypted): `STRIPE_SECRET_KEY` (the `rk_live_…` key), `STRIPE_WEBHOOK_SECRET` (step 3), `FIREBASE_DB_SECRET` (Firebase → Project settings → Service accounts → Database secrets)
   - Variables: `FIREBASE_DB` = `https://fti-tools-default-rtdb.firebaseio.com`, `FIREBASE_API_KEY` = the `apiKey` from the settings block, `SITE_URL` and `ALLOWED_ORIGIN` = `https://paradosis.farostechnologiesinc.com`
3. **Webhook:** Stripe Dashboard → Developers → Webhooks (Workbench) → Add destination → URL `https://<your-worker>.workers.dev/webhook`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `invoice.paid`. Copy its signing secret (`whsec_…`) into `STRIPE_WEBHOOK_SECRET`. This is what marks repairs paid, so don't skip it.
4. **Site:** put the worker's URL in `stripe.endpoint` in the settings block at the top of `assets/js/paradosis.js`.
5. **Payment methods:** Stripe Dashboard → Settings → Payment methods. Turn on what you want students to see: cards, Apple Pay, Google Pay, Link, Cash App Pay, Amazon Pay, Klarna, Affirm, Afterpay, and US bank account all work with this setup (the site never lists them by hand, so Stripe shows whichever fit the customer and amount). For Apple Pay and Google Pay, also add `paradosis.farostechnologiesinc.com` under Settings → Payment method domains.
6. **Test** with a sandbox first: make a sandbox in the Dashboard, use its `pk_test_…` / `rk_test_…` keys and webhook secret, and pay with `4242 4242 4242 4242`, any future date, any CVC. Then switch everything back to live.

**Mailed repairs:** when a mailed repair's balance is paid, Checkout asks for the return address and adds return shipping. Set one of these on the worker:
- `STRIPE_SHIPPING_RATES` = one or more shipping rate IDs (`shr_…`, comma-separated) made in Dashboard → Product catalog → Shipping rates. The first is preselected. This is the easiest to change later.
- or `SHIPPING_FLAT` = a flat price in dollars, like `12.50`.

With neither set, Checkout still collects the address but charges no shipping. The address lands in the repair's notes on the Staff page, and card invoices for mailed repairs include the same shipping charge.

**Invoices:** on the Staff work board, any repair with money due has a **Card invoice** button. It creates a Stripe invoice for what's due, emails it if the customer gave an email, and copies the pay link so you can text it if they gave a phone number. Paying it marks the repair paid automatically.

**Sales tax (Stripe Tax):** it's off until you set it up, because Stripe only collects tax where you've added a registration:
1. Dashboard → Tax → Settings: set your head office address (Fort Wayne, Indiana) and default tax behavior. Choose **exclusive** if tax should be added on top of "part + $40", or **inclusive** if the prices already include it.
2. Dashboard → Tax → Registrations: add Indiana (and any other state where you're required to collect).
3. Pick tax codes for parts and for labor from Stripe's tax code list (Dashboard → Tax, or docs.stripe.com/tax/tax-codes) and set `STRIPE_TAX_CODE_PART` and `STRIPE_TAX_CODE_FEE` on the worker. Ask a tax advisor which codes fit: in many states parts and separately listed labor are taxed differently.
4. Set `STRIPE_AUTOMATIC_TAX` = `true` on the worker. Checkout and invoices then add the right tax.

Each card payment saves a record under `PARADOSIS/payments/<student>/<stripe id>` and shows in Staff.

## Back office security (3 layers)

1. **Passcode:** checked against a salted PBKDF2-SHA256 hash (210,000 rounds). The passcode itself is not in any file. Five wrong tries lock the form for 5 minutes, then longer.
2. **Staff account:** the same passcode signs in to the Firebase staff account. Firebase rate-limits failed sign-ins on its side. The session ends when the tab closes, and the office locks after 15 minutes without activity.
3. **Database rules:** only UIDs listed under `PARADOSIS/admins` can read orders, repairs, and payments, change settings, or delete anything. Getting past the page does nothing without this.

Students can only read and write their own order and repair. They can't mark an order paid, change a price you quoted, or see anyone else's data.

## Payments

- **Pay online:** students pick Card, Cash App, or PayPal. Cards run through Stripe (see above) and mark the repair paid on their own; PayPal checkout runs through PayPal once a Client ID is set. Both save a record under `PARADOSIS/payments/<student>/<id>` that shows in Staff. For PayPal, check the amount in PayPal, then mark it paid. Cash App payments arrive in your Cash App; mark them paid by hand.
- **Cash at hand-off:** for the Commons and locker drops.
- Mailed orders must be paid online before they ship.

## Changing the passcode

The hash in `assets/js/paradosis.js` (`const PASS = ...`) has to match the staff account password. To change the passcode, change the Firebase password and generate a new hash.

## Repair quotes

In Staff → Repairs, press **+ Build quote** on a repair. Each line is an **Item** (a part) or a **Fee** (labor, diagnostic, rush). Name it, enter the amount, and use **+ Add a line** for more. The total adds itself up. **Send price to student** posts the itemized price: the student sees it with **Approve** and **Decline** buttons in their banner and on the Track page, and both update live. The database rules stop students from changing any line or the total.

## Repair payments and the hold rule

- **Down payment = the fees.** When a student approves a price, the Fee lines are due before work starts. Their banner and Track page show a Pay button (card, Cash App, PayPal), or they can pay cash in person.
- **Balance = the items.** When you set the repair to *Ready for pickup*, the Item lines are due. The Track page shows "Held for payment" until it's paid.
- When a student pays, check it arrived (PayPal, Cash App, or cash), then press **Mark paid** under the quote in Staff → Repairs. The student's Track page updates right away.
- Setting a repair to *On the bench* before the down payment, or *Returned* with money still owed, asks you to confirm first.

## Policies and agreements

The Policies page (`#repair-agreement`, `#terms`, `#privacy`) holds the Repair Agreement, Terms of Sale, and Privacy Policy, revision 2026-11-30. The repair form requires agreeing, a parent/guardian confirmation for under-18s, and a typed signature; checkout requires agreeing to the Terms and Privacy Policy. The version, signature, and time are saved with each order and repair (`agreed`). If you change a policy, update its revision date in `index.html` and `POLICY_VERSION` in `paradosis.js`.

These documents are a plain-language starting point, not legal advice. Have a parent, a business teacher, or a lawyer read them before you rely on them, especially the hold and abandoned-device terms (section 3 of the Repair Agreement).

## Laptop shop (hidden)

The site opens as a repair desk. The laptop shop, cart, and laptop FAQs only appear when the address carries `?shop=true`, for example `https://paradosis.farostechnologiesinc.com/?shop=true`. Nothing is remembered, so every link to the laptops needs it. Orders still show in Staff → Orders either way.

## Back desk

- **Work board** (Staff → Repairs): every open repair sits in the lane for what has to happen next (needs a price, waiting on student, down payment due, ready to start, on the bench, hold or hand back), oldest first, with one button for that step. Cards turn amber at 5 days and red at 7.
- **Quotes** start with a blank part line and the $40 base fee. Buttons add another part at cost, the base fee, or major rebuild labor.
- **Notes**: an intake checklist (powers on, cracked, liquid, unlock given, charger, backed up) and a dated notes log on each repair. Only staff can read or change these; the database rules block students from writing them.
