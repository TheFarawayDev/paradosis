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
  square-worker.js            ← card payment server (Cloudflare Worker); holds the Square secret
CNAME                         ← custom domain for GitHub Pages
.nojekyll                     ← serve files as-is
```

## Setup (one time)

1. **Hosting:** GitHub Pages → Settings → Pages → Deploy from branch `main`, folder `/ (root)`. Add a DNS CNAME record `paradosis` → `thefarawaydev.github.io`. Then in Firebase Authentication → Settings → Authorized domains, add `paradosis.farostechnologiesinc.com`.
2. **Database rules:** open `firebase/database.rules.json` and copy the whole `"PARADOSIS": { ... }` block into your existing rules, inside `"rules"`. Keep your other tools' rules as they are. Publish from the Firebase console (Realtime Database → Rules) or run `firebase deploy --only database`.
3. **Sign-in methods:** in Authentication → Sign-in method, turn on **Anonymous** (students get a private ID automatically, no login) and **Email/Password** (for the staff account).
4. **Staff account:** in Authentication → Users → Add user, create **developer@farostechnologiesinc.com** with the staff passcode as its password. (That email is already set as `adminEmail` at the top of `assets/js/paradosis.js`. If you use a different one, change it there too.)
5. **Admin list:** copy the new user's UID (Authentication → Users). In Realtime Database → Data, add `PARADOSIS/admins/<that UID>` with the value `true` (boolean). If you skip this, the staff sign-in shows the exact path to add.
6. **Card payments with Square:** see [Square setup](#square-setup) below. Until it's set up, the Card tab tells the customer we'll send a Square invoice they can pay with any debit or credit card.
7. **PayPal checkout (optional):** paste a PayPal REST app's **Live Client ID** into `paypalClientId` to turn on PayPal checkout in the PayPal tab. Without it, the Cash App and PayPal tabs show your handle (meastwood2008@icloud.com by default; change it in Staff → Settings).

## Square setup

The card form is Square's own secure field, so card numbers never touch this site. Taking the payment needs Square's secret access token, which can't go in a public website, so a tiny free server does that one step: `server/square-worker.js` (a Cloudflare Worker). It reads the repair's posted price from the database and charges only what's due, never an amount the browser sends.

1. **Square app:** at developer.squareup.com, create an application. Under **Credentials** copy the **Application ID** and the **Access token** (use Sandbox first to test, then Production). Under **Locations** copy your **Location ID**.
2. **Server:** at dash.cloudflare.com → Workers → Create → paste `server/square-worker.js` → Deploy. In the worker's Settings → Variables, add:
   - `SQUARE_ACCESS_TOKEN` as an **encrypted secret** (the token goes here and nowhere else)
   - `SQUARE_LOCATION_ID`, `SQUARE_ENV` (`sandbox` or `production`)
   - `FIREBASE_DB` = `https://fti-tools-default-rtdb.firebaseio.com`
   - `ALLOWED_ORIGIN` = `https://paradosis.farostechnologiesinc.com`
3. **Site:** in the settings block at the top of `assets/js/paradosis.js`, fill in `square.applicationId`, `square.locationId`, `square.environment`, and `square.endpoint` (the worker's URL, like `https://paradosis-pay.<you>.workers.dev`).
4. **Test** in sandbox with Square's test card `4111 1111 1111 1111`, any future date, any CVV. Then switch both the worker and the site to production.

Each card payment saves a record under `PARADOSIS/payments/<student>/<square id>` and shows in Staff. Check it in your Square dashboard, then press Mark paid.

## Back office security (3 layers)

1. **Passcode:** checked against a salted PBKDF2-SHA256 hash (210,000 rounds). The passcode itself is not in any file. Five wrong tries lock the form for 5 minutes, then longer.
2. **Staff account:** the same passcode signs in to the Firebase staff account. Firebase rate-limits failed sign-ins on its side. The session ends when the tab closes, and the office locks after 15 minutes without activity.
3. **Database rules:** only UIDs listed under `PARADOSIS/admins` can read orders, repairs, and payments, change settings, or delete anything. Getting past the page does nothing without this.

Students can only read and write their own order and repair. They can't mark an order paid, change a price you quoted, or see anyone else's data.

## Payments

- **Pay online:** students pick Card, Cash App, or PayPal. Cards run through Square (see above); PayPal checkout runs through PayPal once a Client ID is set. Both save a record under `PARADOSIS/payments/<student>/<id>` that shows in Staff. Check the amount in Square or PayPal, then mark it paid. Cash App payments arrive in your Cash App; mark them paid by hand.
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

## Square

Square card charging was removed: it needs a server to hold the secret access token, and this site has none. If you created a Square access token earlier, revoke it in the Square Developer Dashboard.

## Laptop shop (hidden)

The site opens as a repair desk. The laptop shop, cart, and laptop FAQs only appear when the address carries `?shop=true`, for example `https://paradosis.farostechnologiesinc.com/?shop=true`. Nothing is remembered, so every link to the laptops needs it. Orders still show in Staff → Orders either way.

## Back desk

- **Work board** (Staff → Repairs): every open repair sits in the lane for what has to happen next (needs a price, waiting on student, down payment due, ready to start, on the bench, hold or hand back), oldest first, with one button for that step. Cards turn amber at 5 days and red at 7.
- **Quotes** start with a blank part line and the $40 base fee. Buttons add another part at cost, the base fee, or major rebuild labor.
- **Notes**: an intake checklist (powers on, cracked, liquid, unlock given, charger, backed up) and a dated notes log on each repair. Only staff can read or change these; the database rules block students from writing them.
