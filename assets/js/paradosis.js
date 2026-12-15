"use strict";
/* ===== CONFIG START: Firebase, staff, and payment settings for the fti-tools project.
   These values identify the project and are safe to publish.
   The database rules (database.rules.json) are what protect the data. */
window.PARADOSIS_CONFIG = {
  firebase: {
    apiKey: "AIzaSyDZh_GMlByZ5I7RrJxErEIyj4U5pL3cp4A",
    authDomain: "fti-tools.firebaseapp.com",
    databaseURL: "https://fti-tools-default-rtdb.firebaseio.com",
    projectId: "fti-tools",
    storageBucket: "fti-tools.firebasestorage.app",
    messagingSenderId: "323184133518",
    appId: "1:323184133518:web:29ec3ea87415aafb3b10df"
  },

  /* The staff account you create in Firebase Authentication (Email/Password).
     Its password must be the staff passcode. */
  adminEmail: "developer@farostechnologiesinc.com",

  /* PayPal REST app Client ID (developer.paypal.com → Apps & Credentials → Live).
     This is public and safe here. It turns on debit/credit card checkout in the
     PayPal checkout in the PayPal tab. Leave blank: the PayPal tab shows your handle.
     Cards go through Stripe (below). */
  paypalClientId: "",

  /* Stripe card payments. The publishable key is public and safe here.
     The secret key lives only in the payment server (server/stripe-worker.js).
     endpoint is that server's URL. Leave endpoint blank and the Card tab offers a
     Stripe invoice instead, which any debit or credit card can pay. */
  stripe: {
    publishableKey: "pk_live_51Ui3b7RSCUeEjoEvNRhrFTiM4ndWBlkGnMoE2bJjX3dUHqIfwkxAjrmjJAW610iv5YoqR46WjJ4JY5hwxGPWYszA00jAuy4nPA",
    endpoint: "https://paradosis-stripe.meastwood2008.workers.dev"
  },

};
/* ===== CONFIG END ===== */
/* Paradosis storefront. Data lives in Firebase Realtime Database under /PARADOSIS. */
/* ================= data ================= */
const MODELS = [
  { id:"hp-g9", grade:"Freshmen", cls:"Class of '30", short:"HP 11 G9", name:"HP Chromebook 11 G9 EE", os:"ChromeOS",
    blurb:"The rugged clamshell freshmen carry. Rubber edges and a spill-resistant keyboard.",
    specs:{ screen:'11.6" HD (1366×768)', touch:"No", chip:"Intel Celeron N4500", ram:"4 GB", storage:"32 GB eMMC", os:"ChromeOS", hinge:"Clamshell, 180°",
      ports:["2 × USB-C, 5 Gbps (charging and DisplayPort 1.4)","2 × USB-A, 5 Gbps","Headphone and mic combo jack"], reader:"microSD", camera:"720p HD front", wireless:"Wi-Fi 6, Bluetooth 5.2", battery:"47 Wh", size:"295 × 205 × 19 mm", weight:"From 1.34 kg (2.95 lb)" },
    url:"https://www.amazon.com/dp/B0DPBHNYMY",
    case:{ name:"UZBL Air clear case", url:"https://www.amazon.com/dp/B0CGW41X82" },
    look:{ w:29.6, d:20.6, base:1.35, lid:0.85, body:0x2b2f34, deck:0x23272b, keys:0x141619, bumper:0x18191b, hinge:"single" }, maxHinge:180 },
  { id:"dell-3100", grade:"Sophomores & Juniors", cls:"Class of '28–'29", short:"Dell 3100", name:"Dell Chromebook 3100 2-in-1", os:"ChromeOS",
    blurb:"Flips into a tablet with a touchscreen. What 10th and 11th grade use right now.",
    specs:{ screen:'11.6" HD (1366×768)', touch:"Yes", chip:"Intel Celeron N4000", ram:"4 GB", storage:"32 GB eMMC", os:"ChromeOS", hinge:"360° convertible",
      ports:["2 × USB-C (charging)","2 × USB-A 3.2 Gen 1, 5 Gbps","3.5 mm combo audio jack"], reader:"microSD", camera:"HD front + world-facing", wireless:"Wi-Fi 5 (802.11ac)", battery:"Not listed", size:"304 × 208 × 22 mm", weight:"1.41 kg (3.1 lb)" },
    url:"https://www.amazon.com/dp/B085LQNTHT",
    case:{ name:"UZBL Air clear case", url:"https://www.amazon.com/dp/B0DF12GJQG" },
    look:{ w:30.4, d:20.8, base:1.3, lid:0.8, body:0x1f2124, deck:0x1b1d20, keys:0x111315, bumper:0x3a3e43, hinge:"dual" }, maxHinge:360 },
  { id:"yoga-500w", grade:"Seniors", cls:"Class of '27", short:"Yoga 500w", name:"Lenovo Yoga 500w Gen 3", os:"Windows 11",
    blurb:"The senior Windows convertible. Touchscreen, pen support, and twice the memory.",
    specs:{ screen:'11.6" HD (1366×768)', touch:"Yes, with pen", chip:"Intel Pentium Silver N6000", ram:"8 GB", storage:"128 GB SSD", os:"Windows 11", hinge:"360° convertible",
      ports:["1 × USB-C 3.2 Gen 1 (charging, DisplayPort 1.2)","2 × USB-A 3.2 Gen 1 (one always on)","HDMI 1.4b","3.5 mm combo audio jack"], reader:"microSD", camera:"720p front with privacy shutter", wireless:"Wi-Fi 6, Bluetooth 5.1", battery:"47 Wh", size:"290 × 202 × 20 mm", weight:"From 1.33 kg (2.93 lb)" },
    url:"https://www.amazon.com/dp/B0D6W2MHKV", case:null,
    look:{ w:29.0, d:20.4, base:1.15, lid:0.72, body:0x323d49, deck:0x2b3540, keys:0x15191e, bumper:null, hinge:"dual", pen:true }, maxHinge:360 }
];
const SPEC_ROWS = [["screen","Display"],["touch","Touch"],["chip","Processor"],["ram","Memory"],["storage","Storage"],["ports","Ports"],["reader","Card reader"],["camera","Camera"],["wireless","Wireless"],["battery","Battery"],["size","Size"],["weight","Weight"],["os","System"],["hinge","Hinge"]];
const ADDONS = [
  { id:"case", name:"UZBL Air clear case", note:"Snap-on hard shell made for this model", fits:["hp-g9","dell-3100"] },
  { id:"charger", name:"Spare 45W USB-C charger", note:"One for home, one for your bag" },
  { id:"protector", name:"Screen protector, installed", note:"Applied before it ships, no bubbles" },
  { id:"setup", name:"Setup and transfer", note:"We sign you in, add your apps, and move your files" },
  { id:"plan", name:"1-year protection plan", note:"One accidental-damage repair, parts and labor included" }
];
const KIT = ["case","charger","protector"];
const addonFits = (a, id) => !a.fits || a.fits.includes(id);
const DEVICES = {
  phone:{ name:"Phones", one:"Phone", icon:"i-phone", brands:["iPhone","Samsung","Google Pixel","Motorola","Other"], ph:"e.g. iPhone 13, Galaxy A54",
    prep:["Back it up to iCloud or Google","Charge it if it still turns on","Take off the case","Keep your passcode handy; we only ask if a repair needs it"], issues:["Cracked screen","Battery","Charging port","Back glass","Camera","Speaker or mic","Water damage","Won't turn on","Other"] },
  tablet:{ name:"Tablets", one:"Tablet", icon:"i-tablet", brands:["iPad","Samsung","Amazon Fire","Other"], ph:"e.g. iPad 9th gen",
    prep:["Back it up","Charge it if it still turns on","Take off the case or keyboard cover"], issues:["Cracked screen","Battery","Charging port","Won't turn on","Software","Other"] },
  laptop:{ name:"Laptops", one:"Laptop or Chromebook", icon:"i-laptop", brands:["Chromebook","Windows","Mac","Other"], ph:"e.g. Dell 3100, HP 11 G9",
    prep:["Save your files to the cloud or a USB drive","Include the charger","Write down any error message you see"], issues:["Screen","Keyboard or trackpad","Battery","Won't charge","Hinge","Won't turn on","Software or reset","Other"] },
  console:{ name:"Consoles", one:"Game console or controller", icon:"i-console", brands:["Nintendo Switch","PlayStation","Xbox","Steam Deck","Controller","Retro handheld","Other"], ph:"e.g. Switch OLED, PS5, DualSense, Game Boy Color",
    prep:["Take out game cards and discs","Sync your saves to the cloud if you can","Bring the dock or charger only if it won't charge","Write down any error code or blinking light"], issues:["Stick drift","Cracked screen","Battery","Charging port","HDMI port","Overheating or loud fan","Buttons","Disc drive","Cartridge slot","Won't turn on","Other"] },
};
const DEFAULTS = {
  amazon:{ "hp-g9":127.00, "dell-3100":114.99, "yoga-500w":447.95 },
  discount:5,
  addonPrices:{ case:39.99, charger:19.99, protector:9.99, setup:9.99, plan:29.99 },
  kitSave:5,
  stock:{},
  promos:[],
  fees:{ base:50, hard:60, major:70 },
  repairPrices:{},
  tools:{},
  pay:{ cashapp:"meastwood2008@icloud.com", paypal:"meastwood2008@icloud.com" },
  slots:["7:25 AM, before first bell","11:40 AM, lunch","2:50 PM, after last bell"],
  contact:"developer@farostechnologiesinc.com · 260-494-9344", siteUrl:"https://paradosis.farostechnologiesinc.com/", leadMin:2, leadMax:7
};
let settings = JSON.parse(JSON.stringify(DEFAULTS));
const METHODS = {
  commons:{ name:"The Commons", note:"Meet us in person at a set time", icon:"i-clock" },
  locker:{ name:"Locker drop", note:"Left in your locker on a school day", icon:"i-locker" },
  mail:{ name:"Mailed", note:"Shipped to your home once paid", icon:"i-mail" }
};
const PAYS = {
  cash:{ name:"Cash at hand-off", note:"Pay when you get it", icon:"i-cash" },
  online:{ name:"Pay online", note:"Card, Apple Pay, Google Pay, and more", icon:"i-card" }
};
const ORDER_STATUS = { new:["Order received","c-warn"], prep:["Being prepared","c-info"], delivered:["Delivered","c-good"], cancelled:["Cancelled","c-dim"] };
const REPAIR_STATUS = { received:["Request received","c-warn"], quoted:["Price ready","c-info"], approved:["Approved","c-info"], declined:["Declined","c-dim"], repairing:["On the bench","c-info"], ready:["Fixed, ready to return","c-good"], returned:["Returned","c-good"] };

/* ================= helpers ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const r2 = n => Math.round(n*100)/100;
const money = n => "$" + (Number(n)||0).toFixed(2);
const money0 = n => Number.isInteger(Number(n)) ? "$" + Number(n) : money(n);
const price = id => Math.max(0, r2((Number(settings.amazon[id])||0) - (Number(settings.discount)||0)));
const addonPrice = a => r2(Number(settings.addonPrices?.[a])||0);
const model = id => MODELS.find(m => m.id === id);
const validAddons = i => (i.addons||[]).filter(a => { const d = ADDONS.find(x=>x.id===a); return d && addonFits(d, i.id); });
const hasKit = i => KIT.every(k => validAddons(i).includes(k));
const itemPrice = i => r2(price(i.id) + validAddons(i).reduce((s,a)=>s+addonPrice(a),0) - (hasKit(i) ? (Number(settings.kitSave)||0) : 0));
const stockOf = id => { const v = settings.stock?.[id]; return (v === "" || v === null || v === undefined) ? null : Number(v); };
const soldOut = id => stockOf(id) === 0;
/* Promotions: a code takes a percent or a dollar amount off. Laptop codes come off the order before tax;
   repair codes come off the labor only, never the parts (those are always at cost). A code can end on a date,
   be paused, and be featured on the site with a short headline. Codes saved before scopes existed are laptop codes. */
const promoScope = p => p && ["laptops","repairs","both"].includes(p.on) ? p.on : "laptops";
const promoLive = p => !!p && !p.paused && !(p.until && p.until < ymd(new Date()));
const promoFits = (p, scope) => promoScope(p) === "both" || promoScope(p) === scope;
function findPromo(code, scope){ const c = String(code||"").trim().toUpperCase(); if(!c) return null; return (settings.promos||[]).find(p => p && p.code === c && promoLive(p) && promoFits(p, scope || "laptops")) || null; }
function promoOff(sub){ const p = findPromo(promoCode, "laptops"); if(!p) return 0; return r2(Math.min(sub, p.type === "pct" ? sub * p.amount / 100 : p.amount)); }
const promoWhat = (p, scope) => `${p.type === "pct" ? `${+p.amount}%` : money0(p.amount)} off ${scope === "repairs" ? "labor" : "your order"}${p.until ? ` through ${fmtDate(parseYmd(p.until))}` : ""}`;
/* A repair promo's discount: off the labor and fees only, never more than they add up to. */
const repairPromoOff = (p, feeTotal) => !p ? 0 : r2(Math.min(feeTotal, p.type === "pct" ? feeTotal * p.amount / 100 : p.amount));
const featuredPromo = () => (settings.promos||[]).find(p => p && p.show && promoLive(p) && promoFits(p, "repairs")) || (settings.promos||[]).find(p => p && p.show && promoLive(p)) || null;
const pad = n => String(n).padStart(2,"0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y,m,d] = String(s).split("-").map(Number); return new Date(y, m-1, d); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const fmtDate = d => d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const isWeekend = d => d.getDay()===0 || d.getDay()===6;
const latestDate = () => addDays(new Date(), Number(settings.leadMax)||7);
function earliestDate(method){ let d = addDays(new Date(), Math.max(0, Number(settings.leadMin)||0)); if(method !== "mail") while(isWeekend(d)) d = addDays(d,1); return d; }
const payHandle = k => String((settings.pay && settings.pay[k]) || DEFAULTS.pay[k] || "").trim();
const handles = () => [["Cash App",payHandle("cashapp")],["PayPal",payHandle("paypal")]].filter(([,v]) => v);
const CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function genCode(prefix){
  const b = new Uint8Array(8); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => b[i] = Math.random() * 256);
  const s = Array.from(b, x => CODE_ABC[x % CODE_ABC.length]).join("");
  return `${prefix}-${s.slice(0,4)}-${s.slice(4)}`;
}
function normCode(v){
  const raw = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if(raw.length !== 10 || !/^(PD|RX)/.test(raw)) return "";
  return `${raw.slice(0,2)}-${raw.slice(2,6)}-${raw.slice(6)}`;
}
const nowIso = () => new Date().toISOString();
function trackOf(kind, r, uid){
  return kind === "order"
    ? { kind:"order", uid, status:r.status, date:r.date || "", slot:r.slot || "", method:r.method || "", pay:r.pay || "", paid:!!r.paid, rescheduled:!!r.rescheduled, items:(r.items||[]).map(i => i.model), total:Number(r.total)||0, ...(planRows(r.plan) ? { plan:r.plan } : {}), updatedAt:nowIso() }
    : { kind:"repair", uid, status:r.status, model:r.model || "", issue:issueLabel(issuesOf(r), 80), quote:r.quote || "", lines:asLines(r.lines), decision:r.decision || "", depositPaid:!!r.depositPaid, balancePaid:!!r.balancePaid, ...(planRows(r.plan) ? { plan:r.plan } : {}), ...(outWords(r) ? { partsOut:outWords(r) } : {}), ...(r.drop ? { handoff:handoffText(r, true).slice(0, 80), backTo: r.drop === "locker" ? (r.returnTo === "commons" ? "commons" : "locker") : r.drop === "mail" ? "mail" : "commons" } : {}), ...(r.gotAt ? { gotAt:r.gotAt } : {}), ...(r.backAt ? { backAt:r.backAt } : {}), ...(r.partOrder && r.partOrder.eta ? { partEta:r.partOrder.eta } : {}), ...(r.partIn ? { partIn:true } : {}), updatedAt:nowIso() };
}
/* Fields added after the first tracking rules. If the published rules don't know them yet, a write retries without them. */
const TRACK_NEW = ["partsOut", "handoff", "backTo", "gotAt", "backAt", "partEta", "partIn"];
const trackLite = t => { const o = { ...t }; TRACK_NEW.forEach(k => delete o[k]); return o; };
const setTrack = (code, t) => db.doc("track/" + code).set(t).catch(() => db.doc("track/" + code).set(trackLite(t)));
/* Parts out of stock on a repair, in words for the Track page: { screen: "Screen: soft OLED, aftermarket" } */
function outWords(r){
  if(!r.partsOut || typeof r.partsOut !== "object" || typeof partChoices !== "function") return null;
  const o = {}; partChoices(r).forEach(p => { if(r.partsOut[p.slug]) o[p.slug] = `${PART_NAME[PART[p.issue]] || p.issue}${p.words ? ` (${p.words})` : ""}`.slice(0, 80); });
  return Object.keys(o).length ? o : null;
}
/* Itemized repair quotes: each line is an item (a part) or a fee. */
const KIND = { part:"Item", fee:"Fee", discount:"Discount" };
/* Labor: a flat base fee, or a higher one for hard or major jobs. Staff can change them in Settings. */
const LABOR = [["base", "Base fee", "Most repairs"], ["hard", "Hard repair labor", "Tough jobs, like a fused screen or a tight laptop"], ["major", "Major repair labor", "Board-level work or a full rebuild"]];
const fee = k => Number((settings.fees || {})[k]) || DEFAULTS.fees[k];
const feeRange = () => fee("hard") === fee("major") ? money0(fee("hard")) : `${money0(fee("hard"))}–${money0(fee("major")).replace("$", "")}`;
const isLabor = l => l && l.kind === "fee" && LABOR.some(([, name]) => name === l.name);
const isPromoLine = l => l && l.kind === "discount" && /^Promo [A-Z0-9-]+$/.test(l.name);
const asLines = v => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []).filter(l => l && typeof l === "object").map(l => ({ kind: l.kind === "fee" || l.kind === "discount" ? l.kind : "part", name: String(l.name || ""), amount: Math.max(0, Number(l.amount) || 0) }));
const linesTotal = ls => Math.round(ls.reduce((s, l) => s + (l.kind === "discount" ? -1 : 1) * (Number(l.amount) || 0), 0) * 100) / 100;
/* Labor and fees after any discount (a discount never goes below zero, and never touches the parts). */
const netFees = ls => Math.max(0, linesTotal(ls.filter(l => l.kind === "fee" || l.kind === "discount")));
/* Indiana sales tax (7%) applies to the parts we sell. Separately listed labor and service fees aren't taxed. */
const SALES_TAX = { rate: 0.07, label: "Indiana sales tax" };
const taxOn = items => Math.round(items * SALES_TAX.rate * 100) / 100;
const quoteLabel = r => { const ls = asLines(r && r.lines); return ls.length ? money(linesTotal(ls.filter(l => l.kind === "part")) + netFees(ls) + taxOn(linesTotal(ls.filter(l => l.kind === "part")))) : ((r && r.quote) || ""); };
function quoteViewHTML(r){
  const ls = asLines(r.lines);
  if(!ls.length) return r.quote ? `<div class="qview qv2"><div class="qv-grand"><span>Price</span><b class="tnum">${esc(r.quote)}</b></div></div>` : "";
  const parts = ls.filter(l => l.kind === "part"), fees = ls.filter(l => l.kind === "fee" || l.kind === "discount"), pt = linesTotal(parts), ft = netFees(ls), tax = taxOn(pt);
  let n = 0;
  const row = l => `<li class="${l.kind === "discount" ? "qv-disc" : ""}"><span class="qv-n tnum">${String(++n).padStart(2, "0")}</span><span class="qv-name">${esc(l.name)}</span><span class="qv-lead" aria-hidden="true"></span><span class="tnum qv-amt">${l.kind === "discount" ? "−" : ""}${money(l.amount)}</span></li>`;
  const grp = (title, note, arr, tot) => arr.length ? `<div class="qv-grp"><div class="qv-gh"><span class="meta">${title}</span><small>${note}</small></div><ul>${arr.map(row).join("")}</ul><div class="qv-gt"><span>${title} subtotal</span><b class="tnum">${money(tot)}</b></div></div>` : "";
  return `<div class="qview qv2">
    ${grp("Parts", "At exactly what we paid. No markup.", parts, pt)}
    ${grp("Labor and fees", "Not taxed.", fees, ft)}
    <dl class="qv-tot">
      ${parts.length ? `<div><dt>Parts</dt><dd class="tnum">${money(pt)}</dd></div>` : ""}
      <div><dt>Labor and fees</dt><dd class="tnum">${money(ft)}</dd></div>
      ${parts.length ? `<div><dt>Indiana sales tax <small>7% of ${money(pt)} in parts</small></dt><dd class="tnum">${money(tax)}</dd></div>` : ""}
      <div class="qv-grand"><dt>Total</dt><dd class="tnum">${money(pt + ft + tax)}</dd></div>
    </dl></div>`;
}
const POLICY_VERSION = "2026-12-03";
function repairMoney(r){
  const ls = asLines(r && r.lines), fees = netFees(ls), items = linesTotal(ls.filter(l => l.kind === "part")), tax = taxOn(items);
  return { lines:ls, fees, items, tax, balance: Math.round((items + tax) * 100) / 100, total: Math.round((fees + items + tax) * 100) / 100 };
}
/* Down payment = the fees, due once the price is approved. Balance = the items, due when the repair is done.
   The device is held until the balance is paid. */
function repairDue(r){
  if(!r) return null;
  if(planRows(r.plan)) return ["approved","repairing","ready","returned"].includes(r.status) ? planDue(r) : null;
  const m = repairMoney(r);
  if(!m.lines.length || !["approved","repairing","ready"].includes(r.status)) return null;
  if(!r.depositPaid && m.fees > 0) return { stage:"deposit", amount:m.fees, label:"Down payment", what:"the fees" };
  if(r.status === "ready" && !r.balancePaid && m.items > 0) return { stage:"balance", amount:m.balance, label:"Balance", what:"the items plus sales tax" };
  return null;
}
/* Stripe invoices for a ticket, recorded by the payment server under PARADOSIS/billing/{code}/{invoice id}. */
let bills = {}, trackBills = {}, billUnsub = null, trackBillKey = "";
const BILL_LIVE = ["scheduled","draft","open","overdue","failed"];
const safeUrl = u => /^https:\/\/(invoice|pay)\.stripe\.com\//.test(String(u || "")) ? String(u) : "";
const billList = m => Object.values(m || {}).filter(b => b && typeof b === "object" && /^in_/.test(String(b.id || ""))).sort((a, b) => String(b.at).localeCompare(String(a.at)));
const billSlot = (list, stage, idx) => list.find(b => BILL_LIVE.includes(b.status) && (stage === "plan" ? b.stage === "plan" && Number(b.idx) === Number(idx) : b.stage === stage || (b.stage === "full" && ["deposit","balance"].includes(stage))));
const BILL_TAG = { scheduled:["Scheduled","info"], draft:["Draft","dim"], open:["Sent","warn"], overdue:["Overdue","bad"], paid:["Paid","good"], void:["Voided","dim"], cancelled:["Cancelled","dim"], uncollectible:["Written off","bad"], failed:["Declined","bad"] };
const billTag = (b, cls) => { const t = BILL_TAG[b.status] || [String(b.status || "Invoice"), "dim"]; return stamp(t[0], t[1], cls || "sm"); };
const shortDay = d => d.toLocaleDateString("en-US", { month:"short", day:"numeric" });
const billWhen = b => b.status === "scheduled" && b.sendAt ? `${b.auto ? "Autopay charges" : "Emails"} ${shortDay(new Date(b.sendAt))}` : b.status === "failed" ? "Card declined" : ["open","overdue"].includes(b.status) && b.due ? `${b.status === "overdue" ? "Was due" : "Due"} ${shortDay(parseYmd(b.due))}` : b.status === "paid" ? "Paid" : b.status === "failed" ? "Stripe couldn't send it" : "";
const billWhat = b => b.stage === "plan" ? `Payment ${Number(b.idx) + 1}` : b.stage === "deposit" ? "Down payment" : b.stage === "balance" ? "Balance" : b.stage === "order" ? "Laptop order" : b.stage === "full" ? "Repair" : "Invoice";
const curBills = () => billList(trackBills);
function invPayHTML(b){
  const url = safeUrl(b.url), pdf = safeUrl(b.pdf);
  return `<div class="invpay"><div class="ivp-top">${billTag(b)}<span class="meta">${b.number ? "Invoice " + esc(b.number) : "Your invoice"}</span></div>
    ${b.amount ? `<b class="ivp-amt tnum">${money(b.amount)}</b>` : ""}
    <p>We sent an invoice for this payment${b.due ? `, ${b.status === "overdue" ? "which was due" : "due"} <b>${esc(fmtDate(parseYmd(b.due)))}</b>` : ""}. Pay it there so it's only charged once. Card, Apple Pay, and Google Pay all work.</p>
    <div class="ivp-acts btn-row">${url ? `<a class="btn btn-bone" href="${esc(url)}" target="_blank" rel="noopener">Pay invoice ↗</a>` : ""}${pdf ? `<a class="btn btn-ghost btn-sm" href="${esc(pdf)}" target="_blank" rel="noopener">Download PDF</a>` : ""}</div>
    <p class="note">Prefer cash? Pay in person at the Commons at lunch and we'll cancel the invoice.</p></div>`;
}
/* Track page: a part they picked is out of stock (from the tracking record, or this device's own copy of the request) */
function trackOutHTML(t){
  const mine = window.__myRepair && window.__myRepair.number === trackShown ? outWords(window.__myRepair) : null;
  const o = (t.partsOut && typeof t.partsOut === "object" ? t.partsOut : null) || mine;
  const items = o ? Object.values(o).filter(x => typeof x === "string") : [];
  if(!items.length) return "";
  return `<div class="tr-out"><span class="meta c-bad">Out of stock</span><p><b>${items.map(esc).join(", ")}</b> ${items.length === 1 ? "is" : "are"} out of stock right now.</p><p class="note">We'll message you with what we can get instead. Reply with the one you want, or ask us to wait for it. Your price is updated before any work starts.</p></div>`;
}
function trackBillsHTML(){
  const list = curBills().filter(b => b.status !== "cancelled");
  if(!list.length) return "";
  return `<div class="tr-bills"><p class="meta">Invoices and receipts</p><ol>${list.map(b => { const url = safeUrl(b.url), pdf = safeUrl(b.pdf);
    return `<li class="tb-${esc(b.status)}"><span class="tb-main"><b>${esc(billWhat(b))}</b><small>${[b.number, billWhen(b)].filter(Boolean).map(esc).join(" · ")}</small></span><b class="tnum">${money(b.amount)}</b>${billTag(b)}<span class="tb-acts">${url && b.status !== "void" ? `<a href="${esc(url)}" target="_blank" rel="noopener">${b.status === "paid" ? "Receipt" : ["open","overdue"].includes(b.status) ? "Pay" : "View"} ↗</a>` : ""}${pdf ? `<a href="${esc(pdf)}" target="_blank" rel="noopener">PDF</a>` : ""}</span></li>`; }).join("")}</ol>
    <p class="note">Scheduled invoices are emailed on their date and show up here with a Pay button.</p></div>`;
}

/* Payment plans: 2 to 4 payments two weeks apart, no interest or fees. A customer asks for one with the
   signed Payment Plan Agreement (PD-04); staff set it up, and each payment is made like any other. */
const PLAN_VERSION = "2026-12-03", PLAN_EVERY = 14, PLAN_MIN = 50;
function planRows(p){
  if(!p || typeof p !== "object" || !(Number(p.n) >= 2)) return null;
  return Array.from({ length: Math.min(4, Number(p.n)) }, (_, i) => ({ i, amount: Number(p["a" + i]) || 0, date: String(p["d" + i] || ""), paid: !!p["p" + i] }));
}
const planNext = p => (planRows(p) || []).find(x => !x.paid) || null;
function splitPlan(total, n, start){
  const c = Math.round(total * 100), base = Math.floor(c / n), rem = c - base * n, out = { n, total: r2(total), every: PLAN_EVERY, at: nowIso() };
  for(let i = 0; i < n; i++){ out["a" + i] = (base + (i === 0 ? rem : 0)) / 100; out["d" + i] = ymd(addDays(start || new Date(), i * PLAN_EVERY)); out["p" + i] = false; }
  return out;
}
/* What a plan would cover right now: everything still owed. */
function planBase(kind, r){
  if(!r) return 0;
  if(kind === "order") return r.paid ? 0 : Number(r.total) || 0;
  const m = repairMoney(r); if(!m.lines.length) return 0;
  return r2((r.depositPaid ? 0 : m.fees) + (r.balancePaid ? 0 : m.balance));
}
const planOK = (kind, r) => !!r && !planRows(r.plan) && planBase(kind, r) >= PLAN_MIN && (kind === "order" ? ["new","prep"].includes(r.status) : ["quoted","approved","repairing","ready"].includes(r.status));
const planDue = r => { const x = planNext(r && r.plan); return x ? { stage:"plan", idx:x.i, amount:x.amount, n:planRows(r.plan).length, date:x.date, label:`Payment ${x.i + 1} of ${planRows(r.plan).length}`, what:"this plan payment" } : null; };
const isHeld = r => !!r && r.status === "ready" && (planRows(r.plan) ? !planRows(r.plan)[0].paid : !!repairDue(r));
function planSummary(p){
  const rows = planRows(p); if(!rows) return null;
  const total = r2(rows.reduce((t, x) => t + x.amount, 0)), paid = r2(rows.filter(x => x.paid).reduce((t, x) => t + x.amount, 0));
  const next = rows.find(x => !x.paid), today = ymd(new Date());
  return { rows, total, paid, left: r2(total - paid), count: rows.filter(x => x.paid).length, n: rows.length, next, late: !!(next && next.date && next.date < today), pct: total ? Math.round(paid / total * 100) : 0 };
}
function planTrackHTML(p){
  const s = planSummary(p); if(!s) return "";
  return `<div class="pltrack ${s.next ? "" : "done"}">
    <div class="plt-top"><div><span class="meta">Plan progress</span><b class="tnum">${money(s.paid)} <small>of ${money(s.total)} paid</small></b></div>
      <div class="plt-count"><b class="tnum">${s.count}<small>/${s.n}</small></b><span>payments</span></div></div>
    <div class="plt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.n}" aria-valuenow="${s.count}" aria-label="${s.count} of ${s.n} payments made">${s.rows.map(x => `<i class="${x.paid ? "on" : s.next && s.next.i === x.i ? "next" : ""}"></i>`).join("")}</div>
    <div class="plt-foot">${s.next ? `<span>Next: <b class="tnum">${money(s.next.amount)}</b> ${s.next.date ? `${s.late ? "was due" : "due"} <b>${esc(fmtDate(parseYmd(s.next.date)))}</b>` : ""}</span><span class="tnum">${money(s.left)} left</span>` : `<span><b>Paid in full.</b> Thanks</span><span class="tnum">${money(s.total)}</span>`}</div>
  </div>`;
}
function planCellHTML(t){
  const s = planSummary(t && t.plan); if(!s) return "";
  return `<div class="tr-plancell"><span class="meta">Payment plan</span><b class="tnum">${s.next ? `${s.count} of ${s.n} paid` : "Paid in full"}</b><small>${s.next ? `Next ${money(s.next.amount)}${s.next.date ? `, ${s.late ? "was due" : "due"} ${esc(fmtDate(parseYmd(s.next.date)))}` : ""}` : money(s.total)}</small><button class="linkbtn" type="button" data-goplan>See schedule ↓</button></div>`;
}
document.addEventListener("click", e => { if(e.target.closest("[data-goplan]")){ const el = document.querySelector(".pltrack"); el && el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"center" }); } });
function planSchedHTML(p, live){
  const rows = planRows(p); if(!rows) return "";
  const next = rows.find(x => !x.paid), today = ymd(new Date());
  return `${planTrackHTML(p)}<div class="plansched"><div class="pls-head"><span class="meta">Schedule · ${rows.length} payments</span><span class="pls-tag">0% interest · no fees</span></div>
    <ol>${rows.map(x => { const late = !x.paid && x.date && x.date < today, isNext = live && next && next.i === x.i;
      const bi = !x.paid && billSlot(curBills(), "plan", x.i), bu = bi && safeUrl(bi.url);
      const inv = !bi ? "" : bi.status === "scheduled" ? `<small class="pls-inv">Invoice emails ${esc(shortDay(new Date(bi.sendAt)))}</small>` : bu && ["open","overdue"].includes(bi.status) ? `<small class="pls-inv"><a href="${esc(bu)}" target="_blank" rel="noopener">Invoice sent · Pay ↗</a></small>` : "";
      return `<li class="${x.paid ? "done" : isNext ? "due" : ""}"><span class="pls-n tnum">${x.i + 1}</span><span class="pls-d">${x.date ? esc(fmtDate(parseYmd(x.date))) : "—"}${x.i === 0 ? "<small>Starts the plan</small>" : ""}${inv}</span><b class="tnum">${money(x.amount)}</b>${x.paid ? stamp("Paid", "good", "sm") : isNext ? stamp(late ? "Past due" : x.i === 0 ? "Due now" : "Up next", late ? "bad" : "warn", "sm") : `<span class="ps-wait">Upcoming</span>`}</li>`; }).join("")}</ol>
    <div class="pls-foot"><span>Total of payments</span><b class="tnum">${money(rows.reduce((t, x) => t + x.amount, 0))}</b></div></div>`;
}
function paySteps(r){
  if(planRows(r.plan)) return planSchedHTML(r.plan, ["approved","repairing","ready","returned"].includes(r.status));
  const m = repairMoney(r); if(!m.lines.length) return "";
  const depDone = r.depositPaid || m.fees === 0, balDone = r.balancePaid || m.items === 0, due = repairDue(r);
  const cell = (n, label, amt, sub, done, isDue, wait) => `<div class="ps ${done ? "done" : isDue ? "due" : ""}"><span class="meta">${n} · ${label}</span><b class="tnum">${money(amt)}</b><small>${sub}</small>${done ? stamp(amt ? "Paid" : "Nothing due", "good", "sm") : isDue ? stamp("Due now", "warn", "sm") : `<span class="ps-wait">${wait}</span>`}</div>`;
  return `<div class="paysteps">${cell("1", "Down payment", m.fees, "The fees. Due when you approve.", depDone, due && due.stage === "deposit", "After you approve")}${cell("2", "Balance", m.balance, m.tax ? `The items plus ${money(m.tax)} sales tax. Due when it's fixed.` : "The items. Due when it's fixed.", balDone, due && due.stage === "balance", "When it's done")}</div>`;
}
const canDecide = r => !!r && r.status === "quoted" && !!quoteLabel(r);
function decideHTML(r){
  return `<div class="decide btn-row"><button class="btn btn-bone" type="button" data-decide="approved">Approve ${esc(quoteLabel(r))}</button><button class="btn btn-ghost" type="button" data-decide="declined">Decline</button><span class="note">Nothing is fixed until you approve.</span></div>`;
}
/* Approve or decline. On the device that booked it, this updates the repair itself. Anywhere else, the
   tracking code is enough: it updates the tracking record, and the booking device and the Staff page pick it up. */
function wireDecide(root, forRepair){
  root.querySelectorAll("[data-decide]").forEach(b => b.onclick = async () => {
    const d = b.dataset.decide, r = forRepair || window.__myRepair;
    if(d === "declined" && b.dataset.confirm !== "1"){ b.dataset.confirm = "1"; b.textContent = "Tap again to decline"; return; }
    if(!db || !r || !r.number) return toast("Couldn't reach the shop. Try again in a minute.");
    const mine = !!myId && window.__myRepair && window.__myRepair.number === r.number;
    root.querySelectorAll("[data-decide]").forEach(x => x.disabled = true);
    try {
      if(mine){ await db.doc("repairs/" + myId).update({ decision:d, status:d }); if(r.tracked !== false) await syncTrack(r.number, { decision:d, status:d }); }
      else await db.doc("track/" + r.number).update({ decision:d, status:d, updatedAt:nowIso() });
      toast(d === "approved" ? "Approved. We'll start the repair." : "Declined. We'll return it as is.");
    }
    catch(e){ root.querySelectorAll("[data-decide]").forEach(x => x.disabled = false); toast("Couldn't send that. Try again."); }
  });
}
/* The repair shown on the Track page: this device's own record if it's the same code, otherwise the tracking record. */
let trackData = null;
function trackRepair(){
  const mine = window.__myRepair;
  if(mine && mine.number === trackShown) return mine;
  return trackData && trackData.kind === "repair" ? { ...trackData, number: trackShown, tracked: true } : null;
}
/* An approval made with the code on another device: bring this device's record (or the Staff copy) in line with it. */
function adoptDecision(r, t, write){
  if(!r || !t || r.status !== "quoted" || !["approved","declined"].includes(t.status) || t.decision !== t.status) return;
  write({ status:t.status, decision:t.decision });
}
/* The public tracking record only ever gets these fields. Staff notes, intake, logs, and contact info stay private. */
const TRACK_FIELDS = { repair:["status","model","issue","quote","lines","decision","depositPaid","balancePaid","plan","gotAt","backAt","partEta","partIn"], order:["status","date","slot","method","pay","paid","rescheduled","items","total","plan"] };
function syncTrack(code, patch, full){
  if(!db || !code) return Promise.resolve();
  const ref = db.doc("track/" + code);
  // Staff rewrite the whole record from the source of truth, which also repairs a record that went missing.
  if(full){ const t = trackOf(full.kind, full.data, full.uid); return ref.set(t).catch(() => ref.set(trackLite(t)).catch(() => {})); }
  const kind = code.startsWith("RX") ? "repair" : "order", p = {};
  TRACK_FIELDS[kind].forEach(k => { if(k in patch) p[k] = kind === "repair" && k === "lines" ? asLines(patch[k]) : patch[k]; });
  return ref.update({ ...p, updatedAt:nowIso() }).catch(() => ref.update({ ...trackLite(p), updatedAt:nowIso() }).catch(() => {}));
}
/* A student's device recreates its own tracking record if it's missing (the rules allow creating it, not changing someone else's). */
const healed = {};
function healTrack(kind, r){
  if(!db || !myId || !r || !r.tracked || !r.number || healed[r.number]) return;
  healed[r.number] = true;
  db.doc("track/" + r.number).get().then(s => {
    if(!s.exists){ const t = trackOf(kind, r, myId); delete t.plan; return setTrack(r.number, t); }
    if(kind === "repair") adoptDecision(r, s.data(), p => db.doc("repairs/" + myId).update(p));
  }).catch(() => {});
}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let tT; function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(tT); tT=setTimeout(()=>t.classList.remove("on"),2200); }
const store = { get(k,f){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; }catch(e){ return f; } }, set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }, del(k){ try{ localStorage.removeItem(k); }catch(e){} } };
const repairPrice = (dev, issue) => (settings.repairPrices?.[dev + ":" + issue] || "").trim() || "Free quote";


/* ================= 3D ================= */
const View = { ready:false, setModel(){}, setHinge(){}, setCam(){}, shots:{} };
let currentModel = "dell-3100";

function fallbackSVG(){
  return `<svg viewBox="0 0 320 200" aria-hidden="true"><path d="M70 28h180a8 8 0 0 1 8 8v108H62V36a8 8 0 0 1 8-8z" fill="#22262a"/><rect x="73" y="38" width="174" height="100" rx="2" fill="#151a1e"/><path d="M44 146h232l-10 22H54z" fill="#22262a"/><rect x="140" y="148" width="40" height="3" rx="1.5" fill="#101316"/></svg>`;
}
const lin = c => new THREE.Color(c).convertSRGBToLinear();
function roundedRect(w, d, r){
  const s = new THREE.Shape(), x = -w/2, y = -d/2;
  s.moveTo(x+r, y); s.lineTo(x+w-r, y); s.quadraticCurveTo(x+w, y, x+w, y+r);
  s.lineTo(x+w, y+d-r); s.quadraticCurveTo(x+w, y+d, x+w-r, y+d);
  s.lineTo(x+r, y+d); s.quadraticCurveTo(x, y+d, x, y+d-r);
  s.lineTo(x, y+r); s.quadraticCurveTo(x, y, x+r, y);
  return s;
}
function slab(w, d, t, r, b){
  const geo = new THREE.ExtrudeGeometry(roundedRect(w-2*b, d-2*b, Math.max(0.05, r-b)), { depth:Math.max(0.01, t-2*b), bevelEnabled:true, bevelThickness:b, bevelSize:b, bevelSegments:4, curveSegments:12 });
  geo.rotateX(-Math.PI/2); geo.translate(0, b, 0);
  return geo;
}
function drawAperture(x, cx, cy, R, color, lw, rot){
  const n = 10, r = R * 0.26, a0 = (rot || 0) - Math.PI/2;
  const V = Array.from({ length:n }, (_, k) => [r*Math.cos(a0 + 2*Math.PI*k/n), r*Math.sin(a0 + 2*Math.PI*k/n)]);
  x.save(); x.translate(cx, cy); x.strokeStyle = color; x.lineWidth = lw; x.lineCap = "round";
  x.beginPath(); x.arc(0, 0, R, 0, Math.PI*2); x.stroke();
  for(let k = 0; k < n; k++){
    const a = V[k], b = V[(k+1) % n]; let dx = b[0]-a[0], dy = b[1]-a[1]; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
    const B = 2*(b[0]*dx + b[1]*dy), Cc = b[0]*b[0] + b[1]*b[1] - R*R, t = (-B + Math.sqrt(B*B - 4*Cc)) / 2;
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + dx*t, b[1] + dy*t); x.stroke();
  }
  x.restore();
}
function drawBoot(x, m, t){
  // t: 0..1 progress through the boot screen
  x.fillStyle = "#0b1622"; x.fillRect(0,0,1366,768);
  const g = x.createRadialGradient(683, 340, 20, 683, 340, 520); g.addColorStop(0, `rgba(191,224,250,${0.10 + 0.12*t})`); g.addColorStop(1, "rgba(191,224,250,0)");
  x.fillStyle = g; x.fillRect(0,0,1366,768);
  x.shadowColor = "rgba(191,224,250,.8)"; x.shadowBlur = 24 * t;
  drawAperture(x, 683, 320, 120, `rgba(236,231,219,${0.35 + 0.65*t})`, 12, t * 0.6);
  x.shadowBlur = 0;
  x.fillStyle = `rgba(236,231,219,${t})`; x.font = "900 54px Archivo, 'Arial Black', Arial, sans-serif"; x.textAlign = "center"; x.fillText("PARADOSIS", 683, 520);
  x.font = "500 22px 'IBM Plex Mono', monospace"; x.fillStyle = `rgba(169,193,213,${t})`; x.fillText(m.short.toUpperCase() + "  ·  STARTING", 683, 562);
  x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(483, 610, 400, 6); x.fillStyle = "rgba(236,231,219,.85)"; x.fillRect(483, 610, 400 * t, 6);
  x.textAlign = "left";
}
function drawFlicker(x, on, level){
  x.fillStyle = on ? `rgba(${Math.round(30 + 120*level)},${Math.round(50 + 130*level)},${Math.round(70 + 150*level)},1)` : "#05090d";
  x.fillRect(0,0,1366,768);
  x.fillStyle = "rgba(0,0,0,.35)"; for(let i = 0; i < 768; i += 6) x.fillRect(0, i, 1366, 2);
}
function drawDesktop(x, m){
  const g = x.createLinearGradient(0,0,1366,768); g.addColorStop(0,"#617384"); g.addColorStop(.5,"#3f4b57"); g.addColorStop(1,"#232a31");
  x.fillStyle = g; x.fillRect(0,0,1366,768);
  x.globalAlpha = .06; x.fillStyle = "#000"; for(let i=0;i<768;i+=4) x.fillRect(0,i,1366,1);
  x.fillStyle = "#fff"; for(let i=0;i<1366;i+=5) x.fillRect(i,0,1,768);
  x.globalAlpha = 1;
  x.strokeStyle = "rgba(226,221,211,.18)"; x.lineWidth = 3;
  for(let i=0;i<4;i++){ x.beginPath(); x.arc(1080, 900, 300 + i*90, Math.PI*1.05, Math.PI*1.7); x.stroke(); }
  x.fillStyle = "#eef1f3"; x.font = "300 150px 'IBM Plex Sans', Arial, sans-serif"; x.fillText("7:42", 96, 300);
  x.font = "500 30px 'IBM Plex Mono', monospace"; x.fillStyle = "rgba(238,241,243,.72)";
  x.fillText("ΠΑΡΑΔΟΣΙΣ  //  " + m.short.toUpperCase(), 102, 360);
  x.fillStyle = "rgba(14,18,22,.55)"; x.fillRect(0, 708, 1366, 60);
  ["#e2ddd3","#a3cbab","#bccfe3","#e6c690","#b0bac3"].forEach((col,i)=>{ x.fillStyle = col; x.beginPath(); x.arc(583 + i*50, 738, 15, 0, Math.PI*2); x.fill(); });
  drawAperture(x, 1210, 160, 70, "rgba(236,231,219,.22)", 7);
}
function screenTexture(m, boot){
  const c = document.createElement("canvas"); c.width = 1366; c.height = 768;
  const x = c.getContext("2d");
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  let bootT = 0, done = !boot, lastPhase = "";
  if(done) drawDesktop(x, m); else drawFlicker(x, false, 0);
  // off -> flicker -> logo -> desktop
  t.tick = dt => {
    if(done) return;
    bootT += dt;
    if(bootT < 0.35){ if(lastPhase !== "off"){ drawFlicker(x, false, 0); t.needsUpdate = true; lastPhase = "off"; } return; }
    if(bootT < 1.0){ const on = Math.random() > 0.45; drawFlicker(x, on, Math.random()); if(on && Math.random() > 0.5) drawAperture(x, 683, 320, 120, "rgba(236,231,219,.5)", 12); t.needsUpdate = true; return; }
    if(bootT < 2.1){ drawBoot(x, m, Math.min(1, (bootT - 1.0) / 0.9)); t.needsUpdate = true; return; }
    drawDesktop(x, m); t.needsUpdate = true; done = true;
  };
  return t;
}
function buildLaptop(m, env, opts){
  const L = m.look, W = L.w, D = L.d, BT = L.base, LT = L.lid;
  const bin = [];
  const keep = o => { bin.push(o); return o; };
  const mat = (color, rough=0.78, metal=0.04) => keep(new THREE.MeshStandardMaterial({ color:lin(color), roughness:rough, metalness:metal, envMap:env||null, envMapIntensity:0.45 }));
  const mesh = (geo, material) => { const o = new THREE.Mesh(keep(geo), material); o.castShadow = true; o.receiveShadow = true; return o; };
  const group = new THREE.Group();
  const bodyM = mat(L.body), deckM = mat(L.deck, 0.85), keyM = mat(L.keys, 0.7), rubberM = L.bumper !== null ? mat(L.bumper, 0.95, 0) : null, darkM = mat(0x0b0d0f, 0.9);

  group.add(mesh(slab(W, D, BT, 1.25, 0.32), bodyM));
  if(rubberM){ const bump = mesh(slab(W+0.32, D+0.32, BT*0.5, 1.4, 0.14), rubberM); bump.position.y = BT*0.25; group.add(bump); }
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz]) => { const f = mesh(new THREE.CylinderGeometry(0.55,0.55,0.12,16), darkM); f.position.set(sx*(W/2-2.2), -0.04, sz*(D/2-2.0)); group.add(f); });
  const well = mesh(slab(W-2.4, 12.4, 0.06, 0.5, 0.02), deckM); well.position.set(0, BT-0.04, -D/2 + 7.9); group.add(well);
  const u = 1.86, rows = [
    { d:0.95, keys:Array(14).fill(1) },
    { d:1.5, keys:Array(14).fill(1) },
    { d:1.5, keys:[1.5, ...Array(11).fill(1), 1.5] },
    { d:1.5, keys:[1.75, ...Array(10).fill(1), 2.25] },
    { d:1.5, keys:[2.25, ...Array(10).fill(1), 1.75] },
    { d:1.5, keys:[1.25,1.25,1.25,6.25,1.25,1,1,1.75] }
  ];
  const count = rows.reduce((s,r)=>s+r.keys.length,0);
  const keyGeo = keep(THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(1, 0.2, 1, 2, 0.08) : new THREE.BoxGeometry(1, 0.2, 1));
  const keys = new THREE.InstancedMesh(keyGeo, keyM, count); keys.castShadow = true;
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0, z = -D/2 + 2.35;
  rows.forEach(r => { let x = -(14*u)/2; r.keys.forEach(k => { mx.compose(new THREE.Vector3(x + k*u/2, BT+0.07, z + r.d/2), q, new THREE.Vector3(k*u - 0.32, 1, r.d)); keys.setMatrixAt(i++, mx); x += k*u; }); z += r.d + 0.34; });
  group.add(keys);
  const pad = mesh(slab(10.2, 5.6, 0.04, 0.5, 0.015), mat(L.deck, 0.72)); pad.position.set(0, BT-0.01, D/2 - 4.1); group.add(pad);
  [[-1,-2.2,1.1],[-1,0.9,0.8],[1,-1.4,1.1],[1,1.8,0.5]].forEach(([s,pz,len]) => { const p = mesh(new THREE.BoxGeometry(0.16, 0.36, len), darkM); p.position.set(s*(W/2 + (rubberM?0.16:0.02)), BT*0.48, pz); group.add(p); });
  if(L.pen){ const pen = mesh(new THREE.CylinderGeometry(0.26,0.26,9,14), mat(0x1a1e22,0.6)); pen.rotation.x = Math.PI/2; pen.position.set(W/2 - 0.05, BT*0.5, D/2 - 5.5); group.add(pen); }

  // underside panel: vents, screws, speaker grilles, service label
  const uc = document.createElement("canvas"); uc.width = 1024; uc.height = 712;
  const ux = uc.getContext("2d"); const hexc = "#" + new THREE.Color(L.body).getHexString();
  ux.fillStyle = hexc; ux.fillRect(0,0,1024,712);
  ux.fillStyle = "rgba(255,255,255,.04)"; for(let yy=0; yy<712; yy+=3) ux.fillRect(0,yy,1024,1);
  ux.fillStyle = "rgba(0,0,0,.55)";
  for(let r=0; r<4; r++) for(let c=0; c<22; c++){ const vx = 280 + c*22, vy = 70 + r*26; ux.beginPath(); ux.roundRect ? ux.roundRect(vx, vy, 12, 18, 5) : ux.rect(vx, vy, 12, 18); ux.fill(); }
  [[80,560],[944,560]].forEach(([gx,gy]) => { for(let r=0;r<6;r++) for(let c=0;c<10;c++){ ux.beginPath(); ux.arc(gx - 45 + c*10, gy - 25 + r*10, 2.4, 0, Math.PI*2); ux.fill(); } });
  [[40,40],[984,40],[40,672],[984,672],[512,40],[512,672],[260,360],[764,360]].forEach(([sx,sy]) => { ux.fillStyle = "rgba(0,0,0,.6)"; ux.beginPath(); ux.arc(sx,sy,9,0,Math.PI*2); ux.fill(); ux.strokeStyle = "rgba(255,255,255,.18)"; ux.lineWidth = 2; ux.beginPath(); ux.moveTo(sx-5,sy); ux.lineTo(sx+5,sy); ux.moveTo(sx,sy-5); ux.lineTo(sx,sy+5); ux.stroke(); });
  ux.fillStyle = "#d8d4ca"; ux.fillRect(372, 300, 280, 140);
  ux.fillStyle = "#26303a"; ux.font = "700 26px 'IBM Plex Mono', monospace"; ux.fillText("PARADOSIS", 392, 342);
  ux.font = "500 17px 'IBM Plex Mono', monospace"; ux.fillText("REFURBISHED · " + m.short.toUpperCase(), 392, 372); ux.fillText(m.specs.size, 392, 398); ux.fillText("FTI · FORT WAYNE, IN", 392, 424);
  const utex = keep(new THREE.CanvasTexture(uc)); utex.encoding = THREE.sRGBEncoding; utex.anisotropy = 4;
  const under = new THREE.Mesh(keep(new THREE.ShapeGeometry(roundedRect(W-0.7, D-0.7, 1.0))), keep(new THREE.MeshStandardMaterial({ map:utex, roughness:0.85, metalness:0.02, envMap:env||null, envMapIntensity:0.3 })));
  { const pos = under.geometry.attributes.position, uv = under.geometry.attributes.uv; for(let q=0; q<pos.count; q++){ uv.setXY(q, (pos.getX(q) + (W-0.7)/2)/(W-0.7), (pos.getY(q) + (D-0.7)/2)/(D-0.7)); } uv.needsUpdate = true; }
  under.rotation.x = Math.PI/2; under.position.y = -0.015; group.add(under);
  [[-1,-1],[1,-1]].forEach(([sx]) => { const strip = mesh(new THREE.BoxGeometry(W*0.36, 0.14, 0.8), darkM); strip.position.set(sx*(W*0.2), -0.05, -D/2 + 1.6); group.add(strip); });

  const barrels = [];
  const addBarrel = (x, len) => { const b = mesh(new THREE.CylinderGeometry(0.62, 0.62, len, 20), rubberM || bodyM); b.rotation.z = Math.PI/2; b.position.x = x; group.add(b); barrels.push(b); };
  if(L.hinge === "single") addBarrel(0, W*0.7); else { addBarrel(-W*0.33, 4.2); addBarrel(W*0.33, 4.2); }

  const pivot = new THREE.Group(); group.add(pivot);
  const lidG = new THREE.Group(); pivot.add(lidG);
  const lid = mesh(slab(W, D, LT, 1.25, 0.26), bodyM); lid.position.set(0, -LT/2, D/2); lidG.add(lid);
  if(rubberM){ const lb = mesh(slab(W+0.28, D+0.28, LT*0.5, 1.38, 0.12), rubberM); lb.position.set(0, -LT/4, D/2); lidG.add(lb); }
  const bez = new THREE.Mesh(keep(new THREE.ShapeGeometry(roundedRect(W-1.0, D-1.0, 0.9))), keep(new THREE.MeshStandardMaterial({ color:lin(0x0a0c0e), roughness:0.35, envMap:env||null, envMapIntensity:0.6, side:THREE.DoubleSide })));
  bez.rotation.x = Math.PI/2; bez.position.set(0, -LT/2 - 0.012, D/2); lidG.add(bez);
  const sw = 25.6, sh = 14.4;
  const scrTex = keep(screenTexture(m, !!(opts && opts.boot)));
  const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(sw, sh)), keep(new THREE.MeshBasicMaterial({ map:scrTex, toneMapped:false })));
  screen.rotation.x = Math.PI/2; screen.position.set(0, -LT/2 - 0.02, 3.0 + sh/2); lidG.add(screen);
  const cam = new THREE.Mesh(keep(new THREE.CircleGeometry(0.2, 18)), darkM); cam.rotation.x = Math.PI/2; cam.position.set(0, -LT/2 - 0.022, D - 0.95); lidG.add(cam);
  const plate = new THREE.Mesh(keep(new THREE.ShapeGeometry(roundedRect(4.2, 1.1, 0.3))), mat(Math.max(0, L.body - 0x050505), 0.6));
  plate.rotation.x = -Math.PI/2; plate.position.set(0, LT/2 + 0.012, D*0.62); lidG.add(plate);

  function setHinge(a){
    const t = Math.max(0, Math.min(360, a)) / 360;
    const py = BT * (1 - t);
    pivot.position.set(0, py, -D/2);
    lidG.position.y = (LT/2 + 0.03) * Math.cos(t * Math.PI);
    pivot.rotation.x = -a * Math.PI / 180;
    barrels.forEach(b => b.position.set(b.position.x, Math.max(0.62, py), -D/2 - 0.15));
  }
  setHinge(110);
  return { group, setHinge, tick: dt => scrTex.tick(dt), max:m.maxHinge, dispose(){ bin.forEach(o => o.dispose && o.dispose()); } };
}
function makeEnv(renderer){
  try { if(THREE.RoomEnvironment){ const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture; pm.dispose(); return t; } } catch(e){}
  return null;
}
function makeLights(scene){
  scene.add(new THREE.HemisphereLight(0xe3e9ef, 0x1d2329, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.15); key.position.set(18, 42, 26); key.castShadow = true;
  key.shadow.mapSize.set(1024,1024); Object.assign(key.shadow.camera, { left:-30, right:30, top:30, bottom:-30 }); key.shadow.radius = 6; key.shadow.bias = -0.0008;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbccfe3, 0.55); rim.position.set(-30, 18, -34); scene.add(rim);
  const under = new THREE.DirectionalLight(0xbfe0fa, 0.6); under.position.set(6, -40, 14); scene.add(under);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity:0.38 }));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.1; ground.receiveShadow = true; scene.add(ground);
  return ground;
}
function initThree(){
  if(!window.THREE || !THREE.OrbitControls) throw new Error("three unavailable");
  const canvas = $("#scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const env = makeEnv(renderer);
  const scene = new THREE.Scene(); const ground = makeLights(scene);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 400);
  camera.position.set(38, 27, 52);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.target.set(0, 5.5, 0);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.12; controls.maxPolarAngle = Math.PI - 0.12;
  controls.autoRotate = !reduceMotion; controls.autoRotateSpeed = 0.8;
  canvas.style.touchAction = "pan-y";
  let idleT, camGoal = null; controls.addEventListener("start", () => { controls.autoRotate = false; camGoal = null; clearTimeout(idleT); });
  const CAMS = { front:[38,27,52], side:[64,9,3], under:[24,-40,32] };
  function setCam(k){ camGoal = new THREE.Vector3(...CAMS[k]); controls.autoRotate = false; clearTimeout(idleT); if(!reduceMotion) idleT = setTimeout(() => { controls.autoRotate = true; }, 9000); }
  controls.addEventListener("end", () => { clearTimeout(idleT); if(!reduceMotion) idleT = setTimeout(()=>controls.autoRotate = true, 5000); });

  let laptop = null, target = 110, hinge = 110, popT = 1;
  function setModel(id){
    if(laptop){ scene.remove(laptop.group); laptop.dispose(); }
    laptop = buildLaptop(model(id), env, { boot: !reduceMotion }); scene.add(laptop.group);
    target = Math.min(target, laptop.max); popT = reduceMotion ? 1 : 0;
  }
  function resize(){
    const r = canvas.getBoundingClientRect(); if(!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = camera.aspect < 1.2 ? 40 : 30;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  let lastT = performance.now();
  (function frame(){
    requestAnimationFrame(frame);
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if(!visible || !laptop) return;
    laptop.tick(dt);
    hinge += (target - hinge) * (reduceMotion ? 1 : 0.12);
    laptop.setHinge(hinge);
    if(popT < 1){ popT = Math.min(1, popT + 0.06); laptop.group.scale.setScalar(0.92 + 0.08 * (1 - Math.pow(1-popT, 3))); }
    if(camGoal){ camera.position.lerp(camGoal, reduceMotion ? 1 : 0.08); if(camera.position.distanceTo(camGoal) < 0.3) camGoal = null; }
    ground.visible = camera.position.y > 0.4;
    controls.update(); renderer.render(scene, camera);
  })();
  setModel(currentModel);

  try{
    const sr = new THREE.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true });
    sr.setPixelRatio(1); sr.setSize(960, 600); sr.outputEncoding = THREE.sRGBEncoding; sr.toneMapping = THREE.ACESFilmicToneMapping;
    sr.shadowMap.enabled = true; sr.shadowMap.type = THREE.PCFSoftShadowMap;
    const env2 = makeEnv(sr);
    const s2 = new THREE.Scene(); makeLights(s2);
    const c2 = new THREE.PerspectiveCamera(27, 960/600, 1, 400); c2.position.set(-42, 31, 59); c2.lookAt(0, 6.4, 0);
    MODELS.forEach(m => { const l = buildLaptop(m, env2); l.setHinge(108); s2.add(l.group); sr.render(s2, c2); View.shots[m.id] = sr.domElement.toDataURL("image/png"); s2.remove(l.group); l.dispose(); });
    sr.dispose(); if(sr.forceContextLoss) sr.forceContextLoss();
  }catch(e){}
  Object.assign(View, { ready:true, setModel, setCam, setHinge:a => { target = a; } });
}
try { initThree(); } catch(e) { $("#scene").hidden = true; $("#fallbackArt").hidden = false; $("#fallbackArt").innerHTML = fallbackSVG(); }

/* ================= viewer controls ================= */
const hingeRange = $("#hingeRange"), hingeOut = $("#hingeOut");
function modeName(a, max){ if(a < 8) return "Closed"; if(a <= 190 || max <= 180) return a > 170 ? "Flat" : "Laptop mode"; if(a < 300) return "Tent mode"; return "Tablet mode"; }
function syncHingeUI(){ hingeOut.textContent = hingeRange.value + "°"; $("#modeLbl").textContent = modeName(+hingeRange.value, model(currentModel).maxHinge); }
function renderViewTabs(){
  $("#viewTabs").innerHTML = MODELS.map(m => `<button type="button" data-view="${m.id}" aria-pressed="${m.id===currentModel}">${esc(m.short)}</button>`).join("");
  document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => showModel(b.dataset.view, false));
}
function showModel(id, scroll){
  currentModel = id; renderViewTabs();
  const m = model(id);
  hingeRange.max = m.maxHinge; if(+hingeRange.value > m.maxHinge) hingeRange.value = m.maxHinge;
  syncHingeUI(); View.setModel(id); View.setHinge(+hingeRange.value);
  $("#quickPrice").textContent = money(price(id)); syncQuick();
  $("#dimLbl").textContent = `${m.specs.size} · ${m.specs.weight.replace("From ","")}`;
  if(scroll) location.hash = "#top";
}
hingeRange.addEventListener("input", () => { syncHingeUI(); View.setHinge(+hingeRange.value); });
$("#quickAdd").onclick = () => addToCart(currentModel);
document.querySelectorAll("[data-cam]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-cam]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  if(b.dataset.cam === "side" && +hingeRange.value < 60){ hingeRange.value = 110; syncHingeUI(); View.setHinge(110); }
  View.setCam(b.dataset.cam);
});
function syncQuick(){ const so = soldOut(currentModel); $("#quickAdd").disabled = so; $("#quickAdd").textContent = so ? "Sold out" : "Add to cart"; }

/* ================= lineup ================= */
function stockBadge(id){ const n = stockOf(id); if(n === null) return ""; if(n === 0) return `<span class="pill c-bad">Sold out</span>`; if(n <= 5) return `<span class="pill c-warn">${n} left</span>`; return `<span class="pill c-good">In stock</span>`; }
const GRADE_PICK = { "9":"hp-g9", "10":"dell-3100", "11":"dell-3100", "12":"yoga-500w" };
let myGrade = store.get("paradosis-grade", "");
const shortScreen = v => String(v).replace(/\s*\(.*\)/, "");
function renderLineup(){
  const pick = GRADE_PICK[myGrade] || "";
  $("#gradePick").innerHTML = `<span class="meta">Your grade</span>${["9","10","11","12"].map(g => `<button type="button" data-grade="${g}" aria-pressed="${myGrade === g}">${g}<small>th</small></button>`).join("")}${myGrade ? `<button type="button" class="gp-clear" data-grade="">Show all</button>` : ""}`;
  $("#lineupGrid").classList.toggle("picking", !!pick);
  $("#lineupGrid").innerHTML = MODELS.map((m, i) => `
    <article class="card lu ${pick === m.id ? "picked" : ""}" id="card-${m.id}">
      <header class="lu-top"><span class="lu-no tnum">A-0${i + 1}</span><span class="lu-grade">${esc(m.grade)}</span><span class="lu-cls">${esc(m.cls)}</span></header>
      <div class="shot">${pick === m.id ? `<span class="lu-match">Your grade's model</span>` : ""}
        ${View.shots[m.id] ? `<img src="${View.shots[m.id]}" alt="3D render of the ${esc(m.name)}">` : fallbackSVG()}
        <button class="lu-3d" type="button" data-inspect="${m.id}" aria-label="View the ${esc(m.name)} in 3D">3D view</button></div>
      <div class="body">
        <div><p class="meta">${esc(m.os)} · ${m.specs.touch === "No" ? "Clamshell" : "2-in-1 touchscreen"}</p><h3>${esc(m.name)}</h3></div>
        <p class="for">${esc(m.blurb)}</p>
        <dl class="lu-specs">
          <div><dt>Screen</dt><dd>${esc(shortScreen(m.specs.screen))}</dd></div>
          <div><dt>Chip</dt><dd>${esc(m.specs.chip.replace("Intel ", ""))}</dd></div>
          <div><dt>Memory</dt><dd>${esc(m.specs.ram)}</dd></div>
          <div><dt>Storage</dt><dd>${esc(m.specs.storage)}</dd></div>
        </dl>
        <div class="buy">
          <div class="lu-price"><div><span class="meta">Price</span><p class="price tnum">${money(price(m.id))}</p></div>${stockBadge(m.id)}</div>
          <p class="price-note">Charger in the box · reset and tested · about 7 days</p>
          <ul class="lu-adds" aria-label="Add-ons">${ADDONS.filter(a => addonFits(a, m.id)).map(a => `<li>+ ${esc(a.name.replace(", installed", "").replace("UZBL Air clear case", "Clear case").replace("Spare 45W USB-C charger", "Spare charger"))}</li>`).join("")}</ul>
          <div class="lu-btns btn-row"><button class="btn btn-bone" type="button" data-add="${m.id}" ${soldOut(m.id) ? "disabled" : ""}>${soldOut(m.id) ? "Sold out" : "Add to cart"}</button><button class="btn btn-ghost" type="button" data-inspect="${m.id}">View in 3D</button></div>
        </div>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-grade]").forEach(b => b.onclick = () => { myGrade = b.dataset.grade; store.set("paradosis-grade", myGrade); renderLineup(); if(myGrade) document.getElementById("card-" + GRADE_PICK[myGrade])?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"nearest" }); });
  document.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addToCart(b.dataset.add));
  document.querySelectorAll("[data-inspect]").forEach(b => b.onclick = () => showModel(b.dataset.inspect, true));
  $("#compareBody").innerHTML = SPEC_ROWS.map(([k,l]) => `<tr><th scope="row">${l}</th>${MODELS.map(m=>`<td>${Array.isArray(m.specs[k]) ? m.specs[k].map(esc).join("<br>") : esc(m.specs[k])}</td>`).join("")}</tr>`).join("")
    + `<tr><th scope="row">Clear case</th>${MODELS.map(m=>`<td>${m.case ? "UZBL Air · " + money(addonPrice("case")) : "Not offered"}</td>`).join("")}</tr>`
    + `<tr><th scope="row">Price</th>${MODELS.map(m=>`<td class="tnum"><b>${money(price(m.id))}</b></td>`).join("")}</tr>`;
  labelRows($("#compareBody"));
}
document.querySelectorAll("[data-foot-model]").forEach(a => a.addEventListener("click", () => setTimeout(() => document.getElementById("card-" + a.dataset.footModel)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }), 80)));

/* ================= cart & checkout ================= */
let cart = store.get("paradosis-cart", []).filter(i => model(i.id)).map(i => ({ ...i, addons: i.addons || (i.withCase ? ["case"] : []) }));
let promoCode = store.get("paradosis-promo", "");
const saveCart = () => store.set("paradosis-cart", cart);
let view = "cart", lastOrder = null;
let draft = store.get("paradosis-draft", {});
const openAddons = new Set();
const subtotal = () => r2(cart.reduce((s,i)=>s+itemPrice(i),0));
/* Indiana sales tax on a laptop order: on the laptops and goods, not on "Setup and transfer" (a
   separately listed service). A promo comes off before tax. The payment server works this out the same way. */
const UNTAXED_ADDONS = ["setup"];
const taxableOf = i => r2(itemPrice(i) - validAddons(i).filter(a => UNTAXED_ADDONS.includes(a)).reduce((s,a)=>s+addonPrice(a),0));
const salesTax = () => { const sub = subtotal(), tx = r2(cart.reduce((s,i)=>s+taxableOf(i),0)); return sub ? taxOn(tx - promoOff(sub) * tx / sub) : 0; };
const total = () => r2(subtotal() - promoOff(subtotal()) + salesTax());
function addToCart(id){ if(soldOut(id)) return; cart.push({ id, addons:[], key:Math.random().toString(36).slice(2,8) }); saveCart(); view = "cart"; renderCart(); openCart(); bumpCart(); toast("Added. Pick any add-ons below."); }
function openCart(){ $("#drawer").classList.add("on"); $("#scrim").classList.add("on"); $("#drawer").setAttribute("aria-hidden","false"); $("#closeCart").focus(); }
function closeCart(){ $("#drawer").classList.remove("on"); $("#scrim").classList.remove("on"); $("#drawer").setAttribute("aria-hidden","true"); if(view==="done"){ view="cart"; renderCart(); } }
$("#cartBtn").onclick = openCart; $("#closeCart").onclick = closeCart; $("#scrim").onclick = closeCart;
document.addEventListener("keydown", e => { if(e.key==="Escape") closeCart(); });
const slotOptions = sel => settings.slots.map(s => `<option ${s===sel?"selected":""}>${esc(s)}</option>`).join("");

function renderCart(){
  $("#cartCount").textContent = cart.length;
  const body = $("#drawerBody");
  if(view === "done" && lastOrder){ $("#drawerTitle").textContent = "Order placed"; body.innerHTML = confirmHTML(lastOrder); wireConfirm(); return; }
  $("#drawerTitle").textContent = "Your cart";
  if(!cart.length){ body.innerHTML = `<p class="d-empty">Your cart is empty.<br>Pick a laptop to get started.</p><a class="btn btn-ghost" href="#laptops" id="browse">Browse laptops</a>`; $("#browse").onclick = closeCart; return; }
  const method = draft.method || "commons", pay = draft.pay === "cash" ? "cash" : "online";
  body.innerHTML = `
    <div>${cart.map(i => { const m = model(i.id); return `
      <div class="line-item"><span class="li-name">${esc(m.name)}</span><span class="li-price tnum">${money(itemPrice(i))}</span>
      <span class="li-meta">${esc(m.os)} · charger included · ${money(price(m.id))}</span><button class="li-remove" type="button" data-rm="${i.key}">Remove</button>
      <details class="addons" data-addkey="${i.key}" ${validAddons(i).length || openAddons.has(i.key) || cart.length === 1 ? "open" : ""}><summary><span class="step-lbl">Make it yours</span><span class="ad-sum">${validAddons(i).length ? `${validAddons(i).length} added` : `${ADDONS.filter(a=>addonFits(a,m.id)).length} options`}</span></summary>
        ${ADDONS.filter(a=>addonFits(a,m.id)).map(a => `<label class="addon"><input type="checkbox" id="ad-${i.key}-${a.id}" data-addon="${i.key}" value="${a.id}" ${validAddons(i).includes(a.id)?"checked":""}><span><b>${esc(a.name)}</b> <span class="tnum">+${money(addonPrice(a.id))}</span><br><small>${esc(a.note)}</small></span></label>`).join("")}
        ${KIT.every(k => ADDONS.find(a=>a.id===k && addonFits(a,m.id))) && Number(settings.kitSave) > 0 ? `<p class="kit ${hasKit(i)?"on":""}">${hasKit(i) ? `Backpack kit applied: −${money(settings.kitSave)}` : `Add the case, charger, and protector together and save ${money(settings.kitSave)}.`}</p>` : ""}
      </details></div>`; }).join("")}</div>
    <div class="sumcard"><p class="step-lbl">Order summary</p>
    <div class="promo"><div class="field" style="flex:1"><label for="f-promo">Promo code</label><input id="f-promo" value="${esc(promoCode)}" autocapitalize="characters" placeholder="Optional"></div><button class="btn btn-ghost btn-sm" type="button" id="applyPromo">Apply</button></div>
    ${promoCode && !findPromo(promoCode) ? `<p class="err">That code isn't valid.</p>` : ""}
    <div class="totals tnum"><div><span>Subtotal</span><span>${money(subtotal())}</span></div>
      ${promoOff(subtotal()) ? `<div class="c-good"><span>Promo ${esc(promoCode.toUpperCase())}</span><span>−${money(promoOff(subtotal()))}</span></div>` : ""}
      <div><span>Delivery</span><span>Included</span></div>
      <div><span>Sales tax <small>Indiana 7%</small></span><span>${money(salesTax())}</span></div>
      <div class="grand"><span>Total</span><span>${money(total())}</span></div><div class="note"><span>Charged today</span><span>$0.00</span></div></div></div>
    <form id="checkout" novalidate>
      <p class="step-lbl step-n"><span class="sn">1</span>Delivery</p>
      <div class="choices" role="radiogroup" aria-label="Delivery method">${Object.entries(METHODS).map(([k,v]) => `
        <label class="choice"><input type="radio" name="method" id="m-${k}" value="${k}" ${k===method?"checked":""}><svg aria-hidden="true"><use href="#${v.icon}"/></svg><b>${v.name}</b><small>${v.note}</small></label>`).join("")}</div>
      <div class="field" id="addrWrap"><label for="f-addr">Home address</label><input id="f-addr" name="addr" autocomplete="street-address"></div>
      <div class="field" id="lockerWrap"><label for="f-locker">Locker number and hallway</label><input id="f-locker" name="locker" placeholder="e.g. 1142, B hall"></div>
      <div class="row2 dt-row">
        <div class="field"><label for="f-date" id="dateLbl">Preferred date</label><input id="f-date" name="date" type="date"></div>
        <div class="field" id="slotWrap"><label for="f-slot" id="slotLbl">Time</label><select id="f-slot" name="slot">${slotOptions(draft.slot)}</select></div>
      </div>
      <p class="note" id="dateNote"></p>
      <p class="step-lbl step-n"><span class="sn">2</span>Payment</p>
      <div class="choices" role="radiogroup" aria-label="Payment method">${Object.entries(PAYS).map(([k,v]) => `
        <label class="choice"><input type="radio" name="pay" id="p-${k}" value="${k}" ${k===pay?"checked":""}><svg aria-hidden="true"><use href="#${v.icon}"/></svg><b>${v.name}</b><small>${v.note}</small></label>`).join("")}</div>
      <p class="note" id="payNote"></p>
      <p class="step-lbl step-n"><span class="sn">3</span>You</p>
      <div class="row2">
        <div class="field"><label for="f-name">Full name</label><input id="f-name" name="name" autocomplete="name"></div>
        <div class="field"><label for="f-grade">Grade</label><select id="f-grade" name="grade"><option value="">Select</option><option>9th</option><option>10th</option><option>11th</option><option>12th</option><option>Parent / other</option></select></div>
      </div>
      <div class="field"><label for="f-contact">Email or phone</label><input id="f-contact" name="contact"></div>
      <div class="field"><label for="f-notes">Notes (optional)</label><textarea id="f-notes" name="notes" placeholder="Anything we should know?"></textarea></div>
      ${myOrderData && !["delivered","cancelled"].includes(myOrderData.status) ? `<p class="note">You already have an open order. Placing this one replaces it.</p>` : ""}
      <div class="agree agree-sm">
        <label class="check" for="f-agree"><input type="checkbox" id="f-agree" name="agree"> <span>I agree to the <a href="#terms" data-polclose>Terms of Sale</a> (with the <a href="#payment-policy" data-polclose>Payment and Non-Payment Policy</a> and <a href="#warranty" data-polclose>Limited Warranty</a>), the <a href="#e-sign" data-polclose>Electronic Records Consent</a>, and the <a href="#privacy" data-polclose>Privacy Policy</a>.</span></label>
        <label class="check" for="f-adult"><input type="checkbox" id="f-adult" name="adult"> <span>I'm 18 or older, or my parent or guardian agrees.</span></label>
      </div>
      <p class="err" id="formErr" hidden></p>
      <div class="place-bar"><div class="pb-total"><span class="meta">Total</span><b class="tnum">${money(total())}</b></div><button class="btn btn-bone" type="submit" id="placeBtn">Place order</button></div>
      <p class="note">Placing an order doesn't charge you. You can cancel any time before delivery.</p>
    </form>`;
  body.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { cart = cart.filter(i=>i.key!==b.dataset.rm); saveCart(); renderCart(); });
  body.querySelectorAll("[data-addkey]").forEach(d => d.addEventListener("toggle", () => { d.open ? openAddons.add(d.dataset.addkey) : openAddons.delete(d.dataset.addkey); }));
  body.querySelectorAll("[data-addon]").forEach(c => c.onchange = () => { const it = cart.find(x=>x.key===c.dataset.addon); if(!it) return; it.addons = (it.addons||[]).filter(a => a !== c.value); if(c.checked) it.addons.push(c.value); saveCart(); renderCart(); });
  $("#applyPromo").onclick = () => { promoCode = $("#f-promo").value.trim().toUpperCase(); store.set("paradosis-promo", promoCode); renderCart(); if(promoCode && findPromo(promoCode)) toast("Promo applied"); };
  const f = $("#checkout");
  ["addr","locker","name","grade","contact","notes"].forEach(k => { if(draft[k]) f.elements[k].value = draft[k]; });
  const sync = () => {
    const mth = f.elements.method.value;
    $("#addrWrap").hidden = mth !== "mail"; $("#lockerWrap").hidden = mth !== "locker"; $("#slotWrap").hidden = mth === "mail";
    const min = earliestDate(mth), max = latestDate();
    f.elements.date.min = ymd(min); f.elements.date.max = ymd(max);
    const cur = f.elements.date.value;
    if(!cur || cur < ymd(min) || cur > ymd(max)) f.elements.date.value = (draft.date && draft.date >= ymd(min) && draft.date <= ymd(max)) ? draft.date : ymd(min);
    $("#dateLbl").textContent = mth === "mail" ? "Preferred arrival" : "Preferred date";
    $("#dateNote").textContent = `Choose ${fmtDate(min)} to ${fmtDate(max)}${mth==="mail" ? "" : ", school days only"}. Most orders take about 7 days. If yours will be later, we'll post the new date here.`;
    $("#p-cash").disabled = mth === "mail";
    if(mth === "mail" && f.elements.pay.value !== "online") $("#p-online").checked = true;
    const pv = f.elements.pay.value;
    $("#slotLbl").textContent = mth === "locker" && pv !== "online" ? "Meet us to pay at" : "Time";
    $("#slotWrap").hidden = mth === "mail" || (mth === "locker" && pv === "online");
    $("#payNote").textContent = mth === "mail" ? "Mailed orders are paid online before they ship." :
      pv === "online" ? "After you place the order, pay online: card, Apple Pay, Google Pay, and more through Stripe. Want to split it? Choose Pay over time on the Track page: 2 to 4 payments, no interest." :
      mth === "locker" ? "For locker drops paid at hand-off, we meet you at the time you pick to collect payment, then leave it in your locker." :
      "You'll pay when we hand it to you, after you've checked it over.";
  };
  sync();
  f.addEventListener("change", sync);
  f.addEventListener("input", () => { ["method","pay","addr","locker","date","slot","name","grade","contact","notes"].forEach(k => draft[k] = f.elements[k].value); store.set("paradosis-draft", draft); });
  f.addEventListener("submit", submitOrder);
}

async function submitOrder(e){
  e.preventDefault();
  const f = e.target, v = k => (f.elements[k].value || "").trim(), err = $("#formErr");
  const mth = v("method"), pay = v("pay"), miss = [];
  if(mth==="mail" && !v("addr")) miss.push("your home address");
  if(mth==="locker" && !v("locker")) miss.push("your locker number");
  if(!v("date")) miss.push("a delivery date");
  if(!v("name")) miss.push("your name");
  if(!v("grade")) miss.push("your grade");
  if(!v("contact")) miss.push("an email or phone number");
  let problem = miss.length ? "Please add " + miss.join(", ") + "." : (!f.elements.agree.checked || !f.elements.adult.checked) ? "Please agree to the Terms of Sale and Privacy Policy. If you're under 18, a parent or guardian needs to agree too." : "";
  if(!problem){
    if(v("date") < f.elements.date.min || v("date") > f.elements.date.max) problem = `Pick a date between ${fmtDate(parseYmd(f.elements.date.min))} and ${fmtDate(parseYmd(f.elements.date.max))}.`;
    else if(mth !== "mail" && isWeekend(parseYmd(v("date")))) problem = "Locker drops and Commons hand-offs happen on school days. Pick a weekday.";
    else if(mth === "mail" && pay !== "online") problem = "Mailed orders need to be paid online before they ship.";
  }
  if(problem){ err.textContent = problem; err.hidden = false; return; }
  err.hidden = true;
  const placed = new Date();
  const needsSlot = mth === "commons" || (mth === "locker" && pay !== "online");
  const order = {
    number: genCode("PD"), tracked:true,
    name:v("name"), grade:v("grade"), contact:v("contact"), method:mth, pay, paid:false,
    addr: mth==="mail" ? v("addr") : "", locker: mth==="locker" ? v("locker") : "", slot: needsSlot ? v("slot") : "",
    date:v("date"), notes:v("notes"),
    items: cart.map(i => { const m = model(i.id); return { id:m.id, model:m.name, addonIds:validAddons(i), addons:validAddons(i).map(a => ADDONS.find(x=>x.id===a).name), kit:hasKit(i), price:itemPrice(i) }; }),
    promo: findPromo(promoCode) ? promoCode.toUpperCase() : "", promoOff: promoOff(subtotal()), tax: salesTax(),
    total: total(), placedAt: placed.toISOString(), status:"new", rescheduled:false,
    agreed:{ doc:"sale", version:POLICY_VERSION, guardian:true, at:placed.toISOString() }
  };
  $("#placeBtn").disabled = true; $("#placeBtn").textContent = "Placing order…";
  const saved = await writeMine("orders", order);
  if(saved){ try { await db.doc("track/" + order.number).set(trackOf("order", order, myId)); } catch(e){} rememberCode(order); }
  lastOrder = { ...order, saved };
  cart = []; saveCart(); draft = {}; store.del("paradosis-draft"); promoCode = ""; store.del("paradosis-promo");
  view = "done"; renderCart();
}
function whereText(o){
  if(o.method==="mail") return "Mailed to " + o.addr;
  if(o.method==="locker") return "Locker " + o.locker + (o.slot ? ` (meet to pay at ${o.slot})` : "");
  return "The Commons at " + (o.slot || "a set time");
}
const itemAddons = i => i.addons || (i.case ? ["UZBL Air clear case"] : []);
function payText(o){ return o.paid ? "Paid" : PAYS[o.pay]?.name || "Pay at hand-off"; }
function orderText(o){
  return `Paradosis order ${o.number}\n${o.name} (${o.grade}) · ${o.contact}\n` +
    o.items.map(i=>`- ${i.model}${itemAddons(i).length ? " + " + itemAddons(i).join(", ") : ""}: ${money(i.price)}`).join("\n") + (o.promo ? `\nPromo ${o.promo}: -${money(o.promoOff)}` : "") + (o.tax ? `\nIndiana sales tax: ${money(o.tax)}` : "") +
    `\nTotal: ${money(o.total)} · ${payText(o)}\nDelivery: ${whereText(o)}\nDate: ${fmtDate(parseYmd(o.date))}` + (o.notes?`\nNotes: ${o.notes}`:"");
}
function payInstructions(o){
  if(o.pay !== "online") return `<div class="paybox"><b>Pay ${money(o.total)} in cash at hand-off</b><span class="note">Exact change helps.${o.method==="locker" && o.slot ? ` We'll meet you at ${esc(o.slot)} to collect before leaving it in your locker.` : ""}</span></div>`;
  return payChooserHTML(`Pay ${money(o.total)}${o.method==="mail" ? " so we can ship it" : " now"}`);
}
const contactLine = () => settings.contact || DEFAULTS.contact;
function payChooserHTML(title, extra){
  return `<div class="paybox paychoose">
    <div class="pc-head"><b>${title}</b><span class="pc-safe"><svg aria-hidden="true"><use href="#i-lock"/></svg>Secure checkout</span></div>
    <div class="paypane" data-paypane></div><span class="note" data-paystate aria-live="polite"></span>${extra || ""}</div>`;
}
function wirePayChooser(root, o){
  const pane = root.querySelector("[data-paypane]"), st = root.querySelector("[data-paystate]");
  if(!pane) return;
  if(st) st.textContent = "";
  renderPayMethod("card", pane, o);
}
function confirmHTML(o){
  const contact = contactLine() ? `<p>Send it to: <span class="contact-line">${esc(contactLine())}</span></p>` : "";
  const fresh = !o.__shown; o.__shown = true;
  return `<div class="confirm">
    <div class="receipt ${fresh ? "print" : ""}">
      <div class="rc-head"><b>PARADOSIS</b><span>Faros Technologies Inc.</span></div>
      <div class="rc-code"><span>Tracking code</span><b class="tnum">${esc(o.number)}</b></div>
      <ul class="rc-lines">${(o.items||[]).map(i => `<li><span>${esc(i.model)}${itemAddons(i).length ? `<small>+ ${esc(itemAddons(i).join(", "))}</small>` : ""}</span><span class="tnum">${money(i.price)}</span></li>`).join("")}
        ${o.promo ? `<li><span>Promo ${esc(o.promo)}</span><span class="tnum">−${money(o.promoOff)}</span></li>` : ""}
        ${o.tax ? `<li><span>Indiana sales tax <small>7%</small></span><span class="tnum">${money(o.tax)}</span></li>` : ""}</ul>
      <div class="rc-total"><span>Total</span><b class="tnum">${money(o.total)}</b></div>
      <div class="rc-foot"><dl class="rc-meta"><dt>Delivery</dt><dd>${esc(whereText(o))}</dd><dt>Target</dt><dd>${fmtDate(parseYmd(o.date))}</dd><dt>Payment</dt><dd>${esc(PAYS[o.pay]?.name || "")}</dd></dl>
      ${slot(`<span class="stamp t-ok lg ${fresh ? "press late" : ""}">Order received</span>`, "Received", "paper")}</div>
    </div>
    <p class="note">Save your code. Enter it on the Track page from any device. We'll also send it to ${esc(o.contact)}.</p>
    ${payInstructions(o)}
    ${o.saved ? `<p class="note">We have your order. We'll message you when the date is set and when it's on the way.</p>`
      : `<p style="color:var(--warn)">This order couldn't be sent from here. Copy the summary and send it to Paradosis so we can schedule it.</p>${contact}`}
    <div class="summary-box sr" id="sumBox">${esc(orderText(o))}</div>
    <div class="btn-row"><button class="btn btn-ghost" type="button" id="copySum">Copy summary</button><button class="btn btn-bone" type="button" id="doneBtn">Done</button></div>
  </div>`;
}
function wireConfirm(){
  $("#copySum").onclick = async () => {
    try { await navigator.clipboard.writeText(orderText(lastOrder)); toast("Summary copied"); }
    catch(e){ const r = document.createRange(); r.selectNodeContents($("#sumBox")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl+C to copy"); }
  };
  $("#doneBtn").onclick = closeCart;
  if(!reduceMotion && $(".receipt.print")) setTimeout(() => $("#drawer")?.classList.add("thud"), 1050), setTimeout(() => $("#drawer")?.classList.remove("thud"), 1500);
  const pc = $("#drawer .paychoose");
  if(lastOrder && lastOrder.pay === "online" && pc) wirePayChooser(pc, lastOrder);
}

/* ================= online payments: Stripe (cards, wallets, and more) ================= */
const paypalReady = () => !!(window.PARADOSIS_CONFIG && window.PARADOSIS_CONFIG.paypalClientId);
const onlineReady = () => paypalReady();
function renderPayMethod(k, el, o){
  el.className = "paypane";
  return stripeReady() ? renderCardStripe(el, o) : ARTIFACT ? renderCardPreview(el, o) : renderCardInvoice(el, o);
}
function cardShell(o, fields, button, flag, by){
  return `<div class="cf">
    <div class="cf-head"><span class="meta">Card payment</span><span class="cf-amt tnum">${money(o.total)}</span></div>
    <div class="cf-fields">${fields}</div>
    ${button}
    <p class="cf-note"><svg aria-hidden="true"><use href="#i-lock"/></svg>Processed by ${by || "Stripe"}. Your card number goes to ${by || "Stripe"}, never to Paradosis.</p>
    ${flag || ""}</div>`;
}
/* Stripe Checkout with the Payment Element, styled to match the site. Stripe shows every payment
   method turned on in the Dashboard (cards, Apple Pay, Google Pay, Link, Cash App Pay, Klarna, Affirm…).
   The payment server works out what's due from the posted price, so the amount can't be changed here. */
const STRIPE_CFG = () => (window.PARADOSIS_CONFIG && window.PARADOSIS_CONFIG.stripe) || {};
const stripeReady = () => !!(STRIPE_CFG().publishableKey && STRIPE_CFG().endpoint);
const stripeApi = async (path, init) => {
  const r = await fetch(STRIPE_CFG().endpoint.replace(/\/$/, "") + path, init);
  const j = await r.json().catch(() => ({}));
  if(!r.ok || j.error){ const e = new Error(j.error || "Something went wrong. Try again."); if(safeUrl(j.invoiceUrl)) e.invoiceUrl = j.invoiceUrl; throw e; }
  return j;
};
let stripeLoad = null, stripeObj = null, stripeCheckout = null;
function loadStripeJs(){
  if(window.Stripe) return Promise.resolve(window.Stripe);
  if(stripeLoad) return stripeLoad;
  stripeLoad = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = "https://js.stripe.com/endive/stripe.js"; s.async = true;
    s.onload = () => window.Stripe ? ok(window.Stripe) : no(new Error("Stripe didn't load."));
    s.onerror = () => { stripeLoad = null; no(new Error("Stripe didn't load.")); };
    document.head.appendChild(s);
  });
  return stripeLoad;
}
function dropStripeCheckout(){ if(stripeCheckout){ try { stripeCheckout.destroy && stripeCheckout.destroy(); } catch(e){} stripeCheckout = null; } }
const STRIPE_LOOK = {
  theme: "stripe",
  variables: {
    colorPrimary: "#14304a", colorBackground: "#f3f8fd", colorText: "#14304a", colorTextSecondary: "#3c5a70",
    colorTextPlaceholder: "#7d95a3", colorDanger: "#a8402f", colorSuccess: "#2a7a50", colorIconTab: "#3c5a70", colorIconTabSelected: "#ffffff",
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif", fontSizeBase: "15px", borderRadius: "4px", spacingUnit: "4px",
    focusBoxShadow: "0 0 0 3px rgba(20,48,74,.16)", focusOutline: "none"
  },
  rules: {
    ".Input": { border: "1px solid #9bb8d8", boxShadow: "none", backgroundColor: "#ffffff" },
    ".Input:focus": { borderColor: "#14304a" },
    ".Input--invalid": { borderColor: "#a8402f" },
    ".Label": { fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#3c5a70" },
    ".Tab": { border: "1px solid #9bb8d8", backgroundColor: "#ffffff", boxShadow: "none" },
    ".Tab:hover": { borderColor: "#14304a" },
    ".Tab--selected, .Tab--selected:hover": { backgroundColor: "#14304a", borderColor: "#14304a", color: "#ffffff" },
    ".TabLabel": { fontWeight: "600" },
    ".AccordionItem": { border: "1px solid #9bb8d8", boxShadow: "none" },
    ".Block": { border: "1px solid #9bb8d8", boxShadow: "none" }
  }
};
const STRIPE_FONTS = [{ cssSrc: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;600&display=swap" }];
/* Plan payments: what autopay would cover after this one, if it isn't on already */
function autopayChoice(o){
  if(o.stage !== "plan" || !trackData || trackShown !== o.number || (trackAutopay && trackAutopay.on)) return null;
  const rows = (planRows(trackData.plan) || []).filter(x => !x.paid);
  const rest = rows.slice(1);
  return rest.length ? { rest, total: Math.round(rest.reduce((a, x) => a + x.amount, 0) * 100) / 100 } : null;
}
function autopayBoxHTML(o, ch){
  const a = o.autopay || {}, on = !!a.want, agreed = !!a.agree;
  return `<div class="sx-ap ${on ? "on" : ""}">
    <label class="check"><input type="checkbox" data-apwant ${on ? "checked" : ""}> <span><b>Pay the rest automatically</b><small>Save this card and we charge the other ${ch.rest.length} payment${ch.rest.length === 1 ? "" : "s"} (${money(ch.total)}) on ${ch.rest.length === 1 ? "its date" : "their dates"}. Turn it off any time.</small></span></label>
    ${on ? `<div class="sx-apf">
      <div class="row2"><div class="field"><label for="sxap-name">Cardholder's full name</label><input id="sxap-name" autocomplete="cc-name" maxlength="80" value="${esc(a.payer || "")}" ${agreed ? "disabled" : ""}></div>
        <div class="field"><label for="sxap-rel">The cardholder is</label><select id="sxap-rel" ${agreed ? "disabled" : ""}>${[["self","The student"],["parent","A parent"],["guardian","A legal guardian"],["other","Someone else paying for them"]].map(([v, l]) => `<option value="${v}" ${a.rel === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <div class="field"><label for="sxap-mail">Cardholder's email, for receipts</label><input id="sxap-mail" type="email" autocomplete="email" maxlength="120" value="${esc(a.email || "")}" ${agreed ? "disabled" : ""}></div>
      <div class="ap-mandate"><p>I authorize Paradosis, a Faros Technologies Inc. company, to save this card and charge it for the remaining payments on plan <b>${esc(o.number)}</b>: ${ch.rest.map(x => `<b>${money(x.amount)}</b> on ${esc(x.date ? fmtDate(parseYmd(x.date)) : "its date")}`).join(", ")}, totaling <b>${money(ch.total)}</b>, plus any payment that becomes past due. No interest or fees. If a charge is declined, Stripe may try again over the next few days. This lasts until the plan is paid in full or I turn autopay off on the Track page or by contacting Paradosis at least one day before a charge. I'm the cardholder or have their permission, and I've read the <a href="#autopay-authorization">Autopay Authorization (PD-06)</a>.</p></div>
      <label class="check"><input type="checkbox" data-apagree ${agreed ? "checked" : ""}> <span>I agree. Typing the cardholder's name above is my signature.</span></label>
      <p class="err" data-aperr2 hidden></p>
    </div>` : ""}</div>`;
}
async function renderCardStripe(el, o){
  dropStripeCheckout();
  const apc = autopayChoice(o), apOn = !!(apc && o.autopay && o.autopay.want && o.autopay.agree);
  el.innerHTML = `<form class="cf sx" novalidate>
    <div class="cf-head"><span class="meta">Amount due</span><span class="cf-amt tnum" data-sxamt>${money(o.total)}</span></div>
    ${apc ? autopayBoxHTML(o, apc) : ""}
    <div class="sx-express" data-sxexwrap hidden>
      <div class="sx-exhead"><span class="meta">Fast checkout</span><button class="sx-hint" type="button" data-sxhint hidden aria-label="Show more fast checkout options">More <span aria-hidden="true">→</span></button></div>
      <div class="sx-scroll" data-sxscroll tabindex="0" aria-label="Fast checkout options"><div class="sx-row" data-sxex></div></div>
      <div class="sx-or"><span>or pay another way</span></div>
    </div>
    <div class="sx-slot" data-sxcontact hidden></div>
    <div class="sx-slot" data-sxship hidden><span class="meta">Mail it back to</span><div data-sxaddr></div><div class="sx-rates" data-sxrates></div></div>
    <div class="sx-slot sx-pe" data-sxpay><div class="sx-skel" aria-hidden="true"><i></i><i></i><i></i></div><p class="note">Loading secure checkout…</p></div>
    <button class="btn btn-bone sq-pay" type="submit" data-sxbtn disabled>Pay ${money(o.total)}${apOn ? " and turn on autopay" : ""}</button>
    <p class="err" data-sxerr hidden></p>
    <p class="cf-note"><svg aria-hidden="true"><use href="#i-lock"/></svg>Processed by Stripe. Your card and bank details go to Stripe, never to Paradosis.${apOn ? " Stripe saves the card for autopay." : ""}</p></form>`;
  const q = s => el.querySelector(s), btn = q("[data-sxbtn]"), err = q("[data-sxerr]");
  const showErr = m => { err.textContent = m; err.hidden = !m; };
  let info = null, secret = "", actions = null;
  // Autopay checkbox: turning it on (and agreeing) restarts checkout so Stripe saves the card with this payment
  if(apc){
    const restart = ap => renderCardStripe(el, { ...o, autopay: ap });
    const read = () => ({ want: true, payer: (q("#sxap-name") || {}).value || "", rel: (q("#sxap-rel") || {}).value || "self", email: (q("#sxap-mail") || {}).value || "" });
    q("[data-apwant]").onchange = e => restart(e.target.checked ? { ...(o.autopay || {}), want: true, agree: false } : { ...(o.autopay || {}), want: false, agree: false });
    const ag = q("[data-apagree]");
    if(ag) ag.onchange = () => {
      const a = read(), e2 = q("[data-aperr2]"), bad = m => { e2.textContent = m; e2.hidden = false; ag.checked = false; };
      if(!ag.checked) return restart({ ...o.autopay, agree: false });
      if(a.payer.trim().length < 3) return bad("Type the cardholder's full name first.");
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) return bad("Add the cardholder's email so Stripe can send receipts.");
      restart({ ...a, payer: a.payer.trim(), email: a.email.trim(), agree: true });
    };
  }
  const getActions = async checkout => {
    if(actions) return actions;
    const la = await checkout.loadActions();
    if(la.type === "error") throw new Error((la.error && la.error.message) || "Checkout isn't ready yet.");
    return (actions = la.actions);
  };
  const done = async () => {
    const ref = String(secret.split("_secret_")[0] || "").slice(0, 60);
    try { if(db && myId && ref) await db.doc("payments/" + myId + "/" + ref).set({ order:o.number, amount:Number(o.total), status:"complete", at:new Date().toISOString(), method:"stripe", ref }); } catch(e2){}
    dropStripeCheckout();
    el.innerHTML = `<div class="sq-done">${slot(stamp("Paid", "good", "lg press"), "Payment", "paper")}<p>Payment received. Stripe emails your receipt.${apOn ? " Autopay is on for the rest; your schedule updates here in a moment." : ""}</p></div>`;
    const st = el.parentElement && el.parentElement.querySelector("[data-paystate]"); if(st) st.textContent = o.kind === "repair" ? "Thanks. Your repair updates as soon as Stripe confirms it." : "Thanks. Your order shows Paid as soon as Stripe confirms it.";
    toast("Payment complete");
  };
  try {
    const S = await loadStripeJs();
    stripeObj = stripeObj || S(STRIPE_CFG().publishableKey);
    const sec = stripeApi("/checkout", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ code:o.number, stage:o.stage === "plan" ? "plan" : o.kind === "repair" ? o.stage : "order",
      ...(apOn ? { autopay:{ payer:o.autopay.payer, rel:o.autopay.rel, email:o.autopay.email, agree:true, version:AP_VERSION } } : {}) }) })
      .then(j => { info = j; return (secret = j.clientSecret); });
    sec.catch(() => {});   // handled below; stops a stray "uncaught" in the console
    const checkout = stripeCheckout = stripeObj.initCheckoutElementsSdk({ clientSecret: sec, elementsOptions: { appearance: STRIPE_LOOK, fonts: STRIPE_FONTS } });
    await sec;
    if(!el.isConnected) return dropStripeCheckout();
    // One-tap wallets (Apple Pay, Google Pay, Link, Amazon Pay, Klarna…) in one row that scrolls sideways
    try {
      const ex = checkout.createExpressCheckoutElement({ buttonHeight: 48, layout: { maxColumns: 8, maxRows: 1, overflow: "never" }, buttonTheme: { applePay: "black", googlePay: "black" } });
      ex.on("availablepaymentmethodschange", ev => {
        const n = ev && ev.paymentMethods ? Object.values(ev.paymentMethods).filter(Boolean).length : 0;
        q("[data-sxexwrap]").hidden = !n;
        q("[data-sxex]").style.minWidth = n > 2 ? `${n * 168}px` : "";
        const sc = q("[data-sxscroll]"); requestAnimationFrame(() => { q("[data-sxhint]").hidden = !(sc.scrollWidth > sc.clientWidth + 4); });
      });
      ex.on("confirm", async ev => {
        showErr("");
        try { const a = await getActions(checkout); const res = await a.confirm({ expressCheckoutConfirmEvent: ev }); if(res && res.type === "error") throw new Error(res.error && res.error.message); await done(); }
        catch(e3){ showErr(e3.message || "That didn't go through. Try another way."); }
      });
      ex.mount(q("[data-sxex]"));
      q("[data-sxhint]").onclick = () => { const sc = q("[data-sxscroll]"); const end = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4; sc.scrollBy({ left: end ? -sc.scrollWidth : Math.round(sc.clientWidth * .8), behavior: reduceMotion ? "auto" : "smooth" }); };
    } catch(e4){ /* wallets are optional */ }
    if(info.needsEmail){ q("[data-sxcontact]").hidden = false; checkout.createContactDetailsElement().mount(q("[data-sxcontact]")); }
    if(info.shipping){ q("[data-sxship]").hidden = false; checkout.createShippingAddressElement().mount(q("[data-sxaddr]")); }
    q("[data-sxpay]").innerHTML = "";
    checkout.createPaymentElement({ layout: { type: "tabs" } }).mount(q("[data-sxpay]"));
    const shown = { rates: "" };
    checkout.on("change", ss => {
      btn.disabled = !ss.canConfirm;
      const amt = ss.total && ss.total.total && ss.total.total.amount;
      if(amt){ btn.textContent = `Pay ${amt}${apOn ? " and turn on autopay" : ""}`; q("[data-sxamt]").textContent = amt; }
      const opts = ss.shippingOptions || [], pick = ss.shipping && ss.shipping.shippingOption && ss.shipping.shippingOption.id;
      const key = opts.map(x => x.id).join() + "|" + pick;
      if(info.shipping && opts.length && key !== shown.rates){
        shown.rates = key;
        q("[data-sxrates]").innerHTML = opts.map(x => `<label class="sx-rate"><input type="radio" name="sxrate" value="${esc(x.id)}" ${x.id === pick ? "checked" : ""}><span>${esc(x.displayName || "Shipping")}</span><b class="tnum">${esc((x.amount && (x.amount.amount || x.amount)) || "")}</b></label>`).join("");
        q("[data-sxrates]").querySelectorAll("input").forEach(r => r.onchange = async () => { (await getActions(checkout)).updateShippingOption(r.value); });
      }
    });
    el.querySelector("form").onsubmit = async e => {
      e.preventDefault(); showErr(""); btn.disabled = true; const label = btn.textContent; btn.textContent = "Processing…";
      try {
        const res = await (await getActions(checkout)).confirm();
        if(res && res.type === "error") throw new Error(res.error && res.error.message);
        await done();
      } catch(e2){ showErr(e2.message || "The payment didn't go through."); btn.disabled = false; btn.textContent = label; }
    };
  } catch(e){
    // Checkout couldn't start (server not updated yet, or the price needs a check): show the card-invoice route instead of a dead end
    dropStripeCheckout();
    if(e.invoiceUrl){ el.innerHTML = invPayHTML({ url:e.invoiceUrl, status:"open", amount:Number(o.total) || 0 }); return; }
    const msg = /unknown payment step/i.test(e.message || "") ? "Online checkout for this isn't switched on yet." : (e.message || "Checkout couldn't load.");
    renderCardInvoice(el, o);
    el.insertAdjacentHTML("afterbegin", `<p class="err sx-fallback">${esc(msg)} You can still pay by card with a Stripe invoice${o.method === "mail" ? "" : ", or in cash"}:</p>`);
  }
}
/* Back from a Stripe redirect (some banks need one): show how it went, then tidy the address bar. */
(function stripeReturn(){
  let id = ""; try { id = new URLSearchParams(location.search).get("checkout") || ""; } catch(e){}
  if(!id) return;
  try { const u = new URL(location.href); u.searchParams.delete("checkout"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch(e){}
  if(!stripeReady()) return;
  stripeApi("/session-status?session_id=" + encodeURIComponent(id)).then(j => {
    if(j.status === "complete") toast(`Payment received: ${money(j.amount)}. Thank you`);
    else toast("That payment didn't finish. You can try again from your repair.");
  }).catch(() => {});
})();
/* Shown in previews where Stripe isn't connected (like the Claude preview). Fields are disabled: nothing is typed or sent. */
function renderCardPreview(el, o){
  el.innerHTML = cardShell(o, `<div class="cfp" aria-label="Card form preview">
      <label class="cfp-f cfp-num"><span>Card number</span><input disabled placeholder="1234 1234 1234 1234"></label>
      <label class="cfp-f"><span>Expires</span><input disabled placeholder="MM / YY"></label>
      <label class="cfp-f"><span>CVV</span><input disabled placeholder="123"></label>
      <label class="cfp-f"><span>ZIP</span><input disabled placeholder="46804"></label>
    </div>`, `<button class="btn btn-bone sq-pay" type="button" disabled>Pay ${money(o.total)}</button>`,
    `<p class="cf-flag">Preview. Card checkout turns on once the Stripe endpoint is filled in at the top of assets/js/paradosis.js.</p>`);
}
/* Stripe checkout isn't set up yet: we send a Stripe invoice, which any debit or credit card can pay. */
function renderCardInvoice(el, o){
  const to = contactLine(), note = payNote(o);
  el.innerHTML = `<div class="cf">
    <div class="cf-head"><span class="meta">Card payment</span><span class="cf-amt tnum">${money(o.total)}</span></div>
    <ol class="cf-inv">
      <li><span>1</span><p>We send a secure Stripe invoice for <b class="tnum">${money(o.total)}</b> to <b>${esc(o.contact || "the email or phone you gave us")}</b>.</p></li>
      <li><span>2</span><p>Open it and pay with any debit or credit card. No account needed.</p></li>
      <li><span>3</span><p>We mark it paid as soon as it goes through. You'll see it here.</p></li>
    </ol>
    <div class="cf-ref"><span class="meta">Your reference</span><b class="contact-line tnum">${esc(note)}</b><button class="btn btn-ghost sm" type="button" data-copy="${esc(note)}">Copy</button></div>
    <p class="note">Need it sooner? Message <span class="contact-line">${esc(to)}</span> with your reference and we'll send the invoice right away.</p>
    <p class="cf-note"><svg aria-hidden="true"><use href="#i-lock"/></svg>Paid through Stripe. Your card number goes to Stripe, never to Paradosis.</p>
  </div>`;
  el.querySelectorAll("[data-copy]").forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Copied"); }
    catch(e){ const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl+C to copy"); }
  });
}
const payNote = o => o.kind === "repair" ? o.number + (o.stage === "deposit" ? " down payment" : " balance") : o.number;
function openPayView(o){
  lastOrder = { ...o, saved:true }; view = "done"; renderCart(); openCart();
}

/* ================= repairs ================= */
const LINK = {
  iphoneOff:{ t:"Apple: iPhone won't turn on or the screen is black", u:"https://support.apple.com/116940" },
  iphoneCharge:{ t:"Apple: If your iPhone won't charge", u:"https://support.apple.com/108805" },
  iphonePower:{ t:"Apple: iPhone battery, charging, and power", u:"https://support.apple.com/101969" },
  iphoneHub:{ t:"Apple: iPhone Support", u:"https://support.apple.com/iphone" },
  ipadPower:{ t:"Apple: iPad battery, charging, and power", u:"https://support.apple.com/117752" },
  macOff:{ t:"Apple: If your Mac doesn't turn on", u:"https://support.apple.com/102623" },
  macPower:{ t:"Apple: Mac laptop power and startup", u:"https://support.apple.com/117313" },
  airpodsCharge:{ t:"Apple: If your AirPods won't charge", u:"https://support.apple.com/102593" },
  airpodsHub:{ t:"Apple: AirPods Support", u:"https://support.apple.com/airpods" },
  samsungOff:{ t:"Samsung: Galaxy phone or tablet won't turn on", u:"https://www.samsung.com/us/support/troubleshooting/TSG10001468/" },
  samsungLoop:{ t:"Samsung: Galaxy won't start or is in a boot loop", u:"https://www.samsung.com/us/support/troubleshoot/TSG10013514/" },
  pixelOff:{ t:"Google: Fix a Pixel that won't turn on", u:"https://support.google.com/pixelphone/answer/7167687" },
  googleFix:{ t:"iFixit: Google phone troubleshooting", u:"https://www.ifixit.com/Troubleshooting/Google_Phone" },
  chromebookFix:{ t:"Google: Fix Chromebook hardware and system problems", u:"https://support.google.com/chromebook/answer/6309225" },
  chromebookOff:{ t:"iFixit: Chromebook won't turn on", u:"https://www.ifixit.com/Wiki/Chromebook_Won't_Turn_On" },
  laptopOff:{ t:"iFixit: Laptop will not turn on", u:"https://www.ifixit.com/Wiki/Laptop_Will_Not_Turn_On" },
  surfaceOff:{ t:"Microsoft: Surface won't turn on or start", u:"https://support.microsoft.com/help/4075136" },
  switchOff:{ t:"Nintendo: Switch has no power or a blank screen", u:"https://en-americas-support.nintendo.com/app/answers/detail/a_id/22502" }
};
const HELP_LINKS = {
  phone:{ iPhone:{ off:["iphoneOff","iphonePower"], charge:["iphoneCharge","iphonePower"], battery:["iphonePower"], general:["iphoneHub"] },
          Samsung:{ off:["samsungOff","samsungLoop"], charge:["samsungOff"], general:["samsungOff"] },
          "Google Pixel":{ off:["pixelOff","googleFix"], general:["googleFix"] } },
  tablet:{ iPad:{ off:["ipadPower"], charge:["ipadPower"], battery:["ipadPower"] }, Samsung:{ off:["samsungOff","samsungLoop"], general:["samsungOff"] } },
  laptop:{ Chromebook:{ off:["chromebookFix","chromebookOff"], charge:["chromebookFix"], battery:["chromebookFix"], general:["chromebookFix"] },
           Windows:{ off:["laptopOff","surfaceOff"], charge:["laptopOff"], general:["laptopOff"] },
           Mac:{ off:["macOff","macPower"], charge:["macPower"], battery:["macPower"], general:["macPower"] },
           Other:{ off:["laptopOff"] } }
};
const issueKind = iss => /won't turn on/i.test(iss) ? "off" : /charg/i.test(iss) ? "charge" : /battery/i.test(iss) ? "battery" : "general";
const STEPS = {
  phone:{
    "Cracked screen":["Back up now while the touchscreen still works.","Cover cracks with clear packing tape so glass doesn't flake off.","Stop using it if the screen lifts or the phone gets hot. That can mean a swollen battery.","Note what still works: touch, Face ID or fingerprint, colors, dead spots."],
    "Battery":["Check battery health. iPhone: Settings, Battery, Battery Health. Android: Settings, Battery.","Restart the phone and install any updates.","Lower brightness and check which apps use the most battery.","If it shuts off above 20%, gets hot, or looks swollen, stop charging it and book a repair."],
    "Charging port":["Try a cable and charging block you know work.","Shine a light into the port and gently lift out lint with a wooden toothpick. Never use metal.","Try wireless charging if your phone supports it.","If the plug feels loose or only charges at an angle, the port likely needs replacing."],
    "Back glass":["Cover the cracks with clear tape.","Take the case off slowly over a table so loose glass doesn't scatter.","Skip wireless charging until it's fixed.","Back it up in case the repair needs a full reset."],
    "Camera":["Wipe the lens with a soft, dry cloth.","Restart the phone and try a second camera app.","Switch between lenses (1x, 0.5x, front) to see which one has the problem.","Note whether the picture is black, blurry, or shaking."],
    "Speaker or mic":["Check the phone isn't on silent or connected to Bluetooth earbuds or a speaker.","Brush the speaker and mic holes gently with a soft, dry toothbrush.","Record a voice memo and play it back to test both.","Restart and update the phone."],
    "Water damage":["Turn it off right away and don't charge it.","Wipe it dry and leave it in front of a fan for at least 24 hours.","Skip the rice and the hair dryer. Both can make things worse.","Book a repair even if it seems fine. Corrosion can show up days later."],
    "Won't turn on":["Charge it for 30 to 60 minutes with a cable and block you know work.","Force restart it. iPhone 8 or newer: press volume up, then volume down, then hold the side button until the logo shows. Android: hold power and volume down for 10 to 20 seconds.","Check whether only the screen is dark: does it buzz, ring, or show up on your other devices?","Try a different outlet and cable before booking."],
    "Other":["Restart and update the phone.","Write down when the problem happens and any error message you see."]
  },
  tablet:{
    "Cracked screen":["Back up now if touch still works.","Cover cracks with clear tape.","Stop using it if the screen lifts or the tablet gets hot."],
    "Battery":["Check for updates and restart.","Lower brightness and close apps you aren't using.","If it dies suddenly or gets hot or swollen, stop charging and book a repair."],
    "Charging port":["Try a different cable and power adapter.","Gently clear lint from the port with a wooden toothpick.","If the plug wiggles or only works at an angle, the port needs work."],
    "Won't turn on":["Charge it for an hour with the original adapter.","Force restart it. iPad with Face ID: press volume up, volume down, then hold the top button. iPad with a Home button: hold Home and the top button. Android: hold power and volume down.","Try another outlet and cable."],
    "Software":["Restart and install updates.","Free up storage if it's nearly full.","Delete and reinstall the app that's crashing.","Back it up before any reset."],
    "Other":["Restart and update it.","Write down when it happens and any error message."]
  },
  console:{
    "Stick drift":["Recalibrate it. Switch: System Settings, Controllers and Sensors, Calibrate Control Sticks.","Update the console and the controller.","Note which stick drifts, and which way."],
    "Cracked screen":["Cover cracks with clear tape so glass doesn't flake off.","Stop using it if the screen lifts or the console gets hot."],
    "Battery":["Charge it for an hour with the official dock or charger.","Note how long it lasts, and whether it shuts off with charge left.","If the back bulges or it gets hot, stop charging it and book a repair."],
    "Charging port":["Try the official charger and a cable you know works.","Shine a light in the port and lift out lint with a wooden toothpick. Never use metal.","If it only charges at an angle, or the dock doesn't see it, the port needs work."],
    "HDMI port":["Try a different HDMI cable and a different TV input.","Shine a light in the port and look for bent or missing pins.","Note whether there's sound but no picture."],
    "Overheating or loud fan":["Give it room on every side. Not in a cabinet or on carpet.","With it off, blow dust out of the vents with short bursts of compressed air.","Note any error message, and whether it shuts off during games."],
    "Buttons":["With it off, clean around the button with a cotton swab and a little isopropyl alcohol.","Note which buttons stick, double-press, or don't register."],
    "Disc drive":["Try a few discs, wiped clean with a soft cloth.","Restart and update the console.","Note any grinding or clicking."],
    "Cartridge slot":["Clean the game's contacts with a cotton swab and a little isopropyl alcohol.","Try a different game to tell whether it's the slot or the game."],
    "Won't turn on":["Charge it for an hour with the official charger.","Hold the power button for 15 seconds, let go, then press it again.","Try a different outlet and power cable.","Note any lights or beeps."],
    "Other":["Restart and update it.","Write down any error code."]
  },
  laptop:{
    "Screen":["Connect a TV or monitor (HDMI or USB-C) to see if the problem is only the screen.","Shine a flashlight at the screen. A faint picture means the backlight failed.","Note cracks, lines, or flicker and whether they change when you move the lid."],
    "Keyboard or trackpad":["Restart.","Turn it upside down and gently tap out crumbs.","Try a USB keyboard or mouse to rule out software.","Chromebook: check Settings, Device, Keyboard and Touchpad."],
    "Battery":["Let it charge for an hour, then check the battery percentage.","Close tabs and apps you aren't using.","Chromebook: run the battery test in the Diagnostics app.","If it gets hot or the case bulges, stop using it and book a repair."],
    "Won't charge":["Try a different outlet and watch for the charging light.","Try the other USB-C port.","Check the charger cable for fraying or bent tips.","Leave it plugged in for 30 minutes before testing."],
    "Hinge":["Stop forcing it if it's stiff or cracking.","Open and close it from the center of the lid, not a corner.","Note any gaps, clicks, or a screen that won't stay up."],
    "Won't turn on":["Plug in the original charger for 30 minutes.","Hold the power button for 10 seconds, release, then press it again.","Chromebook: hold Refresh and press Power for a hard reset. Windows: unplug it, hold Power for 15 seconds, plug back in, and try again.","Unplug all USB devices and try again."],
    "Software or reset":["Back up your files first.","Chromebook: Settings, Advanced, Reset settings, Powerwash.","Windows: Settings, System, Recovery.","Mac: restart into macOS Recovery."],
    "Other":["Restart and update it.","Write down any error message or beep pattern."]
  }
};
function renderHelp(){
  const dev = $("#r-device").value, issue = document.querySelector('#issueTags input:checked')?.value || "Other";
  const brand = document.querySelector('#brandTags input:checked')?.value || "Other";
  const steps = STEPS[dev]?.[issue] || STEPS[dev]?.Other || [];
  const kind = issueKind(issue);
  const pack = HELP_LINKS[dev]?.[brand] || {};
  const keys = [...new Set([...(pack[kind] || []), ...(pack.general || [])])].slice(0, 3);
  const links = keys.map(k => LINK[k]).filter(Boolean);
  $("#issueHelp").innerHTML = `<h4>Try this first: ${brand !== "Other" ? esc(brand) + ", " : ""}${esc(issue.toLowerCase())}</h4>
    <ol>${steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
    ${links.length ? `<div class="links">${links.map(l => `<a href="${l.u}" target="_blank" rel="noopener noreferrer">${esc(l.t)} ↗</a>`).join("")}</div>` : ""}
    <p class="note">Still not working? Send the request below and we'll take a look.</p>`;
}
document.addEventListener("change", e => { if(e.target.closest && e.target.closest("#issueTags, #brandTags")) { renderHelp(); renderPartPick(); } });
/* ---- What needs fixing, and which kind of part for each ----
   Students pick every problem; each one that takes a part gets its own questions: what exactly is broken, the grade
   (genuine, refurbished, aftermarket, or "recommend one"), and, where it matters, the kind (OLED or LCD, standard or
   high-capacity battery). Saved as issues (the list) and parts ({ slug: { grade, kind, which } }). */
const partSlug = issue => (PART[issue] || "").replace(/\s+/g, "-");
const issuesOf = r => { const l = Array.isArray(r && r.issues) ? r.issues.filter(x => typeof x === "string" && x) : r && r.issues && typeof r.issues === "object" ? Object.values(r.issues).filter(x => typeof x === "string" && x) : []; return l.length ? l : r && r.issue ? [r.issue] : []; };
/* The one-line problem: every issue when it fits, else the first plus a count. */
const issueLabel = (list, max) => { const all = list.join(", "); if(all.length <= max) return all; const more = ` + ${list.length - 1} more`; return list[0].slice(0, max - more.length) + more; };
const G = {
  genuine:["Genuine", "New, from the maker. Best match for color, brightness, and features. Costs the most."],
  refurb:["Refurbished original", "An original screen with new glass, restored to work like new. Costs less."],
  used:["Refurbished original", "A genuine part from another device, cleaned and tested to work like new. Costs less than new genuine."],
  hall:["Hall-effect", "Magnetic sticks that don't wear out, so they don't drift again. Costs a little more."],
  standard:["Standard", "The same kind of stick as the original."],
  aftermarket:["Aftermarket", "New, made by another company. Costs the least."],
  recommend:["Not sure", "We'll recommend one with your price."] };
const grades = (...k) => ({ key:"grade", label:"Which grade?", opts:k.map(x => [x, ...G[x]]) });
const isRetro = b => /retro|game ?boy|gba|\bds\b|3ds|n64|gamecube|snes|nes\b|psp|vita/i.test(b || "");
/* The questions for one part, given the device and what's been picked so far */
function partQuestions(dev, issue, st, brand){
  const part = PART[issue], q = [];
  brand = brand !== undefined ? brand : (document.querySelector('#brandTags input:checked')?.value || "");
  if(dev === "console"){
    if(part === "screen") q.push(isRetro(brand) ? { key:"kind", label:"Which screen?", opts:[["stock", "Like the original", "Same look as the day it was made."], ["ips", "Backlit IPS upgrade", "Much brighter and sharper, with a backlight. Some shells need a small trim."], ["unsure", "Not sure", "We'll recommend one with your price."]] } : grades("genuine", "aftermarket", "recommend"));
    if(part === "battery") q.push(grades("genuine", "aftermarket", "recommend"));
    if(part === "charging port") q.push(grades("genuine", "used", "aftermarket", "recommend"));
    if(part === "joystick"){
      q.push({ key:"which", label:"Which controller?", opts:[["joycon", "Joy-Con", "Switch left or right Joy-Con."], ["lite", "Switch Lite", "The sticks built into a Switch Lite."], ["pad", "PlayStation or Xbox controller", "DualSense, DualShock, or an Xbox controller."], ["deck", "Steam Deck or handheld PC", "Steam Deck, ROG Ally, Legion Go."], ["unsure", "Not sure", "We'll check."]] });
      q.push(grades("hall", "standard", "recommend"));
    }
    if(part === "fan") q.push({ key:"which", label:"What's happening?", opts:[["fan", "Loud or grinding fan", "The fan rattles, grinds, or doesn't spin."], ["paste", "Runs hot or shuts off", "A deep clean and new thermal paste. The fan sounds fine."], ["unsure", "Not sure", "We'll open it up and check."]] });
    if(part === "buttons") q.push({ key:"which", label:"Which buttons?", opts:[["face", "Face buttons", "A, B, X, Y, or the shape buttons."], ["shoulder", "Shoulder or trigger", "L, R, ZL, ZR, bumpers, or triggers."], ["dpad", "D-pad", "The arrow pad."], ["unsure", "Not sure or several", "We'll test them all."]] });
    if(part === "disc drive"){ q.push({ key:"which", label:"What's happening?", opts:[["laser", "Won't read discs", "Discs spin but won't load."], ["eject", "Won't take or eject discs", "Stuck disc, or it won't pull one in."], ["unsure", "Not sure", "We'll check."]] }); q.push(grades("genuine", "used", "recommend")); }
    if(part === "cart slot") q.push({ key:"which", label:"What's happening?", opts:[["clean", "Games don't load", "Needs a deep clean, or the game has to be pushed in just right."], ["replace", "Slot is broken", "Bent pins, or the slot is loose."], ["unsure", "Not sure", "We'll check."]] });
    q.forEach(x => x.opts.forEach(o => { if(isOut(dev, part, x.key, o[0])) o.out = true; }));
    return q;
  }
  if(part === "screen"){
    if(dev === "tablet") q.push({ key:"which", label:"What's broken?", opts:[["glass", "Just the glass", "Cracked, but the picture looks fine and touch works. Often costs less."], ["display", "Glass and display", "Lines, spots, flicker, or no picture."], ["unsure", "Not sure", "We'll check when we have it."]] });
    if(dev === "laptop") q.push({ key:"which", label:"Is it a touchscreen?", opts:[["touch", "Touchscreen", "You can tap the screen, like on a 2-in-1."], ["plain", "Not touch", "A regular laptop screen."], ["unsure", "Not sure", "We'll look it up from the model."]] });
    q.push(dev === "laptop" ? { key:"grade", label:"Which grade?", opts:[["genuine", "Genuine", "A new panel from the maker. Costs the most."], ["aftermarket", "Compatible", "A new panel from another maker, same size and resolution. Costs less."], ["recommend", ...G.recommend]] } : dev === "phone" ? grades("genuine", "refurb", "aftermarket", "recommend") : grades("genuine", "aftermarket", "recommend"));
    if(dev === "phone" && st.grade === "aftermarket") q.push({ key:"kind", label:"Which aftermarket screen?", opts:[["soft-oled", "Soft OLED", "Flexible, thin, and sharp, like most original screens. True blacks. The best aftermarket."], ["hard-oled", "Hard OLED", "Rigid OLED. True blacks, a little thicker and less bright."], ["lcd", "LCD", "The budget pick. Thicker, less vivid color, no true blacks. The right match if your phone came with an LCD, like an iPhone 11, XR, or SE."]] });
  }
  if(part === "battery"){
    q.push(grades("genuine", "aftermarket", "recommend"));
    if(dev === "phone" && st.grade === "aftermarket") q.push({ key:"kind", label:"Which battery?", opts:[["standard", "Standard", "Same capacity as the original."], ["high", "High capacity", "Lasts longer on a charge. Same size, a newer cell."]] });
  }
  if(part === "charging port"){
    if(dev === "laptop") q.push({ key:"which", label:"What isn't working?", opts:[["port", "The charging port", "The plug is loose, or it only charges at an angle."], ["charger", "The charger", "The charger is broken or lost."], ["unsure", "Not sure", "We'll test both."]] });
    if(st.which !== "charger") q.push(grades("genuine", "used", "aftermarket", "recommend"));
  }
  if(part === "back glass"){
    q.push({ key:"which", label:"What's broken?", opts:[["glass", "Just the back glass", "The glass is cracked; the frame is fine."], ["housing", "Glass and frame", "The frame is bent or dented too, so it needs a full housing."], ["unsure", "Not sure", "We'll check."]] });
    q.push(grades("genuine", "aftermarket", "recommend"));
    if(st.grade === "aftermarket") q.push({ key:"kind", label:"Logo or no logo?", opts:[["logo", "With logo", "Looks like the original, brand logo and all."], ["nologo", "No logo", "Plain glass with no brand logo. Often costs a little less."]] });
  }
  if(part === "camera"){
    q.push({ key:"which", label:"Which camera?", opts:[["rear", "Back camera", "Blurry, black, or won't focus."], ["front", "Front camera", "Selfie camera or Face ID area."], ["lens", "Just the lens cover", "The glass over the back camera is cracked. A quick, cheap fix."], ["unsure", "Not sure", "We'll check."]] });
    if(st.which !== "lens") q.push(grades("genuine", "aftermarket", "recommend"));
  }
  if(part === "speaker"){
    q.push({ key:"which", label:"Which one?", opts:[["earpiece", "Earpiece", "You can't hear people on calls."], ["loud", "Loudspeaker", "Music, videos, and the ringer are quiet or crackly."], ["mic", "Microphone", "People can't hear you."], ["unsure", "Not sure", "We'll test them all."]] });
  }
  if(part === "keyboard"){
    q.push({ key:"which", label:"Which one?", opts:[["keyboard", "Keyboard", "Keys stick, miss, or don't work."], ["trackpad", "Trackpad", "Won't click, jumps, or doesn't move."], ["both", "Both", ""]] });
  }
  // Out of stock: staff mark options in Settings; they show greyed out and can't be picked.
  q.forEach(x => x.opts.forEach(o => { if(isOut(dev, PART[issue], x.key, o[0])) o.out = true; }));
  return q;
}
/* Parts where the grade makes no real difference, so we just buy a good new one */
const NO_GRADE = ["speaker", "keyboard", "hinges", "hdmi port", "fan", "buttons", "cart slot"];
const outKey = (dev, part, key, val) => `${dev}.${String(part || "").replace(/\s+/g, "-")}.${key}.${val}`;
const isOut = (dev, part, key, val) => !["recommend", "unsure"].includes(val) && (settings.outOfStock || []).includes(outKey(dev, part, key, val));
let partState = {};   // slug -> { grade, kind, which }
const stateFor = slug => partState[slug] || (partState[slug] = { grade:"recommend" });
/* Keep only the answers that apply: a stale "kind" after switching away from aftermarket is dropped. */
function cleanChoice(dev, issue, st, brand){
  const out = {};
  partQuestions(dev, issue, st, brand).forEach(q => { const v = st[q.key], ok = q.opts.filter(o => !o.out); out[q.key] = ok.some(o => o[0] === v) ? v : ok.find(o => o[0] === "unsure") ? "unsure" : q.key === "grade" && ok.some(o => o[0] === "recommend") ? "recommend" : (ok[0] || q.opts[0])[0]; });
  return out;
}
/* Words for one part's choice, like "Back camera, genuine" or "Soft OLED, aftermarket" */
let choiceBrand;   // set while reading a saved repair, so retro screen questions match its brand
function choiceWords(dev, issue, ch, brand){
  if(!ch) return "";
  const qs = partQuestions(dev, issue, ch, brand !== undefined ? brand : choiceBrand), name = k => { const q = qs.find(x => x.key === k); const o = q && q.opts.find(x => x[0] === ch[k]); return o ? o[1] : ""; };
  const which = ch.which && ch.which !== "unsure" ? name("which") : "", kind = ch.kind ? name("kind") : "";
  const grade = ch.grade === "recommend" ? "your recommendation" : ch.grade ? name("grade").toLowerCase() : "";
  return [which, kind, grade].filter(Boolean).map((x, i) => i ? x.toLowerCase() : x).join(", ").replace(/^./, c => c.toUpperCase()).replace(/oled/gi, "OLED").replace(/lcd/gi, "LCD");
}
/* Every part's choice on a request; reads older requests that saved one screen choice too. */
function partChoices(r){
  const parts = r && r.parts && typeof r.parts === "object" ? r.parts : {};
  return issuesOf(r).filter(i => PART[i]).map(i => {
    let ch = parts[partSlug(i)];
    if(!ch && r.partGrade && i === r.issue) ch = { grade:r.partGrade, ...(r.screenType ? { kind:r.screenType } : {}) };
    choiceBrand = r.brand || ""; const words = ch ? choiceWords(r.device, i, ch) : ""; choiceBrand = undefined;
    return { issue:i, slug:partSlug(i), choice:ch || null, words };
  });
}
const partChoiceText = r => partChoices(r).filter(p => p.words).map(p => `${PART_LABEL[p.slug] || p.issue}: ${p.words}`).join(" · ");
const PART_LABEL = { screen:"Screen", battery:"Battery", "charging-port":"Charging", "back-glass":"Back", camera:"Camera", speaker:"Audio", keyboard:"Keyboard", hinges:"Hinge", joystick:"Sticks", "hdmi-port":"HDMI", fan:"Cooling", buttons:"Buttons", "disc-drive":"Disc drive", "cart-slot":"Game slot" };
/* The quote line a part starts as, like "Screen assembly (soft OLED, aftermarket)" or "Rear camera (genuine)" */
function quoteLineName(dev, issue, ch){
  const part = PART[issue]; if(!part || !ch) return "";
  const base = part === "screen" ? (dev === "tablet" && ch.which === "glass" ? "Glass and touch digitizer" : dev === "laptop" ? (ch.which === "touch" ? "Touchscreen panel" : "Screen panel") : "Screen assembly")
    : part === "camera" ? (ch.which === "front" ? "Front camera" : ch.which === "lens" ? "Camera lens cover" : "Rear camera")
    : part === "speaker" ? (ch.which === "earpiece" ? "Earpiece speaker" : ch.which === "mic" ? "Microphone" : "Loudspeaker")
    : part === "back glass" ? (ch.which === "housing" ? "Back housing" : "Back glass")
    : part === "charging port" ? (ch.which === "charger" ? "Charger" : "Charging port")
    : part === "keyboard" ? (ch.which === "trackpad" ? "Trackpad" : ch.which === "both" ? "Keyboard and trackpad" : "Keyboard")
    : part === "joystick" ? ({ joycon:"Joy-Con analog stick", lite:"Switch Lite analog stick", pad:"Controller analog stick", deck:"Handheld analog stick" }[ch.which] || "Analog stick")
    : part === "fan" ? (ch.which === "paste" ? "Deep clean and thermal paste" : "Cooling fan")
    : part === "buttons" ? ({ face:"Face button membranes", shoulder:"Shoulder button", dpad:"D-pad membrane" }[ch.which] || "Button repair")
    : part === "disc drive" ? (ch.which === "laser" ? "Disc drive laser" : "Disc drive")
    : part === "cart slot" ? (ch.which === "clean" ? "Game slot cleaning" : "Game card slot")
    : part === "screen" && dev === "console" ? "Screen"
    : PART_NAME[part] || part;
  const kind = ch.kind ? { "soft-oled":"soft OLED", "hard-oled":"hard OLED", lcd:"LCD", standard:"standard", high:"high capacity", logo:"with logo", nologo:"no logo", stock:"original style", ips:"backlit IPS" }[ch.kind] : "";
  const grade = { genuine:"genuine", refurb:"refurbished original", used:"refurbished original", hall:"hall-effect", standard:"standard", aftermarket: dev === "laptop" && part === "screen" ? "compatible" : "aftermarket" }[ch.grade] || "";
  const tail = [kind, grade].filter(Boolean).join(", ");
  return tail ? `${base} (${tail})` : base;
}
const PART_NAME = { screen:"Screen assembly", battery:"Battery", "charging port":"Charging port", "back glass":"Back glass", camera:"Camera", speaker:"Speaker", keyboard:"Keyboard", hinges:"Hinges", joystick:"Analog stick", "hdmi port":"HDMI port", fan:"Cooling", buttons:"Buttons", "disc drive":"Disc drive", "cart slot":"Game card slot" };
const pickedIssues = () => [...document.querySelectorAll('#issueTags input:checked')].map(i => i.value);
function renderPartPick(){
  const box = $("#partPick"); if(!box) return;
  const dev = $("#r-device").value, brand = document.querySelector('#brandTags input:checked')?.value || "";
  const picked = pickedIssues(), withParts = picked.filter(i => PART[i]), checkOnly = picked.filter(i => !PART[i]);
  if(!picked.length){ box.hidden = true; box.innerHTML = ""; return; }
  box.innerHTML = withParts.map(issue => {
    const slug = partSlug(issue), st = stateFor(slug), ch = cleanChoice(dev, issue, st); Object.assign(st, ch);
    const qs = partQuestions(dev, issue, st);
    return `<fieldset class="pp-card"><legend><b>${esc(issue)}</b><span>${esc(choiceWords(dev, issue, ch) || "New part")}</span></legend>
      ${qs.map(q => { const on = q.opts.find(o => o[0] === st[q.key]);
        return `<div class="pp-q"><span class="pp-ql" id="pq-${slug}-${q.key}">${esc(q.label)}</span><div class="pp-chips" role="radiogroup" aria-labelledby="pq-${slug}-${q.key}">${q.opts.map(o => `<label class="pp-chip ${o.out ? "out" : ""}"><input type="radio" name="pp-${slug}-${q.key}" data-pslug="${slug}" data-pkey="${q.key}" value="${o[0]}" ${o[0] === st[q.key] ? "checked" : ""} ${o.out ? "disabled" : ""}><span>${esc(o[1])}${o.out ? `<small>Out of stock</small>` : ""}</span></label>`).join("")}</div>${on && on[2] ? `<p class="pp-desc">${esc(on[2])}</p>` : ""}</div>`; }).join("")}
      ${(settings.outOfStock || []).includes(outKey(dev, PART[issue], "part", "all")) ? `<p class="note c-warn">We're out of these right now. You can still book; we'll order one, which can add a few days.</p>` : ""}
      ${NO_GRADE.includes(PART[issue]) || (PART[issue] === "camera" && st.which === "lens") || (PART[issue] === "charging port" && st.which === "charger") ? `<p class="note">${dev === "console" && ["fan","buttons","cart slot"].includes(PART[issue]) ? "Nothing to choose here. If it needs a part, we use a good new one and it's on your price." : "We use a new part. For this one, a good aftermarket part works just like the original, so there's nothing to choose."}</p>` : ""}
      ${brand === "iPhone" && dev === "phone" && ["screen", "battery"].includes(PART[issue]) && ["refurb", "aftermarket"].includes(st.grade) ? `<p class="note">Newer iPhones show a notice in Settings for a ${PART[issue]} that wasn't installed through Apple.${PART[issue] === "screen" ? " Touch and Face ID still work; True Tone may not." : " Battery Health may not show a percentage."}</p>` : ""}
    </fieldset>`; }).join("")
    + (checkOnly.length ? `<p class="note pp-check"><b>${esc(checkOnly.join(", "))}:</b> we'll check it first, then tell you what it needs in your price.</p>` : "")
    + (withParts.length ? `<p class="note">Whatever you pick, parts are at cost, and you see the price before we start.</p>` : "");
  box.hidden = false;
}
document.addEventListener("change", e => {
  const t = e.target; if(!t.dataset || !t.dataset.pslug) return;
  stateFor(t.dataset.pslug)[t.dataset.pkey] = t.value; renderPartPick();
});
let currentDevice = "phone";
function renderDeviceTabs(){
  $("#deviceTabs").innerHTML = Object.entries(DEVICES).map(([k,d]) => `<button type="button" data-dev="${k}" aria-pressed="${k===currentDevice}"><svg aria-hidden="true"><use href="#${d.icon}"/></svg>${esc(d.name)}</button>`).join("");
  document.querySelectorAll("[data-dev]").forEach(b => b.onclick = () => setDevice(b.dataset.dev));
}
function renderMenu(){
  $("#menuList").innerHTML = DEVICES[currentDevice].issues.filter(x => x !== "Other").map(iss => `<div class="menu-item"><span>${esc(iss)}</span><span>${esc(repairPrice(currentDevice, iss))}</span></div>`).join("");
  $("#prepTitle").textContent = "Before you hand over your " + DEVICES[currentDevice].one.toLowerCase().split(",")[0];
  $("#prepList").innerHTML = DEVICES[currentDevice].prep.map(t => `<li>${esc(t)}</li>`).join("");
}
function renderIssueTags(){
  const dev = $("#r-device").value;
  $("#issueTags").innerHTML = DEVICES[dev].issues.map((t,i) => `<label class="tg"><input type="checkbox" name="issue" id="issue-${i}" value="${esc(t)}" ${i===0?"checked":""}><span>${esc(t)}</span></label>`).join("");
  partState = {};
  $("#brandTags").innerHTML = DEVICES[dev].brands.map((t,i) => `<label class="tg"><input type="radio" name="brand" id="brand-${i}" value="${esc(t)}" ${i===0?"checked":""}><span>${esc(t)}</span></label>`).join("");
  $("#r-model").placeholder = DEVICES[dev].ph;
  renderHelp(); renderPartPick();
  $("#r-ours").closest("label").hidden = dev !== "laptop";
}
function setDevice(k){ currentDevice = k; renderDeviceTabs(); renderMenu(); $("#r-device").value = k; renderIssueTags(); }
$("#r-device").innerHTML = Object.entries(DEVICES).map(([k,d]) => `<option value="${k}">${esc(d.one)}</option>`).join("");
$("#r-device").addEventListener("change", () => { currentDevice = $("#r-device").value; renderDeviceTabs(); renderMenu(); renderIssueTags(); });
document.querySelectorAll("[data-foot-device]").forEach(a => a.addEventListener("click", () => setDevice(a.dataset.footDevice)));
/* ---- Locker hand-off: which locker, when we grab it, how we get in, and where it goes back ---- */
const ACCESS = {
  meet:["Meet me at my locker", "Be at your locker at that time and hand it to us. The safest way."],
  open:["I'll leave it unlocked", "Leave your locker unlocked for that window, with the device in a bag that has your name and repair code on it."],
  combo:["I'll tell you my combo", "Tell us in person or text it to us. Don't type it here: we never save combos, and we forget them once it's back."] };
const RETURN_TO = { locker:["Back in my locker", "We put it back the same way."], commons:["Meet me in the Commons", "We hand it to you in person at a time you pick."] };
const slotMins = sl => { const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(sl || ""); return m ? (+m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : null; };
const dayWord = ds => { const d = parseYmd(ds), t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((d - t) / 864e5); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : d.toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" }); };
/* The next 5 school days' pickup windows, skipping any today that start in under 30 minutes */
function pickChoices(){
  const out = [], d = new Date(), now = d.getHours() * 60 + d.getMinutes();
  for(let i = 0, days = 0; i < 14 && days < 5; i++, d.setDate(d.getDate() + 1)){
    if(d.getDay() === 0 || d.getDay() === 6) continue;
    const opts = settings.slots.filter(sl => i > 0 || slotMins(sl) === null || slotMins(sl) > now + 30);
    if(opts.length) days++;
    opts.forEach(sl => out.push([ymd(d), sl]));
  }
  return out;
}
const hallList = () => (Array.isArray(settings.halls) ? settings.halls : Object.values(settings.halls || {})).filter(x => typeof x === "string" && x.trim()).slice(0, 30);
/* What the student and staff read for the hand-off. Public copies leave the locker number out. */
const dayAbs = ds => parseYmd(ds).toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" });
function handoffText(r, pub, abs){
  if(r.drop === "mail") return "Mail-in";
  if(r.drop === "locker") return [pub ? "Your locker" : `Locker ${r.locker || "?"}${r.hall ? ", " + r.hall : ""}`, r.pickDay ? `${pub || abs ? dayAbs(r.pickDay) : dayWord(r.pickDay)}, ${r.pickSlot || ""}` : ""].filter(Boolean).join(" · ");
  return `The Commons${r.slot ? " · " + r.slot : ""}`;
}
const backText = r => r.drop === "mail" ? "Mailed back" : r.drop === "locker" && r.returnTo !== "commons" ? "Back in your locker" : "Handed back in the Commons";
function syncRepairDrop(){
  const d = $("#r-drop").value, wrap = $("#r-extra-wrap"), lbl = $("#r-extra-lbl"), box = $("#r-lockbox");
  if(box) box.hidden = d !== "locker";
  if(d === "mail"){ wrap.hidden = true; return; }
  wrap.hidden = false;
  if(d === "locker"){
    if($("#r-extra").tagName !== "INPUT"){ lbl.textContent = "Locker number"; $("#r-extra").outerHTML = `<input id="r-extra" inputmode="numeric" maxlength="20" placeholder="e.g. 1142">`; }
    const pk = $("#r-pick"), cur = pk.value;
    pk.innerHTML = pickChoices().map(([dd, sl]) => `<option value="${dd}|${esc(sl)}">${esc(dayWord(dd))} · ${esc(sl)}</option>`).join("") || `<option value="">No school days set up yet</option>`;
    if([...pk.options].some(o => o.value === cur)) pk.value = cur;
    $("#hallList").innerHTML = hallList().map(h => `<option value="${esc(h)}">`).join("");
    if(!$("#r-access").childElementCount){
      $("#r-access").innerHTML = Object.entries(ACCESS).map(([k, [t]], i) => `<label class="tg"><input type="radio" name="r-access" value="${k}" ${i === 0 ? "checked" : ""}><span>${esc(t)}</span></label>`).join("");
      $("#r-back").innerHTML = Object.entries(RETURN_TO).map(([k, [t]], i) => `<label class="tg"><input type="radio" name="r-back" value="${k}" ${i === 0 ? "checked" : ""}><span>${esc(t)}</span></label>`).join("");
      $("#r-access").addEventListener("change", syncLockNotes); $("#r-back").addEventListener("change", syncLockNotes);
    }
    syncLockNotes();
  }
  else { lbl.textContent = "Time"; $("#r-extra").outerHTML = `<select id="r-extra">${slotOptions()}</select>`; }
}
function syncLockNotes(){
  const a = document.querySelector('input[name="r-access"]:checked')?.value || "meet", b = document.querySelector('input[name="r-back"]:checked')?.value || "locker";
  $("#r-access-note").innerHTML = esc(ACCESS[a][1]) + (a === "combo" ? ` Text: <span class="contact-line">${esc(contactLine())}</span>` : "");
  $("#r-back-note").textContent = RETURN_TO[b][1];
}
$("#r-drop").addEventListener("change", syncRepairDrop);
$("#repairForm").addEventListener("submit", async e => {
  e.preventDefault();
  const val = id => ($(id)?.value || "").trim(), err = $("#repairErr"), miss = [];
  if(!val("#r-model")) miss.push("the model");
  if(!val("#r-details")) miss.push("a short description");
  if(val("#r-drop")==="locker" && !val("#r-extra")) miss.push("your locker number");
  if(val("#r-drop")==="locker" && !val("#r-pick")) miss.push("when we can grab it");
  if(!val("#r-name")) miss.push("your name");
  if(!val("#r-contact")) miss.push("an email or phone number");
  if(!pickedIssues().length) miss.push("what needs fixing");
  if(miss.length){ err.textContent = "Please add " + miss.join(", ") + "."; err.hidden = false; return; }
  if(!$("#r-agree").checked || !$("#r-adult").checked){ err.textContent = "Please read and agree to the Repair Agreement. If you're under 18, a parent or guardian needs to agree too."; err.hidden = false; return; }
  if(!val("#r-sign")){ err.textContent = "Type your full name to sign the agreement."; err.hidden = false; return; }
  if(val("#r-promo") && !findPromo(val("#r-promo"), "repairs")){ err.textContent = "That promo code doesn't work for repairs. Fix it or clear it to send your request."; err.hidden = false; $("#r-promo").focus(); return; }
  err.hidden = true;
  const drop = val("#r-drop"), dev = val("#r-device");
  const brand = document.querySelector('#brandTags input:checked')?.value || "";
  const rep = { number: genCode("RX"), tracked:true, device:dev, brand, model:modelOf({ device:dev, brand, model:val("#r-model") }),
    issues: pickedIssues().length ? pickedIssues() : ["Other"], issue: issueLabel(pickedIssues().length ? pickedIssues() : ["Other"], 40), details:val("#r-details"), drop,
    locker: drop==="locker" ? val("#r-extra").slice(0, 20) : "", slot: drop==="commons" ? val("#r-extra") : "",
    ...(drop === "locker" ? (() => { const [pickDay, ...sl] = val("#r-pick").split("|"); return { hall: val("#r-hall").slice(0, 40), pickDay, pickSlot: sl.join("|").slice(0, 60),
      access: document.querySelector('input[name="r-access"]:checked')?.value || "meet", returnTo: document.querySelector('input[name="r-back"]:checked')?.value || "locker" }; })() : {}),
    name:val("#r-name"), contact:val("#r-contact"), ours: dev==="laptop" && $("#r-ours").checked,
    status:"received", quote:"", decision:"", placedAt:new Date().toISOString(), ...(findPromo(val("#r-promo"), "repairs") ? { promo: findPromo(val("#r-promo"), "repairs").code } : {}),
    ...(pickedIssues().some(i => PART[i]) ? { parts: Object.fromEntries(pickedIssues().filter(i => PART[i]).map(i => [partSlug(i), cleanChoice(dev, i, stateFor(partSlug(i)))])) } : {}),
    agreed:{ doc:"repair", version:POLICY_VERSION, sign:val("#r-sign").slice(0, 80), guardian:true, at:new Date().toISOString() } };
  $("#repairBtn").disabled = true;
  let saved = await writeMine("repairs", rep);
  // Until the console rules are published, a console booking saves as "other" with the console named, so it isn't lost.
  if(!saved && rep.device === "console"){ const alt = { ...rep, device:"other", brand:("Console: " + (rep.brand || "")).slice(0, 40) }; saved = await writeMine("repairs", alt); }
  if(saved){ try { await setTrack(rep.number, trackOf("repair", rep, myId)); } catch(e){} rememberCode(rep); }
  $("#repairBtn").disabled = false;
  const note = $("#repairNote"); note.hidden = false;
  if(saved){ note.innerHTML = `<div class="ticket print"><div class="tk-head"><b>Repair ticket</b><span class="tnum">${esc(rep.number)}</span></div>
      <div class="rc-foot"><dl class="rc-meta"><dt>Device</dt><dd>${esc(rep.model)}</dd><dt>${rep.issues.length > 1 ? "Fixing" : "Issue"}</dt><dd>${esc(rep.issues.join(", "))}${partChoiceText(rep) ? `<br><small>${esc(partChoiceText(rep))}</small>` : ""}</dd><dt>Hand-off</dt><dd>${esc(rep.drop === "mail" ? "Mailing it in" : handoffText(rep, false, true))}${rep.drop === "locker" ? `<br><small>${esc(ACCESS[rep.access][0])} · ${esc(RETURN_TO[rep.returnTo][0])}</small>` : ""}</dd></dl>
      ${slot(`<span class="stamp t-warn lg press late">Price pending</span>`, "Price", "paper")}</div></div>
      ${rep.drop === "locker" ? `<ul class="lock-tips"><li>Put it in a bag or case with <b>${esc(rep.number)}</b> and your name on it.</li><li>Leave the charger only if it won't charge.</li><li>${rep.access === "meet" ? `Be at locker ${esc(rep.locker)} on ${esc(dayAbs(rep.pickDay))} at ${esc(rep.pickSlot)}.` : rep.access === "open" ? `Leave locker ${esc(rep.locker)} unlocked on ${esc(dayAbs(rep.pickDay))} at ${esc(rep.pickSlot)}, then lock it after we text you.` : `Tell us your combo in person or by text before ${esc(dayAbs(rep.pickDay))} at ${esc(rep.pickSlot)}.`}</li><li>The Track page says the moment we have it.</li></ul>` : ""}
      <p class="note" style="margin-top:10px">We'll message you at ${esc(rep.contact)} with a price before doing any work. Check it any time on the <a href="#track">Track page</a> with code ${esc(rep.number)}.</p>
      <div class="btn-row" style="margin-top:10px"><a class="btn btn-bone btn-sm" href="${esc(trackUrl(rep.number))}">Track it</a><button type="button" class="btn btn-ghost btn-sm" data-tkcopy="${esc(rep.number)}">Copy code</button>${rep.drop !== "mail" && (rep.pickDay || rep.slot) ? `<button type="button" class="btn btn-ghost btn-sm" data-ics>Add pickup to calendar</button>` : ""}</div>`;
    const tc = note.querySelector("[data-tkcopy]"); if(tc) tc.onclick = async () => { try { await navigator.clipboard.writeText(rep.number); toast("Code copied"); } catch(er){ toast(rep.number); } };
    const ic = note.querySelector("[data-ics]"); if(ic) ic.onclick = () => saveIcs(rep);
    clearRepairDraft();
    setTimeout(() => note.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"center" }), 60); e.target.reset(); partState = {}; setDevice(currentDevice); syncRepairDrop(); syncRepairPromo(); toast("Repair request sent"); }
  else {
    const txt = `Paradosis repair ${rep.number}\n${rep.name} · ${rep.contact}\n${DEVICES[dev].one}: ${rep.model}\nFixing: ${rep.issues.join(", ")}${partChoiceText(rep) ? "\nParts: " + partChoiceText(rep) : ""}\n${rep.details}\nPickup: ${drop==="mail"?"Mailing it in":handoffText(rep)}${drop==="locker" ? " (" + ACCESS[rep.access][0] + "; " + RETURN_TO[rep.returnTo][0] + ")" : ""}`;
    note.innerHTML = `This request couldn't be sent from here. Copy it and send it to Paradosis${contactLine() ? ` at <span class="contact-line">${esc(contactLine())}</span>` : ""}:<span class="summary-box" style="display:block;margin-top:8px">${esc(txt)}</span>`;
  }
});

/* ---- Calendar file for a pickup: the window as a 20-minute event, with the code in it ---- */
function saveIcs(rep){
  const day = rep.drop === "locker" ? rep.pickDay : ymd(new Date()), sl = rep.drop === "locker" ? rep.pickSlot : rep.slot, m = slotMins(sl);
  if(!day || m === null){ toast("No pickup time to add"); return; }
  const d = parseYmd(day); d.setHours(Math.floor(m / 60), m % 60, 0, 0);
  const f = x => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const where = rep.drop === "locker" ? `Locker ${rep.locker}${rep.hall ? ", " + rep.hall : ""}` : "The Commons";
  const what = rep.drop === "locker" ? (rep.access === "meet" ? "Meet Paradosis at your locker" : rep.access === "open" ? "Leave your locker unlocked for Paradosis" : "Paradosis picks up from your locker") : "Hand your device to Paradosis";
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Paradosis//Repair//EN","BEGIN:VEVENT",`UID:${rep.number}@paradosis`,`DTSTAMP:${f(new Date())}`,`DTSTART:${f(d)}`,`DTEND:${f(new Date(d.getTime() + 20 * 6e4))}`,
    `SUMMARY:${what} (${rep.number})`,`LOCATION:${where}`,`DESCRIPTION:${rep.model}: ${rep.issues.join(", ")}. Put it in a bag with ${rep.number} on it. Track: ${trackUrl(rep.number)}`,"BEGIN:VALARM","TRIGGER:-PT15M","ACTION:DISPLAY","DESCRIPTION:Paradosis pickup","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type:"text/calendar" })); a.download = `paradosis-${rep.number}.ics`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* ---- Repair form draft: kept on this device until it's sent, so a closed tab doesn't lose it ---- */
const R_DRAFT = "paradosis-repair-draft";
const R_FIELDS = ["r-model","r-details","r-extra","r-hall","r-name","r-contact"];
function saveRepairDraft(){
  const d = { device:$("#r-device").value, drop:$("#r-drop").value, brand:document.querySelector('#brandTags input:checked')?.value || "", issues:pickedIssues(), parts:partState, at:Date.now() };
  R_FIELDS.forEach(k => { const el = document.getElementById(k); if(el) d[k] = el.value; });
  store.set(R_DRAFT, d);
}
function clearRepairDraft(){ store.del(R_DRAFT); }
function restoreRepairDraft(){
  const d = store.get(R_DRAFT, null);
  if(!d || !DEVICES[d.device] || Date.now() - (d.at || 0) > 14 * 864e5) return;
  setDevice(d.device);
  if(d.brand) document.querySelectorAll('#brandTags input').forEach(i => i.checked = i.value === d.brand);
  if(Array.isArray(d.issues) && d.issues.length) document.querySelectorAll('#issueTags input').forEach(i => i.checked = d.issues.includes(i.value));
  if(d.parts && typeof d.parts === "object") partState = d.parts;
  if(d.drop && [...$("#r-drop").options].some(o => o.value === d.drop)){ $("#r-drop").value = d.drop; syncRepairDrop(); }
  R_FIELDS.forEach(k => { const el = document.getElementById(k); if(el && typeof d[k] === "string" && d[k]) el.value = d[k]; });
  renderHelp(); renderPartPick();
  if(R_FIELDS.some(k => d[k])) { const n = $("#repairDraftNote"); if(n) n.hidden = false; }
}
$("#repairForm").addEventListener("input", () => saveRepairDraft());
$("#repairForm").addEventListener("change", () => saveRepairDraft());
document.getElementById("repairDraftClear")?.addEventListener("click", () => { clearRepairDraft(); $("#repairForm").reset(); partState = {}; setDevice("phone"); syncRepairDrop(); $("#repairDraftNote").hidden = true; toast("Started over"); });

/* ---- Back to top, offline notice, and "/" to search on the staff desk ---- */
(() => {
  const btn = $("#toTop"); if(btn){ const on = () => { btn.hidden = window.scrollY < 700; }; window.addEventListener("scroll", on, { passive:true }); on();
    btn.onclick = () => { window.scrollTo({ top:0, behavior: reduceMotion ? "auto" : "smooth" }); (document.querySelector("main h1, main h2") || document.body).focus?.({ preventScroll:true }); }; }
  const off = $("#offline"); const net = () => { if(off) off.hidden = navigator.onLine !== false; };
  window.addEventListener("online", () => { net(); toast("Back online"); }); window.addEventListener("offline", net); net();
  document.addEventListener("keydown", e => {
    if(e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable) return;
    const tab = document.querySelector('[data-opanel]:not([hidden])')?.dataset.opanel;
    const target = currentPage === "staff" && isOwner ? (tab === "orders" ? $("#of-q") : tab === "repairs" ? $("#rf-q") : null) : currentPage === "track" ? $("#trackCode") || document.querySelector('#track input') : null;
    if(target){ e.preventDefault(); target.focus(); target.select?.(); }
  });
})();

/* ================= database ================= */
let db = null, myId = null, isOwner = false, myOrderData = null, myPayments = [], allPayments = {}, lastOrdersSnap = null;
const myPaid = o => !!o && myPayments.some(p => p.order === o.number && /^(COMPLETED?|PAID)$/.test(String(p.status).toUpperCase()));
/* Firebase Realtime Database, everything kept under /PARADOSIS */
function makeDb(rtdb){
  const base = rtdb.ref("PARADOSIS");
  const docSnap = s => ({ exists: s.exists(), data: () => s.val() });
  return {
    doc: p => { const r = base.child(p); return {
      set: v => r.set(v), update: v => r.update(v), delete: () => r.remove(),
      get: () => r.once("value").then(docSnap),
      onSnapshot: (ok, bad) => { const h = s => ok(docSnap(s)); r.on("value", h, bad || (() => {})); return () => r.off("value", h); }
    }; },
    collection: p => { const r = base.child(p); return {
      onSnapshot: (ok, bad) => { const h = s => { const docs = []; s.forEach(c => { docs.push({ id:c.key, data: () => c.val() }); }); ok({ docs }); }; r.on("value", h, bad || (() => {})); return () => r.off("value", h); }
    }; }
  };
}
async function writeMine(col, data){ if(!db || !myId) return false; try { await db.doc(col + "/" + myId).set(data); return true; } catch(e){ return false; } }
function renderMyOrder(o){
  myOrderData = o; healTrack("order", o); if(o && o.tracked) rememberCode(o);
  const el = $("#myOrder");
  if(!o){ el.innerHTML = ""; return; }
  const okey = o.number + o.status + o.paid, opress = lastOrderKey !== null && okey !== lastOrderKey ? "press" : ""; lastOrderKey = okey;
  const when = o.status==="delivered" ? "Delivered" : o.status==="cancelled" ? "Cancelled" : `${o.rescheduled ? "New target: " : "Target: "}${fmtDate(parseYmd(o.date))}`;
  el.innerHTML = `<div class="banner">${slot(orderStamp(o, opress), "Order", "sm")}
    <span class="grow">Your order <b class="tnum">${esc(o.number)}</b> · ${esc((o.items||[]).map(i=>i.model).join(", "))}<br><span class="note">${esc(whereText(o))} · <b style="color:var(--ink)">${esc(when)}</b></span></span>
    ${o.status==="cancelled" ? "" : slot(payStamp(o, opress), "Payment", "sm")}
    ${o.pay==="online" && !o.paid && !myPaid(o) && !["cancelled","delivered"].includes(o.status) ? `<button class="btn btn-bone btn-sm" type="button" id="payNow">Pay now</button>` : ""}
    ${myPaid(o) && !o.paid ? stamp("Payment sent", "info") : ""}
    ${o.status==="new" ? `<button class="btn btn-ghost btn-sm" type="button" id="cancelOrder">Cancel order</button>` : ""}</div>`;
  const pn = $("#payNow"); if(pn) pn.onclick = () => openPayView(o);
  const cb = $("#cancelOrder");
  if(cb) cb.onclick = () => {
    if(cb.dataset.confirm !== "1"){ cb.dataset.confirm = "1"; cb.textContent = "Tap again to cancel"; return; }
    db.doc("orders/" + myId).update({ status:"cancelled" }).then(() => { toast("Order cancelled"); if(o.tracked) syncTrack(o.number, { status:"cancelled" }); }).catch(() => toast("Couldn't cancel. Contact us instead."));
  };
}
function renderMyRepair(r){
  window.__myRepair = r || null; healTrack("repair", r); if(r && r.tracked) rememberCode(r); else if(currentPage === "track") renderMyCodes();
  const el = $("#myRepair");
  if(!r){ el.innerHTML = ""; return; }
  const rkey = r.number + r.status, rpress = lastRepairKey !== null && rkey !== lastRepairKey ? "press" : ""; lastRepairKey = rkey;
  const ask = canDecide(r), price = quoteLabel(r), due = repairDue(r), held = isHeld(r);
  const line = ask ? "Your price is ready. Check it over, then approve or decline."
    : due ? (held ? `It's fixed. We're holding it until the balance of <b style="color:var(--ink)">${money(due.amount)}</b> is paid.` : `Approved. Pay the down payment of <b style="color:var(--ink)">${money(due.amount)}</b> (${due.what}) so we can start.`)
    : price ? `Price: <b style="color:var(--ink)">${esc(price)}</b>` : "We'll post a price here after we look at it.";
  el.innerHTML = `<div class="banner ${ask ? "banner-ask" : due ? "banner-due" : ""}">${slot(repairStamp(r, rpress), "Repair", "sm")}
    <span class="grow">Repair <b class="tnum">${esc(r.number)}</b> · ${esc(r.model)}, ${esc(r.issue)}<br><span class="note">${line}</span></span>
    ${due ? `<button class="btn btn-bone btn-sm" type="button" id="repairPay">Pay ${money(due.amount)}</button>` : ""}
    ${ask ? quoteViewHTML(r) + decideHTML(r) : ""}</div>`;
  wireDecide(el);
  const rp = $("#repairPay"); if(rp) rp.onclick = () => { location.hash = "#track"; setTimeout(() => { lookupTrack(r.number); trackWantsPay = true; }, 60); };
  if(currentPage === "track" && trackShown && trackShown === r.number) refreshTrackDecide();
}
function applySettings(s){
  if(s){
    settings = { ...DEFAULTS, ...s, amazon:{ ...DEFAULTS.amazon, ...(s.amazon||{}) }, addonPrices:{ ...DEFAULTS.addonPrices, ...(s.addonPrices||{}) }, stock:{ ...(s.stock||{}) }, promos: Array.isArray(s.promos) ? s.promos : Object.values(s.promos || {}), partGaps: (Array.isArray(s.partGaps) ? s.partGaps : Object.values(s.partGaps || {})).filter(x => typeof x === "string"), outOfStock: (Array.isArray(s.outOfStock) ? s.outOfStock : Object.values(s.outOfStock || {})).filter(x => typeof x === "string"), storeOut: (Array.isArray(s.storeOut) ? s.storeOut : Object.values(s.storeOut || {})).filter(x => typeof x === "string"), fees:{ ...DEFAULTS.fees, ...(s.fees||{}) }, pay:{ ...DEFAULTS.pay, ...(s.pay||{}) }, repairPrices:{ ...(s.repairPrices||{}) }, tools:{ ...(s.tools||{}) } };
    if(!Array.isArray(settings.slots) || !settings.slots.length) settings.slots = DEFAULTS.slots.slice();
  }
  renderLineup(); renderMenu(); if(view==="cart") renderCart();
  $("#quickPrice").textContent = money(price(currentModel)); syncQuick();
  $("#tileFrom").textContent = `HP, Dell, and Lenovo from ${money(Math.min(...MODELS.map(m => price(m.id))))}. Reset and tested.`;
  if(settings.contact && settings.contact !== DEFAULTS.contact){ $("#footContact").textContent = settings.contact; $("#footContactRow").hidden = false; } else $("#footContactRow").hidden = true;
  document.querySelectorAll(".pol-contact").forEach(e => e.textContent = contactLine());
  $("#factDays").textContent = "~" + (Number(settings.leadMax)||7) + " days";
  $("#payAheadCopy").textContent = "Card, Apple Pay, Google Pay, and more, through Stripe. Your card number never touches this site.";
  syncFeeCopy(); renderPromoStrips(); syncRepairPromo();
  if($("#r-drop") && $("#r-drop").value === "locker") syncRepairDrop();
  renderReviews();
  if(isOwner){ fillSettingsForm(); renderToolsPanel(true); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); }
}

/* Prices written on the page follow the labor set in Settings. */
function syncFeeCopy(){
  document.querySelectorAll('[data-fee="base"]').forEach(e => e.textContent = money0(fee("base")));
  document.querySelectorAll('[data-fee="base2"]').forEach(e => e.textContent = money(fee("base")));
  document.querySelectorAll('[data-fee="range"]').forEach(e => e.textContent = feeRange());
  document.querySelectorAll('[data-fee="extot"]').forEach(e => e.textContent = money(59.99 + fee("base") + taxOn(59.99)));
}
/* The featured promotion, as a strip on the home page and above the repair desk */
function renderPromoStrips(){
  const p = featuredPromo();
  document.querySelectorAll("[data-promostrip]").forEach(el => {
    if(!p){ el.hidden = true; el.innerHTML = ""; return; }
    const scope = promoScope(p) === "laptops" ? "laptops" : "repairs";
    el.innerHTML = `<span class="ps-tag">Promo</span><span class="ps-text"><b>${esc(p.label || (scope === "repairs" ? `${p.type === "pct" ? +p.amount + "%" : money0(p.amount)} off repair labor` : `${p.type === "pct" ? +p.amount + "%" : money0(p.amount)} off laptops`))}</b><small>${esc(promoWhat(p, scope))}. Use code</small></span><button type="button" class="ps-code" data-pscode="${esc(p.code)}" title="Copy the code">${esc(p.code)}</button>`;
    el.hidden = false;
  });
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-pscode]"); if(!b) return;
  const code = b.dataset.pscode, f = $("#r-promo");
  if(f && findPromo(code, "repairs")){ f.value = code; syncRepairPromo(); }
  try { await navigator.clipboard.writeText(code); toast(`Copied ${code}`); } catch(er){ toast(`Code: ${code}`); }
});
/* Repair form: check the promo code as they type */
function syncRepairPromo(){
  const f = $("#r-promo"), note = $("#r-promo-note"); if(!f || !note) return null;
  const c = f.value.trim().toUpperCase(); if(f.value !== c) f.value = c;
  if(!c){ note.textContent = ""; note.className = "note"; return null; }
  const p = findPromo(c, "repairs");
  if(p){ note.textContent = `${p.code}: ${promoWhat(p, "repairs")}. It shows on your price as its own line.`; note.className = "note c-good"; return p; }
  const any = (settings.promos || []).find(x => x && x.code === c);
  note.textContent = any && promoLive(any) && !promoFits(any, "repairs") ? "That code is for laptops, not repairs." : any ? "That code has ended." : "We don't have that code. Check the spelling, or leave it blank.";
  note.className = "note c-warn"; return null;
}
$("#r-promo").addEventListener("input", syncRepairPromo);

/* ================= owner ================= */
function showOtab(k){
  document.querySelectorAll("[data-otab]").forEach(x => { const on = x.dataset.otab === k; x.setAttribute("aria-pressed", String(on)); if(on) x.scrollIntoView({ block:"nearest", inline:"nearest" }); });
  document.querySelectorAll("[data-opanel]").forEach(p => p.hidden = p.dataset.opanel !== k);
}
document.querySelectorAll("[data-otab]").forEach(b => b.onclick = () => showOtab(b.dataset.otab));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,"-");
function fillSettingsForm(){
  $("#s-discount").value = Number(settings.discount)||0;
  $("#priceFields").innerHTML = MODELS.map(m => `<div class="field"><label for="sp-${m.id}">${esc(m.short)}: Amazon price</label><input id="sp-${m.id}" type="number" step="0.01" min="0" value="${Number(settings.amazon[m.id]).toFixed(2)}"><span class="note">Students pay ${money(price(m.id))} · <a href="${m.url}" target="_blank" rel="noopener">Amazon listing ↗</a></span></div>`).join("");
  $("#stockFields").innerHTML = MODELS.map(m => `<div class="field"><label for="st-${m.id}">${esc(m.short)}</label><input id="st-${m.id}" type="number" min="0" step="1" value="${stockOf(m.id) ?? ""}" placeholder="Not shown"></div>`).join("");
  $("#addonFields").innerHTML = ADDONS.map(a => `<div class="field"><label for="sa-${a.id}">${esc(a.name)}</label><input id="sa-${a.id}" type="number" step="0.01" min="0" value="${addonPrice(a.id).toFixed(2)}">${a.id==="case" ? `<span class="note">HP: <a href="${MODELS[0].case.url}" target="_blank" rel="noopener">listing ↗</a> · Dell: <a href="${MODELS[1].case.url}" target="_blank" rel="noopener">listing ↗</a></span>` : ""}</div>`).join("");
  $("#s-kit").value = Number(settings.kitSave)||0;
  promoDraft = (settings.promos || []).filter(p => p && p.code).map(p => ({ code:p.code, type:p.type === "pct" ? "pct" : "flat", amount:p.amount, on:promoScope(p), until:p.until || "", label:p.label || "", show:!!p.show, paused:!!p.paused }));
  renderPromoList(); renderGapList(); renderOutList();
  $("#s-fee-base").value = fee("base"); $("#s-fee-hard").value = fee("hard"); $("#s-fee-major").value = fee("major");
  $("#repairPriceFields").innerHTML = Object.entries(DEVICES).map(([k,d]) => `<details ${k==="phone"?"open":""}><summary>${esc(d.name)}</summary><div class="sgrid" style="margin-top:10px">${d.issues.filter(x=>x!=="Other").map(iss => `<div class="field"><label for="rp-${k}-${slug(iss)}">${esc(iss)}</label><input id="rp-${k}-${slug(iss)}" data-rp="${esc(k+":"+iss)}" value="${esc(settings.repairPrices[k+":"+iss]||"")}" placeholder="Free quote"></div>`).join("")}</div></details>`).join("");
  $("#s-cashapp").value = payHandle("cashapp"); $("#s-paypal").value = payHandle("paypal");
  const ep = STRIPE_CFG().endpoint || "";
  $("#payStat").innerHTML = `<div class="ps-row"><span class="ps-dot ${stripeReady() ? "on" : ""}" aria-hidden="true"></span><div><b>Stripe checkout ${stripeReady() ? "is on" : "isn't connected"}</b><span class="note">${stripeReady() ? "Students pay by card, Apple Pay, Google Pay, and the other methods turned on in your Stripe Dashboard. Payments mark orders and repairs paid on their own." : "Fill in the Stripe endpoint and publishable key at the top of assets/js/paradosis.js."}</span></div></div>
    ${ep ? `<div class="ps-links btn-row"><a class="btn btn-ghost btn-sm" href="${esc(ep.replace(/\/$/, ""))}/health" target="_blank" rel="noopener">Check payments server ↗</a><a class="btn btn-ghost btn-sm" href="https://dashboard.stripe.com/payments" target="_blank" rel="noopener">Stripe payments ↗</a><a class="btn btn-ghost btn-sm" href="https://dashboard.stripe.com/settings/payment_methods" target="_blank" rel="noopener">Payment methods ↗</a></div>` : ""}`;
  $("#s-slots").value = settings.slots.join("\n"); $("#s-halls").value = hallList().join("\n"); $("#s-contact").value = settings.contact || ""; $("#s-site").value = settings.siteUrl || "";
  $("#s-min").value = settings.leadMin; $("#s-max").value = settings.leadMax;
}
$("#settingsForm").addEventListener("submit", async e => {
  e.preventDefault();
  const amazon = {}, addonPrices = {}, stock = {}, repairPrices = {};
  MODELS.forEach(m => amazon[m.id] = Math.max(0, parseFloat($("#sp-"+m.id).value) || 0));
  MODELS.forEach(m => { const v = $("#st-"+m.id).value.trim(); stock[m.id] = v === "" ? "" : Math.max(0, parseInt(v) || 0); });
  ADDONS.forEach(a => addonPrices[a.id] = Math.max(0, parseFloat($("#sa-"+a.id).value) || 0));
  const promos = collectPromos(); if(!promos) return;
  const fees = { base: Math.max(0, parseFloat($("#s-fee-base").value) || DEFAULTS.fees.base), hard: Math.max(0, parseFloat($("#s-fee-hard").value) || DEFAULTS.fees.hard), major: Math.max(0, parseFloat($("#s-fee-major").value) || DEFAULTS.fees.major) };
  document.querySelectorAll("[data-rp]").forEach(i => { if(i.value.trim()) repairPrices[i.dataset.rp] = i.value.trim(); });
  const lo = Math.max(0, parseInt($("#s-min").value) || 0), hi = Math.max(lo+1, parseInt($("#s-max").value) || 7);
  const next = { amazon, addonPrices, stock, promos, fees, discount: Math.max(0, parseFloat($("#s-discount").value) || 0), kitSave: Math.max(0, parseFloat($("#s-kit").value) || 0), repairPrices, pay:{ cashapp:$("#s-cashapp").value.trim(), paypal:$("#s-paypal").value.trim() },
    slots: $("#s-slots").value.split("\n").map(s=>s.trim()).filter(Boolean), halls: $("#s-halls").value.split("\n").map(s=>s.trim().slice(0, 40)).filter(Boolean).slice(0, 30), contact: $("#s-contact").value.trim(), siteUrl: $("#s-site").value.trim() || DEFAULTS.siteUrl, tools: settings.tools || {}, partGaps: partGapList(), storeOut: storeOutList(), reviews: reviewList(), outOfStock: (settings.outOfStock || []).slice(0, 300), leadMin:lo, leadMax:hi };
  try { await db.doc("settings").set(next); toast("Settings saved"); } catch(err){ toast("Couldn't save settings"); }
});
/* Settings: part options that are out of stock. Tap one to mark it out (saved right away); students see it greyed out. */
function renderOutList(){
  const box = $("#outList"); if(!box) return;
  const DEV = [["phone", "Phones"], ["tablet", "Tablets"], ["laptop", "Laptops"], ["console", "Consoles"]];
  box.innerHTML = DEV.map(([dev, title]) => {
    const seen = new Set(), rows = DEVICES[dev].issues.filter(i => PART[i] && !seen.has(PART[i]) && seen.add(PART[i])).map(issue => {
      const qs = partQuestions(dev, issue, { grade:"aftermarket" }, "").map(q => ({ ...q, opts:q.opts.filter(o => !["recommend", "unsure"].includes(o[0])) })).filter(q => q.opts.length);
      const allK = outKey(dev, PART[issue], "part", "all"), allOut = (settings.outOfStock || []).includes(allK);
      return `<div class="os-row"><b>${esc(PART_NAME[PART[issue]] || issue)}</b><div class="os-chips"><button type="button" class="os-chip os-all" aria-pressed="${allOut}" data-out="${esc(allK)}" title="The whole part. Students can still book; they're told it has to be ordered.">Whole part</button>${qs.map(q => q.opts.map(o => `<button type="button" class="os-chip" aria-pressed="${!!o.out}" data-out="${esc(outKey(dev, PART[issue], q.key, o[0]))}" title="${o.out ? "Out of stock. Tap when it's back." : "In stock. Tap to mark out of stock."}">${esc(o[1])}</button>`).join("")).join("")}</div></div>`;
    }).join("");
    return rows ? `<div class="os-dev"><p class="meta">${title}</p>${rows}</div>` : "";
  }).join("");
  box.querySelectorAll("[data-out]").forEach(b => b.onclick = async () => {
    const k = b.dataset.out, list = settings.outOfStock || [], on = !list.includes(k);
    const outOfStock = on ? [...list, k].slice(0, 300) : list.filter(x => x !== k);
    try { await db.doc("settings").set({ ...settings, outOfStock }); settings.outOfStock = outOfStock; renderOutList(); renderPartPick(); toast(on ? `${b.textContent === "Whole part" ? b.closest(".os-row").querySelector("b").textContent : b.textContent} marked out of stock` : `${b.textContent === "Whole part" ? b.closest(".os-row").querySelector("b").textContent : b.textContent} back in stock`); }
    catch(e){ toast("Couldn't save. Try again."); }
  });
}

/* Settings: parts staff marked that iFixit didn't have */
function renderGapList(){
  const box = $("#gapList"); if(!box) return;
  const title = m => m.replace(/\b\w/g, c => c.toUpperCase()).replace(/\bI(phone|pad|mac)\b/g, (x, w) => "i" + w[0].toUpperCase() + w.slice(1)).replace(/\bMacbook\b/g, "MacBook");
  const storeName = id => (STORES[id] || {}).name || id;
  const outs = storeOutList().map(splitStoreOut), gaps = partGapList();
  const outHTML = outs.length ? `<p class="meta">Out of stock at a store</p><ul class="gap-list">${outs.map(o => `<li><span><b>${esc(o.part)}</b> for ${esc(title(o.model))}<small>Out at ${esc(storeName(o.store))} since ${esc(ymdDay(o.day))}. Back on the list ${esc(ymdDay(plusDays(o.day, STORE_OUT_DAYS)))}.</small></span><button type="button" class="qx" data-soutx="${esc(o.key)}" aria-label="${esc(storeName(o.store))} has the ${esc(o.part)} again">×</button></li>`).join("")}</ul>` : "";
  const gapHTML = gaps.length ? `<p class="meta">iFixit doesn't sell</p><ul class="gap-list">${gaps.map(k => { const [m, p] = k.split("|"); return `<li><span><b>${esc(p)}</b> for ${esc(title(m))}</span><button type="button" class="qx" data-gapx="${esc(k)}" aria-label="Remove ${esc(p)} for ${esc(m)}">×</button></li>`; }).join("")}</ul>` : "";
  box.innerHTML = (outHTML + gapHTML) || `<p class="note">None yet. On a repair's References panel, tap <b>Out</b> next to a store that doesn't have the part. For that model and part, the store drops to the bottom for ${STORE_OUT_DAYS} days and the next one becomes Start here.</p>`;
  box.querySelectorAll("[data-gapx]").forEach(b => b.onclick = async () => {
    const partGaps = partGapList().filter(x => x !== b.dataset.gapx);
    try { await db.doc("settings").set({ ...settings, partGaps }); settings.partGaps = partGaps; renderGapList(); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); toast("Removed"); } catch(e){ toast("Couldn't save. Try again."); }
  });
  box.querySelectorAll("[data-soutx]").forEach(b => b.onclick = async () => {
    const storeOut = storeOutList().filter(x => splitStoreOut(x).key !== b.dataset.soutx);
    try { await db.doc("settings").set({ ...settings, storeOut }); settings.storeOut = storeOut; renderGapList(); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); toast("Back on the list"); } catch(e){ toast("Couldn't save. Try again."); }
  });
}

/* Settings: the promotions editor */
let promoDraft = [];
const PROMO_CODE = /^[A-Z0-9-]{2,20}$/;
function promoState(p){
  if(p.paused) return stamp("Paused", "dim", "sm");
  if(p.until && p.until < ymd(new Date())) return stamp("Ended", "dim", "sm");
  return p.show ? stamp("Live · featured", "good", "sm") : stamp("Live", "good", "sm");
}
function renderPromoList(){
  const box = $("#promoList"); if(!box) return;
  box.innerHTML = promoDraft.length ? promoDraft.map((p, i) => `<div class="prow" data-pi="${i}">
    <div class="field"><label for="pf-${i}-code">Code</label><input id="pf-${i}-code" data-pf="code" value="${esc(p.code)}" maxlength="20" autocapitalize="characters" spellcheck="false" placeholder="WELCOME10"></div>
    <div class="field"><label for="pf-${i}-amount">Discount</label><div class="pr-amt"><input id="pf-${i}-amount" data-pf="amount" type="number" min="0" step="0.01" value="${esc(p.amount)}" placeholder="10"><select data-pf="type" aria-label="Percent or dollars"><option value="pct" ${p.type === "pct" ? "selected" : ""}>% off</option><option value="flat" ${p.type !== "pct" ? "selected" : ""}>$ off</option></select></div></div>
    <div class="field"><label for="pf-${i}-on">For</label><select id="pf-${i}-on" data-pf="on"><option value="repairs" ${p.on === "repairs" ? "selected" : ""}>Repairs (labor)</option><option value="laptops" ${p.on === "laptops" ? "selected" : ""}>Laptops</option><option value="both" ${p.on === "both" ? "selected" : ""}>Both</option></select></div>
    <div class="field"><label for="pf-${i}-until">Ends <span class="lbl-opt">Optional</span></label><input id="pf-${i}-until" data-pf="until" type="date" value="${esc(p.until)}"></div>
    <div class="field pr-head"><label for="pf-${i}-label">Headline <span class="lbl-opt">Shown when featured</span></label><input id="pf-${i}-label" data-pf="label" maxlength="70" value="${esc(p.label)}" placeholder="Your first repair: $10 off labor"></div>
    <div class="pr-flags"><label class="check"><input type="checkbox" data-pf="show" ${p.show ? "checked" : ""}> Feature on the site</label><label class="check"><input type="checkbox" data-pf="paused" ${p.paused ? "checked" : ""}> Paused</label></div>
    <div class="pr-end">${promoState(p)}<button type="button" class="qx" data-prx="${i}" aria-label="Remove promotion ${esc(p.code || i + 1)}">×</button></div>
  </div>`).join("") : `<p class="note">No promotions yet. Add one, or start from an idea above.</p>`;
  box.querySelectorAll("[data-pf]").forEach(inp => { const ev = inp.type === "checkbox" || inp.tagName === "SELECT" || inp.type === "date" ? "change" : "input";
    inp.addEventListener(ev, () => { const i = +inp.closest("[data-pi]").dataset.pi, k = inp.dataset.pf;
      promoDraft[i][k] = inp.type === "checkbox" ? inp.checked : k === "code" ? inp.value.toUpperCase().replace(/[^A-Z0-9-]/g, "") : inp.value;
      if(k === "code" && inp.value !== promoDraft[i].code) inp.value = promoDraft[i].code;
      if(k === "show" && inp.checked) promoDraft.forEach((x, j) => { if(j !== i) x.show = false; });
      if(ev === "change") renderPromoList(); else { const st = inp.closest("[data-pi]").querySelector(".pr-end .stamp"); if(st) st.outerHTML = promoState(promoDraft[i]); } }); });
  box.querySelectorAll("[data-prx]").forEach(b => b.onclick = () => { if(b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "?"; b.title = "Tap again to remove"; return; } promoDraft.splice(+b.dataset.prx, 1); renderPromoList(); });
}
$("#promoAdd").onclick = () => { promoDraft.push({ code:"", type:"flat", amount:"", on:"repairs", until:"", label:"", show:false, paused:false }); renderPromoList(); const ins = $("#promoList").querySelectorAll('[data-pf="code"]'); ins[ins.length - 1]?.focus(); };
document.querySelectorAll("[data-pidea]").forEach(b => b.onclick = () => {
  const [code, type, amount, on, label] = b.dataset.pidea.split("|");
  if(promoDraft.some(p => p.code === code)) return toast(`${code} is already in the list`);
  promoDraft.push({ code, type, amount:+amount, on, until:"", label, show:false, paused:false }); renderPromoList(); toast(`Added ${code}. Save settings to turn it on.`);
});
function collectPromos(){
  const out = [], seen = new Set();
  for(const [i, p] of promoDraft.entries()){
    if(!p.code && !p.amount) continue;
    const amount = Math.round((parseFloat(p.amount) || 0) * 100) / 100, say = m => { toast(`Promotion ${i + 1}: ${m}`); $(`#pf-${i}-code`)?.focus(); return null; };
    if(!PROMO_CODE.test(p.code)) return say("codes are 2 to 20 letters, numbers, or dashes.");
    if(seen.has(p.code)) return say(`${p.code} is listed twice.`);
    if(!(amount > 0) || (p.type === "pct" && amount > 100)) return say(p.type === "pct" ? "pick a percent from 1 to 100." : "add a dollar amount.");
    seen.add(p.code);
    out.push({ code:p.code, type:p.type === "pct" ? "pct" : "flat", amount, on:p.on, ...(p.until ? { until:p.until } : {}), ...(p.label.trim() ? { label:p.label.trim().slice(0, 70) } : {}), ...(p.show ? { show:true } : {}), ...(p.paused ? { paused:true } : {}) });
  }
  return out;
}
const sortNew = snap => snap.docs.map(d => ({ id:d.id, ...d.data() })).sort((a,b)=>String(b.placedAt).localeCompare(String(a.placedAt)));
function renderKpis(){
  const el = $("#kpis"); if(!el) return;
  const orders = lastOrdersSnap ? sortNew(lastOrdersSnap) : [], repairs = lastRepairsSnap ? sortNew(lastRepairsSnap) : [];
  const open = orders.filter(o => !["delivered","cancelled"].includes(o.status));
  const unpaid = open.filter(o => !o.paid).reduce((s, o) => s + (Number(o.total)||0), 0);
  const today = ymd(new Date()), dueToday = open.filter(o => o.date === today).length;
  const needPrice = repairs.filter(r => r.status === "received").length, ready = repairs.filter(r => r.status === "ready").length;
  const low = (typeof stockRows !== "undefined" ? stockRows : []).filter(r => (Number(r.qty)||0) <= (Number(r.low)||0)).length;
  const cell = (label, value, note, tone, go) => `<button type="button" class="kpi ${tone || ""}" data-kgo="${go}"><span class="meta">${label}</span><b class="tnum">${value}</b><small>${note}</small></button>`;
  el.innerHTML = cell("Open orders", open.length, `${dueToday} due today`, dueToday ? "warn" : "", "orders")
    + cell("Unpaid", money(unpaid), (n => `${n} order${n === 1 ? "" : "s"}`)(open.filter(o => !o.paid).length), unpaid ? "warn" : "", "orders:unpaid")
    + cell("Need a price", needPrice, needPrice === 1 ? "repair request" : "repair requests", needPrice ? "warn" : "", "repairs:received")
    + cell("On the bench", repairs.filter(r => r.status === "repairing").length, (n => `${n} at 5+ days`)(repairs.filter(r => !["returned","declined"].includes(r.status) && daysIn(r) >= 5).length), "", "repairs:repairing")
    + cell("Ready to return", ready, (n => `${n} held for payment`)(repairs.filter(r => isHeld(r)).length), ready ? "good" : "", "repairs:ready")
    + cell("Low stock", low, low === 1 ? "item" : "items", low ? "warn" : "", "stock:low")
    + (() => { const fs = Object.values(fbAll), rt = fs.filter(f => f.rating), n = fs.filter(fbNeeds).length; return cell("Rating", rt.length ? (rt.reduce((s, f) => s + f.rating, 0) / rt.length).toFixed(1) + "★" : "—", n ? `${n} need a reply` : `${rt.length} rating${rt.length === 1 ? "" : "s"}`, n ? "warn" : rt.length ? "good" : "", "feedback"); })();
  el.querySelectorAll("[data-kgo]").forEach(b => b.onclick = () => {
    const [tab, f] = b.dataset.kgo.split(":");
    if(tab === "orders"){ $("#of-unpaid").checked = f === "unpaid"; $("#of-status").value = ""; if(lastOrdersSnap) renderOrders(lastOrdersSnap); }
    if(tab === "repairs"){ $("#rf-status").value = f || ""; if(lastRepairsSnap) renderRepairs(lastRepairsSnap); }
    if(tab === "stock"){ $("#st-filter").value = f || ""; renderStock(); }
    showOtab(tab);
    document.querySelector(`[data-opanel="${tab}"]`)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"start" });
  });
  const tc = (k, n) => { const e = document.querySelector(`[data-tcount="${k}"]`); if(e) e.textContent = n ? String(n) : ""; };
  tc("orders", open.length); tc("repairs", repairs.filter(r => !["returned","declined"].includes(r.status)).length); tc("stock", low);
  refreshPlus();
}
function labelRows(tbody){
  const heads = [...tbody.closest("table").querySelectorAll("thead th")].map(th => th.textContent.trim());
  tbody.querySelectorAll("tr:not(.kit-row)").forEach(tr => [...tr.children].forEach((td, i) => { if(!td.classList.contains("empty") && td.tagName === "TD") td.setAttribute("data-label", heads[i] || ""); }));
}
const matches = (q, ...vals) => !q || vals.join(" ").toLowerCase().includes(q);
["of-q","of-status","of-unpaid"].forEach(id => $("#" + id).addEventListener("input", () => lastOrdersSnap && renderOrders(lastOrdersSnap)));
["rf-q","rf-status"].forEach(id => $("#" + id).addEventListener("input", () => lastRepairsSnap && renderRepairs(lastRepairsSnap)));
function renderOrders(snap){
  lastOrdersSnap = snap; setTimeout(renderKpis, 0);
  const rows = sortNew(snap); staffHealTracks("order", rows);
  $("#ownerNote").textContent = `${rows.length} order${rows.length===1?"":"s"} so far. Orders and repair requests show up here as they come in.`;
  if(!rows.length){ $("#ordersBody").innerHTML = `<tr><td colspan="8" class="empty">No orders yet. When a student checks out, it shows up here.</td></tr>`; return; }
  const oq = $("#of-q").value.trim().toLowerCase(), ost = $("#of-status").value, unpaid = $("#of-unpaid").checked;
  const view = rows.filter(o => matches(oq, o.name, o.number, o.contact, o.grade) && (!ost || o.status === ost) && (!unpaid || !o.paid));
  $("#of-count").textContent = view.length === rows.length ? `${rows.length} total` : `Showing ${view.length} of ${rows.length}`;
  $("#ordersBody").innerHTML = !view.length ? `<tr><td colspan="8" class="empty">No orders match those filters.</td></tr>` : view.map(o => { const id = esc(o.id); return `<tr class="st-${esc(o.status)}">
    <td class="tnum">${o.placedAt?fmtDate(new Date(o.placedAt)):""}<div class="sub">${esc(o.number)}</div></td>
    <td>${esc(o.name)}<div class="sub">${esc(o.grade)} · ${esc(o.contact)}</div></td>
    <td>${(o.items||[]).map(i=>esc(i.model) + itemAddons(i).map(a=>`<div class="sub">+ ${esc(a)}</div>`).join("")).join("")}<div class="sub tnum">${money(o.total)}${o.promo ? ` · ${esc(o.promo)}` : ""}</div></td>
    <td>${esc(METHODS[o.method]?.name || "")}<div class="sub">${esc(o.method==="mail"?o.addr:o.method==="locker"?o.locker:"")}</div>${o.notes?`<div class="sub">“${esc(o.notes)}”</div>`:""}</td>
    <td><div class="when"><input type="date" id="od-${id}" data-odate="${id}" value="${esc(o.date)}" aria-label="Delivery date">${o.slot ? `<select id="os-${id}" data-oslot="${id}" aria-label="Time">${(settings.slots.includes(o.slot)?settings.slots:[o.slot,...settings.slots]).map(s=>`<option ${s===o.slot?"selected":""}>${esc(s)}</option>`).join("")}</select>` : ""}</div></td>
    <td><div class="sub">${esc(PAYS[o.pay]?.name || (o.pay === "card" ? "Card" : ""))}</div>${Object.values(allPayments[o.id] || {}).filter(p => p.order === o.number).map(p => `<div class="sub c-good">${p.method === "paypal" ? "PayPal" : "Stripe"} ${esc(String(p.status).toLowerCase())} ${money(p.amount)}</div>`).join("")}${planRows(o.plan) ? "" : billMiniHTML(o) || (invLink(o) ? `<a class="sub inv-mini" href="${esc(o.invoiceUrl)}" target="_blank" rel="noopener">Invoice link ↗</a>` : "")}<select id="op-${id}" data-opaid="${id}" aria-label="Payment status"><option value="no" ${!o.paid?"selected":""}>Unpaid</option><option value="yes" ${o.paid?"selected":""}>Paid</option></select>${staffPlanHTML("order", o)}</td>
    <td><div class="stat">${orderStamp(o, "sm")}<select id="ost-${id}" data-ostatus="${id}" aria-label="Status">${Object.entries(ORDER_STATUS).map(([k,[l]])=>`<option value="${k}" ${o.status===k?"selected":""}>${l}</option>`).join("")}</select></div></td>
    <td class="acts-cell"><div class="acts"><button class="del" type="button" data-omsg="${id}">Message</button>${canInvoiceOrder(o) ? `<button class="del" type="button" data-oinv="${id}">Card invoice</button>` : ""}<button class="del del-x" type="button" data-odel="${id}" aria-label="Delete order ${esc(o.number)}">Delete</button></div></td>
  </tr>`; }).join("");
  labelRows($("#ordersBody"));
  const byId = Object.fromEntries(rows.map(o => [o.id, o]));
  const upd = async (id, patch, msg) => { try { await db.doc("orders/"+id).update(patch); toast(msg); const o = byId[id]; if(o && o.tracked) syncTrack(o.number, patch, { kind:"order", data:{ ...o, ...patch }, uid:id }); } catch(e){ toast("Couldn't save that change"); } };
  document.querySelectorAll("[data-omsg]").forEach(b => b.onclick = () => openMsg("order", byId[b.dataset.omsg]));
  document.querySelectorAll("[data-oinv]").forEach(b => b.onclick = () => openInvoice("order", byId[b.dataset.oinv]));
  document.querySelectorAll("[data-odate]").forEach(i => i.onchange = () => i.value && upd(i.dataset.odate, { date:i.value, rescheduled:true }, "Date moved to " + fmtDate(parseYmd(i.value))));
  document.querySelectorAll("[data-oslot]").forEach(s => s.onchange = () => upd(s.dataset.oslot, { slot:s.value, rescheduled:true }, "Time updated"));
  document.querySelectorAll("[data-opaid]").forEach(s => s.onchange = () => { upd(s.dataset.opaid, { paid:s.value==="yes" }, s.value==="yes" ? "Marked paid" : "Marked unpaid"); const o = byId[s.dataset.opaid]; if(o && s.value === "yes") closeBillsFor(o.number, planRows(o.plan) ? "plan" : "order", planRows(o.plan) ? (planNext(o.plan) || {}).i : -1); });
  document.querySelectorAll("[data-invh]").forEach(b => b.onclick = () => openInvoice("order", byId[b.dataset.invh]));
  wireStaffPlans("order", byId, upd);
  document.querySelectorAll("[data-ostatus]").forEach(s => s.onchange = () => upd(s.dataset.ostatus, { status:s.value }, "Status updated"));
  armDelete("[data-odel]", async b => { const o = byId[b.dataset.odel]; await db.doc("orders/" + b.dataset.odel).delete(); if(o && o.tracked) db.doc("track/" + o.number).delete().catch(() => {}); }, "Order deleted");
}
/* ---------- Fix kit: references and tools for whoever does the repair ---------- */
/* The bench shopping list. tier: start (get these first), grow (speeds up common jobs), pro (big buys for screen
   refurbishing and board work). q is what the store searches for. The ids used by TOOL_NEEDS never change. */
const TOOL_CATS = [
  ["heat", "Heat and opening", "Soften adhesive and get in without cracking anything."],
  ["glass", "Screen and back glass", "Separating, gluing, and pressing glass and displays."],
  ["drive", "Drivers and hand tools", "Every screw and clip on phones, tablets, and Chromebooks."],
  ["test", "Testing and diagnosis", "Find the fault before you buy a part, and prove the fix after."],
  ["board", "Soldering and board work", "Ports, connectors, and board-level repairs."],
  ["clean", "Cleaning and liquid damage", "Corrosion, dust, lint, and old adhesive."],
  ["safe", "Bench safety", "Batteries, heat, static, and fumes."],
  ["org", "Bench and organizing", "Keep screws, parts, and devices straight."],
  ["laptop", "Laptops and Chromebooks", "Bigger cases, software, and data."],
  ["console", "Game consoles", "Security bits, thermal paste, and controller sticks."],
  ["ship", "Locker runs and mail-in", "Labeling, carrying, and shipping devices safely."]
];
const TOOLS = [
  // heat and opening
  { id:"heat", cat:"heat", tier:"start", name:"Heat gun or iOpener", why:"Softens screen and battery adhesive. An iOpener is gentler; a heat gun is faster.", q:"iOpener heat pack phone repair" },
  { id:"heatplate", cat:"heat", tier:"grow", name:"Heat plate with phone molds", why:"Heats the whole front or back evenly in a mold, so screens and back glass lift in a few minutes instead of 20. Get one that takes swappable molds.", q:"phone repair heating plate with molds screen back glass" },
  { id:"separator", cat:"heat", tier:"pro", name:"Screen separator with vacuum (7 to 12 inch)", why:"Heated vacuum plate that holds a phone or tablet screen flat while you cut the glass off. Needed to refurbish screens.", q:"LCD OLED screen separator machine vacuum" },
  { id:"preheater", cat:"heat", tier:"pro", name:"Board preheater platform", why:"Warms a logic board from below so ports and chips come off with less hot air.", q:"phone motherboard preheating platform" },
  { id:"suction", cat:"heat", tier:"start", name:"Suction cup or screen lifter", why:"Lifts the screen enough to get a pick under it.", q:"suction cup screen opening tool phone" },
  { id:"plierlift", cat:"heat", tier:"grow", name:"Anti-clamp screen opener", why:"Pliers with two suction cups that pull a screen up slowly and evenly. Much safer on iPads.", q:"iFixit Anti-Clamp" },
  { id:"spudger", cat:"heat", tier:"start", name:"Spudgers, picks, and opening cards", why:"Pry clips and slice adhesive without scratching.", q:"opening picks spudger set phone repair" },
  { id:"jimmy", cat:"heat", tier:"start", name:"Thin metal pry tool (Jimmy)", why:"Gets into tight seams where plastic picks bend.", q:"iFixit Jimmy" },
  { id:"adhesive", cat:"heat", tier:"start", name:"Pre-cut adhesive and Tesa tape", why:"Re-seals screens, back glass, and batteries after the repair.", q:"pre-cut adhesive phone screen tesa tape" },
  { id:"adhesiveremover", cat:"heat", tier:"start", name:"Adhesive remover", why:"Dissolves old adhesive left on the frame.", q:"adhesive remover phone repair" },
  // screen and back glass
  { id:"clamps", cat:"glass", tier:"start", name:"Screen and back glass clamps", why:"Hold glass tight while new adhesive sets.", q:"phone screen clamp fixture back glass" },
  { id:"b7000", cat:"glass", tier:"start", name:"B-7000 or E8000 glue", why:"Flexible glue for frames, back glass, and tablet bezels.", q:"B-7000 glue phone repair" },
  { id:"glassbreaker", cat:"glass", tier:"grow", name:"Back glass breaking pen", why:"Shatters the old back glass in a controlled way so it scrapes off clean.", q:"back glass breaker pen iPhone" },
  { id:"glassblades", cat:"glass", tier:"grow", name:"Back glass scraper and blades", why:"Scrapes glass and adhesive off the frame after heating.", q:"back glass removal scraper blades" },
  { id:"glassmold", cat:"glass", tier:"grow", name:"Back glass alignment molds", why:"Lines up new back glass and camera ring by model.", q:"back glass alignment mold iPhone" },
  { id:"laser", cat:"glass", tier:"pro", name:"Back glass laser machine", why:"Burns the back glass adhesive off in about a minute. The fastest way, and the biggest buy.", q:"back glass laser removal machine phone" },
  { id:"cutwire", cat:"glass", tier:"pro", name:"Molybdenum cutting wire and handle", why:"Slices cracked glass off a working display on the separator.", q:"molybdenum cutting wire screen separator" },
  { id:"oca", cat:"glass", tier:"pro", name:"OCA laminator and bubble remover", why:"Bonds new glass to a display and pressure-cooks out the bubbles.", q:"OCA laminating machine bubble remover phone screen" },
  { id:"ocafilm", cat:"glass", tier:"pro", name:"OCA film and polarizers", why:"The clear film between glass and display, by model.", q:"OCA film phone screen refurbish" },
  { id:"uvlamp", cat:"glass", tier:"grow", name:"UV curing lamp and LOCA glue", why:"Sets UV glue for camera lenses and small glass.", q:"UV curing lamp LOCA glue phone" },
  { id:"lenskit", cat:"glass", tier:"grow", name:"Camera lens replacement kit", why:"Swaps a cracked camera lens cover in minutes.", q:"camera lens glass replacement kit phone" },
  // drivers and hand tools
  { id:"driverset", cat:"drive", tier:"start", name:"Precision driver set (64 bits)", why:"Covers almost every screw on phones, tablets, and laptops.", q:"iFixit Mako driver kit" },
  { id:"phillips", cat:"drive", tier:"start", name:"Phillips #000 and #00 drivers", why:"The most common screws inside phones and laptops.", q:"phillips 000 screwdriver precision" },
  { id:"pentalobe", cat:"drive", tier:"start", name:"Pentalobe P2 (iPhone)", why:"The two screws at the bottom of every iPhone.", q:"pentalobe P2 screwdriver iPhone" },
  { id:"triwing", cat:"drive", tier:"start", name:"Tri-point Y000 and Y00", why:"Inside iPhones, and the outside screws on Joy-Con and Switch.", q:"tri-point Y000 screwdriver" },
  { id:"torx", cat:"drive", tier:"start", name:"Torx T3 to T5", why:"Samsung, Motorola, and some Chromebooks.", q:"torx T3 T4 T5 precision screwdriver" },
  { id:"tweezers", cat:"drive", tier:"start", name:"ESD-safe tweezers", why:"Flex cables, tiny screws, and adhesive tabs.", q:"ESD safe tweezers set" },
  { id:"flexpry", cat:"drive", tier:"grow", name:"Flex cable and connector pry tool", why:"Pops board connectors straight up so they don't bend.", q:"flex cable connector pry tool" },
  { id:"magmat", cat:"drive", tier:"start", name:"Magnetic screw mat", why:"Write on it, drop screws where they came from.", q:"magnetic project mat repair" },
  { id:"screwgauge", cat:"drive", tier:"grow", name:"Screw length gauge", why:"iPhone screws look alike; a long one in the wrong hole can kill a board.", q:"screw length gauge iPhone repair" },
  // testing and diagnosis
  { id:"usbmeter", cat:"test", tier:"start", name:"USB-C power meter", why:"Shows if a phone is pulling charge, and how much.", q:"USB-C power meter tester" },
  { id:"multimeter", cat:"test", tier:"start", name:"Multimeter", why:"Checks batteries, fuses, and shorts.", q:"digital multimeter electronics" },
  { id:"battester", cat:"test", tier:"grow", name:"Battery health tester", why:"Reads cycle count and health before and after a swap.", q:"phone battery health tester" },
  { id:"testcables", cat:"test", tier:"grow", name:"Known-good cables and chargers", why:"Rule out the charger before blaming the port.", q:"USB-C Lightning cable charger set" },
  { id:"screentester", cat:"test", tier:"pro", name:"Screen and part tester", why:"Tests a new screen, battery, or camera before you close the phone.", q:"phone LCD screen tester box" },
  { id:"dcpsu", cat:"test", tier:"pro", name:"Bench DC power supply", why:"Powers a board with no battery and shows boot current, to find shorts.", q:"bench DC power supply 30V 5A" },
  { id:"thermal", cat:"test", tier:"pro", name:"Thermal camera", why:"Spots the part that heats up on a shorted board.", q:"thermal camera phone repair short" },
  { id:"programmer", cat:"test", tier:"pro", name:"iPhone part programmer", why:"Moves True Tone and battery health data to new parts (like a JC V1SE or i2C).", q:"JC V1SE programmer iPhone True Tone" },
  // soldering and board work
  { id:"solder", cat:"board", tier:"grow", name:"Soldering iron and flux", why:"Small fixes: battery tabs, ports on older tablets.", q:"soldering iron temperature control flux" },
  { id:"station", cat:"board", tier:"pro", name:"Soldering station with fine tips", why:"Fast heat and fine tips for board work.", q:"soldering station T245 T12 micro tips" },
  { id:"hotair", cat:"board", tier:"pro", name:"Hot air rework station", why:"Removes and resolders charging ports and chips.", q:"hot air rework station SMD" },
  { id:"microscope", cat:"board", tier:"pro", name:"Stereo microscope (7 to 45x)", why:"See solder joints, corrosion, and torn pads.", q:"stereo microscope 7-45x electronics repair" },
  { id:"wick", cat:"board", tier:"grow", name:"Solder wick, solder, and low-temp paste", why:"Clean pads and set new parts.", q:"solder wick low temperature solder paste" },
  { id:"pcbholder", cat:"board", tier:"grow", name:"Board holder", why:"Keeps a logic board still and flat while you work.", q:"phone motherboard holder fixture" },
  { id:"kapton", cat:"board", tier:"grow", name:"Kapton tape", why:"Shields nearby parts from heat.", q:"kapton tape electronics" },
  { id:"stencil", cat:"board", tier:"pro", name:"Reballing stencils", why:"For chip-level work later on.", q:"BGA reballing stencil iPhone" },
  // cleaning and liquid damage
  { id:"ipa", cat:"clean", tier:"start", name:"99% isopropyl alcohol and brush", why:"Cleans contacts, flux, and light corrosion.", q:"99% isopropyl alcohol electronics" },
  { id:"brushes", cat:"clean", tier:"start", name:"ESD brushes and lint-free wipes", why:"Gets lint out of ports and dust off boards.", q:"ESD brush lint free wipes" },
  { id:"contact", cat:"clean", tier:"start", name:"Contact cleaner and air blower", why:"Clears dust from ports and connectors.", q:"electronic contact cleaner air blower" },
  { id:"ultrasonic", cat:"clean", tier:"grow", name:"Ultrasonic cleaner", why:"Lifts corrosion off a liquid-damaged board.", q:"ultrasonic cleaner electronics" },
  { id:"drybox", cat:"clean", tier:"grow", name:"Drying box with desiccant", why:"Dries a wet device before you power it on.", q:"electronics drying box desiccant" },
  // bench safety
  { id:"esd", cat:"safe", tier:"start", name:"Anti-static mat and wrist strap", why:"Static can kill a board you can't see damage on.", q:"anti static mat wrist strap" },
  { id:"batbag", cat:"safe", tier:"start", name:"Fireproof battery bag or box", why:"Swollen or punctured batteries go straight in.", q:"lipo fireproof battery bag" },
  { id:"sandbin", cat:"safe", tier:"start", name:"Metal bin of sand", why:"Smothers a battery fire. Water and most extinguishers don't.", q:"metal bucket with lid" },
  { id:"extinguisher", cat:"safe", tier:"start", name:"Fire extinguisher near the bench", why:"For anything that isn't the battery itself.", q:"ABC fire extinguisher small" },
  { id:"glasses", cat:"safe", tier:"start", name:"Safety glasses", why:"Glass shards and springs fly.", q:"safety glasses clear" },
  { id:"gloves", cat:"safe", tier:"start", name:"Nitrile gloves and finger cots", why:"Keeps oil off displays and glue off your hands.", q:"nitrile gloves finger cots" },
  { id:"siliconemat", cat:"safe", tier:"grow", name:"Heat-proof silicone mat", why:"Hot air and heat plates won't melt it.", q:"heat resistant silicone repair mat" },
  { id:"fume", cat:"safe", tier:"grow", name:"Fume extractor", why:"Pulls solder and flux smoke away from you.", q:"solder fume extractor" },
  // bench and organizing
  { id:"lamp", cat:"org", tier:"grow", name:"LED magnifier lamp", why:"Bright light and magnification for small parts.", q:"LED magnifying lamp workbench" },
  { id:"phonestand", cat:"org", tier:"grow", name:"Repair holder for phones", why:"Holds the phone open while you disconnect the battery.", q:"phone repair holder clamp" },
  { id:"partsbins", cat:"org", tier:"start", name:"Parts bins and screw trays", why:"One tray per device, labeled with the repair code.", q:"parts organizer small bins screw tray" },
  { id:"labelmaker", cat:"org", tier:"grow", name:"Label maker", why:"Codes on bins, bags, and parts on the shelf.", q:"label maker" },
  // laptops and Chromebooks
  { id:"laptoppry", cat:"laptop", tier:"start", name:"Large plastic pry tools", why:"Opens Chromebook bottom cases without cracking the clips.", q:"plastic pry tool set laptop" },
  { id:"usbdrive", cat:"laptop", tier:"start", name:"USB recovery drive", why:"Reinstalls ChromeOS or Windows.", q:"USB 3 flash drive 32GB" },
  { id:"ssdadapter", cat:"laptop", tier:"grow", name:"Drive adapter (SATA and NVMe to USB)", why:"Copies files off a laptop that won't boot.", q:"NVMe SATA to USB adapter" },
  { id:"keycaps", cat:"laptop", tier:"grow", name:"Keycap and hinge clip kit", why:"Spare clips for keys that pop off.", q:"laptop keycap clip hinge replacement" },
  // game consoles
  { id:"gamebits", cat:"console", tier:"start", name:"Game bits (3.8 and 4.5 mm)", why:"Opens Nintendo cartridges and retro consoles like the Game Boy, SNES, and N64.", q:"3.8mm 4.5mm game bit set" },
  { id:"torxsec", cat:"console", tier:"start", name:"Security Torx T8 to T10", why:"Xbox and PlayStation shells and fans.", q:"security torx T8 T9 T10 screwdriver" },
  { id:"thermalpaste", cat:"console", tier:"start", name:"Thermal paste and pads", why:"A deep clean and new paste fixes most overheating consoles.", q:"thermal paste thermal pads console" },
  { id:"sticktester", cat:"console", tier:"grow", name:"Controller tester and spare sticks", why:"Check drift before and after, and keep common sticks on hand.", q:"joycon joystick replacement hall effect" },
  { id:"desolderpump", cat:"console", tier:"grow", name:"Desoldering pump", why:"Pulls old controller sticks off the board cleanly.", q:"desoldering pump" },
  // locker runs and mail-in
  { id:"bags", cat:"ship", tier:"start", name:"Padded zip bags with code labels", why:"Every device rides in its own bag with its repair code on it.", q:"padded zip bags electronics" },
  { id:"carrybox", cat:"ship", tier:"start", name:"Padded carry box for locker runs", why:"Carries several devices between lockers without them touching.", q:"padded electronics carrying case foam" },
  { id:"boxes", cat:"ship", tier:"grow", name:"Mailer boxes and anti-static bags", why:"For mail-in repairs.", q:"small mailer boxes anti static bags" },
  { id:"scale", cat:"ship", tier:"grow", name:"Shipping scale", why:"Weigh the box for postage.", q:"shipping scale small" }
];
const TIER = { start:["Start", "Get these first"], grow:["Grow", "Speeds up common jobs"], pro:["Pro", "Big buys for screens and boards"] };
const toolById = id => TOOLS.find(t => t.id === id);
/* Upgrades that make a job faster or better, shown in a repair's Fix kit when you don't have them yet */
const TOOL_UPGRADES = {
  phone:{ "Cracked screen":["heatplate","clamps","screentester","separator"], "Battery":["heatplate","battester","batbag"], "Back glass":["heatplate","glassbreaker","glassmold","laser"], "Camera":["lenskit","screentester"], "Charging port":["contact","brushes","hotair"], "Water damage":["drybox","microscope","dcpsu"], "Won't turn on":["dcpsu","thermal"] },
  tablet:{ "Cracked screen":["heatplate","plierlift","clamps","separator"], "Battery":["heatplate","plierlift","batbag"], "Charging port":["hotair","station","microscope"], "Won't turn on":["dcpsu"] },
  console:{ "Stick drift":["solder","station"], "Charging port":["microscope","preheater"], "HDMI port":["preheater","kapton"], "Overheating or loud fan":["siliconemat"], "Cracked screen":["heatplate","uvlamp"] },
  laptop:{ "Screen":["laptoppry"], "Keyboard or trackpad":["laptoppry","keycaps"], "Battery":["batbag"], "Won't turn on":["dcpsu"], "Software or reset":["ssdadapter"] }
};
const toolSearch = t => ({ ifixit:"https://www.ifixit.com/Search?query=" + encodeURIComponent(t.q || t.name), amazon:"https://www.amazon.com/s?k=" + encodeURIComponent(t.q || t.name) });
const TOOL_NEEDS = {
  console:{ "Stick drift":["triwing","phillips","spudger","tweezers","contact"], "Cracked screen":["heat","spudger","triwing","phillips","adhesive"], "Battery":["phillips","triwing","spudger","batbag"],
    "Charging port":["phillips","triwing","hotair","station","usbmeter"], "HDMI port":["torxsec","hotair","station","microscope","wick"], "Overheating or loud fan":["torxsec","phillips","thermalpaste","ipa","contact"],
    "Buttons":["phillips","triwing","gamebits","ipa"], "Disc drive":["torxsec","phillips","spudger"], "Cartridge slot":["gamebits","ipa","contact"], "Won't turn on":["usbmeter","multimeter","dcpsu"], "Other":["phillips","triwing","gamebits"] },
  phone:{ "Cracked screen":["heat","suction","spudger","phillips","tweezers","adhesive","magmat"], "Battery":["heat","spudger","phillips","tweezers","adhesive","ipa"],
    "Charging port":["spudger","phillips","tweezers","usbmeter","ipa"], "Back glass":["heat","suction","spudger","adhesive","ipa"], "Camera":["spudger","phillips","tweezers"],
    "Speaker or mic":["spudger","phillips","tweezers","ipa"], "Water damage":["phillips","spudger","esd","ipa","ultrasonic","multimeter"], "Won't turn on":["usbmeter","multimeter","phillips","spudger","esd"], "Other":["phillips","spudger"] },
  tablet:{ "Cracked screen":["heat","suction","spudger","tweezers","adhesive"], "Battery":["heat","spudger","tweezers","adhesive","ipa"], "Charging port":["heat","spudger","tweezers","solder","usbmeter"],
    "Won't turn on":["usbmeter","multimeter","esd"], "Software":["usbdrive"], "Other":["spudger"] },
  laptop:{ "Screen":["phillips","spudger","magmat","esd"], "Keyboard or trackpad":["phillips","spudger","magmat","esd"], "Battery":["phillips","spudger","esd"], "Won't charge":["usbmeter","multimeter","phillips"],
    "Hinge":["phillips","spudger","magmat"], "Won't turn on":["usbmeter","multimeter","phillips","esd"], "Software or reset":["usbdrive"], "Other":["phillips","spudger"] }
};
function toolsFor(r){
  const base = issuesOf(r).flatMap(i => (TOOL_NEEDS[r.device] || {})[i] || []);
  const iphone = r.device === "phone" && /iphone/i.test((r.brand || "") + " " + (r.model || ""));
  return [...new Set([...base, ...(iphone && issuesOf(r).some(i => i !== "Other") ? ["pentalobe","triwing"] : [])])];
}
const MANUALS = [
  { test:/3100/i, t:"Dell 3100 2-in-1 service manual", u:"https://www.dell.com/support/manuals/en-us/chromebook-11-3100-2-in-1-laptop/chrome_3100_2-in-1_sm/working-on-your-computer" },
  { test:/3100/i, t:"iFixit: Dell Chromebook 3100 2-in-1", u:"https://www.ifixit.com/Device/Dell_Chromebook_3100_2-in-1" },
  { test:/11\s*g9|g9\s*ee/i, t:"HP 11 G9 EE maintenance and service guide", u:"https://www.manualowl.com/m/Hewlett-Packard/Chromebook-11-G9-Education-Edition/Manual/643094" },
  { test:/500w/i, t:"Lenovo 100w/300w/500w Gen 3 hardware maintenance manual", u:"https://www.ifixit.com/Document/GUIayBufMOkgIYB3/lenovo_100w_300w_500w_gen_3_hmm.pdf" },
  { test:/iphone/i, t:"Apple iPhone repair manuals", u:"https://support.apple.com/120623" }
];
function refsFor(r){
  const model = modelOf(r);
  const g = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const hay = model + " " + (r.brand || "");
  const manuals = MANUALS.filter(m => m.test.test(hay)).map(m => ({ k:"Manual", t:m.t, u:m.u }));
  return [
    { k:"Guides", t:"iFixit step-by-step guides", u:"https://www.ifixit.com/Search?query=" + encodeURIComponent(model + " " + r.issue) },
    { k:"Video", t:"YouTube repair videos", u:"https://www.youtube.com/results?search_query=" + encodeURIComponent(model + " " + r.issue + " repair") },
    ...(manuals.length ? manuals : [{ k:"Manual", t:"Service manual search", u:g(model + " service manual pdf") }]),
    { k:"Prints", t:"Schematic and boardview search", u:g(model + " schematic boardview pdf") }
  ];
}
/* ---- where to buy a part: iFixit first, unless it's a part iFixit usually doesn't carry ---- */
/* Each link opens the store's own search with the part filled in. Apple, Parts-People and LaptopScreen.com
   have no search address to link to, so their link opens the store and copies the search to paste in ("paste"). */
const qs = q => encodeURIComponent(q);
const STORES = {
  apple:    { name:"Apple Self Service Repair", why:"Genuine Apple parts, from Apple", paste:true, url:() => "https://selfservicerepair.com/en-US/order" },
  ifixit:   { name:"iFixit", why:"Fix kits with tools, lifetime warranty", url:q => "https://www.ifixit.com/Search?query=" + qs(q) },
  samsung:  { name:"Samsung Parts", why:"Genuine Samsung parts, sold by Encompass, an authorized distributor", url:q => "https://samsungparts.com/search?q=" + qs(q.replace(/^samsung\s+/i, "")) },
  injured:  { name:"Injured Gadgets", why:"Phone and tablet parts for repair shops, Samsung and Motorola included", url:q => "https://www.injuredgadgets.com/catalogsearch/result/?q=" + qs(q) },
  sentrix:  { name:"MobileSentrix", why:"Phone and tablet parts, back glass, warranty on most parts", url:q => "https://www.mobilesentrix.com/catalogsearch/result/?q=" + qs(q) },
  dell:     { name:"Parts-People", why:"Genuine Dell laptop and Chromebook parts", paste:true, url:() => "https://www.parts-people.com/search.htm" },
  lcd:      { name:"LaptopScreen.com", why:"Laptop and Chromebook screens, lifetime warranty", paste:true, url:() => "https://www.laptopscreen.com/English/section/search/" },
  encompass:{ name:"Encompass", why:"Authorized parts distributor for laptops and more", url:q => "https://encompass.com/search?searchTerm=" + qs(q) },
  hhl:      { name:"Hand Held Legend", why:"Retro handheld screens, shells, and buttons, plus controller parts", url:q => "https://handheldlegend.com/search?q=" + qs(q) },
  amazon:   { name:"Amazon", why:"Last resort: check the seller and reviews", url:q => "https://www.amazon.com/s?k=" + qs(q + " replacement") }
};
/* Parts iFixit usually doesn't carry ("gap"), or carries for only some models ("maybe"), and the stores to try instead */
const PART_GAPS = [
  { level:"gap",   test:r => r.device === "console" && isRetro((r.brand || "") + " " + (r.model || "")), why:"Retro handheld parts come from retro specialists, not iFixit.", stores:() => ["hhl", "amazon"] },
  { level:"maybe", test:r => r.device === "console" && PART[r.issue] === "joystick" && (r._ch || {}).grade === "hall", why:"Hall-effect sticks come from the stick makers, often sold on Amazon.", stores:() => ["amazon", "hhl"] },
  { level:"maybe", test:r => r.device === "console" && ["hdmi port","disc drive","fan"].includes(PART[r.issue]), why:"iFixit carries some console parts; MobileSentrix carries more.", stores:() => ["sentrix", "amazon"] },
  { level:"gap",   test:r => PART[r.issue] === "back glass", why:"iFixit only carries back glass for a few models.", stores:r => [...(isSamsung(r) ? ["samsung"] : []), "sentrix", "injured"] },
  { level:"maybe", test:r => isSamsung(r), why:"iFixit carries Samsung parts for some Galaxy models, not all.", stores:() => ["samsung", "injured", "sentrix"] },
  { level:"maybe", test:r => r.device === "phone" && /motorola|moto\b/i.test((r.brand || "") + " " + (r.model || "")), why:"iFixit carries parts for only a few Motorola phones.", stores:() => ["injured", "sentrix"] },
  { level:"maybe", test:r => r.device === "laptop" && PART[r.issue] === "screen", why:"Chromebook screens are often easier to find at a screen specialist.", stores:r => ["lcd", ...(isDell(r) ? ["dell"] : []), "encompass"] },
  { level:"maybe", test:r => r.device === "laptop" && ["keyboard","hinges","battery","charging port"].includes(PART[r.issue]), why:"iFixit carries some Chromebook parts, not all.", stores:r => [...(isDell(r) ? ["dell"] : []), "encompass"] },
  { level:"maybe", test:r => r.device === "tablet" && !/ipad/i.test((r.brand || "") + " " + (r.model || "")), why:"iFixit carries few Android tablet parts.", stores:r => [...(isSamsung(r) ? ["samsung"] : []), "injured", "sentrix"] }
];
const isSamsung = r => /samsung|galaxy/i.test((r.brand || "") + " " + (r.model || ""));
const isDell = r => /dell|3100/i.test((r.brand || "") + " " + (r.model || ""));
const CONSOLE_WORDS = { "Nintendo Switch":/switch|joy-?con|nintendo/i, "PlayStation":/ps\s?\d|playstation|dual(sense|shock)|psp|vita/i, "Xbox":/xbox/i, "Steam Deck":/steam|deck/i };
const modelOf = r => (r.brand && !["Other","Controller","Retro handheld"].includes(r.brand) && !(r.device === "console" && CONSOLE_WORDS[r.brand] && CONSOLE_WORDS[r.brand].test(r.model || "")) && !String(r.model).toLowerCase().includes(r.brand.toLowerCase().split(" ")[0]) ? r.brand + " " : "") + (r.model || "");
/* Staff can mark "iFixit didn't have it" for a model and part; next time the other stores come first. */
const gapKey = r => `${modelOf(r).toLowerCase().replace(/\s+/g, " ").trim()}|${PART[r.issue] || String(r.issue || "").toLowerCase()}`;
const partGapList = () => (settings.partGaps || []).filter(x => typeof x === "string").slice(0, 200);
/* A store out of a part for one model: "model|part|store~YYYY-MM-DD". Stores restock, so a mark lapses after 30 days. */
const STORE_OUT_DAYS = 30;
const storeKey = (r, id) => gapKey(r) + "|" + id;
function storeOutList(){
  const cut = Date.now() - STORE_OUT_DAYS * 864e5;
  return (settings.storeOut || []).filter(x => typeof x === "string" && /\|[a-z]+~\d{4}-\d{2}-\d{2}$/.test(x) && Date.parse(x.slice(-10) + "T23:59:59") >= cut).slice(0, 400);
}
function storeOutDate(r, id){ const k = storeKey(r, id) + "~"; const e = storeOutList().find(x => x.startsWith(k) && x.length === k.length + 10); return e ? e.slice(-10) : ""; }
function splitStoreOut(x){
  const day = x.slice(-10), rest = x.slice(0, -11), i = rest.lastIndexOf("|"), j = rest.lastIndexOf("|", i - 1);
  return { model: rest.slice(0, j), part: rest.slice(j + 1, i), store: rest.slice(i + 1), day, key: rest };
}
const ymdDay = ymd => { const d = new Date(ymd + "T12:00:00"); return isNaN(d) ? ymd : shortDay(d); };
const plusDays = (ymd, n) => { const d = new Date(ymd + "T12:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const localYmd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function partSources(r){
  const part = PART[r.issue] || r.issue;
  const ch = r._ch || {};
  const gradeQ = ch.grade === "genuine" ? " genuine" : ch.grade === "refurb" ? " refurbished original" : ch.grade === "used" ? " used original" : ch.grade === "aftermarket" ? ({ "soft-oled":" soft OLED", "hard-oled":" hard OLED", lcd:" LCD", high:" high capacity", logo:" with logo", nologo:" no logo" }[ch.kind] || " aftermarket") : ch.grade === "hall" ? " hall effect" : ch.kind === "ips" ? " IPS backlit" : "";
  const what = r._ch ? quoteLineName(r.device, r.issue, { which:ch.which }).toLowerCase() : part;
  const q = modelOf(r) + " " + what + gradeQ;
  const marked = partGapList().includes(gapKey(r));
  const rule = PART_GAPS.find(g => g.test(r));
  const alt = rule ? rule.stores(r) : r.device === "laptop" ? ["encompass"] : r.device === "console" ? ["sentrix", "amazon"] : ["sentrix", "injured"];
  const level = marked ? "gap" : rule ? rule.level : "ok";
  let order = level === "gap" ? [...alt, "ifixit", "amazon"] : level === "maybe" ? ["ifixit", ...alt, "amazon"] : ["ifixit", ...alt.slice(0, 1), "amazon"];
  // What they chose decides who sells it: aftermarket and refurbished from the parts suppliers, genuine from the maker.
  const apple = r.device === "phone" && /iphone/i.test((r.brand || "") + " " + (r.model || ""));
  if((ch.grade === "aftermarket" || ch.grade === "refurb") && !["laptop","console"].includes(r.device)) order = ["sentrix", "injured", ...order.filter(x => !["sentrix","injured"].includes(x))];
  if(ch.grade === "genuine" && apple) order = ["apple", ...order];
  if(ch.grade === "genuine" && isSamsung(r)) order = ["samsung", ...order.filter(x => x !== "samsung")];
  // iFixit only sells aftermarket charging ports; genuine and used ones come from the parts suppliers.
  const portNotIfixit = part === "charging port" && ["genuine", "used"].includes(ch.grade);
  if(ch.grade === "used" && !["laptop","console"].includes(r.device)) order = ["sentrix", "injured", ...order.filter(x => !["sentrix","injured"].includes(x))];
  if(portNotIfixit) order = [...(r.device === "console" ? ["sentrix", "amazon"] : r.device === "laptop" ? [...(isDell(r) ? ["dell"] : []), "encompass"] : ["sentrix", "injured"]), ...order.filter(x => x !== "ifixit")];
  // Stores marked out of this part for this model drop to the bottom until the mark lapses.
  const links = [...new Set(order)].map(id => ({ id, ...STORES[id], u:STORES[id].url(q), outOn: storeOutDate(r, id) }));
  const sorted = [...links.filter(l => !l.outOn), ...links.filter(l => l.outOn)];
  return { part: what, q, level, marked, choice: r._ch ? choiceWords(r.device, r.issue, ch, r.brand || "") : "", why: portNotIfixit ? `iFixit only sells aftermarket charging ports, so for ${ch.grade === "used" ? "a refurbished original (stores list them as used)" : "a genuine one"} start here.` : marked ? "You marked that iFixit doesn't sell this one." : rule ? rule.why : "", links: sorted, first: sorted.find(l => !l.outOn) || null, allOut: sorted.every(l => l.outOn) };
}
function partsHTML(r){
  const list = partChoices(r);
  return list.map(p => partHTML({ ...r, issue:p.issue, _ch:p.choice || {}, _out:!!(r.partsOut && r.partsOut[p.slug]) })).join("");
}
function partHTML(r){
  if(!PART[r.issue]) return "";
  const ps = partSources(r);
  return `<div class="kit-parts kp-${ps.level}"><p class="meta">Where to buy the ${esc(ps.part)} <span class="slash">//</span> ${!ps.first ? "every store is out" : ps.first.id !== "ifixit" ? `start with ${esc(ps.first.name)}` : ps.level === "maybe" ? "check iFixit, then these" : "iFixit first"}</p>
    ${r._out ? `<p class="note c-bad"><b>Out of stock for this order.</b> Message them with the options below, then change their pick when they answer.</p>` : ""}
    ${ps.choice ? `<p class="note">They chose <b>${esc(ps.choice)}</b>${/your recommendation/i.test(ps.choice) ? ". Pick the grade that fits and say why in the quote." : ". The searches look for that."}</p>` : ""}
    ${ps.why ? `<p class="note ${ps.level === "gap" ? "c-warn" : ""}">${esc(ps.why)}${ps.level === "gap" ? " Try these first." : ""}</p>` : ""}
    ${ps.allOut ? `<p class="note c-bad"><b>Every store here is marked out.</b> Check again, or tap <b>Out of stock for this order</b> below to tell them and offer another part.</p>` : ""}
    <ol class="kp-list">${ps.links.map(l => `<li class="${l.outOn ? "is-out" : ""}"><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer"${l.paste ? ` data-pasteq="${esc(ps.q)}" data-pastestore="${esc(l.name)}"` : ""}><b>${esc(l.name)}${l.id === "ifixit" && ps.level === "gap" && !l.outOn ? " (often out)" : ""} ↗</b><small>${l.outOn ? `Out of stock since ${esc(ymdDay(l.outOn))}. Back on the list ${esc(ymdDay(plusDays(l.outOn, STORE_OUT_DAYS)))}.` : esc(l.why) + (l.paste ? ". Opens their store with your search copied, ready to paste." : "")}</small>${ps.first && l.id === ps.first.id ? `<span class="kp-best">Start here</span>` : ""}</a><button type="button" class="kp-sout" data-sout="${esc(r.id)}" data-sissue="${esc(r.issue)}" data-sstore="${esc(l.id)}" aria-label="${l.outOn ? `${esc(l.name)} has it again` : `${esc(l.name)} is out of stock`}">${l.outOn ? "Has it" : "Out"}</button></li>`).join("")}</ol>
    ${r._ch ? `<div class="kp-change"><span class="meta">Change their pick</span>${partQuestions(r.device, r.issue, r._ch, r.brand || "").map(q => `<label class="kp-sel"><span>${esc(q.label)}</span><select data-pchg="${esc(r.id)}" data-pslug="${esc(partSlug(r.issue))}" data-pkey="${q.key}">${q.opts.map(o => `<option value="${o[0]}" ${o[0] === r._ch[q.key] ? "selected" : ""}>${esc(o[1])}${o.out ? " (out of stock)" : ""}</option>`).join("")}</select></label>`).join("")}</div>` : ""}
    <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm ${r._out ? "" : "kp-out"}" data-pout="${esc(r.id)}" data-pslug="${esc(partSlug(r.issue))}">${r._out ? "Back in stock" : "Out of stock for this order"}</button>
    <button type="button" class="btn btn-ghost btn-sm" data-gapmark="${esc(r.id)}" data-gapissue="${esc(r.issue)}">${ps.marked ? "iFixit sells it after all" : "iFixit doesn't sell this"}</button></div></div>`;
}
const PART = { "Cracked screen":"screen", "Screen":"screen", "Battery":"battery", "Charging port":"charging port", "Won't charge":"charging port", "Back glass":"back glass", "Camera":"camera", "Speaker or mic":"speaker", "Keyboard or trackpad":"keyboard", "Hinge":"hinges",
  "Stick drift":"joystick", "HDMI port":"hdmi port", "Overheating or loud fan":"fan", "Buttons":"buttons", "Disc drive":"disc drive", "Cartridge slot":"cart slot" };
const KIT_INCLUDES = ["phillips","pentalobe","triwing","torx","spudger","suction","tweezers"];
const findLinks = id => { const t = toolById(id) || { name:id }, u = toolSearch(t); return `<a href="${esc(u.ifixit)}" target="_blank" rel="noopener noreferrer">iFixit ↗</a> <a href="${esc(u.amazon)}" target="_blank" rel="noopener noreferrer">Amazon ↗</a>`; };
function kitHTML(r){
  const need = toolsFor(r), have = settings.tools || {};
  const missing = need.filter(t => !have[t]);
  const firstPart = partChoices(r)[0];
  const part = firstPart ? PART[firstPart.issue] : null;
  const model = modelOf(r);
  const kitCovers = missing.filter(t => KIT_INCLUDES.includes(t));
  const ps = part ? partSources({ ...r, issue:firstPart.issue, _ch:firstPart.choice }) : null;
  const firstTime = part && missing.length && ps.level === "gap" ? `<div class="kit-tip"><b>First time doing this one?</b> iFixit usually doesn't have this ${esc(part)}, so buy the part from ${esc((ps.first || ps.links[0]).name)} and get the opening tools separately (links under Tools).</div>` : part && missing.length ? `<div class="kit-tip"><b>First time doing this one?</b> Buy the ${esc(part)} as a fix kit. It comes with the part plus the opening tools and drivers${kitCovers.length ? `, which covers ${kitCovers.length} of the ${missing.length} tools you're missing` : ""}.
      <span class="btn-row" style="margin-top:8px"><a class="btn btn-bone btn-sm" href="https://www.ifixit.com/Search?query=${encodeURIComponent(model + " " + part + " fix kit")}" target="_blank" rel="noopener noreferrer">${esc(part[0].toUpperCase() + part.slice(1))} fix kit on iFixit ↗</a><a class="btn btn-ghost btn-sm" href="https://www.amazon.com/s?k=${encodeURIComponent(model + " " + part + " replacement kit with tools")}" target="_blank" rel="noopener noreferrer">With tools on Amazon ↗</a>${kitCovers.length ? `<button class="btn btn-ghost btn-sm" type="button" data-gotkit="${esc(kitCovers.join(","))}">I bought the kit</button>` : ""}</span></div>` : "";
  return `<div class="kit">
    <div><p class="meta">References <span class="slash">//</span> ${esc(r.model)}, ${esc(issuesOf(r).join(", "))}</p>
      <div class="kit-links">${refsFor(r).map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer"><span class="meta">${esc(l.k)}</span>${esc(l.t)} ↗</a>`).join("")}</div>
      ${partsHTML(r)}
      ${partOrderHTML(r)}</div>
    <div><p class="meta">Tools for this job ${need.length ? `<span class="slash">//</span> ${need.length - missing.length} of ${need.length} on hand` : ""}</p>
      ${need.length ? `<ul class="kit-tools">${need.map(t => { const tool = TOOLS.find(x => x.id === t); const ok = !!have[t]; return `<li class="${ok ? "ok" : "miss"}">${ok ? "✓" : "✗"} ${esc(tool ? tool.name : t)}${ok ? "" : ` <span class="find">${findLinks(t)}</span>`}</li>`; }).join("")}</ul>` : `<p class="note">No special tools.</p>`}
      ${(() => { const ups = [...new Set(issuesOf(r).flatMap(i => (TOOL_UPGRADES[r.device] || {})[i] || []))].filter(t => !have[t] && toolById(t)); return ups.length ? `<p class="meta" style="margin-top:14px">Speeds this job up</p><ul class="kit-tools kit-ups">${ups.map(t => `<li><span class="tier-${toolById(t).tier}">${TIER[toolById(t).tier][0]}</span> ${esc(toolById(t).name)} <span class="find">${findLinks(t)}</span></li>`).join("")}</ul>` : ""; })()}
      ${firstTime}
      ${missing.length ? `<p class="note c-warn">Missing ${missing.length}. Get them before you quote a date, or update your tools in the Tools tab.</p>` : need.length ? `<p class="note c-good">You have everything for this one.</p>` : ""}</div>
  </div>`;
}
/* Part ordered: where from, when it should arrive, and the order number. The student sees the arrival date on Track. */
function partOrderHTML(r){
  const id = esc(r.id), po = r.partOrder || {}, today = ymd(new Date());
  if(!partChoices(r).length || ["returned","declined"].includes(r.status)) return "";
  if(r.partIn) return `<div class="porder in"><p class="meta">Part <span class="slash">//</span> <span class="c-good">arrived ${esc(fmtStamp(r.partIn))}</span></p><div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" data-pin="${id}" data-v="0">Not here after all</button></div></div>`;
  const late = po.eta && po.eta < today;
  return `<form class="porder" data-porder="${id}"><p class="meta">Part order ${po.at ? `<span class="slash">//</span> <span class="${late ? "c-bad" : "c-info"}">ordered from ${esc((STORES[po.store] || { name:po.store || "a store" }).name)}${po.eta ? `, ${late ? "was due" : "due"} ${esc(dayAbs(po.eta))}` : ""}</span>` : ""}</p>
    <div class="po-grid"><label class="kp-sel"><span>Store</span><select name="store">${Object.entries(STORES).map(([k, v]) => `<option value="${k}" ${po.store === k ? "selected" : ""}>${esc(v.name)}</option>`).join("")}<option value="other" ${po.store === "other" ? "selected" : ""}>Somewhere else</option></select></label>
      <label class="kp-sel"><span>Arrives about</span><input type="date" name="eta" min="${today}" value="${esc(po.eta || "")}"></label>
      <label class="kp-sel"><span>Order number <small>(staff only)</small></span><input name="ref" maxlength="40" value="${esc(po.ref || "")}" placeholder="optional"></label></div>
    <div class="btn-row"><button type="submit" class="btn btn-bone btn-sm">${po.at ? "Update order" : "Part ordered"}</button>${po.at ? `<button type="button" class="btn btn-ghost btn-sm" data-pin="${id}" data-v="1">Part arrived</button>` : ""}</div></form>`;
}
/* Bench timer: start and stop as you work; the total shows on the card and helps price labor. */
const benchMins = r => Math.round((Number(r.benchMin) || 0) + (r.benchStart ? Math.max(0, Date.now() - new Date(r.benchStart).getTime()) / 6e4 : 0));
const minsText = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
/* A label for the bag the device rides in: code, name, device, problem, and where it goes back */
function printLabel(r){
  const back = r.drop === "locker" && r.returnTo !== "commons" ? `Locker ${r.locker}${r.hall ? ", " + r.hall : ""}` : r.drop === "mail" ? "Mail back" : "The Commons";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.number)}</title><style>@page{size:4in 3in;margin:0.18in}body{font:14px/1.35 -apple-system,Segoe UI,Arial,sans-serif;margin:0;color:#000}
    .c{font:800 30px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;margin:0 0 6px}.n{font-size:18px;font-weight:700;margin:0}p{margin:2px 0}.k{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#444;margin-top:8px}.b{border:2px solid #000;padding:6px 8px;margin-top:8px;font-weight:700}</style></head>
    <body><p class="c">${esc(r.number)}</p><p class="n">${esc(r.name)}</p><p>${esc(r.model)} · ${esc(issuesOf(r).join(", "))}</p>${partChoiceText(r) ? `<p>${esc(partChoiceText(r))}</p>` : ""}
    <p class="k">Goes back to</p><p>${esc(back)}</p><p class="b">PARADOSIS · ${esc(fmtDate(new Date(r.placedAt || Date.now())))}</p><script>window.onload=()=>{window.print()}<\/script></body></html>`;
  const w = window.open("", "_blank", "width=480,height=420");
  if(!w){ toast("Your browser blocked the label window. Allow pop-ups for this site."); return; }
  w.document.open(); w.document.write(html); w.document.close();
}
const openKits = new Set(), openQuotes = new Set(), quoteDrafts = {};
/* ---- back desk: intake checklist, notes log, age, work board ---- */
const openNotes = new Set();
/* Final test before it goes back: every box ticked, or "Mark fixed anyway" with a note in the log */
const QC = {
  phone:[["touch","Touch works across the whole screen"],["display","No lines, spots, or tint; brightness and True Tone"],["bio","Face ID or Touch ID"],["cams","Front and back cameras, and flash"],["audio","Earpiece, speaker, and mic (test call)"],["charge","Charges on the meter, and wireless if it has it"],["buttons","Power, volume, and mute buttons"],["radio","Wi-Fi, Bluetooth, and cell signal"],["screws","Every screw back, nothing rattles, sealed flat"],["clean","Cleaned, and the student's settings untouched"]],
  tablet:[["touch","Touch works across the whole screen"],["display","No lines, spots, or tint"],["cams","Cameras"],["audio","Speakers and mic"],["charge","Charges on the meter"],["buttons","Buttons"],["radio","Wi-Fi and Bluetooth"],["screws","Sealed flat, nothing rattles"],["clean","Cleaned"]],
  console:[["power","Powers on and charges, in the dock too"],["display","Screen: no lines or dead pixels (handhelds)"],["sticks","Sticks centered with no drift on the test screen"],["buttons","Every button and trigger registers"],["video","Picture and sound on a TV over HDMI (home consoles)"],["audio","Speakers and headphone jack"],["fan","Fan quiet, and cool after 10 minutes of a game"],["games","Reads a disc or game card"],["radio","Wi-Fi works and controllers pair"],["screws","Every screw back, shell closed flat"]],
  laptop:[["display","Screen: no lines, spots, or flicker; hinge holds"],["keys","Every key and the trackpad click"],["charge","Charges, and the light comes on"],["battery","Runs on battery off the charger"],["ports","USB ports and headphone jack"],["radio","Wi-Fi and Bluetooth"],["cams","Webcam and mic"],["screws","Every screw back, feet on"],["clean","Cleaned, logged out of anything we used"]] };
const qcList = r => QC[r.device] || QC.phone;
const qcDone = r => qcList(r).filter(([k]) => (r.qc || {})[k]).length;
const qcAll = r => qcDone(r) === qcList(r).length;
const INTAKE = [["powers","Powers on"],["cracked","Screen cracked"],["water","Signs of liquid"],["unlock","Unlock code or Face ID given"],["charger","Charger or case came with it"],["backup","Student says it's backed up"]];
const asLog = v => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []).filter(x => x && x.text);
const daysIn = r => r.placedAt ? Math.max(0, Math.floor((Date.now() - new Date(r.placedAt).getTime()) / 864e5)) : 0;
function ageTag(r){
  if(["returned","declined"].includes(r.status)) return "";
  const d = daysIn(r);
  return `<div class="age ${d >= 7 ? "late" : d >= 5 ? "warn" : ""}">In ${d === 0 ? "today" : d + (d === 1 ? " day" : " days")}</div>`;
}
function notesHTML(r){
  const id = esc(r.id), it = r.intake || {}, log = asLog(r.log).slice().reverse();
  return `<div class="notes"><div class="nt-col"><p class="meta">Intake check</p>
      <div class="intake">${INTAKE.map(([k, l]) => `<label class="check"><input type="checkbox" data-intake="${id}" data-k="${k}" ${it[k] ? "checked" : ""}> ${l}</label>`).join("")}</div>
      ${["approved","repairing","ready"].includes(r.status) ? `<p class="meta qc-h" id="qc-${id}">Final test <span class="slash">//</span> ${qcDone(r)} of ${qcList(r).length}</p>
      <div class="intake qc">${qcList(r).map(([k, l]) => `<label class="check"><input type="checkbox" data-qc="${id}" data-k="${k}" ${(r.qc || {})[k] ? "checked" : ""}> ${esc(l)}</label>`).join("")}</div>
      ${r.status === "ready" ? `<p class="note c-good">Marked fixed.</p>` : `<div class="btn-row" style="margin-top:8px"><button type="button" class="btn btn-bone btn-sm" data-qcfix="${id}" ${qcAll(r) ? "" : "disabled"}>Mark fixed</button>${qcAll(r) ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-qcskip="${id}">Mark fixed anyway</button>`}</div>`}` : ""}
      <p class="sub">Tick what you see when it comes in. Only staff can see this.</p></div>
    <div class="nt-col">${ticketHTML(r)}<p class="meta">Bench time <span class="slash">//</span> <span class="tnum">${minsText(benchMins(r))}</span>${r.benchStart ? ` <span class="c-good">running</span>` : ""}</p>
      <div class="btn-row" style="margin-bottom:14px"><button type="button" class="btn ${r.benchStart ? "btn-ghost" : "btn-bone"} btn-sm" data-bench="${id}">${r.benchStart ? "Stop timer" : "Start timer"}</button><button type="button" class="btn btn-ghost btn-sm" data-baglabel="${id}">Print bag label</button></div>
      <p class="meta">Notes</p>
      <form class="nt-add" data-noteform="${id}"><input maxlength="300" placeholder="e.g. Ordered screen from iFixit, $54.99, arrives Thu" aria-label="New note"><button class="btn btn-bone btn-sm" type="submit">Add</button></form>
      <ol class="nt-log">${log.length ? log.map(n => `<li><span class="tnum">${esc(fmtStamp(n.at))}</span><p>${esc(n.text)}</p></li>`).join("") : `<li class="empty-n">No notes yet.</li>`}</ol></div></div>`;
}
/* Today's run: every device to grab or hand back, in walking order. Locker pickups by day and window, then hallway
   and locker number; hand-backs once it's fixed and paid. */
let runAll = false;
function runItems(rows){
  const slotIx = sl => { const i = settings.slots.indexOf(sl); return i < 0 ? 99 : i; };
  const today = ymd(new Date());
  const pick = rows.filter(r => r.drop !== "mail" && !r.gotAt && ["received","quoted","approved"].includes(r.status) && !(r.drop === "commons" && !r.slot && !r.pickDay))
    .map(r => ({ r, type:"pick", day: r.drop === "locker" ? (r.pickDay || today) : today, slot: r.drop === "locker" ? r.pickSlot : r.slot }));
  const back = rows.filter(r => r.status === "ready").map(r => ({ r, type: isHeld(r) ? "held" : "back", day: today, slot: r.drop === "commons" || r.returnTo === "commons" ? (r.slot || "") : "" }));
  const num = s => parseInt(String(s || "").replace(/\D/g, "")) || 0;
  return [...pick, ...back].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0) || slotIx(a.slot) - slotIx(b.slot) || String(a.r.hall || "").localeCompare(String(b.r.hall || "")) || num(a.r.locker) - num(b.r.locker));
}
function runLine(x){
  const r = x.r, where = r.drop === "locker" && !(x.type !== "pick" && r.returnTo === "commons") ? `Locker ${r.locker || "?"}${r.hall ? ", " + r.hall : ""}` : r.drop === "mail" ? "Mail it back" : "The Commons";
  return { where, when: x.type === "pick" ? `${dayWord(x.day)}${x.slot ? ", " + x.slot : ""}` : x.type === "held" ? "Held for payment" : x.slot ? x.slot : "Ready now" };
}
function renderRun(rows){
  const el = $("#rrun"); if(!el) return;
  const all = runItems(rows), today = ymd(new Date());
  const due = all.filter(x => x.day <= today), later = all.filter(x => x.day > today), shown = runAll ? all : due;
  const nPick = due.filter(x => x.type === "pick").length, nBack = due.filter(x => x.type === "back").length;
  $("#runSum").textContent = all.length ? `${nPick} to pick up · ${nBack} to hand back today${later.length ? ` · ${later.length} later this week` : ""}` : "Nothing to pick up or hand back";
  el.innerHTML = !shown.length ? `<p class="note">${all.length ? "Nothing due today." : "No pickups or hand-backs right now."}${later.length && !runAll ? ` <button type="button" class="btn btn-ghost btn-sm" data-runall>Show later this week</button>` : ""}</p>` :
    `<ol class="run-list">${shown.map(x => { const r = x.r, L = runLine(x), id = esc(r.id), late = x.type === "pick" && x.day < today;
      return `<li class="run-${x.type} ${late ? "late" : ""}"><span class="run-kind">${x.type === "pick" ? "Pick up" : x.type === "held" ? "Held" : "Hand back"}</span>
        <div class="run-main"><b>${esc(L.where)}</b><span>${esc(L.when)}${late ? " · missed" : ""}</span><small>${esc(r.name)} · ${esc(r.model)} · ${esc(r.number)}${x.type === "pick" && r.access ? ` · <b>${esc(ACCESS[r.access] ? ACCESS[r.access][0] : "")}</b>` : ""}${r.missed ? ` · missed ${r.missed}×` : ""}</small></div>
        <div class="run-acts btn-row">${x.type === "pick" ? `<button type="button" class="btn btn-bone btn-sm" data-run="got" data-rid="${id}">Got it</button><button type="button" class="btn btn-ghost btn-sm" data-run="miss" data-rid="${id}">Not there</button>`
          : x.type === "held" ? `<button type="button" class="btn btn-ghost btn-sm" data-run="paid" data-rid="${id}">Mark balance paid</button><button type="button" class="btn btn-ghost btn-sm" data-run="msg" data-rid="${id}">Message</button>`
          : `<button type="button" class="btn btn-bone btn-sm" data-run="back" data-rid="${id}">${r.drop === "locker" && r.returnTo !== "commons" ? "Put back" : r.drop === "mail" ? "Mailed" : "Handed back"}</button>`}</div></li>`; }).join("")}</ol>
    <div class="btn-row run-foot"><button type="button" class="btn btn-ghost btn-sm" data-runcopy>Copy today's list</button>${later.length ? `<button type="button" class="btn btn-ghost btn-sm" data-runall>${runAll ? "Today only" : "Show later this week"}</button>` : ""}</div>`;
  el.querySelectorAll("[data-runall]").forEach(b => b.onclick = () => { runAll = !runAll; renderRun(rows); });
  const cp = el.querySelector("[data-runcopy]");
  if(cp) cp.onclick = async () => {
    const txt = `Paradosis run · ${fmtDate(new Date())}\n` + due.map(x => { const L = runLine(x); return `[ ] ${x.type === "pick" ? "PICK UP" : x.type === "held" ? "HELD" : "HAND BACK"} · ${L.where} · ${L.when} · ${x.r.name} · ${x.r.model} · ${x.r.number}${x.type === "pick" && x.r.access ? " · " + (ACCESS[x.r.access] || [""])[0] : ""}`; }).join("\n");
    try { await navigator.clipboard.writeText(txt); toast("Today's list copied"); } catch(e){ toast("Couldn't copy. Select it from the list instead."); }
  };
}
function wireRun(byId, upd){
  document.querySelectorAll("[data-run]").forEach(b => b.onclick = () => {
    const r = byId[b.dataset.rid], a = b.dataset.run; if(!r) return;
    const log = t => asLog(r.log).concat([{ at:nowIso(), text:t }]).slice(-50);
    if(a === "got") return upd(r.id, { gotAt:nowIso(), log:log(r.drop === "locker" ? `Picked up from locker ${r.locker}` : "Picked up in the Commons") }, `Got it. ${r.number} is with us.`);
    if(a === "miss"){ const n = (Number(r.missed) || 0) + 1; upd(r.id, { missed:n, log:log(`${r.drop === "locker" ? "Locker " + r.locker : "Commons"}: couldn't get it`) }, "Logged. Message them a new time."); return setTimeout(() => openMsg("repair", { ...r, missed:n }, "missed"), 200); }
    if(a === "paid") return upd(r.id, { balancePaid:true }, "Balance marked paid");
    if(a === "msg") return openMsg("repair", r);
    if(a === "back"){ const where = r.drop === "locker" && r.returnTo !== "commons" ? `Put back in locker ${r.locker}` : r.drop === "mail" ? "Mailed back" : "Handed back in the Commons";
      upd(r.id, { status:"returned", backAt:nowIso(), log:log(where) }, where).then(() => setTimeout(() => openMsg("repair", { ...r, status:"returned", backAt:nowIso() }, "returned"), 200)); }
  });
}
/* Work board: every open repair in the lane for what has to happen next, with that one action. */
const LANES = [
  ["price", "Needs a price"], ["wait", "Waiting on student"], ["down", "Down payment due"],
  ["start", "Ready to start"], ["bench", "On the bench"], ["back", "Hold or hand back"]
];
function laneOf(r){
  const due = repairDue(r);
  if(r.status === "received") return ["price", "Build quote", "quote"];
  if(r.status === "quoted") return ["wait", "Message", "msg"];
  if(r.status === "approved") return due ? ["down", "Mark $" + due.amount.toFixed(2).replace(/\.00$/, "") + " paid", "pay-deposit"] : ["start", "Start repair", "to-repairing"];
  if(r.status === "repairing") return qcAll(r) ? ["bench", "Mark fixed", "to-ready"] : ["bench", qcDone(r) ? `Final test ${qcDone(r)}/${qcList(r).length}` : "Final test", "qc"];
  if(r.status === "ready") return due ? ["back", "Mark balance paid", "pay-balance"] : ["back", "Mark returned", "to-returned"];
  return null;
}
function renderBoard(rows){
  const el = $("#rboard"); if(!el) return;
  const open = rows.map(r => [r, laneOf(r)]).filter(([, l]) => l);
  $("#boardSum").textContent = open.length ? `${open.length} open · ${open.filter(([r]) => daysIn(r) >= 5).length} at 5+ days` : "Nothing open";
  el.innerHTML = LANES.map(([k, label]) => {
    const cards = open.filter(([, l]) => l[0] === k).sort((a, b) => daysIn(b[0]) - daysIn(a[0]));
    return `<div class="lane ln-${k}"><div class="lane-h"><b>${label}</b><span class="tnum">${cards.length}</span></div>
      ${cards.length ? cards.map(([r, l]) => `<div class="bcard ${daysIn(r) >= 7 ? "late" : daysIn(r) >= 5 ? "warn" : ""}">
        <div class="bc-top"><span class="tnum">${esc(r.number)}</span>${ageTag(r)}</div>
        <b>${esc(r.model)}</b><span class="bc-issue">${esc(r.issue)}${k === "back" && repairDue(r) ? " · held" : ""}</span>
        ${r.partOrder && r.partOrder.at && !r.partIn && ["approved","repairing","quoted"].includes(r.status) ? `<span class="bc-flag ${r.partOrder.eta && r.partOrder.eta < ymd(new Date()) ? "c-bad" : "c-info"}">Part ${r.partOrder.eta ? (r.partOrder.eta < ymd(new Date()) ? "late, was due " : "due ") + esc(dayAbs(r.partOrder.eta)) : "ordered"}</span>` : r.partIn && ["approved","repairing"].includes(r.status) ? `<span class="bc-flag c-good">Part here</span>` : ""}
        ${r.benchStart || r.benchMin ? `<span class="bc-flag ${r.benchStart ? "c-good" : ""}">${r.benchStart ? "Timer running · " : "Bench "}${minsText(benchMins(r))}</span>` : ""}
        ${boardTags(r)}<span class="bc-who">${esc(r.name)} · ${r.drop === "mail" ? "Mail" : r.drop === "locker" ? "Locker " + esc(r.locker || "") : "Commons"}${r.drop !== "mail" && !r.gotAt && ["received","quoted","approved"].includes(r.status) ? ` · <span class="c-warn">not picked up</span>` : ""}</span>
        <div class="bc-acts"><button class="btn btn-sm ${k === "back" || k === "bench" ? "btn-bone" : "btn-ghost"}" type="button" data-bact="${l[2]}" data-bid="${esc(r.id)}">${l[1]}</button>${repairDue(r) && r.tracked !== false && STRIPE_CFG().endpoint ? `<button class="btn btn-sm btn-ghost" type="button" data-binv="${esc(r.id)}" title="Create a Stripe invoice the customer can pay by card">Card invoice</button>` : ""}</div></div>`).join("") : `<p class="lane-empty">—</p>`}
    </div>`;
  }).join("");
}
/* Staff: a plan request waiting on us, or the plan itself with Mark paid for cash payments. */
let planReqs = {}, autopays = {};
function staffPlanHTML(kind, r){
  const id = esc(r.id), rows = planRows(r.plan), req = planReqs[r.number];
  if(rows){
    const bl = billList(bills[r.number]), open = rows.filter(x => !x.paid && !billSlot(bl, "plan", x.i)).length, live = r.tracked !== false && !!STRIPE_CFG().endpoint;
    const ap = autopays[r.number] && autopays[r.number].on ? autopays[r.number] : null;
    return `<div class="splan"><span class="meta">Plan · ${rows.length} payments${ap ? ` · <span class="${ap.failed ? "c-bad" : "c-good"}">Autopay ${esc(cardWord(ap.brand))} ${esc(ap.last4 || "")}${ap.failed ? ", declined" : ""}</span>` : ""}</span>${ap ? `<button type="button" class="linkbtn" data-apstaffoff="${esc(r.number)}">Turn off autopay</button>` : ""}${rows.map(x => { const b = !x.paid && billSlot(bl, "plan", x.i);
      return `<span class="splan-r ${x.paid ? "done" : ""}"><span class="tnum" title="${x.date ? esc(fmtDate(parseYmd(x.date))) : ""}"><i>${x.i + 1}</i>${x.date ? esc(parseYmd(x.date).toLocaleDateString("en-US", { month:"short", day:"numeric" })) : ""}</span><b class="tnum">${money(x.amount)}</b>${x.paid ? `<span class="qpaid">Paid</span>` : `<button type="button" class="qmark" data-plpay="${id}" data-kind="${kind}" data-i="${x.i}">Mark paid</button>`}${b ? `<span class="splan-inv">${billTag(b)}<span>${esc(billWhen(b))}</span></span>` : ""}</span>`; }).join("")}${live && rows.some(x => !x.paid) ? `<button type="button" class="btn btn-ghost btn-sm splan-sched" data-plsched="${id}" data-kind="${kind}">${open ? `Schedule ${open} invoice${open === 1 ? "" : "s"}` : "Plan invoices"}</button>` : ""}</div>`;
  }
  if(req && req.status === "asked") return `<div class="splan ask"><span class="meta c-info">Plan requested</span><b>${req.n} payments of about ${money(planRows(splitPlan(planBase(kind, r) || req.total || 0, req.n))[1].amount)}</b>
    <span class="sub">Signed ${esc(req.signer)}${req.minor ? ` · under 18, with ${esc(req.guardian || "?")} (${esc(req.relation || "guardian")}) ${esc(req.contact || "")}` : " · 18+"} · PD-04 ${esc(req.version || "")}</span>
    <span class="splan-acts btn-row"><button type="button" class="btn btn-bone btn-sm" data-plok="${id}" data-kind="${kind}" ${planBase(kind, r) >= PLAN_MIN ? "" : "disabled title=\"Nothing to split yet\""}>Set up plan</button><button type="button" class="btn btn-ghost btn-sm" data-plno="${esc(r.number)}">Decline</button></span></div>`;
  return "";
}
function wireStaffPlans(kind, byId, upd){
  document.querySelectorAll("[data-apstaffoff]").forEach(b => b.onclick = async () => {
    if(b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "Tap again to turn off"; return; }
    b.disabled = true; try { await staffPost("/autopay/off", { code:b.dataset.apstaffoff }); toast("Autopay off. Pay links go out instead."); } catch(e){ b.disabled = false; toast(e.message || "Couldn't turn it off"); }
  });
  document.querySelectorAll(`[data-plok][data-kind="${kind}"]`).forEach(b => b.onclick = async () => {
    const r = byId[b.dataset.plok], req = r && planReqs[r.number]; if(!r || !req) return;
    const plan = { ...splitPlan(planBase(kind, r), req.n, new Date()), by: "staff" };
    await upd(r.id, { plan }, `Plan set up: ${req.n} payments`);
    db.doc("planreq/" + r.number).update({ status:"approved" }).catch(() => {});
  });
  document.querySelectorAll(`[data-plpay][data-kind="${kind}"]`).forEach(b => b.onclick = () => {
    const r = byId[b.dataset.plpay]; if(!r || !planRows(r.plan)) return;
    const plan = { ...r.plan, ["p" + b.dataset.i]: true }, all = planRows(plan).every(x => x.paid);
    upd(r.id, { plan, ...(all ? (kind === "order" ? { paid:true } : { depositPaid:true, balancePaid:true }) : {}) }, all ? "Plan paid in full" : `Payment ${+b.dataset.i + 1} marked paid`);
    closeBillsFor(r.number, "plan", +b.dataset.i);
  });
  document.querySelectorAll(`[data-plsched][data-kind="${kind}"]`).forEach(b => b.onclick = () => openInvoice(kind, byId[b.dataset.plsched], { mode:"plan" }));
}
function quoteCell(r){
  const ls = asLines(r.lines), price = quoteLabel(r), n = k => ls.filter(l => l.kind === k).length;
  return `<div class="qcell">${price ? `<b class="tnum">${esc(price)}</b><span class="sub">${ls.length ? `${n("part")} item${n("part") === 1 ? "" : "s"} · ${n("fee")} fee${n("fee") === 1 ? "" : "s"}` : "Older price"}</span>` : `<span class="sub">No price yet</span>`}
    ${ls.length ? (() => { const m = repairMoney(r), id = esc(r.id);
      const row = (label, amt, paid, stage) => `<span class="qpay"><span>${label} <b class="tnum">${money(amt)}</b></span>${amt === 0 ? `<span class="sub">None</span>` : paid ? `<span class="qpaid">Paid<button type="button" class="qundo" data-runpay="${id}" data-stage="${stage}" aria-label="Undo ${label.toLowerCase()} paid">×</button></span>` : `<button type="button" class="qmark" data-rpay="${id}" data-stage="${stage}">Mark paid</button>`}</span>`;
      return `${planRows(r.plan) ? "" : `<span class="qpays">${row("Down", m.fees, r.depositPaid, "deposit")}${row("Balance", m.balance, r.balancePaid, "balance")}</span>${billMiniHTML(r)}`}${staffPlanHTML("repair", r)}${isHeld(r) ? `<span class="sub c-warn">Holding device until ${planRows(r.plan) ? "payment 1 is" : ""} paid</span>` : ""}`; })() : ""}
    <button class="qopen" type="button" data-qopen="${esc(r.id)}" aria-expanded="${openQuotes.has(r.id)}">${price ? "Edit quote" : "<span aria-hidden=\"true\">+</span> Build quote"}</button></div>`;
}
let lastRepairsSnap = null;
/* Staff: what customers told us. Averages, what comes up most, and anyone waiting on a reply. */
let fbAll = {}, fbFilter = "";
const fbNeeds = f => !f.handled && (f.followUp || (f.rating && f.rating <= 3));
const fbLabel = (list, k) => (list.find(x => x[0] === k) || [k, k])[1];
const reviewList = () => (Array.isArray(settings.reviews) ? settings.reviews : Object.values(settings.reviews || {})).filter(x => x && x.text).slice(0, 6);
function renderFeedback(){
  const box = $("#fbList"); if(!box) return;
  const rows = Object.entries(fbAll).map(([code, f]) => ({ code, ...f })).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const rated = rows.filter(f => f.rating), avg = rated.length ? rated.reduce((s, f) => s + f.rating, 0) / rated.length : 0;
  const needs = rows.filter(fbNeeds).length, dec = rows.filter(f => f.declined);
  const tc = document.querySelector('[data-tcount="feedback"]'); if(tc) tc.textContent = needs ? String(needs) : "";
  const tally = (list, key, from) => { const n = {}; from.forEach(f => tagsOf(f[key]).forEach(k => n[k] = (n[k] || 0) + 1)); const top = Object.entries(n).sort((a, b) => b[1] - a[1]); const max = top.length ? top[0][1] : 1;
    return top.length ? top.map(([k, c]) => `<li><span>${esc(fbLabel(list, k))}</span><i style="--w:${Math.round(c / max * 100)}%"></i><b class="tnum">${c}</b></li>`).join("") : `<li class="sub">Nothing yet</li>`; };
  $("#fbSum").innerHTML = `<div class="fb-stat"><span class="meta">Average</span><b class="tnum">${avg ? avg.toFixed(1) : "—"}<small> / 5</small></b><small>${rated.length} rating${rated.length === 1 ? "" : "s"}</small></div>
    <div class="fb-stat"><span class="meta">4 or 5 stars</span><b class="tnum">${rated.length ? Math.round(rated.filter(f => f.rating >= 4).length / rated.length * 100) + "%" : "—"}</b><small>happy customers</small></div>
    <div class="fb-stat ${needs ? "warn" : ""}"><span class="meta">Need a reply</span><b class="tnum">${needs}</b><small>follow-ups and 3 stars or less</small></div>
    <div class="fb-stat"><span class="meta">Declined</span><b class="tnum">${dec.length}</b><small>told us why</small></div>
    <div class="fb-tally"><p class="meta">What went well</p><ol>${tally(FB_GOOD, "good", rated)}</ol></div>
    <div class="fb-tally"><p class="meta">What to fix</p><ol>${tally(FB_BAD, "bad", rated)}</ol></div>
    ${dec.length ? `<div class="fb-tally"><p class="meta">Why they declined</p><ol>${tally(FB_DECLINE, "bad", dec)}</ol></div>` : ""}`;
  const view = rows.filter(f => !fbFilter || (fbFilter === "needs" ? fbNeeds(f) : fbFilter === "low" ? f.rating && f.rating <= 3 : fbFilter === "declined" ? f.declined : fbFilter === "quote" ? f.quoteOk && f.comment : true));
  const featured = new Set(reviewList().map(x => x.code));
  box.innerHTML = !view.length ? `<p class="note">${rows.length ? "Nothing matches that filter." : "No feedback yet. After a repair is handed back or an order is delivered, the Track page asks how we did, and the Returned message links to it."}</p>` : view.map(f => `<article class="fb-item ${fbNeeds(f) ? "needs" : ""}">
      <div class="fb-top">${f.declined ? stamp("Declined", "bad", "sm") : !f.rating ? "" : `<span class="stars-static sm" aria-label="${f.rating} of 5">${"★".repeat(f.rating)}<span>${"★".repeat(5 - f.rating)}</span></span>`}
        <span class="tnum sub">${esc(f.code)} · ${esc(f.model || "")} · ${esc(f.at ? fmtStamp(f.at) : "")}</span>${f.warranty && !f.handled ? stamp("Warranty check", "bad", "sm") : f.followUp && !f.handled ? stamp("Reach out", "warn", "sm") : ""}${f.handled ? `<span class="sub c-good">Handled</span>` : ""}</div>
      ${tagsOf(f.good).length || tagsOf(f.bad).length ? `<p class="fb-tags">${tagsOf(f.good).map(k => `<span class="good">${esc(fbLabel(FB_GOOD, k))}</span>`).join("")}${tagsOf(f.bad).map(k => `<span class="bad">${esc(fbLabel(f.declined ? FB_DECLINE : FB_BAD, k))}</span>`).join("")}</p>` : ""}
      ${f.comment ? `<blockquote>${esc(f.comment)}</blockquote>` : ""}
      ${f.warranty ? `<blockquote class="wnote"><b>Warranty${f.warrantyAt ? " · " + esc(fmtStamp(f.warrantyAt)) : ""}:</b> ${esc(f.warrantyNote || "")}</blockquote>` : ""}
      <div class="btn-row fb-acts"><button type="button" class="btn btn-ghost btn-sm" data-fbmsg="${esc(f.code)}">Message</button>
        <button type="button" class="btn btn-ghost btn-sm" data-fbdone="${esc(f.code)}">${f.handled ? "Reopen" : "Mark handled"}</button>
        ${f.quoteOk && f.comment && f.rating >= 4 ? `<button type="button" class="btn btn-ghost btn-sm" data-fbfeat="${esc(f.code)}">${featured.has(f.code) ? "Remove from site" : `Show on site as ${esc(f.name || "a student")}`}</button>` : ""}</div></article>`).join("");
  box.querySelectorAll("[data-fbdone]").forEach(b => b.onclick = async () => { const f = fbAll[b.dataset.fbdone]; try { await db.doc("feedback/" + b.dataset.fbdone).update({ handled: !f.handled }); toast(f.handled ? "Reopened" : "Marked handled"); } catch(e){ toast("Couldn't save. Try again."); } });
  box.querySelectorAll("[data-fbmsg]").forEach(b => b.onclick = () => {
    const code = b.dataset.fbmsg, all = [...(lastRepairsSnap ? sortNew(lastRepairsSnap) : []).map(r => ["repair", r]), ...(lastOrdersSnap ? sortNew(lastOrdersSnap) : []).map(o => ["order", o])];
    const hit = all.find(([, r]) => r.number === code); hit ? openMsg(hit[0], hit[1]) : toast("That order or repair isn't on the list anymore");
  });
  box.querySelectorAll("[data-fbfeat]").forEach(b => b.onclick = async () => {
    const code = b.dataset.fbfeat, f = fbAll[code], cur = reviewList();
    const reviews = cur.some(x => x.code === code) ? cur.filter(x => x.code !== code) : [{ code, text:String(f.comment).slice(0, 300), name:f.name || "A student", stars:f.rating, model:String(f.model || "").slice(0, 60) }, ...cur].slice(0, 6);
    try { await db.doc("settings").set({ ...settings, reviews }); settings.reviews = reviews; renderFeedback(); renderReviews(); toast(cur.length === reviews.length + 1 ? "Removed from the site" : "Showing on the Repairs page"); } catch(e){ toast("Couldn't save. Try again."); }
  });
}
document.querySelectorAll("[data-fbfilter]").forEach(b => b.onclick = () => { fbFilter = b.dataset.fbfilter; document.querySelectorAll("[data-fbfilter]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderFeedback(); });
/* Public: reviews staff chose to show, only from students who said yes */
function renderReviews(){
  const el = $("#reviews"); if(!el) return;
  const list = reviewList(); el.hidden = !list.length;
  el.querySelector(".rv-list").innerHTML = list.map(r => `<figure class="rv"><p class="stars-static sm" aria-label="${Number(r.stars) || 5} of 5 stars">${"★".repeat(Number(r.stars) || 5)}</p><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.name)}${r.model ? ` · ${esc(r.model)}` : ""}</figcaption></figure>`).join("");
}
let toolView = "need", toolTier = "";
function renderToolsPanel(fresh){
  const have = settings.tools || {}, box = $("#toolList"); if(!box) return;
  const checked = new Set([...document.querySelectorAll("#toolList input:checked")].map(i => i.value));
  const own = id => box.childElementCount && !fresh ? checked.has(id) : !!have[id];
  const show = t => (!toolTier || t.tier === toolTier) && (toolView === "all" || (toolView === "need" ? !own(t.id) : own(t.id)));
  box.innerHTML = TOOL_CATS.map(([cat, title, blurb]) => {
    const list = TOOLS.filter(t => t.cat === cat), shown = list.filter(show);
    if(!shown.length) return "";
    return `<section class="tcat"><div class="tcat-h"><h4>${esc(title)}</h4><span class="meta">${list.filter(t => own(t.id)).length} of ${list.length}</span></div><p class="note">${esc(blurb)}</p>
      <ul class="tlist">${shown.map(t => { const u = toolSearch(t); return `<li class="${own(t.id) ? "have" : ""}"><label class="tl-have"><input type="checkbox" value="${t.id}" ${own(t.id) ? "checked" : ""}><span class="sr-only">Have ${esc(t.name)}</span></label>
        <div class="tl-main"><b>${esc(t.name)}</b><span class="tier tier-${t.tier}" title="${esc(TIER[t.tier][1])}">${TIER[t.tier][0]}</span><small>${esc(t.why)}</small></div>
        <span class="tl-buy"><a href="${esc(u.ifixit)}" target="_blank" rel="noopener noreferrer">iFixit ↗</a><a href="${esc(u.amazon)}" target="_blank" rel="noopener noreferrer">Amazon ↗</a></span></li>`; }).join("")}</ul></section>`;
  }).join("") || `<p class="note">${toolView === "need" ? "You have everything in this list. Nice bench." : "Nothing here yet."}</p>`;
  // keep checks that aren't shown, so saving doesn't drop them
  box.insertAdjacentHTML("beforeend", TOOLS.filter(t => !show(t) && own(t.id)).map(t => `<input type="checkbox" value="${t.id}" checked hidden>`).join(""));
  const n = TOOLS.filter(t => own(t.id)).length, st = TOOLS.filter(t => t.tier === "start");
  $("#toolCount").textContent = `${n} of ${TOOLS.length} on hand · Start set ${st.filter(t => own(t.id)).length} of ${st.length}`;
  box.querySelectorAll("input[type=checkbox]:not([hidden])").forEach(i => i.onchange = () => i.closest("li").classList.toggle("have", i.checked));
}
document.querySelectorAll("[data-toolview]").forEach(b => b.onclick = () => { toolView = b.dataset.toolview; document.querySelectorAll("[data-toolview]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderToolsPanel(); });
document.querySelectorAll("[data-tooltier]").forEach(b => b.onclick = () => { toolTier = b.dataset.tooltier; document.querySelectorAll("[data-tooltier]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderToolsPanel(); });
$("#toolsForm").addEventListener("submit", async e => {
  e.preventDefault();
  const tools = {}; document.querySelectorAll("#toolList input:checked").forEach(i => { tools[i.value] = true; });
  try { await db.doc("settings").set({ ...settings, tools }); settings.tools = tools; renderToolsPanel(true); toast("Tools saved"); } catch(err){ toast("Couldn't save tools"); }
});
/* Staff view: put back any tracking record that's missing, so students can always look their code up. */
const staffHealed = {};
function staffHealTracks(kind, rows){
  if(!isOwner || !db) return;
  rows.forEach(r => {
    if(!r || !r.tracked || !r.number || staffHealed[r.number]) return; staffHealed[r.number] = true;
    db.doc("track/" + r.number).get().then(s => { if(!s.exists) return setTrack(r.number, trackOf(kind, r, r.id)); }).catch(() => {});
  });
}
/* Staff view: when a customer approves with their code on another device, apply it to the repair. */
const staffWatch = {};
function staffWatchDecisions(rows){
  if(!isOwner || !db) return;
  rows.filter(r => r.status === "quoted" && r.tracked && r.number && !staffWatch[r.number]).forEach(r => {
    const off = db.doc("track/" + r.number).onSnapshot(s => {
      const cur = lastRepairsSnap ? sortNew(lastRepairsSnap).find(x => x.id === r.id) : null;
      if(!cur || cur.status !== "quoted") return;
      adoptDecision(cur, s.exists ? s.data() : null, p => db.doc("repairs/" + r.id).update(p).then(() => toast(`${r.number} ${p.status} by the customer`)));
    }, () => {});
    staffWatch[r.number] = true; officeUnsubs.push(() => { off(); delete staffWatch[r.number]; });
  });
}
function renderRepairs(snap){
  lastRepairsSnap = snap; setTimeout(renderKpis, 0);
  const rows = sortNew(snap); staffHealTracks("repair", rows); staffWatchDecisions(rows);
  renderBoard(rows); renderRun(rows);
  if(!rows.length){ $("#repairsBody").innerHTML = `<tr><td colspan="8" class="empty">No repair requests yet.</td></tr>`; return; }
  const rq = $("#rf-q").value.trim().toLowerCase(), rst = $("#rf-status").value;
  const view = rows.filter(r => matches(rq, r.name, r.number, r.contact, r.model, r.issue, r.brand) && (!rst || r.status === rst));
  $("#rf-count").textContent = view.length === rows.length ? `${rows.length} total` : `Showing ${view.length} of ${rows.length}`;
  $("#repairsBody").innerHTML = !view.length ? `<tr><td colspan="8" class="empty">No repairs match those filters.</td></tr>` : view.map(r => { const id = esc(r.id); return `<tr class="st-${esc(r.status)}">
    <td class="tnum">${r.placedAt?fmtDate(new Date(r.placedAt)):""}<div class="sub">${esc(r.number)}</div>${ageTag(r)}</td>
    <td>${esc(r.name)}<div class="sub">${esc(r.contact)}</div></td>
    <td>${esc(DEVICES[r.device]?.one || "")}: ${esc(r.model)}${r.brand ? `<div class="sub">${esc(r.brand)}</div>` : ""}<div class="sub">${esc(issuesOf(r).join(", "))}${r.details ? ": " + esc(r.details) : ""}</div>${r.ours?`<div class="sub c-good">Bought from Paradosis</div>`:""}${r.promo?`<div class="sub c-good">Promo ${esc(r.promo)}</div>`:""}${partChoices(r).filter(p => p.words || (r.partsOut && r.partsOut[p.slug])).map(p => `<div class="sub">${esc(PART_LABEL[p.slug] || p.issue)}: <b>${esc(p.words || "New part")}</b>${r.partsOut && r.partsOut[p.slug] ? ` <span class="c-bad"><b>· out of stock</b></span>` : ""}</div>`).join("")}</td>
    <td>${r.drop==="mail"?"Mailing it in":esc(handoffText(r))}${r.drop==="locker" && r.access ? `<div class="sub">${esc(ACCESS[r.access] ? ACCESS[r.access][0] : "")}${r.returnTo === "commons" ? " · back in the Commons" : ""}</div>` : ""}${r.gotAt ? `<div class="sub c-good">Picked up ${esc(fmtStamp(r.gotAt))}</div>` : ""}${r.missed ? `<div class="sub c-warn">Missed ${r.missed}×</div>` : ""}</td>
    <td>${quoteCell(r)}</td>
    <td>${r.decision==="approved"?stamp("Approved","good","sm"):r.decision==="declined"?stamp("Declined","bad","sm"):`<span class="sub">Waiting</span>`}</td>
    <td><div class="stat">${repairStamp(r, "sm")}<select id="rst-${id}" data-rstatus="${id}" aria-label="Repair status">${Object.entries(REPAIR_STATUS).map(([k,[l]])=>`<option value="${k}" ${r.status===k?"selected":""}>${l}</option>`).join("")}</select></div></td>
    <td class="acts-cell"><div class="acts"><button class="del kit-btn" type="button" data-notes="${id}" aria-expanded="${openNotes.has(r.id)}">Notes${asLog(r.log).length ? ` <span class="tnum">${asLog(r.log).length}</span>` : ""}</button><button class="del kit-btn" type="button" data-kit="${id}" aria-expanded="${openKits.has(r.id)}">Fix kit</button><button class="del" type="button" data-rmsg="${id}">Message</button>${repairDue(r) && r.tracked !== false && STRIPE_CFG().endpoint ? `<button class="del" type="button" data-binv="${id}">Card invoice</button>` : ""}<button class="del del-x" type="button" data-rdel="${id}" aria-label="Delete repair ${esc(r.number)}">Delete</button></div></td>
  </tr><tr class="kit-row quote-row" ${openQuotes.has(r.id) ? "" : "hidden"} id="qrow-${id}"><td colspan="8"><div class="qed" id="qed-${id}"></div></td></tr><tr class="kit-row" ${openNotes.has(r.id) ? "" : "hidden"} id="notes-${id}"><td colspan="8">${notesHTML(r)}</td></tr><tr class="kit-row" ${openKits.has(r.id) ? "" : "hidden"} id="kit-${id}"><td colspan="8">${kitHTML(r)}</td></tr>`; }).join("");
  labelRows($("#repairsBody"));
  document.querySelectorAll("[data-pout]").forEach(b => b.onclick = () => {
    const r = byId[b.dataset.pout]; if(!r) return;
    const out = { ...(r.partsOut || {}) }, on = !out[b.dataset.pslug];
    if(on) out[b.dataset.pslug] = true; else delete out[b.dataset.pslug];
    const issue = partChoices(r).find(p => p.slug === b.dataset.pslug)?.issue || b.dataset.pslug;
    const log = asLog(r.log).concat([{ at:nowIso(), text:`${issue}: ${on ? "out of stock for this order" : "back in stock"}` }]).slice(-50);
    upd(r.id, { partsOut: Object.keys(out).length ? out : null, log }, on ? "Marked out of stock. Message them with the options." : "Back in stock");
    if(on) setTimeout(() => openMsg("repair", { ...r, partsOut:out }), 150);
  });
  document.querySelectorAll("[data-pchg]").forEach(sel => sel.onchange = () => {
    const r = byId[sel.dataset.pchg]; if(!r) return;
    const slug = sel.dataset.pslug, issue = partChoices(r).find(p => p.slug === slug)?.issue;
    if(!issue) return;
    const cur = { ...((r.parts || {})[slug] || partChoices(r).find(p => p.slug === slug)?.choice || {}), [sel.dataset.pkey]: sel.value };
    const next = cleanChoice(r.device, issue, cur, r.brand || ""), out = { ...(r.partsOut || {}) }; delete out[slug];
    const log = asLog(r.log).concat([{ at:nowIso(), text:`${issue}: changed to ${choiceWords(r.device, issue, next, r.brand || "") || "new part"}` }]).slice(-50);
    if(quoteDrafts[r.id]) delete quoteDrafts[r.id];
    upd(r.id, { parts:{ ...(r.parts || {}), [slug]:next }, partsOut: Object.keys(out).length ? out : null, log }, `${issue}: now ${choiceWords(r.device, issue, next, r.brand || "") || "a new part"}`);
  });
  document.querySelectorAll("[data-gapmark]").forEach(b => b.onclick = async () => {
    const r0 = byId[b.dataset.gapmark]; if(!r0) return;
    const r = { ...r0, issue: b.dataset.gapissue || r0.issue };
    const k = gapKey(r), list = partGapList(), on = !list.includes(k);
    const partGaps = on ? [k, ...list].slice(0, 200) : list.filter(x => x !== k);
    try { await db.doc("settings").set({ ...settings, partGaps }); settings.partGaps = partGaps; toast(on ? `Noted. Next ${modelOf(r)} ${PART[r.issue]}, the other stores come first.` : "OK, iFixit is back on top for this one"); renderRepairs(lastRepairsSnap); renderGapList(); }
    catch(e){ toast("Couldn't save that. Try again."); }
  });
  document.querySelectorAll("[data-pasteq]").forEach(a => a.addEventListener("click", () => {
    const q = a.dataset.pasteq, store = a.dataset.pastestore;
    try { navigator.clipboard.writeText(q).then(() => toast(`Copied "${q}". Paste it into ${store}'s search.`), () => toast(`Search ${store} for: ${q}`)); }
    catch(e){ toast(`Search ${store} for: ${q}`); }
  }));
  document.querySelectorAll("[data-sout]").forEach(b => b.onclick = async () => {
    const r0 = byId[b.dataset.sout], st = STORES[b.dataset.sstore]; if(!r0 || !st) return;
    const r = { ...r0, issue: b.dataset.sissue || r0.issue };
    const k = storeKey(r, b.dataset.sstore), on = !storeOutDate(r, b.dataset.sstore);
    const rest = storeOutList().filter(x => splitStoreOut(x).key !== k);
    const storeOut = on ? [k + "~" + localYmd(), ...rest].slice(0, 400) : rest;
    b.disabled = true;
    try { await db.doc("settings").set({ ...settings, storeOut }); settings.storeOut = storeOut; toast(on ? `${st.name} marked out of the ${modelOf(r)} ${PART[r.issue] || r.issue}. It goes to the bottom for ${STORE_OUT_DAYS} days.` : `${st.name} is back on the list`); renderRepairs(lastRepairsSnap); renderGapList(); }
    catch(e){ b.disabled = false; toast("Couldn't save that. Try again."); }
  });
  document.querySelectorAll("[data-gotkit]").forEach(b => b.onclick = async () => {
    const add = {}; b.dataset.gotkit.split(",").forEach(t => { add[t] = true; });
    try { await db.doc("settings").set({ ...settings, tools:{ ...(settings.tools || {}), ...add } }); toast("Kit tools marked as on hand"); } catch(e){ toast("Couldn't save. Try again."); }
  });
  document.querySelectorAll("[data-kit]").forEach(b => b.onclick = () => { const id = b.dataset.kit, row = document.getElementById("kit-" + id); const open = row.hidden; row.hidden = !open; b.setAttribute("aria-expanded", String(open)); open ? openKits.add(id) : openKits.delete(id); });
  const byId = Object.fromEntries(rows.map(r => [r.id, r]));
  const upd = async (id, patch, msg) => { try { await db.doc("repairs/"+id).update(patch); toast(msg); const r = byId[id]; if(r && r.tracked) syncTrack(r.number, patch, { kind:"repair", data:{ ...r, ...patch }, uid:id }); } catch(e){ toast("Couldn't save that change"); } };
  document.querySelectorAll("[data-rmsg]").forEach(b => b.onclick = () => openMsg("repair", byId[b.dataset.rmsg]));
  document.querySelectorAll("[data-notes]").forEach(b => b.onclick = () => { const id = b.dataset.notes, row = document.getElementById("notes-" + id); const open = row.hidden; row.hidden = !open; b.setAttribute("aria-expanded", String(open)); open ? openNotes.add(id) : openNotes.delete(id); });
  document.querySelectorAll("[data-intake]").forEach(c => c.onchange = () => { const r = byId[c.dataset.intake]; upd(c.dataset.intake, { intake:{ ...(r.intake || {}), [c.dataset.k]:c.checked } }, "Intake saved"); });
  document.querySelectorAll("[data-qc]").forEach(c => c.onchange = () => { const r = byId[c.dataset.qc]; const qc = { ...(r.qc || {}), [c.dataset.k]:c.checked }; upd(c.dataset.qc, { qc }, qcDone({ ...r, qc }) === qcList(r).length ? "All tested. Ready to mark fixed." : "Test saved"); });
  const markFixed = (id, note) => { const r = byId[id]; const log = asLog(r.log).concat([{ at:nowIso(), text: note || "Final test passed. Marked fixed." }]).slice(-50);
    upd(id, { status:"ready", log }, "Marked fixed").then(() => setTimeout(() => openMsg("repair", { ...r, status:"ready" }), 200)); };
  document.querySelectorAll("[data-qcfix]").forEach(b => b.onclick = () => markFixed(b.dataset.qcfix));
  document.querySelectorAll("[data-qcskip]").forEach(b => b.onclick = () => { const r = byId[b.dataset.qcskip]; markFixed(b.dataset.qcskip, `Marked fixed with ${qcDone(r)} of ${qcList(r).length} tests ticked.`); });
  wireRun(byId, upd); wireTicket(byId, upd);
  document.querySelectorAll("[data-porder]").forEach(f => f.onsubmit = e => {
    e.preventDefault(); const r = byId[f.dataset.porder]; if(!r) return;
    const store = f.elements.store.value, eta = f.elements.eta.value, ref = f.elements.ref.value.trim().slice(0, 40);
    const name = (STORES[store] || { name:"another store" }).name;
    const partOrder = { store, at:(r.partOrder && r.partOrder.at) || nowIso(), ...(eta ? { eta } : {}), ...(ref ? { ref } : {}) };
    const log = asLog(r.log).concat([{ at:nowIso(), text:`Part ordered from ${name}${eta ? ", arrives about " + dayAbs(eta) : ""}${ref ? " (order " + ref + ")" : ""}` }]).slice(-50);
    const first = !(r.partOrder && r.partOrder.at);
    upd(r.id, { partOrder, partIn:null, log }, first ? "Part ordered. Students see the date on Track." : "Order updated").then(() => { if(first && eta) setTimeout(() => openMsg("repair", { ...r, partOrder }, "ordered"), 200); });
  });
  document.querySelectorAll("[data-pin]").forEach(b => b.onclick = () => { const r = byId[b.dataset.pin]; const on = b.dataset.v === "1";
    upd(r.id, { partIn: on ? nowIso() : null, log: asLog(r.log).concat([{ at:nowIso(), text: on ? "Part arrived" : "Part marked not arrived" }]).slice(-50) }, on ? "Part arrived" : "Updated"); });
  document.querySelectorAll("[data-bench]").forEach(b => b.onclick = () => { const r = byId[b.dataset.bench];
    if(r.benchStart) upd(r.id, { benchStart:null, benchMin: benchMins(r) }, `Timer stopped at ${minsText(benchMins(r))}`);
    else upd(r.id, { benchStart:nowIso() }, "Timer started"); });
  document.querySelectorAll("[data-baglabel]").forEach(b => b.onclick = () => printLabel(byId[b.dataset.baglabel]));
  document.querySelectorAll("[data-noteform]").forEach(f => f.onsubmit = e => {
    e.preventDefault(); const inp = f.querySelector("input"), text = inp.value.trim(); if(!text) return;
    const r = byId[f.dataset.noteform]; const log = asLog(r.log).concat([{ at:nowIso(), text:text.slice(0, 300) }]).slice(-50);
    upd(f.dataset.noteform, { log }, "Note added");
  });
  document.querySelectorAll("[data-binv]").forEach(b => b.onclick = () => openInvoice("repair", byId[b.dataset.binv]));
  wireStaffPlans("repair", byId, upd);
  document.querySelectorAll("[data-bact]").forEach(b => b.onclick = () => {
    const id = b.dataset.bid, r = byId[id], a = b.dataset.bact;
    if(a === "quote"){ const q = document.querySelector(`[data-qopen="${CSS.escape(id)}"]`); if(q){ if(q.getAttribute("aria-expanded") !== "true") q.click(); document.getElementById("qrow-" + id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"center" }); } return; }
    if(a === "msg") return openMsg("repair", r);
    if(a === "qc"){ const nb = document.querySelector(`[data-notes="${CSS.escape(id)}"]`); if(nb && nb.getAttribute("aria-expanded") !== "true") nb.click(); document.getElementById("qc-" + id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"center" }); return; }
    if(a === "to-ready") return markFixed(id);
    if(a === "pay-deposit") return upd(id, { depositPaid:true }, "Down payment marked paid");
    if(a === "pay-balance") return upd(id, { balancePaid:true }, "Balance marked paid");
    const to = a.replace("to-", ""); upd(id, { status:to }, to === "repairing" ? "On the bench" : to === "ready" ? "Marked fixed" : "Marked returned");
  });
  const renderQuote = id => {
    const box = document.getElementById("qed-" + id), r = byId[id]; if(!box || !r) return;
    const sent = asLines(r.lines);
    const pcs = partChoices(r), pc = partChoiceText(r);
    const first = () => { const out = [...(pcs.length ? pcs.map(p => ({ kind:"part", name: p.choice ? quoteLineName(r.device, p.issue, p.choice) : PART_NAME[PART[p.issue]] || "", amount:"" })) : [{ kind:"part", name:"", amount:"" }]), { kind:"fee", name:"Base fee", amount:fee("base") }]; const p = findPromo(r.promo, "repairs"); if(p) out.push({ kind:"discount", name:"Promo " + p.code, amount:0 }); return out; };
    const ls = quoteDrafts[id] || (quoteDrafts[id] = sent.length ? sent.map(l => ({ ...l })) : first());
    // A promo line's amount follows the labor: recalculated whenever the fees change.
    const syncPromo = () => ls.forEach(l => { if(isPromoLine(l)){ const p = (settings.promos || []).find(x => x && x.code === l.name.slice(6)); if(p) l.amount = repairPromoOff(p, linesTotal(ls.filter(x => x.kind === "fee"))); } });
    syncPromo();
    const norm = a => JSON.stringify(a.map(l => [l.kind, String(l.name).trim(), Number(l.amount) || 0]));
    const dirty = norm(ls) !== norm(sent);
    const tot = k => k === "fee" ? netFees(ls) : k ? linesTotal(ls.filter(l => l.kind === k)) : linesTotal(ls.filter(l => l.kind === "part")) + netFees(ls);
    const labor = ls.find(isLabor), promoLine = ls.find(isPromoLine);
    const usable = (settings.promos || []).filter(p => p && promoFits(p, "repairs") && (promoLive(p) || (promoLine && promoLine.name === "Promo " + p.code)));
    box.innerHTML = `<div class="qed-head"><div><p class="meta">Quote · ${esc(r.number)}</p><b>${esc(r.model)}, ${esc(issuesOf(r).join(", "))}</b>${pc ? `<span class="sub">They chose: <b>${esc(pc)}</b></span>` : ""}${r.promo ? `<span class="sub c-good">Asked for promo ${esc(r.promo)}${findPromo(r.promo, "repairs") ? "" : " (not valid now)"}</span>` : ""}</div>
        <span class="qed-state">${!sent.length ? `<span class="sub">Not sent</span>` : dirty ? `<span class="sub c-warn">Unsent changes</span>` : r.decision === "approved" ? stamp("Approved", "good", "sm") : r.decision === "declined" ? stamp("Declined", "bad", "sm") : stamp("Sent", "info", "sm")}</span></div>
      <ol class="qlines">${ls.map((l, i) => `<li class="qline k-${l.kind}">
        <span class="qn tnum">${String(i + 1).padStart(2, "0")}</span>
        <span class="qkind" role="group" aria-label="Line ${i + 1} type">${["part","fee","discount"].map(k => `<button type="button" data-qk="${i}" data-k="${k}" aria-pressed="${l.kind === k}">${k === "part" ? "Item" : k === "fee" ? "Fee" : "Off"}</button>`).join("")}</span>
        <input class="qname" data-qname="${i}" list="ql-${l.kind}" value="${esc(l.name)}" maxlength="80" placeholder="${l.kind === "part" ? "Which part? e.g. Screen assembly" : l.kind === "discount" ? "Why? e.g. Returning customer" : "Which fee? e.g. Base fee"}" aria-label="Line ${i + 1} ${KIND[l.kind].toLowerCase()}" ${isPromoLine(l) ? "readonly" : ""}>
        <span class="qamt">${l.kind === "discount" ? `<span aria-hidden="true">−$</span>` : `<span aria-hidden="true">$</span>`}<input type="number" inputmode="decimal" step="0.01" min="0" max="5000" data-qamt="${i}" value="${l.amount === "" ? "" : esc(l.amount)}" placeholder="0.00" aria-label="Line ${i + 1} amount" ${isPromoLine(l) ? "readonly title=\"Worked out from the labor\"" : ""}></span>
        <button type="button" class="qx" data-qx="${i}" aria-label="Remove line ${i + 1}">×</button></li>`).join("")}</ol>
      <div class="qtiers" role="group" aria-label="Labor"><span class="meta">Labor</span>${LABOR.map(([k, name, hint]) => `<button type="button" class="qtier" data-qtier="${k}" aria-pressed="${!!labor && labor.name === name}" title="${esc(hint)}"><b class="tnum">${money0(fee(k))}</b><span>${k === "base" ? "Base" : k === "hard" ? "Hard" : "Major"}</span></button>`).join("")}</div>
      <div class="qadds"><button type="button" class="qplus" data-qadd="part"><span aria-hidden="true">+</span>Part at cost</button><button type="button" class="qplus" data-qadd="fee"><span aria-hidden="true">+</span>Other fee</button><button type="button" class="qplus" data-qadd="discount"><span aria-hidden="true">+</span>Discount</button>
        ${usable.length ? `<select class="qpromo" data-qpromo aria-label="Promotion"><option value="">${promoLine ? "Remove promo" : "Apply a promo…"}</option>${usable.map(p => `<option value="${esc(p.code)}" ${promoLine && promoLine.name === "Promo " + p.code ? "selected" : ""}>${esc(p.code)} · ${p.type === "pct" ? +p.amount + "%" : money0(p.amount)} off labor</option>`).join("")}</select>` : ""}</div>
      <p class="qhint">Parts go in at exactly what we paid. Labor is ${money0(fee("base"))} for most repairs, ${money0(fee("hard"))} for a hard one, and ${money0(fee("major"))} for major work. Discounts come off the labor only.</p>
      <div class="qfoot"><dl><div><dt>Items</dt><dd class="tnum" data-qt="part">${money(tot("part"))}</dd></div><div><dt>Labor${ls.some(l => l.kind === "discount") ? " after discount" : ""}</dt><dd class="tnum" data-qt="fee">${money(tot("fee"))}</dd></div><div><dt>Tax 7%</dt><dd class="tnum" data-qt="tax">${money(taxOn(tot("part")))}</dd></div><div class="qtot"><dt>Total</dt><dd class="tnum" data-qt="all">${money(tot() + taxOn(tot("part")))}</dd></div></dl>
        <div class="qbtns btn-row">${sent.length ? `<button class="btn btn-ghost btn-sm" type="button" data-qclear>Withdraw price</button>` : ""}<button class="btn btn-bone btn-sm" type="button" data-qsend ${dirty || !sent.length ? "" : "disabled"}>${sent.length ? "Send updated price" : "Send price to student"}</button></div></div>
      <p class="note c-warn" data-qerr hidden></p>`;
    const totals = () => { syncPromo(); box.querySelectorAll("[data-qamt]").forEach(inp => { const l = ls[+inp.dataset.qamt]; if(isPromoLine(l)) inp.value = l.amount; }); box.querySelectorAll("[data-qt]").forEach(d => d.textContent = money(d.dataset.qt === "tax" ? taxOn(tot("part")) : d.dataset.qt === "all" ? tot() + taxOn(tot("part")) : tot(d.dataset.qt))); };
    box.querySelectorAll("[data-qk]").forEach(b => b.onclick = () => { const l = ls[+b.dataset.qk]; if(isPromoLine(l)) return; l.kind = b.dataset.k; renderQuote(id); });
    box.querySelectorAll("[data-qname]").forEach(i => i.oninput = () => { ls[+i.dataset.qname].name = i.value; box.querySelector("[data-qsend]").disabled = false; });
    box.querySelectorAll("[data-qamt]").forEach(i => i.oninput = () => { ls[+i.dataset.qamt].amount = i.value === "" ? "" : Math.max(0, parseFloat(i.value) || 0); totals(); box.querySelector("[data-qsend]").disabled = false; });
    box.querySelectorAll("[data-qx]").forEach(b => b.onclick = () => { ls.splice(+b.dataset.qx, 1); renderQuote(id); });
    // One labor line: picking a tier replaces whichever tier is there.
    box.querySelectorAll("[data-qtier]").forEach(b => b.onclick = () => {
      const [k, name] = LABOR.find(x => x[0] === b.dataset.qtier), at = ls.findIndex(isLabor);
      if(at >= 0 && ls[at].name === name){ ls.splice(at, 1); }
      else if(at >= 0) ls[at] = { kind:"fee", name, amount:fee(k) };
      else { const d = ls.findIndex(l => l.kind === "discount"); ls.splice(d < 0 ? ls.length : d, 0, { kind:"fee", name, amount:fee(k) }); }
      renderQuote(id);
    });
    const ps = box.querySelector("[data-qpromo]");
    if(ps) ps.onchange = () => {
      const at = ls.findIndex(isPromoLine);
      if(at >= 0) ls.splice(at, 1);
      if(ps.value) ls.push({ kind:"discount", name:"Promo " + ps.value, amount:0 });
      renderQuote(id);
    };
    box.querySelectorAll("[data-qadd]").forEach(bt => bt.onclick = () => {
      const k = bt.dataset.qadd;
      if(k === "fee") { const d = ls.findIndex(l => l.kind === "discount"); ls.splice(d < 0 ? ls.length : d, 0, { kind:"fee", name:"", amount:"" }); }
      else if(k === "discount") ls.push({ kind:"discount", name:"", amount:"" });
      else ls.splice(ls.findIndex(l => l.kind !== "part") < 0 ? ls.length : ls.findIndex(l => l.kind !== "part"), 0, { kind:"part", name:"", amount:"" });
      renderQuote(id);
      const n = [...box.querySelectorAll("[data-qamt]")].find(x => x.value === ""); (n ? box.querySelector(`[data-qname="${n.dataset.qamt}"]`) : null)?.focus();
    });
    box.querySelector("[data-qsend]").onclick = async () => {
      const err = box.querySelector("[data-qerr]"); err.hidden = true;
      syncPromo();
      const keep = ls.filter(l => String(l.name).trim() || l.amount !== "").filter(l => !(isPromoLine(l) && !(Number(l.amount) > 0)));
      const bad = keep.findIndex(l => !String(l.name).trim() || l.amount === "");
      if(!keep.length || bad >= 0){ err.textContent = !keep.length ? "Add at least one line." : `Line ${ls.indexOf(keep[bad]) + 1} needs a name and an amount.`; err.hidden = false; return; }
      const clean = keep.map(l => ({ kind:l.kind, name:String(l.name).trim().slice(0, 80), amount:Math.round(Math.min(5000, Number(l.amount)) * 100) / 100 }));
      const feesIn = linesTotal(clean.filter(l => l.kind === "fee")), off = linesTotal(clean.filter(l => l.kind === "discount").map(l => ({ ...l, kind:"fee" })));
      if(off > feesIn){ err.textContent = `Discounts (${money(off)}) can't be more than the labor and fees (${money(feesIn)}). Parts are always at cost.`; err.hidden = false; return; }
      if(clean.length > 20){ err.textContent = "That's more than 20 lines. Combine a few."; err.hidden = false; return; }
      quoteDrafts[id] = clean.map(l => ({ ...l }));
      await upd(id, { lines:clean, quote:money(linesTotal(clean)), status:"quoted", decision:"" }, "Price sent to student");
    };
    const clr = box.querySelector("[data-qclear]");
    if(clr) clr.onclick = async () => {
      if(clr.dataset.confirm !== "1"){ clr.dataset.confirm = "1"; clr.textContent = "Tap again to withdraw"; return; }
      delete quoteDrafts[id];
      await upd(id, { lines:[], quote:"", decision:"", status: r.status === "quoted" ? "received" : r.status }, "Price withdrawn");
    };
  };
  openQuotes.forEach(id => renderQuote(id));
  document.querySelectorAll("[data-qopen]").forEach(b => b.onclick = () => { const id = b.dataset.qopen, row = document.getElementById("qrow-" + id); const open = row.hidden; row.hidden = !open; b.setAttribute("aria-expanded", String(open)); if(open){ openQuotes.add(id); renderQuote(id); } else openQuotes.delete(id); });
  document.querySelectorAll("[data-rpay]").forEach(b => b.onclick = () => { upd(b.dataset.rpay, { [b.dataset.stage === "deposit" ? "depositPaid" : "balancePaid"]:true }, b.dataset.stage === "deposit" ? "Down payment marked paid" : "Balance marked paid"); const r = byId[b.dataset.rpay]; if(r) closeBillsFor(r.number, b.dataset.stage, -1); });
  document.querySelectorAll("[data-invh]").forEach(b => b.onclick = () => openInvoice("repair", byId[b.dataset.invh]));
  document.querySelectorAll("[data-runpay]").forEach(b => b.onclick = () => upd(b.dataset.runpay, { [b.dataset.stage === "deposit" ? "depositPaid" : "balancePaid"]:false }, "Marked unpaid"));
  document.querySelectorAll("[data-rstatus]").forEach(s => s.onchange = () => {
    const r = byId[s.dataset.rstatus], m = repairMoney(r);
    const owes = s.value === "returned" && m.lines.length && ((!r.depositPaid && m.fees > 0) || (!r.balancePaid && m.items > 0));
    const noDown = s.value === "repairing" && m.lines.length && !r.depositPaid && m.fees > 0;
    if((owes || noDown) && s.dataset.warned !== s.value){ s.dataset.warned = s.value; s.value = r.status; toast(owes ? "There's still a balance. Mark it paid, or choose Returned again to hand it back anyway." : "The down payment isn't in yet. Choose On the bench again to start anyway."); return; }
    upd(s.dataset.rstatus, { status:s.value }, "Status updated");
  });
  armDelete("[data-rdel]", async b => { const r = byId[b.dataset.rdel]; await db.doc("repairs/" + b.dataset.rdel).delete(); if(r && r.tracked) db.doc("track/" + r.number).delete().catch(() => {}); }, "Repair request deleted");
}

/* ================= stock list ================= */
const STOCK_CATS = ["Laptop","Screen","Battery","Charging port","Keyboard","Case","Charger","Other part","Tool","Supply"];
let stockRows = [];
$("#st-cat").innerHTML = STOCK_CATS.map(c => `<option>${esc(c)}</option>`).join("");
$("#st-model").innerHTML += MODELS.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join("");
const syncStockForm = () => { $("#st-model-wrap").hidden = $("#st-cat").value !== "Laptop"; };
$("#st-cat").addEventListener("change", syncStockForm); syncStockForm();
function renderStock(snap){
  if(snap) stockRows = snap.docs.map(d => ({ id:d.id, ...d.data() }));
  setTimeout(renderKpis, 0);
  const f = $("#st-filter").value, q = $("#st-search").value.trim().toLowerCase();
  const isLow = r => (Number(r.qty)||0) <= (Number(r.low)||0);
  const list = stockRows.filter(r => (!f || (f === "low" ? isLow(r) : true)) && (!q || [r.name, r.fits, r.where, r.cat].join(" ").toLowerCase().includes(q)))
    .sort((a,b) => (isLow(b) - isLow(a)) || String(a.cat).localeCompare(String(b.cat)) || String(a.name).localeCompare(String(b.name)));
  const value = stockRows.reduce((s,r) => s + (Number(r.qty)||0) * (Number(r.cost)||0), 0);
  const lows = stockRows.filter(isLow).length;
  const laptops = stockRows.filter(r => r.cat === "Laptop").reduce((s,r) => s + (Number(r.qty)||0), 0);
  $("#stockSum").innerHTML = `<div><span class="meta">Items</span><b class="tnum">${stockRows.length}</b></div><div><span class="meta">Laptops on hand</span><b class="tnum">${laptops}</b></div><div><span class="meta">Low or out</span><b class="tnum ${lows ? "c-warn" : ""}">${lows}</b></div><div><span class="meta">Stock value</span><b class="tnum">${money(value)}</b></div>`;
  if(!list.length){ $("#stockBody").innerHTML = `<tr><td colspan="9" class="empty">${stockRows.length ? "Nothing matches that filter." : "Nothing on the list yet. Add your laptops, parts, and supplies above."}</td></tr>`; return; }
  $("#stockBody").innerHTML = list.map(r => { const id = esc(r.id); const low = isLow(r); return `<tr class="${low ? "low" : ""}">
    <td>${esc(r.name)}${r.model ? `<div class="sub">Store model: ${esc(model(r.model)?.short || r.model)}</div>` : ""}</td>
    <td>${esc(r.cat)}</td><td>${esc(r.fits || "")}</td>
    <td><span class="qty"><button class="del" type="button" data-qty="${id}" data-d="-1" aria-label="One less">−</button><b class="tnum">${Number(r.qty)||0}</b><button class="del" type="button" data-qty="${id}" data-d="1" aria-label="One more">+</button></span>${low ? `<div class="sub c-warn">${(Number(r.qty)||0) === 0 ? "Out" : "Low"}</div>` : ""}</td>
    <td class="tnum">${Number(r.low)||0}</td><td class="tnum">${r.cost ? money(r.cost) : "—"}</td><td class="tnum">${r.cost ? money((Number(r.qty)||0) * Number(r.cost)) : "—"}</td>
    <td>${esc(r.where || "")}</td>
    <td class="acts-cell"><div class="acts"><button class="del" type="button" data-sdel="${id}">Delete</button></div></td></tr>`; }).join("");
  labelRows($("#stockBody"));
  document.querySelectorAll("[data-qty]").forEach(b => b.onclick = async () => {
    const r = stockRows.find(x => x.id === b.dataset.qty); if(!r) return;
    const qty = Math.max(0, (Number(r.qty)||0) + Number(b.dataset.d));
    try { await db.doc("inventory/" + r.id).update({ qty, updatedAt:nowIso() }); } catch(e){ toast("Couldn't update that count"); }
  });
  armDelete("[data-sdel]", b => db.doc("inventory/" + b.dataset.sdel).delete(), "Removed from the stock list");
}
$("#st-filter").addEventListener("change", () => renderStock());
$("#st-search").addEventListener("input", () => renderStock());
$("#stockForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#stockErr"), name = $("#st-name").value.trim();
  if(!name){ err.textContent = "Give the item a name."; err.hidden = false; return; }
  err.hidden = true;
  const cat = $("#st-cat").value;
  const item = { name, cat, model: cat === "Laptop" ? $("#st-model").value : "", fits:$("#st-fits").value.trim(), qty:Math.max(0, parseInt($("#st-qty").value) || 0), low:Math.max(0, parseInt($("#st-low").value) || 0), cost:Math.max(0, parseFloat($("#st-cost").value) || 0), where:$("#st-where").value.trim(), updatedAt:nowIso() };
  const id = "i" + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  try { await db.doc("inventory/" + id).set(item); toast("Added to the stock list"); ["st-name","st-fits","st-cost","st-where"].forEach(k => $("#" + k).value = ""); $("#st-qty").value = 1; }
  catch(e2){ toast("Couldn't add that item"); }
});
$("#syncStock").addEventListener("click", async () => {
  const stock = {}; MODELS.forEach(m => { stock[m.id] = stockRows.filter(r => r.cat === "Laptop" && r.model === m.id).reduce((s,r) => s + (Number(r.qty)||0), 0); });
  try { await db.doc("settings").set({ ...settings, stock }); toast("Store stock updated: " + MODELS.map(m => `${m.short} ${stock[m.id]}`).join(", ")); } catch(e){ toast("Couldn't update store stock"); }
});

/* ================= messages (premade emails and texts) ================= */
const ORDER_TPL = { received:"Order received", date:"Date or time changed", pay:"Payment reminder", today:"Delivery today", delivered:"Delivered, thank you", cancelled:"Order cancelled" };
const REPAIR_TPL = { received:"Request received", pickup:"Pickup reminder", missed:"Couldn't get it", ordered:"Part ordered", stock:"Part out of stock", quote:"Price ready", deposit:"Down payment due", started:"Repair started", ready:"Ready, balance due", returned:"Returned" };
const siteUrl = () => (settings.siteUrl || DEFAULTS.siteUrl).replace(/[#?].*$/, "");
const trackUrl = code => siteUrl() + "?track=" + encodeURIComponent(code) + "#track";
function composeMsg(kind, r, t){
  const first = String(r.name || "there").split(" ")[0];
  const sign = `\n\nThanks,\nParadosis, a Faros Technologies Inc. company${contactLine() ? "\n" + contactLine() : ""}`;
  const track = `\n\nTrack it any time: ${trackUrl(r.number)}\nTracking code: ${r.number}`;
  if(kind === "order"){
    const items = (r.items || []).map(i => i.model + (itemAddons(i).length ? " + " + itemAddons(i).join(", ") : "")).join("; ");
    const when = fmtDate(parseYmd(r.date));
    const payLine = r.paid ? "Paid. Thank you." : r.pay === "online" ? `Due online: ${money(r.total)}. Pay from your order on our site.` : `Due at hand-off: ${money(r.total)} in cash.`;
    const M = {
      received:[`Paradosis order ${r.number} received`, `Hi ${first},\n\nThanks for your order. Here are the details:\n\nLaptop: ${items}\nDelivery: ${whereText(r)}\nTarget date: ${when}\nTotal: ${money(r.total)}\nPayment: ${payLine}`],
      date:[`New delivery date for order ${r.number}`, `Hi ${first},\n\nYour delivery moved to ${when}${r.slot ? ", " + r.slot : ""}.\nDelivery: ${whereText(r)}\n\nReply if that time doesn't work and we'll find another.`],
      pay:[`Payment reminder for order ${r.number}`, `Hi ${first},\n\nYour order is almost ready. ${payLine}\n\nPut ${r.number} in the payment note so we can match it.`],
      today:[`Your Paradosis laptop arrives today`, `Hi ${first},\n\nYour ${items} is coming today.\nDelivery: ${whereText(r)}${r.slot ? "\nTime: " + r.slot : ""}\nPayment: ${payLine}`],
      delivered:[`Enjoy your laptop`, `Hi ${first},\n\nYour order ${r.number} is delivered. Hardware defects in the first 30 days are fixed free, and we repair game consoles, phones, tablets, and laptops any time.`],
      cancelled:[`Order ${r.number} cancelled`, `Hi ${first},\n\nYour order ${r.number} is cancelled. Nothing was charged${r.paid ? ", and we'll refund your payment" : ""}. You can place a new order any time.`]
    };
    const [subject, body] = M[t] || M.received;
    return { subject, body: body + (t === "delivered" || t === "cancelled" ? "" : track) + sign };
  }
  const where = r.drop === "mail" ? "Mail it to us" : r.drop === "locker" ? handoffText(r) : "The Commons, " + r.slot;
  const backWhere = r.drop === "mail" ? "We'll mail it back" : r.drop === "locker" && r.returnTo !== "commons" ? `We'll put it back in locker ${r.locker}` : "The Commons" + (r.slot ? ", " + r.slot : "");
  const howIn = r.access === "open" ? "Leave your locker unlocked for that window, with it in a bag that has your name and code on it." : r.access === "combo" ? "Text us your combo before then (we don't save it), or tell us in person." : "Meet us at your locker then.";
  const M = {
    received:[`Repair request ${r.number} received`, `Hi ${first},\n\nWe got your repair request for your ${r.model} (${r.issue}).\nHand-off: ${where}\n\nWe'll look at it and send a price before doing any work.`],
    quote:[`Price ready for repair ${r.number}`, `Hi ${first},\n\nHere's the price for your ${r.model} repair (${r.issue}):\n${asLines(r.lines).length ? asLines(r.lines).map(l => `- ${KIND[l.kind]}: ${l.name}, ${l.kind === "discount" ? "−" : ""}${money(l.amount)}`).join("\n") + "\nTotal: " + quoteLabel(r) : (r.quote || "Posted on our site")}\n\nApprove or decline on the Track page, or reply to this message. Nothing is fixed until you approve.`],
    deposit:[`Down payment for repair ${r.number}`, `Hi ${first},\n\nThanks for approving the price. Before we start, the fees are due as a down payment: ${money(repairMoney(r).fees)}.\nPay on the Track page (card, Apple Pay, Google Pay, and more), or in cash at the Commons.\n\nThe rest (${money(repairMoney(r).balance)}, the parts plus Indiana sales tax) is due when it's fixed.`],
    started:[`Repair ${r.number} started`, `Hi ${first},\n\nYou approved the price, so we've started on your ${r.model}. Most repairs take 1 to 5 school days.`],
    ready:[`Your ${r.model} is ready`, `Hi ${first},\n\nYour ${r.model} is fixed.${repairMoney(r).lines.length ? `\nBalance due: ${money(r.balancePaid ? 0 : repairMoney(r).balance)}` : quoteLabel(r) ? "\nTotal: " + quoteLabel(r) : ""}\nHand-back: ${backWhere}\n\nPay the balance on the Track page or in cash at pickup. Per the repair agreement, we hold the device until it's paid.`],
    stock:[`A part for repair ${r.number} is out of stock`, `Hi ${first},\n\n${outOfStockText(r)}\n\nReply with the one you want, or tell us to wait for the one you picked. We'll update your price before any work starts.`],
    ordered:[`Your ${r.model} part is on the way`, `Hi ${first},\n\nWe ordered the part for your ${r.model}${r.partOrder && r.partOrder.eta ? ` and it should arrive about ${dayAbs(r.partOrder.eta)}` : ""}. We'll start as soon as it's here, and the Track page shows the date:\n${trackUrl(r.number)}`],
    pickup:[`We'll grab your ${r.model} ${r.pickDay ? dayWord(r.pickDay).toLowerCase() : "soon"}`, `Hi ${first},\n\nReminder: we're picking up your ${r.model} from locker ${r.locker}${r.hall ? " (" + r.hall + ")" : ""} ${r.pickDay ? dayWord(r.pickDay).toLowerCase() + " at " + r.pickSlot : "soon"}.\n${howIn}\nPut it in a bag or case with ${r.number} on it.`],
    missed:[`We missed your ${r.model}`, `Hi ${first},\n\nWe stopped by ${r.drop === "locker" ? "locker " + r.locker : "the Commons"} but couldn't get your ${r.model}. No problem. Reply with a time that works:\n${settings.slots.map(s => "- " + s).join("\n")}\n\nOr meet us in the Commons at one of those times.`],
    returned:[`Repair ${r.number} complete`, `Hi ${first},\n\nYour ${r.model} is ${r.drop === "locker" && r.returnTo !== "commons" ? `back in locker ${r.locker}` : "back with you"}. If anything acts up in the next 30 days, tell us and we'll check it again.\n\nHow did we do? It takes 10 seconds and helps us get better: ${trackUrl(r.number)}`]
  };
  const [subject, body] = M[t] || M.received;
  return { subject, body: body + (t === "returned" ? "" : track) + sign };
}
/* For the out-of-stock message: what they picked, and what we can get instead */
function outOfStockText(r){
  const outs = partChoices(r).filter(p => r.partsOut && r.partsOut[p.slug]);
  if(!outs.length) return "One of the parts you picked is out of stock right now.";
  return outs.map(p => {
    const qs = partQuestions(r.device, p.issue, { ...(p.choice || {}), grade:"aftermarket" }, r.brand || "");
    const picked = p.words ? `the ${p.words.toLowerCase().replace(/oled/g, "OLED").replace(/lcd/g, "LCD")} ${PART_NAME[PART[p.issue]].toLowerCase()}` : `the ${PART_NAME[PART[p.issue]].toLowerCase()}`;
    const alts = qs.filter(q => q.key === "grade" || q.key === "kind").flatMap(q => q.opts.filter(o => !o.out && !["recommend", "unsure"].includes(o[0]) && o[0] !== (p.choice || {})[q.key]).map(o => `- ${o[1]}: ${o[2]}`));
    return `For your ${p.issue.toLowerCase()}, ${picked} you picked is out of stock.${alts.length ? ` Here's what we can get instead:\n${alts.join("\n")}` : " We can order it, which can add a few days."}`;
  }).join("\n\n");
}
let msgCtx = null;
function suggestTpl(kind, r){
  if(kind === "order") return r.status === "cancelled" ? "cancelled" : r.status === "delivered" ? "delivered" : r.rescheduled ? "date" : (!r.paid && r.pay === "online" && r.status === "prep") ? "pay" : "received";
  if(r.partsOut && Object.keys(r.partsOut).length) return "stock";
  if(r.status === "approved" && repairDue(r)) return "deposit";
  if(r.status === "received" && r.drop === "locker" && !r.gotAt) return "pickup";
  return { quoted:"quote", approved:"started", repairing:"started", ready:"ready", returned:"returned" }[r.status] || "received";
}
function fillMsg(){
  if(!msgCtx) return;
  const { kind, r } = msgCtx, t = $("#msgTpl").value, m = composeMsg(kind, r, t);
  $("#msgSubject").value = m.subject; $("#msgBody").value = m.body; linkMsg();
}
function linkMsg(){
  const to = String(msgCtx?.r?.contact || "").trim(), isEmail = /@/.test(to), digits = to.replace(/[^0-9+]/g, "");
  const sub = $("#msgSubject").value, body = $("#msgBody").value;
  $("#msgEmail").hidden = !isEmail; $("#msgSms").hidden = isEmail || digits.length < 7;
  $("#msgEmail").href = "mailto:" + encodeURIComponent(to) + "?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
  $("#msgSms").href = "sms:" + digits + "?&body=" + encodeURIComponent(sub + "\n\n" + body);
}
function openMsg(kind, r, tpl){
  if(!r) return;
  msgCtx = { kind, r };
  const T = kind === "order" ? ORDER_TPL : REPAIR_TPL;
  $("#msgTpl").innerHTML = Object.entries(T).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("");
  $("#msgTpl").value = tpl && T[tpl] ? tpl : suggestTpl(kind, r);
  $("#msgTo").innerHTML = `To <span class="contact-line">${esc(r.contact || "no contact given")}</span> · ${esc(r.name || "")} · <span class="tnum">${esc(r.number)}</span>`;
  fillMsg();
  $("#msgDrawer").classList.add("on"); $("#scrim").classList.add("on"); $("#msgDrawer").setAttribute("aria-hidden","false"); $("#closeMsg").focus();
}
function closeMsg(){ $("#msgDrawer").classList.remove("on"); $("#msgDrawer").setAttribute("aria-hidden","true"); if(!$("#drawer").classList.contains("on")) $("#scrim").classList.remove("on"); }
$("#msgTpl").addEventListener("change", fillMsg);
["msgSubject","msgBody"].forEach(id => $("#" + id).addEventListener("input", linkMsg));
$("#closeMsg").onclick = closeMsg;
$("#scrim").addEventListener("click", closeMsg);
document.addEventListener("keydown", e => { if(e.key === "Escape") closeMsg(); });
$("#msgCopy").onclick = async () => {
  const txt = $("#msgSubject").value + "\n\n" + $("#msgBody").value;
  try { await navigator.clipboard.writeText(txt); toast("Message copied"); } catch(e){ $("#msgBody").select(); toast("Selected. Press Ctrl+C to copy"); }
};

document.addEventListener("click", async e => {
  const b = e.target.closest("[data-plno]"); if(!b) return;
  if(b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "Tap again"; return; }
  try { await db.doc("planreq/" + b.dataset.plno).update({ status:"declined" }); toast("Plan request declined"); } catch(er){ toast("Couldn't save that"); }
});
/* ================= card invoice (staff) ================= */
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
const invLink = r => /^https:\/\/invoice\.stripe\.com\//.test(String((r && r.invoiceUrl) || "")) ? r.invoiceUrl : "";
const canInvoiceOrder = o => !!STRIPE_CFG().endpoint && o.tracked !== false && !o.paid && (planRows(o.plan) ? !!planNext(o.plan) : ["new","prep"].includes(o.status) && Number(o.total) > 0);
let invCtx = null, invWhen = "now";
const staffAuth = async () => ({ Authorization: "Bearer " + await fb.auth.currentUser.getIdToken() });
const staffPost = async (path, body) => stripeApi(path, { method:"POST", headers:{ "Content-Type":"application/json", ...(await staffAuth()) }, body:JSON.stringify(body) });
const keepBill = (code, b) => { if(b && b.id){ bills[code] = { ...(bills[code] || {}), [b.id]: { ...((bills[code] || {})[b.id] || {}), ...b } }; } };
/* A ticket's latest invoice, as a small badge in the staff tables. Opens the invoice drawer. */
function billMiniHTML(r){
  const list = billList(bills[r.number]); if(!list.length) return "";
  const b = list.find(x => BILL_LIVE.includes(x.status)) || list[0];
  return `<button type="button" class="qinv" data-invh="${esc(r.id)}" title="Invoices for ${esc(r.number)}">${billTag(b)}<span>${esc(billWhen(b) || billWhat(b))}</span>${list.length > 1 ? `<small>+${list.length - 1}</small>` : ""}</button>`;
}
/* Staff took a payment another way: cancel the invoice that's still out for it, so nobody pays twice. */
async function closeBillsFor(code, stage, idx){
  if(!code || !STRIPE_CFG().endpoint || !billSlot(billList(bills[code]), stage, idx)) return;
  try { const j = await staffPost("/invoice/close", { code, stage, idx }); (j.closed || []).forEach(b => keepBill(code, b)); if(j.closed && j.closed.length) toast(`Also cancelled the invoice that was out for it`); }
  catch(e){ toast("Marked paid, but the invoice is still out. Cancel it in Invoices."); }
}
const planOpenRows = r => (planRows(r.plan) || []).filter(x => !x.paid && !billSlot(billList(bills[r.number]), "plan", x.i));
function openInvoice(kind, r, opt){
  if(!r) return; opt = opt || {};
  const planMode = opt.mode === "plan" && !!planRows(r.plan);
  const d = kind === "repair" ? repairDue(r) : planDue(r);
  const canMake = planMode ? planOpenRows(r).length > 0 : kind === "repair" ? !!d : canInvoiceOrder(r);
  const amount = planMode ? r2(planOpenRows(r).reduce((t, x) => t + x.amount, 0)) : d ? d.amount : Number(r.total) || 0;
  invCtx = { kind, r, stage: d ? d.stage : "order", idx: d && d.stage === "plan" ? d.idx : -1, planMode, canMake, amount, date: d && d.date };
  const what = kind === "repair" ? "Repair" : "Laptop order";
  $("#invTitle").textContent = planMode ? "Plan invoices" : canMake ? "Card invoice" : "Invoices";
  const head = planMode ? `${what} · ${planOpenRows(r).length} plan payment${planOpenRows(r).length === 1 ? "" : "s"} without an invoice` : !canMake ? `${what} · nothing due right now` : d && d.stage === "plan" ? `${what} · ${d.label}` : kind === "repair" ? (d.stage === "deposit" ? "Repair down payment" : "Repair balance") : "Laptop order";
  $("#invSum").innerHTML = `<div><span class="meta">${esc(head)}</span><b class="tnum">${esc(r.number)}</b><small>${esc(r.name || "")}${kind === "order" && r.pay === "cash" ? " · chose cash" : ""}</small></div>${canMake ? `<b class="inv-amt tnum">${money(amount)}</b>` : ""}`;
  $("#invMake").hidden = !canMake; $("#invPlanBox").hidden = !planMode; $("#invWhenBox").hidden = planMode;
  const email = isEmail(r.contact) ? String(r.contact).trim() : "";
  $("#invEmail").value = email; $("#invName").value = r.name || ""; $("#invMemo").value = "";
  $("#invEmailNote").textContent = email ? "From their order. Change it if they want it sent somewhere else." : r.contact ? `They gave ${r.contact}. Type an email to send it, or leave it blank and text them the link.` : "Type an email to send it, or leave it blank and copy the link.";
  const tmr = ymd(addDays(new Date(), 1));
  $("#invOn").min = tmr; $("#invOn").max = ymd(addDays(new Date(), 180)); $("#invOn").value = d && d.stage === "plan" && d.date > tmr ? ymd(addDays(parseYmd(d.date), -3)) < tmr ? tmr : ymd(addDays(parseYmd(d.date), -3)) : tmr;
  $("#invDue").value = "3"; $("#invDueBox").hidden = !!(d && d.stage === "plan" && d.date);
  $("#invDueNote").textContent = d && d.stage === "plan" && d.date ? `Due on the plan date, ${fmtDate(parseYmd(d.date))}.` : "";
  setInvWhen("now");
  $("#invErr").hidden = true; $("#invOut").hidden = true; $("#invCancel").textContent = canMake ? "Cancel" : "Close";
  $("#invGo").disabled = false; $("#invGo").hidden = !canMake; $("#invSend").checked = true; syncInvSend();
  if(canMake && !planMode && invLink(r) && !billList(bills[r.number]).length) showInvOut(r.invoiceUrl, "An invoice was already made for this. Creating another one makes a new link.");
  renderInvPlan(); renderInvHist();
  $("#invDrawer").classList.add("on"); $("#scrim").classList.add("on"); $("#invDrawer").setAttribute("aria-hidden", "false"); if(canMake) setTimeout(() => $("#invEmail").focus(), 60);
}
function setInvWhen(w){
  invWhen = w;
  document.querySelectorAll("[data-invwhen]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.invwhen === w)));
  $("#invOnBox").hidden = w !== "later";
  syncInvSend();
}
document.querySelectorAll("[data-invwhen]").forEach(b => b.onclick = () => setInvWhen(b.dataset.invwhen));
function syncInvSend(){
  const ok = isEmail($("#invEmail").value); $("#invSend").disabled = !ok; if(!ok) $("#invSend").checked = false;
  const plan = invCtx && invCtx.planMode, later = invWhen === "later" && !plan;
  $("#invSendRow").hidden = plan || later;
  $("#invGo").textContent = plan ? `Schedule ${invCtx ? planOpenRows(invCtx.r).length : ""} invoice${invCtx && planOpenRows(invCtx.r).length === 1 ? "" : "s"}` : later ? "Schedule invoice" : ok && $("#invSend").checked ? "Create and email invoice" : "Create payment link";
  $("#invWhenNote").textContent = later ? (ok ? "Stripe emails it that morning at 8 AM, then sends its usual reminders." : "No email, so it shows up on their Track page that morning with a Pay button.") : "";
}
/* Plan mode: preview when each invoice will go out */
function renderInvPlan(){
  const box = $("#invPlanList"); if(!box || !invCtx || !invCtx.planMode) return;
  const r = invCtx.r, lead = +$("#invLead").value, today = ymd(new Date()), bl = billList(bills[r.number]);
  box.innerHTML = (planRows(r.plan) || []).filter(x => !x.paid).map(x => { const b = billSlot(bl, "plan", x.i);
    const send = x.date ? (ymd(addDays(parseYmd(x.date), -lead)) <= today ? "right away" : shortDay(addDays(parseYmd(x.date), -lead))) : "right away";
    return `<li class="${b ? "has" : ""}"><span class="tnum">${x.i + 1}</span><span>${x.date ? `Due ${esc(fmtDate(parseYmd(x.date)))}` : "No date"}<small>${b ? `Already has one: ${esc((BILL_TAG[b.status] || [b.status])[0].toLowerCase())}` : `Emails ${esc(send)}`}</small></span><b class="tnum">${money(x.amount)}</b></li>`; }).join("");
  syncInvSend();
}
$("#invLead").addEventListener("change", renderInvPlan);
/* Every invoice for this ticket, with what you can do to each */
function renderInvHist(){
  const box = $("#invHist"); if(!box || !invCtx) return;
  const code = invCtx.r.number, list = billList(bills[code]);
  box.innerHTML = `<div class="ih-head"><span class="meta">Invoices for ${esc(code)}</span><button class="linkbtn" type="button" data-ihsync>Refresh from Stripe</button></div>
    ${list.length ? `<ol class="ih-list">${list.map(b => { const url = safeUrl(b.url), pdf = safeUrl(b.pdf), live = BILL_LIVE.includes(b.status), sent = ["open","overdue"].includes(b.status);
      return `<li class="ih-${esc(b.status)}"><div class="ih-top"><span class="ih-what"><b>${esc(billWhat(b))}</b><small>${[b.number, billWhen(b), b.remindedAt ? "reminded " + shortDay(new Date(b.remindedAt)) : ""].filter(Boolean).map(esc).join(" · ")}</small></span><b class="tnum">${money(b.amount)}</b>${billTag(b)}</div>
        ${b.error ? `<p class="err">${esc(b.error)}</p>` : ""}
        <div class="ih-acts btn-row">${b.status === "failed" && b.auto ? `<button class="btn btn-bone btn-sm" type="button" data-ia="retry" data-id="${esc(b.id)}">Try the card again</button>` : ""}${url ? `<a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${b.status === "paid" ? "Receipt" : "Open"} ↗</a>` : ""}${pdf ? `<a class="btn btn-ghost btn-sm" href="${esc(pdf)}" target="_blank" rel="noopener">PDF</a>` : ""}${url && live ? `<button class="btn btn-ghost btn-sm" type="button" data-ihcopy="${esc(url)}">Copy link</button>` : ""}${sent ? `<button class="btn btn-ghost btn-sm" type="button" data-ia="remind" data-id="${esc(b.id)}">Email again</button>` : ""}${b.status === "scheduled" || b.status === "draft" ? `<button class="btn btn-bone btn-sm" type="button" data-ia="send-now" data-id="${esc(b.id)}">Send now</button>` : ""}${live ? `<button class="btn btn-ghost btn-sm ih-x" type="button" data-ia="close" data-id="${esc(b.id)}">${sent ? "Void" : "Cancel"}</button>` : ""}</div></li>`; }).join("")}</ol>`
    : `<p class="note">No Stripe invoices for this yet.</p>`}`;
  box.querySelectorAll("[data-ihcopy]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.ihcopy); toast("Link copied"); } catch(e){ toast("Couldn't copy. Open it and copy from there."); } });
  box.querySelectorAll("[data-ia]").forEach(b => b.onclick = async () => {
    const act = b.dataset.ia;
    if(act === "close" && b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "Tap again"; return; }
    b.disabled = true; const was = b.textContent; b.textContent = "…";
    try { const j = await staffPost("/invoice/action", { id:b.dataset.id, action:act }); keepBill(code, j); renderInvHist(); renderInvPlan();
      toast(act === "retry" ? (j.status === "paid" ? "Charged" : "Still declined") : act === "remind" ? "Invoice emailed again" : act === "send-now" ? "Invoice sent" : j.status === "void" ? "Invoice voided" : "Invoice cancelled"); }
    catch(e){ b.disabled = false; b.textContent = was; toast(e.message || "Stripe didn't take that"); }
  });
  const sy = box.querySelector("[data-ihsync]");
  sy.onclick = async () => { sy.disabled = true; sy.textContent = "Checking Stripe…";
    try { const j = await stripeApi("/invoices?code=" + encodeURIComponent(code), { headers: await staffAuth() }); (j.invoices || []).forEach(b => keepBill(code, b)); renderInvHist(); renderInvPlan(); toast(`${(j.invoices || []).length} invoice${(j.invoices || []).length === 1 ? "" : "s"} in Stripe`); }
    catch(e){ sy.disabled = false; sy.textContent = "Refresh from Stripe"; toast(e.message || "Couldn't reach Stripe"); } };
}
function showInvOut(url, note){ $("#invLinkRow").hidden = !url; $("#invOpen").hidden = !url; if(url){ $("#invUrl").value = url; $("#invOpen").href = url; } $("#invOutNote").textContent = note; $("#invOut").hidden = false; }
function closeInv(){ $("#invDrawer").classList.remove("on"); $("#invDrawer").setAttribute("aria-hidden", "true"); if(!$("#drawer").classList.contains("on") && !$("#msgDrawer").classList.contains("on")) $("#scrim").classList.remove("on"); }
$("#invEmail").addEventListener("input", () => { const was = $("#invSend").disabled; syncInvSend(); if(was && !$("#invSend").disabled) { $("#invSend").checked = true; syncInvSend(); } });
$("#invSend").addEventListener("change", syncInvSend);
$("#closeInv").onclick = closeInv; $("#invCancel").onclick = closeInv;
$("#scrim").addEventListener("click", closeInv);
document.addEventListener("keydown", e => { if(e.key === "Escape") closeInv(); });
$("#invCopy").onclick = async () => { try { await navigator.clipboard.writeText($("#invUrl").value); toast("Link copied"); } catch(e){ $("#invUrl").select(); toast("Selected. Press Ctrl+C to copy"); } };
$("#invForm").onsubmit = async e => {
  e.preventDefault(); if(!invCtx || !invCtx.canMake) return;
  const { kind, r, stage, planMode } = invCtx, email = $("#invEmail").value.trim(), err = $("#invErr");
  if(email && !isEmail(email)){ err.textContent = "That email doesn't look right."; err.hidden = false; return; }
  const later = invWhen === "later" && !planMode, on = $("#invOn").value;
  if(later && !(on >= $("#invOn").min)){ err.textContent = "Pick a send date from tomorrow on."; err.hidden = false; return; }
  err.hidden = true; const go = $("#invGo"); go.disabled = true; go.textContent = planMode ? "Scheduling…" : "Creating…";
  const memo = $("#invMemo").value.trim(), name = $("#invName").value.trim(), col = kind === "repair" ? "repairs/" : "orders/";
  const log = text => kind === "repair" ? { log: asLog(r.log).concat([{ at:nowIso(), text:text.slice(0, 300) }]).slice(-50) } : {};
  try {
    if(planMode){
      const j = await staffPost("/invoice/plan", { code:r.number, email, name, memo, lead:+$("#invLead").value });
      (j.made || []).forEach(b => keepBill(r.number, b));
      const now = (j.made || []).filter(b => b.status === "open").length, sch = (j.made || []).length - now;
      showInvOut("", (j.made || []).length ? `${[now ? `${now} sent now` : "", sch ? `${sch} scheduled` : ""].filter(Boolean).join(", ")}. ${email ? `Stripe emails each one to ${email} on its date at 8 AM.` : "Each one shows up on their Track page on its date."}` : "Every unpaid payment already has an invoice.");
      db.doc(col + r.id).update(log(`Plan invoices: ${now} sent, ${sch} scheduled${email ? " to " + email : ""}`)).catch(() => {});
      toast((j.made || []).length ? "Plan invoices set up" : "Nothing new to schedule");
    } else {
      const j = await staffPost("/invoice", { code:r.number, stage, idx: stage === "plan" ? invCtx.idx : undefined, email, name, memo, send:$("#invSend").checked,
        sendOn: later ? on : undefined, dueDays: $("#invDueBox").hidden ? undefined : +$("#invDue").value });
      keepBill(r.number, j);
      if(j.status === "scheduled"){
        showInvOut("", `Scheduled for ${money(j.amount)}. ${email ? `Stripe emails it to ${email}` : "It shows up on their Track page"} ${fmtDate(new Date(j.sendAt))} at 8 AM.`);
        db.doc(col + r.id).update(log(`Stripe invoice scheduled for ${fmtDate(new Date(j.sendAt))}${email ? " to " + email : ""}, ${money(j.amount)}`)).catch(() => {});
        toast("Invoice scheduled");
      } else {
        try { await navigator.clipboard.writeText(j.url); } catch(e2){}
        showInvOut(j.url, j.emailed ? `Stripe emailed it to ${email} for ${money(j.amount)}. The link is copied too.` : `Made for ${money(j.amount)}. Text or send them this link (it's copied).`);
        db.doc(col + r.id).update({ invoiceUrl: j.url, ...log(`Stripe invoice ${j.emailed ? "emailed to " + email : "link made"} for ${money(j.amount)}: ${j.url}`) }).catch(() => {});
        toast(j.emailed ? "Invoice emailed" : "Payment link ready");
      }
    }
    go.hidden = true; $("#invCancel").textContent = "Done"; renderInvHist(); renderInvPlan();
  } catch(e2){ err.textContent = e2.message || "Couldn't create the invoice."; err.hidden = false; go.disabled = false; syncInvSend(); }
};

/* ================= track page ================= */
const ORDER_STEPS = [["new","Received"],["prep","Being prepared"],["delivered","Delivered"]];
const REPAIR_STEPS = [["received","Received"],["quoted","Price ready"],["approved","Approved"],["repairing","On the bench"],["ready","Ready"],["returned","Returned"]];
const NEXT = {
  order:{ new:"We're getting your laptop reset and tested. We'll message you when it's prepared.", prep:"Your laptop is prepared and scheduled for your target date.", delivered:"Delivered. Hardware defects in the first 30 days are fixed free.", cancelled:"This order was cancelled. Nothing more will happen with it." },
  repair:{ received:"We'll look at it and post a price here before doing any work.", quoted:"Your price is ready. Approve it to start the repair, or decline to get it back as is. When you approve, the fees are due as a down payment.", approved:"You approved the price. Once the down payment is in, we start.", repairing:"It's on the bench now. Most repairs take 1 to 5 school days.", ready:"It's fixed. Pay the balance and we'll hand it back.", returned:"It's back with you. Tell us if anything acts up in the next 30 days.", declined:"You declined the price. We'll return it as is." }
};
function progressHTML(steps, status){
  const idx = Math.max(0, steps.findIndex(([k]) => k === status));
  const pct = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 100;
  return `<div class="prog" style="--n:${steps.length};--p:${pct}%" role="img" aria-label="Step ${idx + 1} of ${steps.length}: ${esc(steps[idx][1])}">
    <div class="prog-track"><div class="prog-fill"></div></div>
    <ol class="prog-steps">${steps.map(([k, l], i) => `<li class="${i < idx ? "done" : i === idx ? "now" : ""}"><span class="pdot">${i < idx ? "✓" : i + 1}</span><span class="plab">${esc(l)}</span></li>`).join("")}</ol>
  </div>`;
}
const fmtStamp = iso => new Date(iso).toLocaleString(undefined, { month:"short", day:"numeric", hour:"numeric", minute:"2-digit" });
function daysUntil(ymdStr){ const d = parseYmd(ymdStr), t = new Date(); t.setHours(0,0,0,0); return Math.round((d - t) / 864e5); }
let trackUnsub = null, trackShown = "", trackKey = "", trackPct = null, trackWantsPay = false;
const statusName = t => (t.kind === "repair" ? (isHeld(t) ? "Held until the balance is paid" : REPAIR_STATUS[t.status]?.[0]) : ORDER_STATUS[t.status]?.[0]) || t.status;
const orderDue = t => !!t && t.kind === "order" && !t.paid && (planRows(t.plan) ? !!planNext(t.plan) && t.status !== "cancelled" : t.pay === "online" && ["new","prep"].includes(t.status) && Number(t.total) > 0 && !myPaid({ number: trackShown }));
function refreshTrackDecide(){
  const r = window.__myRepair;
  const box = $("#trDecide");
  if(box){ const tr = trackRepair(); box.innerHTML = canDecide(tr) ? decideHTML(tr) : ""; wireDecide(box, tr); }
  const pb = $("#trPayBox");
  if(pb){
    const pr = trackRepair(), due = pr ? repairDue(pr) : null, ob = due && billSlot(curBills(), due.stage, due.idx), obOpen = ob && ["open","overdue"].includes(ob.status) && safeUrl(ob.url);
    const key = due ? due.stage + (due.idx ?? "") + due.amount + (obOpen ? ob.id + ob.status : "") : "";
    if(pb.dataset.key === key) return; pb.dataset.key = key;
    if(!due){ pb.innerHTML = ""; return; }
    if(obOpen){ pb.innerHTML = invPayHTML(ob); return; }
    pb.innerHTML = payChooserHTML(`Pay ${money(due.amount)} ${due.stage === "plan" ? `· payment ${due.idx + 1} of ${due.n}` : due.stage === "deposit" ? "down payment" : "balance"}`, `<p class="note">Prefer cash? Pay in person at the Commons at lunch and we'll mark it paid.</p>`);
    wirePayChooser(pb, { kind:"repair", stage:due.stage, number:pr.number, total:due.amount, method:"", pay:"online", saved:true, contact:(window.__myRepair && window.__myRepair.number === pr.number && window.__myRepair.contact) || "" });
    if(trackWantsPay){ trackWantsPay = false; setTimeout(() => pb.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"start" }), 80); }
  }
}
function renderTrack(code, t, press){
  const el = $("#trackResult"); const P = press ? " press" : "";
  if(!t){ el.innerHTML = `<div class="tr-empty"><svg class="tr-icon" aria-hidden="true"><use href="#i-aperture"/></svg><p class="err">We couldn't find ${esc(code)}.</p><p class="note">Check the letters and numbers, or look at your confirmation message.</p></div>`; return; }
  const head = (kind, title, stamps) => `<div class="tr-head"><div><p class="meta">${kind}</p><p class="tr-code tnum">${esc(code)} <button class="linkbtn" type="button" id="copyCode">Copy</button> <button class="linkbtn" type="button" id="copyLink">Copy link</button></p></div><span class="stamps">${stamps}</span></div><h3 class="track-h">${title}</h3>`;
  if(t.kind === "order"){
    const cancelled = t.status === "cancelled", dd = t.date ? daysUntil(t.date) : null;
    const when = t.date ? `${esc(fmtDate(parseYmd(t.date)))}${t.slot ? ", " + esc(t.slot) : ""}` : "Not set yet";
    const soon = dd === null || t.status === "delivered" || cancelled ? "" : dd > 1 ? `in ${dd} days` : dd === 1 ? "tomorrow" : dd === 0 ? "today" : "date passed, we'll update it";
    el.innerHTML = head("Laptop order", esc((t.items || []).join(", ")), `${slot(orderStamp(t, "lg" + P), "Order")}${cancelled ? "" : slot(payStamp(t, P ? "press late" : ""), "Payment")}`)
      + (cancelled ? "" : progressHTML(ORDER_STEPS, t.status))
      + `<p class="tr-next">${esc(NEXT.order[t.status] || "")}</p>
      <div class="tr-cells">
        <div><span class="meta">${t.rescheduled ? "New target" : "Target"}</span><b>${when}</b>${soon ? `<small>${esc(soon)}</small>` : ""}</div>
        <div><span class="meta">Delivery</span><b>${esc(METHODS[t.method]?.name || "—")}</b></div>
        ${planCellHTML(t)}
        <div><span class="meta">Total</span><b class="tnum">${money(t.total)}</b><small>${t.paid ? "Paid" : planRows(t.plan) ? "On a payment plan" : t.pay === "online" ? "Due online" : "Cash at hand-off"}</small></div>
        <div><span class="meta">Last update</span><b>${esc(fmtStamp(t.updatedAt))}</b></div>
      </div>
      ${planRows(t.plan) ? `<div class="tr-pay"><p class="meta">Payments</p>${planSchedHTML(t.plan, !cancelled)}</div>` : ""}
      ${orderDue(t) ? `<div class="tr-pay"><p class="meta">${planRows(t.plan) ? "Make a payment" : "Payment"}</p><div id="trOrderPay"></div>${planRows(t.plan) ? `<div id="trAutopay"></div>` : ""}</div>` : ""}
      ${trackBillsHTML()}
      ${!cancelled ? `<div id="trPlan"></div>` : ""}
      ${t.status === "delivered" ? `<div id="trRate"></div>` : ""}`;
    const op = $("#trOrderPay");
    const pd0 = op && planDue(t), ob = op && billSlot(curBills(), pd0 ? "plan" : "order", pd0 ? pd0.idx : -1);
    if(op && ob && ["open","overdue"].includes(ob.status) && safeUrl(ob.url)){ op.innerHTML = invPayHTML(ob); }
    else if(op){
      const pd = planDue(t), amt = pd ? pd.amount : Number(t.total) || 0;
      op.innerHTML = payChooserHTML(pd ? `Pay ${money(amt)} · payment ${pd.idx + 1} of ${pd.n}` : `Pay ${money(t.total)}${t.method === "mail" ? " so we can ship it" : ""}`, t.method === "mail" && !pd ? "" : `<p class="note">Prefer cash? Pay when we hand it to you and we'll mark it paid.</p>`);
      wirePayChooser(op, { kind:"order", stage: pd ? "plan" : "", number:code, total:amt, method:t.method, pay:"online", saved:true, contact:(myOrderData && myOrderData.number === code && myOrderData.contact) || "" });
      if(trackWantsPay){ trackWantsPay = false; setTimeout(() => op.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"start" }), 80); }
    }
  } else {
    const declined = t.status === "declined";
    el.innerHTML = head("Repair", `${esc(t.model)}, ${esc(String(t.issue).toLowerCase())}`, slot(repairStamp(t, "lg" + P), "Repair"))
      + (declined ? "" : progressHTML(REPAIR_STEPS, t.status))
      + (t.status === "received" && t.handoff && !t.gotAt && t.handoff !== "Mail-in" ? `<p class="tr-next">We'll grab it: ${esc(t.handoff)}. Put it in a bag or case with ${esc(code)} on it.</p>` : "")
      + `<p class="tr-next">${esc(planRows(t.plan) && ["approved","repairing","ready","returned"].includes(t.status) ? (isHeld(t) ? "It's fixed. Make payment 1 of your plan and we'll hand it back." : t.status === "ready" ? "It's fixed and ready to hand back. The rest of your plan is due on the dates below." : t.status === "returned" ? "It's back with you. Finish your plan on the dates below." : NEXT.repair[t.status] || "") : NEXT.repair[t.status] || "")}</p>
      <div class="tr-cells">
        <div><span class="meta">Price</span><b class="tnum">${quoteLabel(t) ? esc(quoteLabel(t)) : "Pending"}</b>${quoteLabel(t) ? "" : "<small>Posted after we look at it</small>"}</div>
        <div><span class="meta">Your answer</span><b>${t.decision === "approved" ? "Approved" : t.decision === "declined" ? "Declined" : quoteLabel(t) ? "Waiting on you" : "—"}</b></div>
        ${t.partEta && !["returned","declined"].includes(t.status) ? `<div><span class="meta">Part</span><b>${t.partIn ? "Arrived" : "Ordered"}</b><small>${t.partIn ? "We'll start on it soon" : "Arrives about " + esc(dayAbs(t.partEta))}</small></div>` : ""}
        ${t.status === "returned" && t.backAt ? (() => { const end = new Date(new Date(t.backAt).getTime() + 30 * 864e5), live = end > new Date(); return `<div><span class="meta">Warranty</span><b>${live ? "Covered" : "Ended"}</b><small>${live ? "Through " : "On "}${esc(fmtDate(end))}${live ? ` · <button type="button" class="linkbtn" data-warranty>Something's wrong?</button>` : ""}</small></div>`; })() : ""}
        ${t.handoff ? (() => { const back = t.backAt ? (t.backTo === "locker" ? "Back in your locker" : t.backTo === "mail" ? "Mailed back" : "Handed back") : "";
          return `<div><span class="meta">${back ? "Hand-back" : t.gotAt ? "Hand-off" : "Pickup"}</span><b>${esc(back || (t.gotAt ? "We have it" : t.handoff))}</b><small>${esc(back ? fmtStamp(t.backAt) : t.gotAt ? "Picked up " + fmtStamp(t.gotAt) : t.backTo === "commons" ? "When it's fixed, we'll meet you in the Commons" : t.backTo === "locker" ? "When it's fixed, it goes back in your locker" : "")}</small></div>`; })() : ""}
        ${planCellHTML(t)}
        <div><span class="meta">Last update</span><b>${esc(fmtStamp(t.updatedAt))}</b></div>
      </div>
      ${isHeld(t) ? `<p class="tr-hold"><b>Held for payment.</b> It's fixed and waiting. We'll hand it back once the balance is paid.</p>` : ""}
      ${quoteLabel(t) ? `<div class="tr-quote"><p class="meta">Price breakdown</p>${quoteViewHTML(t)}</div>` : ""}
      ${repairMoney(t).lines.length && t.status !== "declined" ? `<div class="tr-pay"><p class="meta">Payments</p>${paySteps(t)}${repairDue(t) ? `<div id="trPayBox"></div>` : ""}${planRows(t.plan) ? `<div id="trAutopay"></div>` : ""}</div>` : ""}
      ${trackOutHTML(t)}
      ${trackBillsHTML()}
      ${t.status === "quoted" ? `<div id="trDecide" class="tr-decide"></div>` : ""}
      ${!declined && (t.status !== "returned" || (planRows(t.plan) || []).some(x => !x.paid)) ? `<div id="trPlan"></div>` : ""}
      ${["returned","declined"].includes(t.status) ? `<div id="trRate"></div>` : ""}`;
  }
  renderPlanAsk(code, t);
  if($("#trRate")) renderRate(code, t);
  if($("#trAutopay")) renderAutopay(code, t);
  const wb = document.querySelector("[data-warranty]"); if(wb) wb.onclick = () => { fbWarranty = code; renderRate(code, t); setTimeout(() => { $("#trRate")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"center" }); $("#wNote")?.focus(); }, 60); };
  if($("#trDecide") || $("#trPayBox")) refreshTrackDecide();
  const pr = el.querySelector(".prog");
  if(pr){ const now = pr.style.getPropertyValue("--p"); if(press && trackPct !== null && trackPct !== now && !reduceMotion){ pr.style.setProperty("--p", trackPct); requestAnimationFrame(() => requestAnimationFrame(() => pr.style.setProperty("--p", now))); } trackPct = now; }
  const cc = $("#copyCode"); if(cc) cc.onclick = async () => { try { await navigator.clipboard.writeText(code); toast("Code copied"); } catch(e){ toast(code); } };
  const cl = $("#copyLink"); if(cl) cl.onclick = async () => { try { await navigator.clipboard.writeText(trackUrl(code)); toast("Link copied. Anyone with it can see this page."); } catch(e){ toast(trackUrl(code)); } };
}
/* ---------- How did we do? Ratings and feedback from the Track page ----------
   Saved to feedback/{code}: stars, what went well, what could be better, a comment, and whether they want us to reach
   out. A declined repair asks why instead. Only staff read the whole list. */
const FB_GOOD = [["fast","Fast"],["price","Fair price"],["updates","Clear updates"],["booking","Easy to book"],["handoff","Easy hand-off"],["friendly","Friendly"],["quality","Works like new"]];
const FB_BAD = [["slow","Took too long"],["price","Price higher than expected"],["updates","Not enough updates"],["booking","Hard to book"],["handoff","Hand-off was a hassle"],["issue","Problem came back"],["other","Something else"]];
const FB_DECLINE = [["price","Too expensive"],["elsewhere","Fixed it somewhere else"],["wait","Didn't want to wait"],["quote","Just wanted a price"],["new","Getting a new one"],["other","Something else"]];
const STAR_WORDS = ["", "Not good", "Could be better", "Okay", "Good", "Great"];
const fbCache = {}; let fbEdit = null, fbDraft = null, fbWarranty = null;
const tagsOf = v => String(v || "").split(",").filter(Boolean);
async function renderRate(code, t){
  const box = $("#trRate"); if(!box) return;
  const declined = t.kind !== "order" && t.status === "declined", kind = t.kind === "order" ? "order" : "repair";
  if(!(code in fbCache)){ fbCache[code] = undefined; try { const sn = await db.doc("feedback/" + code).get(); fbCache[code] = sn.exists ? sn.data() : null; } catch(e){ fbCache[code] = null; } if(!$("#trRate")) return; }
  const fb = fbCache[code];
  if(fbWarranty === code){
    box.innerHTML = `<form class="rate warranty" novalidate><p class="meta">Warranty check</p><h4>What's wrong with it?</h4>
      <p class="note">Repairs are covered for 30 days. Tell us what's happening and we'll reach out within a school day to pick it up and check it again, free.</p>
      <div class="field"><label for="wNote">What's happening</label><textarea id="wNote" maxlength="600" rows="3" placeholder="e.g. Touch stopped working on the left side yesterday"></textarea></div>
      <p class="err" id="wErr" hidden></p>
      <div class="btn-row"><button type="submit" class="btn btn-bone btn-sm">Send to Paradosis</button><button type="button" class="btn btn-ghost btn-sm" data-wcancel>Cancel</button></div></form>`;
    box.querySelector("[data-wcancel]").onclick = () => { fbWarranty = null; renderRate(code, t); };
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault(); const note = $("#wNote").value.trim();
      if(!note){ $("#wErr").textContent = "Tell us what's happening in a few words."; $("#wErr").hidden = false; return; }
      const { handled, ...prev } = fb || {};
      const rec = { ...prev, kind:t.kind === "order" ? "order" : "repair", at:(fb && fb.at) || nowIso(), model:String(t.model || "").slice(0, 80), warranty:true, warrantyNote:note.slice(0, 600), warrantyAt:nowIso(), followUp:true };
      try { await db.doc("feedback/" + code).set(rec); fbCache[code] = rec; fbWarranty = null; toast("Sent. We'll reach out within a school day."); renderRate(code, t); }
      catch(er){ $("#wErr").textContent = "Couldn't send that. Message us instead: " + contactLine(); $("#wErr").hidden = false; }
    };
    return;
  }
  if(fb && !fb.rating && !fb.declined && fb.warranty && fbEdit !== code){
    box.innerHTML = `<div class="rate done"><p class="meta">Warranty check</p><p>Got it. We'll reach out within a school day about: “${esc(fb.warrantyNote || "")}”</p><div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" data-redit>Rate the repair too</button></div></div>`;
    box.querySelector("[data-redit]").onclick = () => { fbEdit = code; fbDraft = null; renderRate(code, t); };
    return;
  }
  if(fb && fbEdit !== code){
    box.innerHTML = `<div class="rate done"><p class="meta">${declined ? "Thanks for telling us" : "Your rating"}</p>
      ${fb.rating ? `<p class="stars-static" aria-label="${fb.rating} of 5 stars">${"★".repeat(fb.rating)}<span>${"★".repeat(5 - fb.rating)}</span></p>` : ""}
      <p>${fb.followUp ? "We'll reach out within a school day about what's not right." : declined ? "That helps us price and plan better. If you change your mind, book again any time." : fb.rating >= 4 ? "Thank you. Know someone with a cracked screen? Send them our way." : "Thank you for being honest. We read every one and use it to get better."}</p>
      <div class="btn-row">${fb.rating >= 4 && !fb.followUp ? `<button type="button" class="btn btn-bone btn-sm" data-rshare>Copy our link</button>` : ""}<button type="button" class="btn btn-ghost btn-sm" data-redit>Change my answer</button></div></div>`;
    box.querySelector("[data-redit]").onclick = () => { fbEdit = code; fbDraft = null; renderRate(code, t); };
    const sh = box.querySelector("[data-rshare]"); if(sh) sh.onclick = async () => { try { await navigator.clipboard.writeText(siteUrl()); toast("Link copied"); } catch(e){ toast(siteUrl()); } };
    return;
  }
  const d = fbDraft && fbDraft.code === code ? fbDraft : (fbDraft = { code, rating: fb ? fb.rating || 0 : 0, good:new Set(tagsOf(fb && fb.good)), bad:new Set(tagsOf(fb && fb.bad)), comment: fb ? fb.comment || "" : "", followUp: !!(fb && fb.followUp), quoteOk: !!(fb && fb.quoteOk), name: fb ? fb.name || "" : "" });
  const chips = (list, set, grp) => `<div class="rate-chips" role="group">${list.map(([k, l]) => `<button type="button" class="chipbtn ${set.has(k) ? "on" : ""}" aria-pressed="${set.has(k)}" data-rtag="${grp}" data-k="${k}">${esc(l)}</button>`).join("")}</div>`;
  box.innerHTML = `<form class="rate" novalidate>
    <p class="meta">${declined ? "Quick question" : "How did we do?"}</p>
    <h4>${declined ? "What made you decide not to fix it?" : kind === "order" ? "Rate your laptop order" : "Rate your repair"}</h4>
    ${declined ? chips(FB_DECLINE, d.bad, "bad") : `<div class="stars" role="radiogroup" aria-label="Rating, 1 to 5 stars">${[1,2,3,4,5].map(n => `<label class="${n <= d.rating ? "on" : ""}"><input type="radio" name="rstar" value="${n}" ${n === d.rating ? "checked" : ""}><span aria-hidden="true">★</span><span class="sr-only">${n} star${n > 1 ? "s" : ""}, ${STAR_WORDS[n]}</span></label>`).join("")}</div>
      <p class="rate-word">${d.rating ? STAR_WORDS[d.rating] : "Tap a star"}</p>
      ${d.rating ? `${d.rating >= 4 ? "" : `<p class="meta">What could be better?</p>${chips(FB_BAD, d.bad, "bad")}`}<p class="meta">What went well?</p>${chips(FB_GOOD, d.good, "good")}${d.rating >= 4 ? `<p class="meta">Anything we could do better?</p>${chips(FB_BAD, d.bad, "bad")}` : ""}` : ""}`}
    ${declined || d.rating ? `<div class="field"><label for="rComment">${declined ? "Anything else? (optional)" : "Tell us more (optional)"}</label><textarea id="rComment" maxlength="600" rows="3" placeholder="${declined ? "What price or timing would have worked?" : "What should we keep doing, or change?"}">${esc(d.comment)}</textarea></div>
    ${declined ? "" : `<label class="check"><input type="checkbox" id="rFollow" ${d.followUp ? "checked" : ""}> <span>Something's still not right with it. Please reach out to me.</span></label>
    <label class="check"><input type="checkbox" id="rQuote" ${d.quoteOk ? "checked" : ""}> <span>You can show my review on the site</span></label>
    <div class="field" id="rNameWrap" ${d.quoteOk ? "" : "hidden"}><label for="rName">First name to show</label><input id="rName" maxlength="30" autocomplete="given-name" value="${esc(d.name)}"></div>`}
    <p class="err" id="rErr" hidden></p>
    <div class="btn-row"><button type="submit" class="btn btn-bone btn-sm">Send</button>${fb ? `<button type="button" class="btn btn-ghost btn-sm" data-rcancel>Cancel</button>` : ""}</div>` : ""}
  </form>`;
  const f = box.querySelector("form");
  const keep = () => { const c = $("#rComment"); if(c) d.comment = c.value; const fu = $("#rFollow"); if(fu) d.followUp = fu.checked; const q = $("#rQuote"); if(q) d.quoteOk = q.checked; const nm = $("#rName"); if(nm) d.name = nm.value; };
  f.querySelectorAll('input[name="rstar"]').forEach(i => i.onchange = () => { keep(); d.rating = +i.value; renderRate(code, t); f.isConnected || setTimeout(() => $("#trRate .rate-word")?.focus?.(), 0); });
  f.querySelectorAll("[data-rtag]").forEach(b => b.onclick = () => { keep(); const set = d[b.dataset.rtag]; set.has(b.dataset.k) ? set.delete(b.dataset.k) : set.add(b.dataset.k); b.classList.toggle("on"); b.setAttribute("aria-pressed", String(set.has(b.dataset.k))); });
  const q = $("#rQuote"); if(q) q.onchange = () => { $("#rNameWrap").hidden = !q.checked; };
  const cx = f.querySelector("[data-rcancel]"); if(cx) cx.onclick = () => { fbEdit = null; fbDraft = null; renderRate(code, t); };
  f.onsubmit = async e => {
    e.preventDefault(); keep();
    const err = $("#rErr");
    if(declined && !d.bad.size && !d.comment.trim()){ err.textContent = "Pick a reason or tell us in a few words."; err.hidden = false; return; }
    if(!declined && !d.rating){ err.textContent = "Tap a star first."; err.hidden = false; return; }
    if(d.quoteOk && !d.name.trim()){ err.textContent = "Add a first name to show, or uncheck the box."; err.hidden = false; return; }
    const rec = { kind, at:nowIso(), model:String(kind === "order" ? (t.items || []).join(", ") : t.model || "").slice(0, 80),
      ...(declined ? { declined:true } : { rating:d.rating }), good:[...d.good].join(",").slice(0, 200), bad:[...d.bad].join(",").slice(0, 200), comment:d.comment.trim().slice(0, 600),
      followUp: !declined && (d.followUp || !!(fb && fb.warranty)), quoteOk: !declined && d.quoteOk, ...(d.quoteOk && !declined ? { name:d.name.trim().split(/\s+/)[0].slice(0, 30) } : {}),
      ...(fb && fb.warranty ? { warranty:true, warrantyNote:fb.warrantyNote || "", warrantyAt:fb.warrantyAt || nowIso() } : {}) };
    const btn = f.querySelector('button[type="submit"]'); btn.disabled = true;
    try { await db.doc("feedback/" + code).set(rec); fbCache[code] = rec; fbEdit = null; fbDraft = null; toast(declined ? "Thanks for telling us" : "Thanks for rating us"); renderRate(code, t); }
    catch(er){ btn.disabled = false; err.textContent = "Couldn't send that. Try again in a moment."; err.hidden = false; }
  };
}
/* ---------- Autopay for a confirmed plan ----------
   The payer saves a card through Stripe (a Checkout Session in setup mode) and signs the Autopay Authorization (PD-06).
   Each unpaid payment is then charged on its due date. The card number goes to Stripe only; this page shows its brand and
   last four from autopay/{code}. */
let trackAutopay = null, apUnsub = null, apOpen = false;
const AP_VERSION = "PD-06 2026-12-03";
const cardWord = b => ({ visa:"Visa", mastercard:"Mastercard", amex:"American Express", discover:"Discover", jcb:"JCB", diners:"Diners Club", unionpay:"UnionPay", link:"Link" }[String(b || "").toLowerCase()] || "Card");
function renderAutopay(code, t){
  const box = $("#trAutopay"); if(!box) return;
  const rows = planRows(t.plan), left = rows ? rows.filter(x => !x.paid) : [];
  if(!left.length || !stripeReady() || ["declined","cancelled"].includes(t.status)){ if(!box.querySelector(".sx")) box.innerHTML = ""; return; }
  if(box.querySelector("[data-apform] .sx, [data-apform] form")) return;   // form open: don't redraw under the payer
  const ap = trackAutopay, next = left[0], nextDay = next.date ? fmtDate(parseYmd(next.date)) : "when we confirm";
  if(ap && ap.on){
    const fail = ap.failed && ap.failed.at;
    box.innerHTML = `<div class="autopay on ${fail ? "fail" : ""}"><div class="ap-head">${stamp(fail ? "Card declined" : "Autopay on", fail ? "bad" : "good", "sm")}<b>${esc(cardWord(ap.brand))}${ap.last4 ? ` ending ${esc(ap.last4)}` : ""}</b>${ap.exp ? `<span class="sub">exp ${esc(ap.exp)}</span>` : ""}</div>
      ${fail ? `<p class="note c-bad">Payment ${Number(ap.failed.idx) + 1} didn't go through on ${esc(fmtStamp(ap.failed.at))}: ${esc(String(ap.failed.msg || "the card was declined").replace(/\.+$/, ""))}. ${ap.failed.next ? `Stripe tries again ${esc(fmtStamp(ap.failed.next))}. ` : ""}Update the card or pay it below.</p>`
        : `<p class="note">Next charge: <b>${money(next.amount)}</b> on ${esc(nextDay)}${left.length > 1 ? `, then ${left.length - 1} more` : ""}. Authorized by ${esc(ap.payer || "the payer")}${ap.rel && ap.rel !== "self" ? ` (${esc(ap.rel)})` : ""}.</p>`}
      <div class="btn-row"><button type="button" class="btn ${fail ? "btn-bone" : "btn-ghost"} btn-sm" data-apchange>Use a different card</button><button type="button" class="btn btn-ghost btn-sm" data-apoff>Turn off autopay</button></div>
      <p class="note sm">Turning it off cancels the scheduled charges; you'll get a Pay link for each payment instead. <a href="#autopay-authorization">Autopay Authorization (PD-06)</a></p></div>`;
    box.querySelector("[data-apchange]").onclick = () => { apOpen = true; renderAutopayForm(code, t, true); };
    box.querySelector("[data-apoff]").onclick = async e => {
      const b = e.currentTarget; if(b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "Tap again to turn off"; return; }
      b.disabled = true; b.textContent = "Turning off…";
      try { await stripeApi("/autopay/off", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ code }) }); toast("Autopay is off. You'll get a Pay link for each payment."); }
      catch(er){ b.disabled = false; b.textContent = "Turn off autopay"; toast(er.message || "Couldn't turn it off. Message us."); }
    };
    return;
  }
  if(apOpen) return renderAutopayForm(code, t, false);
  box.innerHTML = `<div class="ap-off"><span class="meta">Autopay</span><p>Off. Check <b>Pay the rest automatically</b> when you pay by card, and each payment after that is charged on its date. <button type="button" class="linkbtn" data-apnow>Turn it on without paying now</button></p></div>`;
  box.querySelector("[data-apnow]").onclick = () => { apOpen = true; renderAutopayForm(code, t, false); };
}
function renderAutopayForm(code, t, change){
  const box = $("#trAutopay"); if(!box) return;
  box.innerHTML = `<div class="autopay"><div data-apform></div></div>`;
  const el = box.querySelector("[data-apform]");
  const rows = planRows(t.plan).filter(x => !x.paid), total = rows.reduce((a, x) => a + x.amount, 0);
  el.innerHTML = `<form class="ap-body" novalidate>
    <p class="note">${change ? "Save a new card. It replaces the old one for every payment left." : "We'll charge this card for each payment left on its due date, at about 8 a.m. Any payment already due is charged right away."}</p>
    <ol class="pa-sched">${rows.map(x => `<li><span class="tnum">${x.i + 1}</span><span>${x.date ? esc(fmtDate(parseYmd(x.date))) : "Now"}</span><b class="tnum">${money(x.amount)}</b></li>`).join("")}</ol>
    <div class="row2"><div class="field"><label for="ap-name">Cardholder's full name</label><input id="ap-name" autocomplete="cc-name" maxlength="80"></div>
      <div class="field"><label for="ap-rel">The cardholder is</label><select id="ap-rel"><option value="self">The student</option><option value="parent">A parent</option><option value="guardian">A legal guardian</option><option value="other">Someone else paying for them</option></select></div></div>
    <div class="field"><label for="ap-mail">Cardholder's email, for receipts</label><input id="ap-mail" type="email" autocomplete="email" maxlength="120"></div>
    <div class="ap-mandate"><p><b>Autopay authorization.</b> I authorize Paradosis, a Faros Technologies Inc. company, to charge the card I save below for each remaining payment on plan <b>${esc(code)}</b>: <b>${rows.length} payment${rows.length === 1 ? "" : "s"} totaling ${money(total)}</b>, in the amounts and on the dates shown above (about two weeks apart), plus any payment already past due. The amounts never include interest or fees. If a charge is declined, Stripe may try again over the next few days. This authorization lasts until the plan is paid in full or I turn autopay off on this page or by contacting Paradosis at least one day before a charge. I'm the cardholder or have the cardholder's permission, and I've read the <a href="#autopay-authorization">Autopay Authorization (PD-06)</a> and the <a href="#payment-policy">Payment and Non-Payment Policy (PD-05)</a>.</p></div>
    <label class="check"><input type="checkbox" id="ap-ok"> <span>I agree. Typing the cardholder's name above is my signature.</span></label>
    <p class="err" data-aperr hidden></p>
    <div class="btn-row"><button type="submit" class="btn btn-bone">Continue to card details</button><button type="button" class="btn btn-ghost" data-apcancel>${change ? "Keep my card" : "Not now"}</button></div>
  </form>`;
  const f = el.querySelector("form"), err = el.querySelector("[data-aperr]"), showErr = m => { err.textContent = m; err.hidden = !m; };
  const cx = el.querySelector("[data-apcancel]"); if(cx) cx.onclick = () => { apOpen = false; $("#trAutopay").innerHTML = ""; renderAutopay(code, t); };
  f.onsubmit = async e => {
    e.preventDefault(); showErr("");
    const payer = $("#ap-name").value.trim(), mail = $("#ap-mail").value.trim(), rel = $("#ap-rel").value;
    if(payer.length < 3) return showErr("Type the cardholder's full name.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return showErr("Add the cardholder's email so Stripe can send receipts.");
    if(!$("#ap-ok").checked) return showErr("Check the box to agree to the autopay authorization.");
    await mountAutopayCard(el, { code, payer, mail, rel });
  };
}
async function mountAutopayCard(el, o){
  dropStripeCheckout();
  el.innerHTML = `<form class="cf sx" novalidate><div class="cf-head"><span class="meta">Card for autopay</span><span class="cf-amt">Nothing charged today${""}</span></div>
    <div class="sx-slot sx-pe" data-sxpay><div class="sx-skel" aria-hidden="true"><i></i><i></i><i></i></div><p class="note">Loading secure card form…</p></div>
    <button class="btn btn-bone sq-pay" type="submit" data-sxbtn disabled>Save card and turn on autopay</button>
    <p class="err" data-sxerr hidden></p>
    <p class="cf-note"><svg aria-hidden="true"><use href="#i-lock"/></svg>Saved by Stripe. Your card number goes to Stripe, never to Paradosis. Any payment already due is charged once the card is saved.</p></form>`;
  const q = s2 => el.querySelector(s2), btn = q("[data-sxbtn]"), err = q("[data-sxerr]"), showErr = m => { err.textContent = m; err.hidden = !m; };
  try {
    const S = await loadStripeJs();
    stripeObj = stripeObj || S(STRIPE_CFG().publishableKey);
    const sec = stripeApi("/autopay/setup", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ code:o.code, payer:o.payer, email:o.mail, rel:o.rel, agree:true, version:AP_VERSION }) }).then(j => j.clientSecret);
    sec.catch(() => {});
    const checkout = stripeCheckout = stripeObj.initCheckoutElementsSdk({ clientSecret: sec, elementsOptions: { appearance: STRIPE_LOOK, fonts: STRIPE_FONTS } });
    await sec;
    if(!el.isConnected) return dropStripeCheckout();
    q("[data-sxpay]").innerHTML = "";
    checkout.createPaymentElement({ layout: { type: "tabs" } }).mount(q("[data-sxpay]"));
    let actions = null;
    const getActions = async () => { if(actions) return actions; const la = await checkout.loadActions(); if(la.type === "error") throw new Error((la.error && la.error.message) || "The card form isn't ready yet."); return (actions = la.actions); };
    checkout.on("change", ss => { btn.disabled = !ss.canConfirm; });
    el.querySelector("form").onsubmit = async e => {
      e.preventDefault(); showErr(""); btn.disabled = true; btn.textContent = "Saving…";
      try {
        const res = await (await getActions()).confirm();
        if(res && res.type === "error") throw new Error(res.error && res.error.message);
        dropStripeCheckout(); apOpen = false;
        el.innerHTML = `<div class="sq-done">${slot(stamp("Autopay on", "good", "lg press"), "Autopay", "paper")}<p>Card saved. Your schedule updates here in a moment, and Stripe emails a receipt for each payment.</p></div>`;
        toast("Autopay is on");
      } catch(er){ showErr(er.message || "The card wasn't saved."); btn.disabled = false; btn.textContent = "Save card and turn on autopay"; }
    };
  } catch(e){
    dropStripeCheckout();
    el.innerHTML = `<p class="err">${esc(e.message || "Autopay couldn't start.")}</p><p class="note">You can still pay each payment from this page, or in cash.</p>`;
  }
}
/* Back from a bank check during card saving */
(function autopayReturn(){
  let id = ""; try { id = new URLSearchParams(location.search).get("autopay") || ""; } catch(e){}
  if(!id) return;
  try { const u = new URL(location.href); u.searchParams.delete("autopay"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch(e){}
  if(!stripeReady()) return;
  stripeApi("/autopay/status?session_id=" + encodeURIComponent(id)).then(j => toast(j.status === "complete" ? "Card saved. Autopay is on." : "The card wasn't saved. You can try again from your plan.")).catch(() => {});
})();
/* ---------- Pay over time: ask for a plan from the Track page ---------- */
let planReq = null, planUnsub = null, planPick = 3, planOpen = false;
function renderPlanAsk(code, t){
  const box = $("#trPlan"); if(!box || !t) return;
  const kind = t.kind === "order" ? "order" : "repair";
  if(planRows(t.plan)){ box.innerHTML = ""; return; }
  const req = planReq;
  if(req && req.status === "asked"){
    box.innerHTML = `<div class="planask sent"><div class="pa-head">${stamp("Plan requested", "info", "sm")}<b>${req.n} payments, 0% interest</b></div>
      <p class="note">Signed by ${esc(req.signer)}${req.minor && req.guardian ? ` with ${esc(req.guardian)} (${esc(req.relation || "parent or guardian")})` : ""}. We'll confirm it here, usually within a school day. Your schedule and first payment show up as soon as we do.</p>
      <button class="btn btn-ghost btn-sm" type="button" data-pawd>Withdraw request</button></div>`;
    box.querySelector("[data-pawd]").onclick = async e => { const b = e.currentTarget; if(b.dataset.c !== "1"){ b.dataset.c = "1"; b.textContent = "Tap again to withdraw"; return; } try { await db.doc("planreq/" + code).update({ status:"withdrawn" }); toast("Request withdrawn"); } catch(er){ toast("Couldn't withdraw it. Try again."); } };
    return;
  }
  if(!planOK(kind, t)){ box.innerHTML = ""; return; }
  const base = planBase(kind, t), declined = req && req.status === "declined";
  const sched = splitPlan(base, planPick, new Date()), rows = planRows(sched);
  box.innerHTML = `<details class="planask" ${planOpen ? "open" : ""}><summary><span class="pa-ico" aria-hidden="true"><svg><use href="#i-card"/></svg></span><span><b>Pay over time</b><small>Split ${money(base)} into 2 to 4 payments. No interest, no fees, no credit check.</small></span><span class="pa-chev" aria-hidden="true"></span></summary>
    <form class="pa-body" novalidate>
      ${declined ? `<p class="note c-warn">We couldn't set up the last plan you asked for${req.note ? `: ${esc(req.note)}` : ""}. You can ask again or message us.</p>` : ""}
      <div class="pa-pick" role="radiogroup" aria-label="Number of payments">${[2,3,4].map(n => `<button type="button" role="radio" aria-checked="${n === planPick}" data-pan="${n}"><b>${n}</b><span>payments</span><small class="tnum">${money(planRows(splitPlan(base, n))[0].amount)} each</small></button>`).join("")}</div>
      <ol class="pa-sched">${rows.map(x => `<li><span class="tnum">${x.i + 1}</span><span>${x.i === 0 ? "When we confirm" : `About ${esc(fmtDate(parseYmd(x.date)))}`}</span><b class="tnum">${money(x.amount)}</b></li>`).join("")}</ol>
      <ul class="pa-terms">
        <li><b>Same price.</b> Your payments add up to ${money(base)}, exactly what you'd pay at once.</li>
        <li><b>No interest, fees, or late fees.</b> Pay early any time.</li>
        <li><b>${kind === "repair" ? "You get your device back" : "We deliver your laptop"}</b> after the first payment${kind === "repair" ? " and the repair is done" : ""}.</li>
        <li><b>Pay each one yourself</b> on this page or in cash, or <b>turn on autopay</b> after we confirm the plan and we'll charge a saved card on each due date.</li>
        <li><b>If a payment is missed,</b> we remind you, then the payer and any parent or guardian. Two weeks late, the plan is in default and the rest is due (see <a href="#payment-policy">PD-05</a>).</li>
      </ul>
      <div class="field"><label for="pa-name">Your full name (signature)</label><input id="pa-name" autocomplete="name" maxlength="80" required></div>
      <div class="pa-age" role="radiogroup" aria-label="Age">
        <label class="choice"><input type="radio" name="pa-age" value="adult" checked><span><b>I'm 18 or older</b></span></label>
        <label class="choice"><input type="radio" name="pa-age" value="minor"><span><b>I'm under 18</b><small>A parent or guardian signs too</small></span></label>
      </div>
      <div class="pa-guard" hidden>
        <div class="row2"><div class="field"><label for="pa-g">Parent or guardian's full name</label><input id="pa-g" autocomplete="off" maxlength="80"></div>
        <div class="field"><label for="pa-rel">Relationship</label><select id="pa-rel"><option>Parent</option><option>Guardian</option><option>Other legal guardian</option></select></div></div>
        <div class="field"><label for="pa-gc">Their email or phone</label><input id="pa-gc" autocomplete="off" maxlength="120"></div>
      </div>
      <label class="check pa-agree"><input type="checkbox" id="pa-ok"> <span>I've read and agree to the <a href="#plan-agreement">Payment Plan Agreement (PD-04)</a> and the <a href="#payment-policy">Payment and Non-Payment Policy (PD-05)</a>, including what happens if a payment is missed. Typing my name above is my signature (<a href="#e-sign">PD-11</a>).</span></label>
      <label class="check pa-agree pa-gagree" hidden><input type="checkbox" id="pa-gok"> <span>As the parent or guardian, I agree to it too and I'm responsible for the payments.</span></label>
      <p class="err" data-paerr hidden></p>
      <button class="btn btn-bone" type="submit">Request ${planPick} payments of about ${money(rows[1].amount)}</button>
    </form></details>`;
  const d = box.querySelector("details"); d.addEventListener("toggle", () => { planOpen = d.open; });
  box.querySelectorAll("[data-pan]").forEach(b => b.onclick = () => { planPick = +b.dataset.pan; planOpen = true; renderPlanAsk(code, t); });
  const minor = () => box.querySelector('input[name="pa-age"]:checked').value === "minor";
  box.querySelectorAll('input[name="pa-age"]').forEach(r => r.onchange = () => { box.querySelector(".pa-guard").hidden = !minor(); box.querySelector(".pa-gagree").hidden = !minor(); });
  box.querySelector("form").onsubmit = async e => {
    e.preventDefault();
    const err = box.querySelector("[data-paerr]"), say = m => { err.textContent = m; err.hidden = !m; };
    const name = $("#pa-name").value.trim(), g = $("#pa-g").value.trim(), m = minor();
    if(name.length < 2 || !/\s/.test(name)) return say("Type your full name (first and last). It's your signature.");
    if(m && (g.length < 2 || !/\s/.test(g))) return say("Type your parent or guardian's full name.");
    if(m && !$("#pa-gc").value.trim()) return say("Add your parent or guardian's email or phone so we can reach them.");
    if(!$("#pa-ok").checked) return say("Check the box to agree to the Payment Plan Agreement.");
    if(m && !$("#pa-gok").checked) return say("Your parent or guardian needs to check their box too.");
    if(!db || !myId) return say("Couldn't reach the shop. Try again in a minute.");
    say(""); const btn = e.submitter || box.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = "Sending…";
    try {
      await db.doc("planreq/" + code).set({ status:"asked", n:planPick, signer:name, minor:m, ...(m ? { guardian:g, relation:$("#pa-rel").value, contact:$("#pa-gc").value.trim() } : {}), agreedAt:nowIso(), version:PLAN_VERSION, total:base, uid:myId });
      planOpen = false; toast("Plan requested");
    } catch(er){ btn.disabled = false; btn.textContent = "Request plan"; say("Couldn't send that. Try again, or message us."); }
  };
}
async function lookupTrack(raw){
  const err = $("#trackErr"); err.hidden = true;
  const code = normCode(raw);
  if(!code){ err.textContent = "Codes look like PD-XXXX-XXXX or RX-XXXX-XXXX."; err.hidden = false; return; }
  $("#trackCode").value = code;
  if(!db){ err.textContent = "Tracking isn't available right now. Try again in a minute."; err.hidden = false; return; }
  if(trackUnsub){ try { trackUnsub(); } catch(e){} trackUnsub = null; }
  trackShown = code; trackKey = ""; trackPct = null; renderMyCodes();
  if(planUnsub){ try { planUnsub(); } catch(e){} planUnsub = null; }
  planReq = null;
  if(billUnsub){ try { billUnsub(); } catch(e){} billUnsub = null; }
  trackBills = {}; trackBillKey = "";
  try { billUnsub = db.doc("billing/" + code).onSnapshot(s => {
    if(trackShown !== code) return;
    trackBills = s.exists ? (s.data() || {}) : {};
    const k = curBills().map(b => b.id + b.status + (b.url ? 1 : 0)).join("|");
    if(k !== trackBillKey){ trackBillKey = k; if(trackData) renderTrack(code, trackData, false); }
  }, () => {}); } catch(e){}
  try { planUnsub = db.doc("planreq/" + code).onSnapshot(s => { if(trackShown !== code) return; planReq = s.exists ? s.data() : null; if(trackData) renderPlanAsk(code, trackData); }, () => {}); } catch(e){}
  if(apUnsub){ try { apUnsub(); } catch(e){} apUnsub = null; }
  trackAutopay = null;
  try { apUnsub = db.doc("autopay/" + code).onSnapshot(s => { if(trackShown !== code) return; trackAutopay = s.exists ? s.data() : null; if(trackData && planRows(trackData.plan)) renderAutopay(code, trackData); }, () => {}); } catch(e){}
  $("#trackResult").innerHTML = `<p class="note">Looking up ${esc(code)}…</p>`;
  let got = false; const timer = setTimeout(() => { if(!got && trackShown === code) renderTrack(code, null); }, 10000);
  try {
    trackUnsub = db.doc("track/" + code).onSnapshot(s => {
      if(trackShown !== code) return;
      got = true; clearTimeout(timer);
      const t = s.exists ? s.data() : null; trackData = t;
      const key = t ? [t.status, t.paid ? 1 : 0, quoteLabel(t), t.date || "", t.decision || "", t.depositPaid ? 1 : 0, t.balancePaid ? 1 : 0, JSON.stringify(t.plan || "")].join("|") : "none";
      const first = !trackKey, changed = !first && key !== trackKey; trackKey = key;
      renderTrack(code, t, first || changed);
      if(changed && t) toast("Update: " + statusName(t));
    }, () => { got = true; clearTimeout(timer); if(trackShown !== code) return;
      $("#trackResult").innerHTML = `<div class="tr-empty"><svg class="tr-icon" aria-hidden="true"><use href="#i-aperture"/></svg><p class="err">Tracking couldn't be read right now.</p><p class="note">Try again in a minute. If it keeps happening, message us with your code: <span class="contact-line">${esc(contactLine())}</span></p></div>`; });
  } catch(e){ clearTimeout(timer); renderTrack(code, null); }
}
$("#trackForm").addEventListener("submit", e => { e.preventDefault(); lookupTrack($("#trackCode").value); });
$("#homeTrack").addEventListener("submit", e => { e.preventDefault(); const v = $("#homeCode").value; location.hash = "#track"; setTimeout(() => lookupTrack(v), 60); });
/* Codes made on this device, kept in this browser so they're one tap away (newest first, up to 12). */
const MY_CODES = "paradosis-my-codes";
function savedCodes(){ try { const v = JSON.parse(localStorage.getItem(MY_CODES) || "[]"); return Array.isArray(v) ? v.filter(x => x && normCode(x.code)) : []; } catch(e){ return []; } }
function rememberCode(c){
  if(!c || !c.number || !normCode(c.number)) return;
  const repair = c.number.startsWith("RX");
  const label = repair ? [c.model, c.issue].filter(Boolean).join(" · ") || "Repair" : ((c.items || []).map(i => (i && i.model) || i).filter(Boolean).join(", ") || "Laptop order");
  const list = savedCodes().filter(x => x.code !== c.number);
  const old = savedCodes().find(x => x.code === c.number);
  list.unshift({ code:c.number, kind: repair ? "repair" : "order", label:String(label).slice(0, 80), at:(old && old.at) || c.placedAt || new Date().toISOString() });
  list.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  try { localStorage.setItem(MY_CODES, JSON.stringify(list.slice(0, 12))); } catch(e){}
  if(currentPage === "track") renderMyCodes();
}
function forgetCode(code){ try { localStorage.setItem(MY_CODES, JSON.stringify(savedCodes().filter(x => x.code !== code))); } catch(e){} renderMyCodes(); }
const codeStatus = {};
function renderMyCodes(){
  const box = $("#myCodes"); if(!box) return;
  [myOrderData, window.__myRepair].forEach(x => { if(x && x.tracked && !savedCodes().some(y => y.code === x.number)) rememberCode(x); });
  const list = savedCodes();
  if(!list.length){ box.innerHTML = ""; return; }
  box.innerHTML = `<div class="mycodes"><div class="mc-head"><span class="meta">On this device</span><span class="note">${list.length} saved</span></div>
    <ul>${list.map(x => `<li class="${x.code === trackShown ? "on" : ""}"><button class="mc-open" type="button" data-code="${esc(x.code)}">
      <svg aria-hidden="true"><use href="#i-${x.kind === "repair" ? "wrench" : "laptop"}"/></svg>
      <span class="mc-main"><b class="tnum">${esc(x.code)}</b><small>${esc(x.label)}</small></span>
      <span class="mc-st" data-mcst="${esc(x.code)}">${esc(codeStatus[x.code] || "")}</span></button>
      <button class="mc-x" type="button" data-forget="${esc(x.code)}" aria-label="Remove ${esc(x.code)} from this device">×</button></li>`).join("")}</ul>
    <p class="note">Saved in this browser only. Your code works on any device.</p></div>`;
  box.querySelectorAll("[data-code]").forEach(b => b.onclick = () => { $("#trackCode").value = b.dataset.code; lookupTrack(b.dataset.code); });
  box.querySelectorAll("[data-forget]").forEach(b => b.onclick = () => forgetCode(b.dataset.forget));
  if(db) list.forEach(x => {
    if(codeStatus[x.code] !== undefined) return; codeStatus[x.code] = "";
    db.doc("track/" + x.code).get().then(sn => { if(!sn.exists) return; const td = sn.data(), ps = planSummary(td.plan); codeStatus[x.code] = statusName(td) + (ps ? (ps.next ? ` · Plan ${ps.count}/${ps.n} paid` : " · Plan paid") : ""); const el = box.querySelector(`[data-mcst="${x.code}"]`); if(el) el.textContent = codeStatus[x.code]; }).catch(() => {});
  });
}
/* ================= pages ================= */
const PAGES = { home:"Paradosis", laptops:"Laptops", repairs:"Repairs", track:"Track", delivery:"Delivery and payment", faq:"FAQ", policies:"Policies", staff:"Staff" };
const POL_ALIAS = { "repair-agreement":"pol-repair", terms:"pol-sale", privacy:"pol-privacy", "plan-agreement":"pol-plan", "payment-policy":"pol-pay", "autopay-authorization":"pol-autopay",
  warranty:"pol-warranty", "unclaimed-property":"pol-unclaimed", "site-terms":"pol-site", "handoff-policy":"pol-handoff", "e-sign":"pol-esign" };
/* The laptop shop is hidden unless the address carries ?shop=true. Nothing is remembered:
   every visit to the laptops needs the parameter in the link. */
let SHOP = (() => {
  try { sessionStorage.removeItem("paradosis-shop"); } catch(e){}
  try { return new URLSearchParams(location.search).get("shop") === "true"; } catch(e){ return false; }
})();
function applyShop(){ document.body.classList.toggle("shop-on", SHOP); document.body.classList.toggle("shop-off", !SHOP); }
applyShop();
let currentPage = "home";
function route(){
  let h = location.hash.replace(/^#/, "");
  if(h === "office") h = "staff";
  if(h === "shop") h = "laptops";
  if(h === "laptops" && !SHOP) h = "repairs";
  const polTarget = POL_ALIAS[h]; if(polTarget) h = "policies";
  if(!PAGES[h] || h === "top") h = "home";
  const changed = h !== currentPage; currentPage = h;
  document.querySelectorAll("[data-page]").forEach(el => { el.hidden = el.dataset.page !== h; });
  document.querySelectorAll("[data-nav]").forEach(a => { if(a.dataset.nav === h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#statusStrip").hidden = h === "staff";
  document.title = h === "home" ? "Paradosis" : PAGES[h] + " · Paradosis";
  const n = Object.keys(PAGES).indexOf(h) + 1; if($("#tbSheet")) $("#tbSheet").textContent = String(n).padStart(2, "0") + " / " + String(Object.keys(PAGES).length).padStart(2, "0") + " · " + (h === "home" ? "Home" : PAGES[h]);
  if(h === "track") renderMyCodes();
  if(polTarget){ if($("#drawer")?.classList.contains("on")) closeCart(); setTimeout(() => document.getElementById(polTarget)?.scrollIntoView({ behavior:"instant", block:"start" }), 30); }
  else if(changed || h !== "home") window.scrollTo(0, 0);
  if(h === "policies") document.querySelectorAll("[data-polnav]").forEach(a => a.toggleAttribute("aria-current", a.dataset.polnav === (polTarget || "pol-repair")));
  if(h === "staff" && !isOwner) setTimeout(() => $("#officeCode")?.focus(), 80);
}
window.addEventListener("hashchange", route);

/* ================= header iris: the opening narrows on hover ================= */
function irisPath(R, r){
  const n = 10, a0 = -Math.PI/2, V = Array.from({ length:n }, (_, k) => [r*Math.cos(a0 + 2*Math.PI*k/n), r*Math.sin(a0 + 2*Math.PI*k/n)]);
  return V.map((a, k) => { const b = V[(k+1) % n]; let dx = b[0]-a[0], dy = b[1]-a[1]; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
    const B = 2*(b[0]*dx + b[1]*dy), Cc = b[0]*b[0] + b[1]*b[1] - R*R, t = (-B + Math.sqrt(B*B - 4*Cc)) / 2;
    return `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${(b[0]+dx*t).toFixed(2)} ${(b[1]+dy*t).toFixed(2)}`; }).join(" ");
}
(function(){
  const p = $("#irisPath"), brand = document.querySelector(".brand"); if(!p || !brand) return;
  let cur = 12, raf = 0;
  const go = to => { cancelAnimationFrame(raf); const from = cur, t0 = performance.now(), dur = reduceMotion ? 1 : 420;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); cur = from + (to - from) * e; p.setAttribute("d", irisPath(46, cur)); if(k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); };
  brand.addEventListener("mouseenter", () => go(4)); brand.addEventListener("mouseleave", () => go(12));
  brand.addEventListener("focus", () => go(4)); brand.addEventListener("blur", () => go(12));
  if(!reduceMotion){ cur = 22; p.setAttribute("d", irisPath(46, cur)); setTimeout(() => go(12), 300); }
})();

/* ================= stamps ================= */
const ORDER_STAMP = { new:["Pending","warn"], prep:["In prep","info"], delivered:["Delivered","good"], cancelled:["Cancelled","bad"] };
const REPAIR_STAMP = { received:["Price pending","warn"], quoted:["Price ready","info"], approved:["Approved","good"], declined:["Declined","bad"], repairing:["On the bench","info"], ready:["Ready","good"], returned:["Returned","dim"] };
function stamp(label, tone, cls){ return `<span class="stamp t-${tone} ${cls || ""}">${esc(label)}</span>`; }
function slot(inner, label, cls){ return `<span class="slot ${cls || ""}"><span class="slot-l">${esc(label || "Status")}</span>${inner}</span>`; }
function orderStamp(o, cls){ const [l, t] = ORDER_STAMP[o.status] || ORDER_STAMP.new; return stamp(l, t, cls); }
function repairStamp(r, cls){ const due = repairDue(r); if(due) return stamp(due.stage === "plan" ? `Plan ${due.idx + 1}/${due.n} due` : due.stage === "deposit" ? "Down pay due" : "Held · pay", "warn", cls); const [l, t] = REPAIR_STAMP[r.status] || REPAIR_STAMP.received; return stamp(l, t, cls); }
function payStamp(o, cls){ const pd = planDue(o); return o.paid ? stamp("Paid", "good", cls) : pd ? stamp(`Plan ${pd.idx + 1}/${pd.n} due`, "warn", cls) : o.pay === "online" ? stamp("Payment due", "warn", cls) : stamp("Cash at hand-off", "dim", cls); }
let lastOrderKey = null, lastRepairKey = null;
function bumpCart(){ const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }

/* ================= boot ================= */
renderViewTabs(); showModel(currentModel, false);
setDevice("phone"); syncRepairDrop();
applySettings(null); renderCart();
restoreRepairDraft();
function armDelete(sel, run, msg){
  document.querySelectorAll(sel).forEach(b => b.onclick = async () => {
    if(b.dataset.arm !== "1"){ b.dataset.arm = "1"; b.classList.add("arm"); b.textContent = "Tap again"; setTimeout(() => { if(b.isConnected){ b.dataset.arm = ""; b.classList.remove("arm"); b.textContent = "Delete"; } }, 4000); return; }
    b.disabled = true;
    try { await run(b); toast(msg); } catch(e){ b.disabled = false; toast("Couldn't delete that. Check your connection."); }
  });
}

/* ---------- staff lock: layer 1 passcode (PBKDF2), layer 2 staff account, layer 3 database rules ---------- */
const PASS = { salt:"f3ae47bb79050f6238606e9959e891a3", iterations:210000, hash:"d46a78c1e1d54e721bf18ced3ff8381f1490c675642da14b969aa241279dcbcc" };
const LOCK_KEY = "paradosis-lock";
const hex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,"0")).join("");
const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x,16)));
async function checkPasscode(code){
  if(!window.crypto?.subtle) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name:"PBKDF2", hash:"SHA-256", salt:unhex(PASS.salt), iterations:PASS.iterations }, key, 256);
  const a = hex(bits), b = PASS.hash; let diff = a.length ^ b.length;
  for(let i = 0; i < Math.min(a.length, b.length); i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function lockState(){ return store.get(LOCK_KEY, { fails:0, until:0, strikes:0 }); }
function setLayer(n, state){ const el = $("#layer" + n); if(el){ el.classList.toggle("ok", state === "ok"); el.classList.toggle("busy", state === "busy"); } }
function showOffice(go){ if(go && currentPage !== "staff") location.hash = "#staff"; }
function routeHash(){ route(); }

let fb = null, unsubs = [], officeUnsubs = [], idleT = null;
const CFG = window.PARADOSIS_CONFIG || {};
const configured = !!(window.firebase && CFG.firebase && CFG.firebase.apiKey && !/^YOUR/.test(CFG.firebase.apiKey));
/* Artifact mode: when opened as a Claude artifact (no Firebase), the same store runs on the artifact's built-in database. */
const ARTIFACT = !configured && !!(window.claude && window.claude.use);

function detach(list){ list.splice(0).forEach(u => { try { u(); } catch(e){} }); }
function bumpIdle(){ if(!isOwner) return; clearTimeout(idleT); idleT = setTimeout(() => lockOffice("Locked after 15 minutes without activity."), 15 * 60 * 1000); }
["pointerdown","keydown","scroll"].forEach(ev => window.addEventListener(ev, bumpIdle, { passive:true }));

async function lockOffice(msg){
  isOwner = false; clearTimeout(idleT); detach(officeUnsubs);
  $("#officeApp").hidden = true; $("#officeLock").hidden = false; [1,2,3].forEach(n => setLayer(n, ""));
  try { sessionStorage.removeItem("paradosis-staff"); } catch(e){}
  if(fb && fb.auth.currentUser && !fb.auth.currentUser.isAnonymous){
    try { await fb.auth.signOut(); } catch(e){}
  }
  if(msg){ $("#lockErr").textContent = msg; $("#lockErr").hidden = false; }
}
$("#lockOffice").addEventListener("click", () => { lockOffice(); toast("Back office locked"); });

function openOffice(){
  isOwner = true; setLayer(1,"ok"); setLayer(2,"ok"); setLayer(3,"ok");
  $("#officeLock").hidden = true; $("#officeApp").hidden = false; showOffice(false);
  fillSettingsForm(); renderToolsPanel(true); bumpIdle();
  officeUnsubs.push(db.collection("orders").onSnapshot(renderOrders, () => { $("#ownerNote").textContent = "The database refused access. Check that this account is listed under PARADOSIS/admins."; }));
  officeUnsubs.push(db.collection("repairs").onSnapshot(renderRepairs, () => {}));
  officeUnsubs.push(db.collection("billing").onSnapshot(snap => { bills = {}; snap.docs.forEach(d => bills[d.id] = d.data() || {}); if(lastOrdersSnap) renderOrders(lastOrdersSnap); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); if(invCtx && $("#invDrawer").classList.contains("on")){ renderInvHist(); renderInvPlan(); } }, () => {}));
  officeUnsubs.push(db.collection("planreq").onSnapshot(snap => { planReqs = {}; snap.docs.forEach(d => planReqs[d.id] = d.data()); if(lastOrdersSnap) renderOrders(lastOrdersSnap); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); }, () => {}));
  officeUnsubs.push(db.collection("inventory").onSnapshot(renderStock, () => {}));
  officeUnsubs.push(db.collection("autopay").onSnapshot(snap => { autopays = {}; snap.docs.forEach(d => { const v = d.data(); if(v && typeof v === "object") autopays[d.id] = v; }); if(lastRepairsSnap) renderRepairs(lastRepairsSnap); if(lastOrdersSnap) renderOrders(lastOrdersSnap); }, () => {}));
  officeUnsubs.push(db.collection("feedback").onSnapshot(snap => { fbAll = {}; snap.docs.forEach(d => { const v = d.data(); if(v && typeof v === "object") fbAll[d.id] = v; }); renderFeedback(); renderKpis(); }, () => {}));
  officeUnsubs.push(db.collection("payments").onSnapshot(snap => { allPayments = {}; snap.docs.forEach(d => { allPayments[d.id] = d.data() || {}; }); if(lastOrdersSnap) renderOrders(lastOrdersSnap); }, () => {}));
  startPlus();
}

$("#lockForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#lockErr"), btn = $("#lockBtn"), input = $("#officeCode");
  const fail = text => { err.textContent = text; err.hidden = false; btn.disabled = false; btn.textContent = "Unlock"; };
  err.hidden = true;
  const st = lockState();
  if(Date.now() < st.until){ return fail(`Too many tries. Try again in ${Math.ceil((st.until - Date.now())/60000)} min.`); }
  if(!configured && !ARTIFACT){ return fail("Firebase isn't set up yet. Fill in the settings block at the top of assets/js/paradosis.js."); }
  if(!ARTIFACT && !CFG.adminEmail){ return fail("Add the staff account email (adminEmail) to the settings block at the top of assets/js/paradosis.js."); }
  btn.disabled = true; btn.textContent = "Checking…"; setLayer(1,"busy");
  const code = input.value;
  // Layer 1: passcode, checked against a salted PBKDF2 hash (the passcode itself is not in this file)
  if(!(await checkPasscode(code))){
    setLayer(1,"");
    st.fails += 1;
    if(st.fails >= 5){ st.strikes += 1; st.until = Date.now() + 5 * 60000 * st.strikes; st.fails = 0; }
    store.set(LOCK_KEY, st);
    return fail(st.until > Date.now() ? `Too many tries. Locked for ${5 * st.strikes} minutes.` : `That passcode isn't right. ${5 - st.fails} tries left.`);
  }
  store.set(LOCK_KEY, { fails:0, until:0, strikes:0 });
  if(ARTIFACT){
    input.value = "";
    const owner = !!window.__pdOwner;
    setLayer(1,"ok"); setLayer(2, owner ? "ok" : "");
    if(!db) return fail("The store's database isn't available in this view.");
    if(!owner){ return fail("Only the store owner's account can open the back office."); }
    setLayer(3,"ok"); btn.disabled = false; btn.textContent = "Unlock"; openOffice(); return;
  }
  setLayer(1,"ok"); setLayer(2,"busy");
  // Layer 2: the passcode is also the staff account's Firebase Auth password
  try {
    await fb.auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
    try { sessionStorage.setItem("paradosis-staff", "1"); } catch(e2){}
    await fb.auth.signInWithEmailAndPassword(CFG.adminEmail, code);
  } catch(e){
    setLayer(2,""); try { sessionStorage.removeItem("paradosis-staff"); } catch(e2){}
    return fail("The staff account sign-in failed. Check the account email and that its password matches the passcode.");
  } finally { input.value = ""; }
  // Layer 3 runs in onAuthStateChanged: the database must list this account under PARADOSIS/admins
});

async function onUser(u){
  detach(unsubs); detach(officeUnsubs); isOwner = false;
  if(!u){
    try { await fb.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); await fb.auth.signInAnonymously(); } catch(e){}
    return;
  }
  myId = u.uid;
  if(u.isAnonymous){
    unsubs.push(db.doc("orders/" + myId).onSnapshot(s => renderMyOrder(s.exists ? s.data() : null)));
    unsubs.push(db.doc("repairs/" + myId).onSnapshot(s => renderMyRepair(s.exists ? s.data() : null)));
    unsubs.push(db.collection("payments/" + myId).onSnapshot(snap => { myPayments = snap.docs.map(d => d.data()); renderMyOrder(myOrderData); }, () => {}));
    return;
  }
  // signed in as staff
  renderMyOrder(null); renderMyRepair(null);
  let passed = false; try { passed = sessionStorage.getItem("paradosis-staff") === "1"; } catch(e){}
  if(!passed){ await fb.auth.signOut(); return; }
  setLayer(3,"busy");
  let isAdmin = false;
  try { isAdmin = (await fb.rtdb.ref("PARADOSIS/admins/" + u.uid).once("value")).val() === true; } catch(e){ isAdmin = false; }
  if(!isAdmin){ setLayer(3,""); await lockOffice(`This account isn't allowed in the back office yet. In the Realtime Database, add PARADOSIS/admins/${u.uid} = true.`); return; }
  $("#lockErr").hidden = true; $("#lockBtn").disabled = false; $("#lockBtn").textContent = "Unlock";
  openOffice();
}

if(configured){
  try {
    const app = firebase.apps.find(a => a.name === "paradosis") || firebase.initializeApp(CFG.firebase, "paradosis");
    fb = { auth: app.auth(), rtdb: app.database() }; window.__fb = fb;
    db = makeDb(fb.rtdb);
    db.doc("settings").onSnapshot(s => { if(s.exists) applySettings(s.data()); });
    fb.auth.onAuthStateChanged(onUser);
  } catch(e){ db = null; }
}
else if(ARTIFACT){ /* artifact database */ }
if(ARTIFACT){
  (async () => {
    try {
      const [cdb, cuser] = await Promise.all([claude.use("db"), claude.use("user")]);
      if(!cdb) return;
      const mapDoc = p => p === "settings" ? "store/settings" : p;
      const snapOf = s => ({ exists: !!(s && s.exists), data: () => (s && s.data ? s.data() : null) });
      db = {
        doc: p => { const r = cdb.doc(mapDoc(p)); return {
          set: v => r.set(v), update: v => r.update(v), delete: () => r.delete(), get: () => r.get().then(snapOf),
          onSnapshot: (ok, bad) => r.onSnapshot(s => ok(snapOf(s)), bad || (() => {}))
        }; },
        collection: p => ({ onSnapshot: (ok, bad) => {
          if(p.split("/").length % 2 === 0){ ok({ docs:[] }); return () => {}; }
          return cdb.collection(p).onSnapshot(s => ok({ docs: s.docs.map(d => ({ id:d.id, data: () => d.data() })) }), bad || (() => {}));
        } })
      };
      db.doc("settings").onSnapshot(s => { if(s.exists) applySettings(s.data()); });
      if(cuser){ myId = await cuser.id(); const own = !!(await cuser.isOwner()); isOwner = false; window.__pdOwner = own; }
      if(myId){
        unsubs.push(db.doc("orders/" + myId).onSnapshot(s => renderMyOrder(s.exists ? s.data() : null)));
        unsubs.push(db.doc("repairs/" + myId).onSnapshot(s => renderMyRepair(s.exists ? s.data() : null)));
      }
    } catch(e){ db = null; }
  })();
}
route();
{ const qp = new URLSearchParams(location.search).get("track"); if(qp){ if(location.hash !== "#track") location.hash = "#track"; const go = () => db ? lookupTrack(qp) : setTimeout(go, 400); setTimeout(go, 300); } }

/* ================= back office: customers, money, team, tickets ================= */
/* Two people run the bench. Tickets, shifts, and expenses name one of them. */
const TEAM = ["Marshall", "Alan"];
const EXP_CATS = ["Parts", "Laptops", "Tools", "Supplies", "Shipping", "Marketing", "Fees", "Other"];
let expRows = [], hourRows = [], teamGoal = 0, moneyRange = "week", custFilter = "";
const plusId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dayOf = iso => { const d = new Date(iso); return isNaN(d) ? "" : ymd(d); };
const weekStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const quoteNum = q => Number(String(q || "").replace(/[^0-9.]/g, "")) || 0;
const r2p = n => Math.round((Number(n) || 0) * 100) / 100;
function rangeOf(k){
  const now = new Date(), t = ymd(now);
  if(k === "today") return [t, t, "Today"];
  if(k === "week") return [ymd(weekStart(now)), t, "This week"];
  if(k === "month") return [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), t, now.toLocaleDateString("en-US", { month:"long" })];
  if(k === "last30") return [ymd(addD(now, -29)), t, "Last 30 days"];
  return ["0000-00-00", "9999-99-99", "All time"];
}
const inRange = (day, [a, b]) => !!day && day >= a && day <= b;
const myLastRepairs = () => lastRepairsSnap ? sortNew(lastRepairsSnap) : [];
const myLastOrders = () => lastOrdersSnap ? sortNew(lastOrdersSnap) : [];

/* Every finished job, with what it earned and anything still owed on it. */
function finishedJobs(){
  const out = [];
  myLastRepairs().filter(r => r.status === "returned").forEach(r => {
    const m = repairMoney(r), rows = planRows(r.plan), lined = m.lines.length > 0;
    const labor = lined ? m.fees : quoteNum(r.quote), parts = lined ? m.items : 0, tax = lined ? m.tax : 0;
    const owed = rows ? r2p(rows.filter(x => !x.paid).reduce((s, x) => s + x.amount, 0)) : lined ? r2p((r.depositPaid ? 0 : m.fees) + (r.balancePaid ? 0 : m.balance)) : 0;
    const days = r.placedAt && r.backAt ? Math.max(0, (new Date(r.backAt) - new Date(r.placedAt)) / 864e5) : null;
    out.push({ kind:"repair", r, day: dayOf(r.backAt || r.placedAt), name:r.name, contact:r.contact, labor, parts, laptops:0, tax, owed, total: r2p(labor + parts + tax), days, tech:r.tech || "", what: issuesOf(r)[0] || r.issue || "Repair" });
  });
  myLastOrders().filter(o => o.status === "delivered").forEach(o => {
    const rows = planRows(o.plan), total = Number(o.total) || 0;
    const owed = rows ? r2p(rows.filter(x => !x.paid).reduce((s, x) => s + x.amount, 0)) : o.paid ? 0 : total;
    out.push({ kind:"order", r:o, day: o.date || dayOf(o.placedAt), name:o.name, contact:o.contact, labor:0, parts:0, laptops:total, tax:0, owed, total, days:null, tech:"", what:"Laptop order" });
  });
  return out;
}
function moneyFor(range){
  const jobs = finishedJobs().filter(j => inRange(j.day, range)), exps = expRows.filter(e => inRange(e.at, range));
  const sum = (arr, k) => r2p(arr.reduce((s, x) => s + (Number(x[k]) || 0), 0));
  const labor = sum(jobs, "labor"), parts = sum(jobs, "parts"), laptops = sum(jobs, "laptops"), spent = sum(exps, "amount");
  return { jobs, exps, labor, parts, laptops, tax: sum(jobs, "tax"), owed: sum(jobs, "owed"), spent, income: r2p(labor + parts + laptops), profit: r2p(labor + parts + laptops - spent),
    repairs: jobs.filter(j => j.kind === "repair").length, orders: jobs.filter(j => j.kind === "order").length };
}

/* ---- Money: reports, expenses, day-end ---- */
function renderMoney(){
  const el = $("#mxSum"); if(!el) return;
  const range = rangeOf(moneyRange), m = moneyFor(range), turn = m.jobs.filter(j => j.days !== null);
  const cell = (k, v, note, cls) => `<div><span class="meta">${k}</span><b class="tnum ${cls || ""}">${v}</b>${note ? `<small class="sub">${note}</small>` : ""}</div>`;
  el.innerHTML = cell("Repairs done", m.repairs, turn.length ? `${(turn.reduce((s, j) => s + j.days, 0) / turn.length).toFixed(1)} days on average` : "")
    + cell("Labor earned", money(m.labor), "What we keep from repairs")
    + cell("Parts charged", money(m.parts), "Paid back at cost")
    + cell("Laptop sales", money(m.laptops), `${m.orders} order${m.orders === 1 ? "" : "s"} delivered`)
    + cell("Spent", money(m.spent), `${m.exps.length} expense${m.exps.length === 1 ? "" : "s"}`)
    + cell("Profit", money(m.profit), "Income minus spending", m.profit < 0 ? "c-bad" : m.profit > 0 ? "c-good" : "")
    + cell("Sales tax collected", money(m.tax), "Owed to Indiana")
    + cell("Still owed to us", money(m.owed), "On finished jobs", m.owed ? "c-warn" : "");
  $("#mxRangeName").textContent = range[2];
  /* Startup payback: labor earned so far against what the tools cost */
  const all = moneyFor(rangeOf("all")), tools = r2p(expRows.filter(e => e.cat === "Tools").reduce((s, e) => s + (Number(e.amount) || 0), 0));
  $("#mxPayback").innerHTML = tools ? (() => { const pct = Math.min(100, Math.round(all.labor / tools * 100)); return `<div class="row" style="justify-content:space-between"><span class="meta">Tools paid back</span><span class="tnum">${money(all.labor)} of ${money(tools)}</span></div>
    <div class="mx-bar"><i style="width:${pct}%"></i></div><p class="sub">${pct >= 100 ? "The tools have paid for themselves." : `${money(r2p(tools - all.labor))} more in labor and the tools are paid off.`}</p>`; })()
    : `<p class="sub">Log the tools you buy as <b>Tools</b> expenses and this tracks when labor pays them back.</p>`;
  /* What we fix most */
  const kinds = {}; m.jobs.filter(j => j.kind === "repair").forEach(j => { kinds[j.what] = (kinds[j.what] || 0) + 1; });
  const top = Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = top.length ? top[0][1] : 1;
  $("#mxTop").innerHTML = top.length ? top.map(([k, n]) => `<li><span>${esc(k)}</span><span class="mx-bar sm"><i style="width:${Math.round(n / mx * 100)}%"></i></span><b class="tnum">${n}</b></li>`).join("") : `<li class="empty-n">No repairs finished in this range.</li>`;
  /* Expenses list */
  const ex = m.exps.slice().sort((a, b) => String(b.at).localeCompare(String(a.at)) || String(b.createdAt).localeCompare(String(a.createdAt)));
  $("#expBody").innerHTML = ex.length ? ex.map(e => `<tr><td class="tnum">${esc(fmtDate(parseYmd(e.at)))}</td><td>${esc(e.what)}${e.note ? `<div class="sub">${esc(e.note)}</div>` : ""}</td><td>${esc(e.cat)}</td><td>${esc(e.how || "")}</td><td>${esc(e.by || "")}</td><td class="tnum">${money(e.amount)}</td>
    <td class="acts-cell"><div class="acts"><button class="del" type="button" data-xdel="${esc(e.id)}">Delete</button></div></td></tr>`).join("")
    : `<tr><td colspan="7" class="empty">${expRows.length ? "No expenses in this range." : "Nothing logged yet. Add parts, tools, and supplies as you buy them."}</td></tr>`;
  labelRows($("#expBody"));
  armDelete("[data-xdel]", b => db.doc("expenses/" + b.dataset.xdel).delete(), "Expense removed");
  const byCat = {}; m.exps.forEach(e => { byCat[e.cat] = r2p((byCat[e.cat] || 0) + (Number(e.amount) || 0)); });
  $("#expCats").innerHTML = Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<span class="chipbtn" style="cursor:default">${esc(c)} <b class="tnum">${money(v)}</b></span>`).join("") : "";
}
function dayEndText(){
  const t = rangeOf("today"), m = moneyFor(t), reps = myLastRepairs(), ords = myLastOrders();
  const open = reps.filter(r => !["returned","declined"].includes(r.status)), late = open.filter(r => r.due && r.due < t[0]);
  const lines = [`Paradosis day-end · ${fmtDate(new Date())}`, "",
    `Repairs handed back: ${m.repairs} (labor ${money(m.labor)}, parts ${money(m.parts)})`,
    `Laptops delivered: ${m.orders} (${money(m.laptops)})`,
    `Spent today: ${money(m.spent)}${m.exps.length ? " · " + m.exps.map(e => `${e.what} ${money(e.amount)}`).join(", ") : ""}`,
    `Profit today: ${money(m.profit)}`,
    `Sales tax collected: ${money(m.tax)}`,
    `Still owed on finished jobs: ${money(moneyFor(rangeOf("all")).owed)}`, "",
    `Open repairs: ${open.length} (${open.filter(r => r.status === "repairing").length} on the bench, ${open.filter(r => r.status === "ready").length} ready to go back)`,
    `Open orders: ${ords.filter(o => !["delivered","cancelled"].includes(o.status)).length}`,
    `Past their due date: ${late.length}${late.length ? " · " + late.map(r => r.number).join(", ") : ""}`,
    `Hours today: ${TEAM.map(p => `${p} ${minsText(shiftMins(p, t))}`).join(", ")}`];
  return lines.join("\n");
}
function csvOf(rows){ return rows.map(r => r.map(v => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\n"); }
function exportMoney(){
  const range = rangeOf(moneyRange), m = moneyFor(range);
  const rows = [["Date", "Type", "Customer or item", "Category", "Labor", "Parts", "Laptops", "Sales tax", "Spent", "Still owed"]];
  m.jobs.forEach(j => rows.push([j.day, j.kind === "repair" ? "Repair" : "Order", j.kind === "repair" ? `${j.r.number} ${j.name} · ${j.what}` : `${j.r.number} ${j.name}`, j.tech, j.labor, j.parts, j.laptops, j.tax, "", j.owed]));
  m.exps.forEach(e => rows.push([e.at, "Expense", e.what, e.cat, "", "", "", "", e.amount, ""]));
  rows.sort((a, b) => a === rows[0] ? -1 : b === rows[0] ? 1 : String(a[0]).localeCompare(String(b[0])));
  const blob = new Blob([csvOf(rows)], { type:"text/csv" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `paradosis-${moneyRange}-${ymd(new Date())}.csv`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---- Customers: everyone who has booked or bought, built from repairs and orders ---- */
const custKey = (contact, name) => { const c = String(contact || "").trim().toLowerCase(), d = c.replace(/\D/g, ""); return c.includes("@") ? c : d.length >= 7 ? d.slice(-10) : String(name || "").trim().toLowerCase(); };
function customerList(){
  const map = {}, fin = finishedJobs();
  const touch = (x, kind) => { const k = custKey(x.contact, x.name); if(!k) return null;
    const c = map[k] || (map[k] = { key:k, name:x.name, contact:x.contact, repairs:0, orders:0, open:0, spent:0, owed:0, last:"" });
    if(String(x.placedAt) > c.last){ c.last = String(x.placedAt); c.name = x.name || c.name; c.contact = x.contact || c.contact; }
    c[kind]++; return c; };
  myLastRepairs().forEach(r => { const c = touch(r, "repairs"); if(c && !["returned","declined"].includes(r.status)) c.open++; });
  myLastOrders().filter(o => o.status !== "cancelled").forEach(o => { const c = touch(o, "orders"); if(c && o.status !== "delivered") c.open++; });
  fin.forEach(j => { const c = map[custKey(j.contact, j.name)]; if(c){ c.spent = r2p(c.spent + j.total); c.owed = r2p(c.owed + j.owed); } });
  return Object.values(map).map(c => ({ ...c, visits: c.repairs + c.orders, vip: c.repairs + c.orders >= 3 || c.spent >= 300 }));
}
function renderCustomers(){
  const el = $("#custBody"); if(!el) return;
  const all = customerList(), q = ($("#cu-q").value || "").trim().toLowerCase();
  const list = all.filter(c => (!custFilter || (custFilter === "vip" ? c.vip : custFilter === "owes" ? c.owed > 0 : custFilter === "open" ? c.open > 0 : custFilter === "back" ? c.visits >= 2 : true))
    && (!q || [c.name, c.contact].join(" ").toLowerCase().includes(q))).sort((a, b) => b.last.localeCompare(a.last));
  const back = all.filter(c => c.visits >= 2).length;
  $("#custSum").innerHTML = `<div><span class="meta">Customers</span><b class="tnum">${all.length}</b></div><div><span class="meta">Came back</span><b class="tnum">${back}</b><small class="sub">${all.length ? Math.round(back / all.length * 100) : 0}% of everyone</small></div>
    <div><span class="meta">Regulars</span><b class="tnum">${all.filter(c => c.vip).length}</b><small class="sub">3+ visits or $300+</small></div><div><span class="meta">Owe us</span><b class="tnum ${all.some(c => c.owed) ? "c-warn" : ""}">${money(all.reduce((s, c) => s + c.owed, 0))}</b></div>`;
  $("#cu-count").textContent = list.length === all.length ? `${all.length} total` : `Showing ${list.length} of ${all.length}`;
  el.innerHTML = list.length ? list.map(c => { const k = esc(c.key); return `<tr>
    <td>${esc(c.name)}${c.vip ? ` <span class="cu-tag">Regular</span>` : c.visits === 1 ? ` <span class="cu-tag new">New</span>` : ""}</td>
    <td>${esc(c.contact)}</td>
    <td class="tnum">${c.repairs ? `${c.repairs} repair${c.repairs === 1 ? "" : "s"}` : ""}${c.repairs && c.orders ? "<br>" : ""}${c.orders ? `${c.orders} order${c.orders === 1 ? "" : "s"}` : ""}</td>
    <td class="tnum">${money(c.spent)}${c.owed ? `<div class="sub c-warn">Owes ${money(c.owed)}</div>` : ""}</td>
    <td class="tnum">${c.last ? esc(fmtDate(new Date(c.last))) : ""}${c.open ? `<div class="sub c-info">${c.open} open</div>` : ""}</td>
    <td class="acts-cell"><div class="acts">${c.repairs ? `<button class="del" type="button" data-cugo="repairs" data-k="${k}">Repairs</button>` : ""}${c.orders ? `<button class="del" type="button" data-cugo="orders" data-k="${k}">Orders</button>` : ""}<button class="del" type="button" data-cucopy="${esc(c.contact)}">Copy contact</button></div></td></tr>`; }).join("")
    : `<tr><td colspan="6" class="empty">${all.length ? "Nobody matches that." : "Customers show up here after their first repair or order."}</td></tr>`;
  labelRows(el);
  el.querySelectorAll("[data-cugo]").forEach(b => b.onclick = () => {
    const c = all.find(x => x.key === b.dataset.k); if(!c) return;
    if(b.dataset.cugo === "repairs"){ $("#rf-q").value = c.contact || c.name; $("#rf-status").value = ""; if(lastRepairsSnap) renderRepairs(lastRepairsSnap); }
    else { $("#of-q").value = c.contact || c.name; $("#of-status").value = ""; $("#of-unpaid").checked = false; if(lastOrdersSnap) renderOrders(lastOrdersSnap); }
    showOtab(b.dataset.cugo);
    document.querySelector(`[data-opanel="${b.dataset.cugo}"]`)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block:"start" });
  });
  el.querySelectorAll("[data-cucopy]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cucopy); toast("Contact copied"); } catch(e){ toast(b.dataset.cucopy); } });
}

/* ---- Team: time clock, who did what, weekly goal ---- */
const openShift = p => hourRows.find(h => h.who === p && h.in && !h.out);
function shiftMins(p, day){
  return Math.round(hourRows.filter(h => h.who === p && dayOf(h.in) === day).reduce((s, h) => s + Math.max(0, ((h.out ? new Date(h.out) : new Date()) - new Date(h.in)) / 6e4), 0));
}
function weekMins(p, start){
  const a = start.getTime(), b = addD(start, 7).getTime();
  return Math.round(hourRows.filter(h => h.who === p && new Date(h.in).getTime() >= a && new Date(h.in).getTime() < b).reduce((s, h) => s + Math.max(0, ((h.out ? new Date(h.out) : new Date()) - new Date(h.in)) / 6e4), 0));
}
const doneInWeek = (start, who) => { const a = ymd(start), b = ymd(addD(start, 6)); return finishedJobs().filter(j => j.kind === "repair" && j.day >= a && j.day <= b && (who === undefined || j.tech === who)).length; };
function renderTeam(){
  const el = $("#clockCards"); if(!el) return;
  const ws = weekStart(new Date());
  el.innerHTML = TEAM.map(p => { const s = openShift(p), mins = s ? Math.round((Date.now() - new Date(s.in)) / 6e4) : 0;
    const open = myLastRepairs().filter(r => r.tech === p && !["returned","declined"].includes(r.status)).length;
    return `<div class="panel clock ${s ? "on" : ""}"><div class="row" style="justify-content:space-between;align-items:center"><h3>${esc(p)}</h3><span class="meta ${s ? "c-good" : ""}">${s ? "On the clock" : "Off"}</span></div>
      <p class="sub">${s ? `Since ${esc(new Date(s.in).toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" }))} · ${minsText(mins)}` : "Not clocked in"}</p>
      <dl class="clock-dl"><div><dt>This week</dt><dd class="tnum">${minsText(weekMins(p, ws))}</dd></div><div><dt>Fixed this week</dt><dd class="tnum">${doneInWeek(ws, p)}</dd></div><div><dt>Assigned, open</dt><dd class="tnum">${open}</dd></div></dl>
      <button type="button" class="btn ${s ? "btn-ghost" : "btn-bone"} btn-sm" data-clock="${esc(p)}">${s ? "Clock out" : "Clock in"}</button></div>`; }).join("");
  el.querySelectorAll("[data-clock]").forEach(b => b.onclick = async () => {
    const p = b.dataset.clock, s = openShift(p); b.disabled = true;
    try { if(s){ await db.doc("hours/" + s.id).update({ out:nowIso() }); toast(`${p} clocked out`); } else { await db.doc("hours/" + plusId("h")).set({ who:p, in:nowIso() }); toast(`${p} clocked in`); } }
    catch(e){ b.disabled = false; toast("Couldn't save that. Check your connection."); }
  });
  /* Weekly goal: green when met, red when a past week missed it */
  const goal = Number(teamGoal) || 0, now = doneInWeek(ws);
  if(document.activeElement !== $("#tm-goal")) $("#tm-goal").value = goal || "";
  const weeks = [3, 2, 1].map(n => { const s = addD(ws, -7 * n), d = doneInWeek(s); return `<span class="goal-wk ${!goal ? "" : d >= goal ? "met" : "miss"}"><b class="tnum">${d}</b><small>${esc(shortDay(s))}</small></span>`; }).join("");
  $("#goalBox").innerHTML = goal ? `<div class="row" style="justify-content:space-between"><span class="meta">This week</span><span class="tnum ${now >= goal ? "c-good" : "c-warn"}">${now} of ${goal} repairs</span></div>
    <div class="mx-bar"><i style="width:${Math.min(100, Math.round(now / goal * 100))}%"></i></div><div class="goal-wks"><span class="meta">Last 3 weeks</span>${weeks}</div>`
    : `<p class="sub">Set how many repairs you want to hand back each week. ${now} so far this week.</p>`;
  /* Shift log */
  const recent = hourRows.slice().sort((a, b) => String(b.in).localeCompare(String(a.in))).slice(0, 30);
  $("#hoursBody").innerHTML = recent.length ? recent.map(h => { const mins = Math.round(((h.out ? new Date(h.out) : new Date()) - new Date(h.in)) / 6e4), t = d => new Date(d).toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" });
    return `<tr><td>${esc(h.who)}</td><td class="tnum">${esc(fmtDate(new Date(h.in)))}</td><td class="tnum">${esc(t(h.in))}</td><td class="tnum">${h.out ? esc(t(h.out)) : `<span class="c-good">Now</span>`}</td><td class="tnum">${minsText(Math.max(0, mins))}${h.note ? `<div class="sub">${esc(h.note)}</div>` : ""}</td>
      <td class="acts-cell"><div class="acts"><button class="del" type="button" data-hdel="${esc(h.id)}">Delete</button></div></td></tr>`; }).join("")
    : `<tr><td colspan="6" class="empty">No shifts yet. Clock in above when you start on the bench.</td></tr>`;
  labelRows($("#hoursBody"));
  armDelete("[data-hdel]", b => db.doc("hours/" + b.dataset.hdel).delete(), "Shift removed");
}

/* ---- Repair tickets: tech, due date, serial, printable intake ticket ---- */
const TICKET_POLICY = ["Parts are charged at exactly what we paid. Labor is a flat fee you approve before we start.", "We don't open your photos, messages, or apps. Back up your device before you hand it over.",
  "If our repair fails within 30 days, we fix it again for free.", "The device stays with us until any balance is paid."];
function ticketHTML(r){
  const id = esc(r.id), done = ["returned","declined"].includes(r.status), late = !done && r.due && r.due < ymd(new Date());
  return `<p class="meta">Ticket${late ? ` <span class="slash">//</span> <span class="c-bad">past due</span>` : ""}</p>
    <div class="tk-fields">
      <div class="field"><label for="tt-${id}">Tech</label><select id="tt-${id}" data-ttech="${id}"><option value="">Not assigned</option>${TEAM.map(p => `<option ${r.tech === p ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></div>
      <div class="field"><label for="td-${id}">Due back</label><input id="td-${id}" type="date" data-tdue="${id}" value="${esc(r.due || "")}"></div>
      <div class="field tk-wide"><label for="ts-${id}">Serial or IMEI</label><input id="ts-${id}" data-tserial="${id}" maxlength="40" autocomplete="off" spellcheck="false" value="${esc(r.serial || "")}" placeholder="Settings › General › About"></div>
    </div>
    <div class="btn-row" style="margin:8px 0 14px"><button type="button" class="btn btn-ghost btn-sm" data-tprint="${id}">Print ticket</button><a class="btn btn-ghost btn-sm" href="https://stolenphonechecker.org/" target="_blank" rel="noopener">Lost or stolen check</a></div>`;
}
function boardTags(r){
  const late = r.due && r.due < ymd(new Date()), soon = r.due && !late && r.due <= ymd(addD(new Date(), 1));
  return `${r.tech ? `<span class="bc-flag">${esc(r.tech)}</span>` : ""}${r.due ? `<span class="bc-flag ${late ? "c-bad" : soon ? "c-warn" : ""}">${late ? "Past due · " : "Due "}${esc(shortDay(parseYmd(r.due)))}</span>` : ""}`;
}
function wireTicket(byId, upd){
  document.querySelectorAll("[data-ttech]").forEach(s => s.onchange = () => upd(s.dataset.ttech, { tech:s.value }, s.value ? `Assigned to ${s.value}` : "Unassigned"));
  document.querySelectorAll("[data-tdue]").forEach(s => s.onchange = () => upd(s.dataset.tdue, { due:s.value }, s.value ? "Due date set" : "Due date cleared"));
  document.querySelectorAll("[data-tserial]").forEach(s => s.onchange = () => upd(s.dataset.tserial, { serial:s.value.trim().slice(0, 40) }, "Serial saved"));
  document.querySelectorAll("[data-tprint]").forEach(b => b.onclick = () => printTicket(byId[b.dataset.tprint]));
}
function printTicket(r){
  if(!r) return;
  const m = repairMoney(r), it = r.intake || {}, back = r.drop === "locker" && r.returnTo !== "commons" ? `Locker ${r.locker || ""}${r.hall ? ", " + r.hall : ""}` : r.drop === "mail" ? "Mail back" : "The Commons";
  const row = (k, v) => v ? `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>` : "";
  const lines = m.lines.length ? `<table class="q">${m.lines.map(l => `<tr><td>${esc(l.name)}</td><td class="n">${l.kind === "discount" ? "−" : ""}${money(l.amount)}</td></tr>`).join("")}
      ${m.items ? `<tr><td>Indiana sales tax (7% of parts)</td><td class="n">${money(m.tax)}</td></tr>` : ""}<tr class="t"><td>Total</td><td class="n">${money(m.total)}</td></tr></table>`
    : `<p>${r.quote ? "Price: " + esc(r.quote) : "Price: free quote, sent before we start."}</p>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.number)} ticket</title><style>@page{size:letter;margin:.5in}body{font:13px/1.45 -apple-system,Segoe UI,Arial,sans-serif;color:#000;margin:0}
    h1{font:800 22px/1 Arial;letter-spacing:.06em;margin:0}.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:14px}
    .code{font:800 24px/1 ui-monospace,Menlo,Consolas,monospace}h2{font-size:11px;text-transform:uppercase;letter-spacing:.12em;margin:16px 0 6px;color:#333}
    table{border-collapse:collapse;width:100%}th{text-align:left;width:150px;font-weight:600;color:#333;vertical-align:top;padding:3px 0}td{padding:3px 0;vertical-align:top}
    .q td{border-bottom:1px solid #ccc;padding:5px 0}.q .n{text-align:right;font-variant-numeric:tabular-nums}.q .t td{font-weight:800;border-bottom:0;border-top:2px solid #000}
    .ck{columns:2;margin:0;padding:0;list-style:none}.ck li{margin:2px 0}ol{margin:0;padding-left:18px}.sig{display:flex;gap:32px;margin-top:36px}.sig div{flex:1;border-top:1px solid #000;padding-top:4px;font-size:11px}</style></head><body>
    <div class="top"><div><h1>PARADOSIS</h1><p style="margin:4px 0 0">Repair ticket · Faros Technologies</p></div><div style="text-align:right"><p class="code">${esc(r.number)}</p><p style="margin:4px 0 0">${esc(fmtDate(new Date(r.placedAt || Date.now())))}</p></div></div>
    <h2>Customer</h2><table>${row("Name", r.name)}${row("Contact", r.contact)}${row("Goes back to", back)}</table>
    <h2>Device</h2><table>${row("Device", `${DEVICES[r.device]?.one || ""} ${r.brand && !String(r.model).includes(r.brand) ? r.brand + " " : ""}${r.model || ""}`.trim())}${row("Serial or IMEI", r.serial)}${row("Problem", issuesOf(r).join(", "))}${row("Details", r.details)}${row("Part choice", partChoiceText(r))}${row("Tech", r.tech)}${row("Due back", r.due ? fmtDate(parseYmd(r.due)) : "")}</table>
    <h2>Condition when we got it</h2><ul class="ck">${INTAKE.map(([k, l]) => `<li>${it[k] ? "☑" : "☐"} ${esc(l)}</li>`).join("")}</ul>
    <h2>Price</h2>${lines}
    <h2>Our terms</h2><ol>${TICKET_POLICY.map(p => `<li>${esc(p)}</li>`).join("")}</ol><p style="margin-top:6px">Full repair agreement: ${esc(settings.siteUrl || "paradosis.farostechnologiesinc.com")}</p>
    <div class="sig"><div>Customer signature and date</div><div>Paradosis staff</div></div>
    <script>window.onload=()=>{window.print()}<\/script></body></html>`;
  const w = window.open("", "_blank", "width=820,height=900");
  if(!w){ toast("Your browser blocked the ticket window. Allow pop-ups for this site."); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---- wiring ---- */
function refreshPlus(){ if(!isOwner) return; try { renderMoney(); renderCustomers(); renderTeam(); } catch(e){} }
function startPlus(){
  const exp = $("#ex-at"); if(exp && !exp.value) exp.value = ymd(new Date());
  officeUnsubs.push(db.collection("expenses").onSnapshot(snap => { expRows = snap.docs.map(d => ({ id:d.id, ...d.data() })).filter(e => e && e.at); refreshPlus(); }, () => {}));
  officeUnsubs.push(db.collection("hours").onSnapshot(snap => { hourRows = snap.docs.map(d => ({ id:d.id, ...d.data() })).filter(h => h && h.in && h.who); refreshPlus(); }, () => {}));
  officeUnsubs.push(db.doc("team/goal").onSnapshot(s => { teamGoal = s.exists ? Number((s.data() || {}).weekly) || 0 : 0; refreshPlus(); }, () => {}));
}
$("#ex-cat").innerHTML = EXP_CATS.map(c => `<option>${esc(c)}</option>`).join("");
$("#ex-by").innerHTML = TEAM.map(p => `<option>${esc(p)}</option>`).join("");
try { const who = localStorage.getItem("paradosis-who"); if(who && TEAM.includes(who)) $("#ex-by").value = who; } catch(e){}
$("#ex-by").addEventListener("change", () => { try { localStorage.setItem("paradosis-who", $("#ex-by").value); } catch(e){} });
$("#expForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#expErr"), what = $("#ex-what").value.trim(), amount = r2p(parseFloat($("#ex-amt").value)), at = $("#ex-at").value;
  if(!what || !(amount > 0) || !at){ err.textContent = !what ? "Say what it was for." : !(amount > 0) ? "Enter what it cost." : "Pick a date."; err.hidden = false; return; }
  err.hidden = true;
  const item = { at, what:what.slice(0, 120), cat:$("#ex-cat").value, amount, how:$("#ex-how").value, by:$("#ex-by").value, note:$("#ex-note").value.trim().slice(0, 200), createdAt:nowIso() };
  try { await db.doc("expenses/" + plusId("x")).set(item); toast("Expense logged"); ["ex-what","ex-amt","ex-note"].forEach(k => $("#" + k).value = ""); }
  catch(e2){ toast("Couldn't log that. Publish the updated database rules if this keeps happening."); }
});
document.querySelectorAll("[data-mxrange]").forEach(b => b.onclick = () => { moneyRange = b.dataset.mxrange; document.querySelectorAll("[data-mxrange]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderMoney(); });
$("#dayEnd").addEventListener("click", async () => { const t = dayEndText(); $("#dayEndOut").textContent = t; $("#dayEndOut").hidden = false; try { await navigator.clipboard.writeText(t); toast("Day-end summary copied"); } catch(e){ toast("Summary is below. Select it to copy."); } });
$("#mxCsv").addEventListener("click", exportMoney);
if(ARTIFACT) $("#mxCsv").hidden = true; /* the artifact viewer can't hand out files */
$("#cu-q").addEventListener("input", renderCustomers);
document.querySelectorAll("[data-cufilter]").forEach(b => b.onclick = () => { custFilter = b.dataset.cufilter; document.querySelectorAll("[data-cufilter]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderCustomers(); });
$("#goalForm").addEventListener("submit", async e => {
  e.preventDefault(); const n = Math.max(0, Math.min(200, parseInt($("#tm-goal").value) || 0));
  try { await db.doc("team/goal").set({ weekly:n, at:nowIso() }); toast(n ? `Goal set: ${n} a week` : "Goal cleared"); } catch(e2){ toast("Couldn't save the goal"); }
});
$("#shiftForm").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, err = $("#shiftErr"), day = f.elements.day.value, a = f.elements.from.value, b = f.elements.to.value;
  const start = new Date(`${day}T${a}`), end = new Date(`${day}T${b}`);
  if(!day || !a || !b || isNaN(start) || isNaN(end) || end <= start){ err.textContent = "Pick a day, and an end time after the start."; err.hidden = false; return; }
  err.hidden = true;
  try { await db.doc("hours/" + plusId("h")).set({ who:f.elements.who.value, in:start.toISOString(), out:end.toISOString(), note:"Added by hand" }); toast("Shift added"); f.reset(); }
  catch(e2){ toast("Couldn't add that shift"); }
});
$("#sh-who").innerHTML = TEAM.map(p => `<option>${esc(p)}</option>`).join("");
setInterval(() => { if(isOwner && !document.hidden && TEAM.some(openShift)) renderTeam(); }, 60000);
