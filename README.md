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
  wrangler.toml               ← its settings (no secrets)
  setup.sh                    ← one-time setup script (Claude Code can run it)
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

**Fastest way:** open this repo in Claude Code on your computer and ask it to run `bash server/setup.sh`. The script deploys the payments server, saves your secrets in Cloudflare, adds the Stripe webhook, points the site at the server, and can turn on Stripe Tax. You sign in when a browser opens and paste two secrets when asked (they're hidden and never saved in the repo). The manual steps below are what the script does.


Cards (and every other method you turn on in Stripe) run through Stripe Checkout with the Payment Element, shown inside the Card tab and styled to match the site: same colors, square corners, IBM Plex type. Card and bank details go straight to Stripe and never touch this site. Anything that needs the secret key runs in a small free server, `server/stripe-worker.js` (a Cloudflare Worker). It works out what's due from the repair's posted price, never from an amount the browser sends, and it marks the repair paid when Stripe confirms the payment.

The publishable key (`pk_live_…`) is already in the settings block at the top of `assets/js/paradosis.js`. It's public by design. The secret key is not, and it never goes in this repo.

1. **Restricted key:** Stripe Dashboard → Developers → API keys → **Create restricted key**. Give it **Write** for Checkout Sessions, Customers, and Invoices, and nothing else. Copy the `rk_live_…` key.
2. **Server:** dash.cloudflare.com → Workers & Pages → Create → Worker → paste `server/stripe-worker.js` → Deploy. In the worker's Settings → Variables and Secrets add:
   - Secrets (encrypted): `STRIPE_SECRET_KEY` (the `rk_live_…` key), `STRIPE_WEBHOOK_SECRET` (step 3), `FIREBASE_DB_SECRET` (Firebase → Project settings → Service accounts → Database secrets)
   - Variables: `FIREBASE_DB` = `https://fti-tools-default-rtdb.firebaseio.com`, `FIREBASE_API_KEY` = the `apiKey` from the settings block, `SITE_URL` and `ALLOWED_ORIGIN` = `https://paradosis.farostechnologiesinc.com`
3. **Webhook:** Stripe Dashboard → Developers → Webhooks (Workbench) → Add destination → URL `https://<your-worker>.workers.dev/webhook`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, and for invoices `invoice.finalized`, `invoice.sent`, `invoice.paid`, `invoice.overdue`, `invoice.voided`, `invoice.deleted`, `invoice.marked_uncollectible`, `invoice.finalization_failed`, `invoice.updated`. Copy its signing secret (`whsec_…`) into `STRIPE_WEBHOOK_SECRET`. This is what marks repairs paid, so don't skip it.
4. **Site:** put the worker's URL in `stripe.endpoint` in the settings block at the top of `assets/js/paradosis.js`.
5. **Payment methods:** Stripe Dashboard → Settings → Payment methods. Turn on what you want students to see: cards, Apple Pay, Google Pay, Link, Cash App Pay, Amazon Pay, Klarna, Affirm, Afterpay, and US bank account all work with this setup (the site never lists them by hand, so Stripe shows whichever fit the customer and amount). For Apple Pay and Google Pay, also add `paradosis.farostechnologiesinc.com` under Settings → Payment method domains.
6. **Test** with a sandbox first: make a sandbox in the Dashboard, use its `pk_test_…` / `rk_test_…` keys and webhook secret, and pay with `4242 4242 4242 4242`, any future date, any CVC. Then switch everything back to live.

**Mailed repairs:** when a mailed repair's balance is paid, Checkout asks for the return address and adds return shipping. Set one of these on the worker:
- `STRIPE_SHIPPING_RATES` = one or more shipping rate IDs (`shr_…`, comma-separated) made in Dashboard → Product catalog → Shipping rates. The first is preselected. This is the easiest to change later.
- or `SHIPPING_FLAT` = a flat price in dollars, like `12.50`.

With neither set, Checkout still collects the address but charges no shipping. The address lands in the repair's notes on the Staff page, and card invoices for mailed repairs include the same shipping charge.

**Invoices:** any repair or order with money due has a **Card invoice** button. It makes a Stripe invoice for what's due on Stripe's [hosted invoice page](https://docs.stripe.com/invoicing/hosted-invoice-page), where they can pay, download the PDF, and get a receipt. Paying it marks the repair or order paid automatically.
- **Send now or schedule:** send it now (emailed, or just a link to text), or pick a date and Stripe emails it that morning at 8 AM Fort Wayne time. Choose when it's due (1, 3, 7, or 14 days after it's sent) and add an optional note that shows on the invoice.
- **Payment plans:** the plan box has **Schedule invoices**. It makes one invoice per unpaid payment, each emailed a few days before its due date (you pick how many), and due on the plan date. Anything due sooner goes out right away.
- **Dressed for the student:** every invoice shows the ticket or order code, the device or laptop, which payment it is, and a tracking link, with the 30-day guarantee and contact info in the footer and a US Letter PDF.
- **History:** the badge in the Payment column (or the plan box) opens every invoice for that ticket: open it, download the PDF, copy the link, **Email again**, **Send now** for a scheduled one, or **Cancel/Void**. **Refresh from Stripe** pulls in anything a missed webhook didn't record.
- **No double charges:** while an invoice is out for a payment, the Track page shows **Pay invoice** instead of the card form, and the server refuses a second checkout for it. If the payment comes in another way (on the site, or you tap **Mark paid** for cash), the invoice still out for it is cancelled or voided for you.
- **Track page:** students see each plan payment's invoice ("Invoice emails Dec 15", or "Invoice sent · Pay"), plus an **Invoices and receipts** list.
- Invoices are recorded under `PARADOSIS/billing/<code>`, written only by the payments server and staff. Publish `firebase/database.rules.json` after updating so the site can read it.
- **Stripe settings for this:** Settings → Billing → Subscriptions and emails → turn on **Send finalized invoices to customers** (scheduled invoices only email when this is on, and only in live mode), and set reminder emails before and after the due date there. Settings → Billing → Invoice: check **Include a link to a payment page in the invoice email**, and pick the payment methods invoices allow. Settings → Branding: logo, icon, and brand color (the site's navy is `#14304a`).

**Sales tax:** Indiana charges 7% sales tax on the parts you sell. Repair labor and service fees that are listed separately aren't taxed (Sales Tax Information Bulletin #60), and USPS postage listed separately isn't taxed (Bulletin #92). The site already does this everywhere: price breakdowns, the balance due, and the Cash App, PayPal, and cash amounts all include 7% on the items, and the agreement says so. Card payments match it: the worker adds the same tax line on the parts. Once you're registered (see the legal checklist), you can switch card payments to Stripe Tax, which works out the tax itself and gives you filing reports:
1. Dashboard → Tax → Settings: head office address (Fort Wayne, Indiana), default tax behavior **exclusive** (tax added on top, which is how the site shows it).
2. Dashboard → Tax → Registrations: add Indiana.
3. On the worker set `STRIPE_AUTOMATIC_TAX` = `true`. The worker's default tax codes are `txcd_99999999` (General - Tangible Goods) for parts and `txcd_20080005` (Repair of Tangible Personal Property, labor only) for fees, from [Stripe's tax code list](https://docs.stripe.com/tax/tax-codes). Override them with `STRIPE_TAX_CODE_PART` / `STRIPE_TAX_CODE_FEE` if your tax advisor says so.

Each card payment saves a record under `PARADOSIS/payments/<student>/<stripe id>` and shows in Staff.

## Legal checklist

Not legal advice. Check with a parent, a business teacher, or an accountant, and with the Indiana Department of Revenue when unsure.

- **Indiana retail merchant registration:** before you sell parts (or laptops), register for a Registered Retail Merchant Certificate through [INBiz](https://inbiz.in.gov/). It lets you collect the 7% sales tax, which you then file and pay through INTIME. Display the certificate where you do business.
- **Collect the tax:** 7% on parts (and laptops); not on separately listed labor or USPS postage. The site and the payment server already do this. Keep your records (the Staff page and Stripe both keep them).
- **Stripe account owner:** Stripe requires anyone under 18 to have a parent or legal guardian take over as the account owner before it can accept payments. Set the account up under Faros Technologies Inc. with an adult as the representative if you're under 18.
- **Agreements:** the Repair Agreement and Terms of Sale (revision 2026-12-01) state the tax. Customers agree to them when they book.
- **Laptop shop:** checkout adds 7% Indiana sales tax on the laptops, add-ons, and protection plan. "Setup and transfer" is a separately listed service, so it isn't taxed (ask your tax advisor if you're unsure). A promo code comes off before tax. Online payments for laptop orders use the same Stripe checkout as repairs.
- **Payment plans:** customers choose "Pay over time" on the Track page to split $50 or more into 2 to 4 payments, two weeks apart, with no interest, fees, or late fees. They sign the Payment Plan Agreement (PD-04), and a parent or guardian co-signs if they're under 18. The request shows on the Staff page; "Set up plan" makes the schedule. Each payment is paid on the Track page (Stripe) or marked paid for cash. Keeping plans at 4 or fewer payments with no finance charge keeps them outside federal Truth in Lending and Indiana's consumer-credit code (ask your advisor if you change that). Publish the updated `firebase/database.rules.json` (adds `planreq` and staff-only `plan`).
- **Card invoices (staff):** on the Staff page, "Card invoice" on an unpaid laptop order or a repair with money due opens a panel. Type or fix the customer's email and Stripe emails the invoice, or leave it blank to get a payment link to text them. Paying it marks the order or repair paid on its own.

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

The Policies page (`#repair-agreement`, `#terms`, `#privacy`) holds the Repair Agreement, Terms of Sale, and Privacy Policy (revision 2026-12-02: Indiana sales tax, and payments through Stripe). The repair form requires agreeing, a parent/guardian confirmation for under-18s, and a typed signature; checkout requires agreeing to the Terms and Privacy Policy. The version, signature, and time are saved with each order and repair (`agreed`). If you change a policy, update its revision date in `index.html` and `POLICY_VERSION` in `paradosis.js`.

These documents are a plain-language starting point, not legal advice. Have a parent, a business teacher, or a lawyer read them before you rely on them, especially the hold and abandoned-device terms (section 3 of the Repair Agreement).

## Updating the live site

Push to `main` and GitHub Pages republishes in about a minute. Visitors can still see the old version for up to 10 minutes because of caching (GitHub's, and Cloudflare's since the domain runs through Cloudflare). To see it right away, hard-refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac), or purge it in Cloudflare → Caching → Configuration → Purge Everything. When you change the CSS or JS, bump the `?v=` number on their two links in `index.html` so browsers fetch the new files.

## Laptop shop (hidden)

The site opens as a repair desk. The laptop shop, cart, and laptop FAQs only appear when the address carries `?shop=true`, for example `https://paradosis.farostechnologiesinc.com/?shop=true`. Nothing is remembered, so every link to the laptops needs it. Orders still show in Staff → Orders either way.

## Back desk

- **Work board** (Staff → Repairs): every open repair sits in the lane for what has to happen next (needs a price, waiting on student, down payment due, ready to start, on the bench, hold or hand back), oldest first, with one button for that step. Cards turn amber at 5 days and red at 7.
- **Quotes** start with a blank part line and the $50 base fee. The **Labor** buttons swap it for hard ($60) or major ($70) labor; there's only ever one labor line. Other buttons add a part at cost, another fee, or a discount. Change the three labor prices in Settings → Repair labor, and every price on the site follows.
- **What needs fixing, and which parts:** students pick every problem (checkboxes), and each one that takes a part gets its own card of questions. Screens: glass only or glass and display (tablets), touchscreen or not (laptops), the grade (genuine, refurbished original, aftermarket, or compatible for laptops), and for aftermarket phone screens soft OLED, hard OLED, or LCD. Batteries: genuine or aftermarket, and standard or high capacity. Back glass: glass only or a full housing. Cameras: back, front, or just the lens cover. Speakers: earpiece, loudspeaker, or mic. Laptops: charging port or charger, keyboard or trackpad. Every card has "Not sure" options, and problems with no part (water damage, won't turn on, software) get "we'll check it first." It's saved as `issues` (the list), `issue` (a short label), and `parts` (`{ screen: { grade, kind }, camera: { which, grade } }`). Staff see each part's choice on the desk, the quote starts with one line per part named from it (like "Rear camera (genuine)"), and the References panel has a Where to buy list per part, searching for that grade. Requests from before this read the same way.
- **Grades only where they matter:** screens, batteries, cameras, and back glass ask for genuine or aftermarket (refurbished only for phone screens; aftermarket back glass picks logo or no logo). Charging ports ask genuine, refurbished original (stores list these as used), or aftermarket; iFixit only sells aftermarket ports, so for genuine or refurbished the References panel leaves iFixit out and starts with MobileSentrix and Injured Gadgets (Parts-People and Encompass for laptops). Speakers, keyboards, and hinges skip it and say we use a good new part.
- **Part stock (Settings):** tap any part option to mark it out of stock, or **Whole part** for the whole thing. Students see out-of-stock options greyed out and can't pick them; a whole part out of stock can still be booked, with a note that it's ordered and can add a few days.
- **Out of stock on an order:** in a repair's References panel, **Out of stock for this order** flags that part (shown in red on the desk and on their Track page), logs it, and opens a message listing what's in stock instead. When they answer, **Change their pick** updates their choice and clears the flag. The Track page notice needs the updated rules published; until then the flag shows on the desk and the message still goes out.
- **Where to buy a part:** each repair's References panel lists stores for the part, best first. iFixit comes first unless it's a part iFixit usually doesn't carry: back glass leads with Samsung Parts (genuine, through Encompass, for Galaxy phones), MobileSentrix, and Injured Gadgets; Samsung, Motorola, Android tablet, and Chromebook parts show those stores (plus LaptopScreen.com, Parts-People for Dell, and Encompass for laptops) right after iFixit. Amazon is always last. Each link opens that store's own search with the model and part filled in. Apple Self Service Repair, Parts-People and LaptopScreen.com have no search link, so tapping them opens the store and copies the search, ready to paste.
- **A store is out of the part:** every store in the list has an **Out** button. Tap it and, for that model and part, the store drops to the bottom, crossed out, and the next store becomes **Start here**. Tap **Has it** to undo. Marks lapse after 30 days, since stores restock. If every store is out, the panel says so; use **Out of stock** on the order to tell the customer. If iFixit never sells a part for a model, tap **iFixit doesn't sell this** and the other stores come first for good. Settings → Out of stock at a store lists both kinds, with × to clear one.
- **Discounts** come off the labor and fees only, never the parts, and show to the student as their own green line. The payment server takes them off the down payment.
- **Promotions** live in Settings → Promotions. Each code is a percent or dollar amount, for repairs (labor), laptops, or both, with an optional end date. Pause one any time, or **Feature** one to show it as a strip on the home page and the repair desk with its headline and code. The **Ideas** row adds ready-made ones (first repair $10 off, refer a friend, finals week, teachers and staff, back to school). Students type a repair code when they book; it's checked as they type, saved on the request, and the quote builder adds it as a discount line that follows the labor. Staff can also apply any repair code from the quote builder. Codes from before scopes existed count as laptop codes.
- **Notes**: an intake checklist (powers on, cracked, liquid, unlock given, charger, backed up) and a dated notes log on each repair. Only staff can read or change these; the database rules block students from writing them.

## Locker pickups and Today's run

- **Booking:** a locker drop asks for the locker number, hallway (Settings → Hallways for locker drops gives the list), a pickup window from the next 5 school days (built from the hand-off times), how we get in (meet at the locker, left unlocked for that window, or the combo told in person or by text, never typed on the site), and where it goes back (the locker or the Commons). The ticket lists what to do, and the Track page shows the pickup, then "We have it" with the time.
- **Today's run** (top of Repairs): every device to pick up or hand back, in walking order: day, window, hallway, then locker number. Overdue pickups show in red. **Got it** stamps the pickup time (the student sees it on Track), **Not there** logs a miss and opens a "Couldn't get it" message with the times, and **Put back** / **Handed back** marks it returned and opens the Returned message. **Copy today's list** gives a checklist to carry. Held devices (balance due) show with **Mark balance paid**.
- **Messages:** new **Pickup reminder** and **Couldn't get it** templates; **Ready** says where it goes back; **Returned** asks for a rating with the Track link.

## Final test

Repairs on the bench show **Final test** on the work board instead of Mark fixed. It opens a checklist for the device (touch, display, Face ID, cameras, audio, charging, buttons, radios, screws, clean; laptops get their own list). When every box is ticked, **Mark fixed** marks it ready and opens the Ready message. **Mark fixed anyway** works too and logs how many tests were ticked.

## Tools to buy

The Tools tab is a bench shopping list of about 70 tools in 10 groups (heat and opening, screen and back glass, drivers, testing, soldering, cleaning, safety, organizing, laptops, locker runs and mail-in). Each tool has a tier: **Start** (buy first), **Grow** (speeds up common jobs, like a heat plate with phone molds, clamps, a back glass breaking pen), and **Pro** (screen separator, OCA laminator, back glass laser, microscope, hot air). Filter by To buy / On hand / Everything and by tier; every tool links to iFixit and Amazon searches. A repair's Fix kit now also lists **Speeds this job up** with the upgrades you don't have yet.

## Ratings and feedback

- After a repair is returned or an order delivered, the Track page asks for 1 to 5 stars, what went well, what could be better, and a comment. The customer can ask us to reach out, and can let us show their comment on the site with a first name. A declined repair asks why instead (too expensive, fixed elsewhere, didn't want to wait, and so on).
- Back office → **Feedback**: average, share of 4 and 5 stars, anyone needing a reply (asked us to reach out, or 3 stars or less), and what comes up most in each list. Each entry has Message, Mark handled, and, when they said yes, **Show on site** (up to 6 show on the Repairs page under "What students say"). The KPI row shows the rating.
- Saved under `PARADOSIS/feedback/{code}`. Publish the updated `firebase/database.rules.json`; until then ratings can't be saved, and the new pickup fields on the Track page are skipped (everything else keeps working).

## Game consoles

- New device type **Game console or controller**: Nintendo Switch, PlayStation, Xbox, Steam Deck, controllers, retro handhelds (Game Boy, DS, 3DS, and so on), and other.
- Problems: stick drift, cracked screen, battery, charging port, HDMI port, overheating or loud fan, buttons, disc drive, cartridge slot, won't turn on, other. Each comes with "Try this first" steps.
- Part choices: stick drift asks which controller and **Hall-effect** or standard sticks; retro screens ask original style or a **backlit IPS** upgrade; the disc drive and charging port offer refurbished originals; fans ask whether it's a noisy fan or a deep clean with new thermal paste.
- Where to buy: iFixit first for most console parts, then MobileSentrix and Amazon. Retro parts start at **Hand Held Legend**; Hall-effect sticks also check Amazon.
- Final test has a console list (sticks, buttons, HDMI picture, fan, game cards and discs). The Tools tab has a Game consoles group (game bits, security Torx, thermal paste). Part stock in Settings covers console parts.
- Publish the updated rules so "console" is an allowed device. Until then a console booking saves as "Other" with "Console:" in the brand, so it isn't lost.

## More repair features

- **Part order** (References panel): pick the store, the arrival date, and an order number (staff only), then **Part ordered**. The board card shows "Part due …" (red when late), the student sees the arrival date on Track, and the "Part ordered" message opens. **Part arrived** marks it in.
- **Bench timer** (Notes panel): start and stop while you work; the running total shows on the board card. Use it to price labor.
- **Print bag label** (Notes panel): a 4 × 3 in label with the code, name, device, problem, and where it goes back.
- **Warranty check** (Track): for 30 days after hand-back, Track shows the warranty date and a "Something's wrong?" button. The student says what's happening, and it lands in Feedback marked **Warranty check** under Need a reply.
- **Ticket buttons**: Track it, Copy code, and Add pickup to calendar (a calendar file with a 15-minute reminder).

## Around the site

- The repair form keeps what you typed on this device until it's sent, with a Start over link.
- Back-to-top button on long pages, a notice when the device goes offline, and Copy link on the Track page.
- Press **/** to jump to the search box on the staff Orders and Repairs tabs, or to the code box on Track.

## Autopay for payment plans

- When paying a plan payment by card on the Track page, the payer can check **Pay the rest automatically** right in the payment box. They fill in the cardholder's name, relationship, and email, agree to the authorization, and Stripe saves the card while it takes that payment; the other payments are then charged on their dates. The Payments box also has **Turn it on without paying now**, which saves a card without a payment (the steps below).
- Without paying now: The payer enters the cardholder's name, who they are (the student, a parent, a guardian, or someone else), and an email for receipts, reads and agrees to the autopay authorization (PD-06), then saves a card in Stripe's secure card form. Nothing is charged at that moment unless a payment is already past due.
- Each unpaid payment then becomes a Stripe invoice that charges the saved card on its due date at about 8 a.m. Fort Wayne time. Payments paid another way (cash, a Pay link) cancel that charge automatically.
- A declined charge shows **Card declined** on the Track page and on the plan in the back office. Stripe retries it on its own (Smart Retries), the payer can switch cards, and staff can tap **Try the card again** in the invoice history.
- The payer or staff can **turn off autopay** at any time. That cancels the scheduled charges, removes the card from Stripe, and sends a Pay link for each payment instead.
- Saved at `autopay/{code}` (card brand, last four, expiration, who authorized it, readable with the code) and `autopayx/{code}` (the Stripe customer and card ids, only the payment server reads it).
- To switch it on: deploy the updated `server/stripe-worker.js`, publish the updated rules, and in the Stripe Dashboard add the **invoice.payment_failed** event to the webhook (it already sends checkout.session.completed and the other invoice events). Turn on Smart Retries under Billing → Revenue recovery → Retries, and customer emails for successful payments and failed payments.

## Legal documents

The Policies page now has 11 documents, each with numbered clauses: PD-01 Repair Agreement, PD-02 Terms of Sale, PD-03 Privacy Policy, PD-04 Payment Plan Agreement, PD-05 Payment and Non-Payment Policy (due dates, the day 1 / 7 / 14 / 30 missed-payment steps, holds, collection, small claims), PD-06 Autopay Authorization, PD-07 Limited Warranty, PD-08 Unclaimed Property and Repair Lien Policy (holding, final notice, Indiana Code 32-33-15 lien steps, abandoned devices), PD-09 Website Terms of Use, PD-10 Hand-off, Locker, and Shipping Policy, and PD-11 Electronic Records and Communications Consent. Short links: `#payment-policy`, `#autopay-authorization`, `#warranty`, `#unclaimed-property`, `#site-terms`, `#handoff-policy`, `#e-sign`. The repair form, checkout, and plan request now point to the documents that apply. Have an Indiana attorney review them before relying on them.
