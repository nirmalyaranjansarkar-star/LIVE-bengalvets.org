import { EVENT, LAST_DATE, LAST_TIME, OPEN_DATE, POST_TO, QUOTE_EMAIL, QUOTE_PHONE, RFQ_DATE, RFQS, TERMS, bySlug } from './purchase-data';
import type { Line, Rfq, T } from './purchase-data';

/* bengalvets.org/purchase — open Requests for Quotation.
   Plain DOM inside the site's header + footer (added later by purchase-shell).
   Bengali by default, English on the switch. The online quote goes to a Google Apps Script. */

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwWEhr_RX1LUGtuH4f8DYHLpRIZaZ978w6pXQHQrpYFd5IuwivEIjqiaTa9Ykm3VJXx/exec';
const MAX_FILE = 5 * 1024 * 1024;

export type Lang = 'bn' | 'en';
const KEY = 'lang-pur';
const readLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readLang();
const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const X = (t: T) => (lang === 'bn' ? t[1] : t[0]);
const BD = '০১২৩৪৫৬৭৮৯';
const bd = (v: string | number) => (lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => BD[Number(d)]) : String(v));
const num = (n: number) => bd(n.toLocaleString('en-IN'));
const inr = (n: number) => '₹' + bd(n.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
const MON = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'] };
const longDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${bd(d)} ${MON[lang][m - 1]} ${bd(y)}`; };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const pdfName = (r: Rfq) => `/purchase/54VR-RFQ-${r.id}-${r.slug}.pdf`;
const mapSrc = (r: Rfq) => `/purchase/${r.map === 'sound' ? 'plan-sound' : r.map === 'security' ? 'plan-security' : 'plan'}`;
const lines = (r: Rfq) => r.parts.flatMap((p) => p.lines);

/* ---------- icons ---------- */
const P = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I: Record<string, string> = {
  tent: P('M12 2 1 20h3l8-13.5L20 20h3zm0 9-4.5 9h9z'),
  stage: P('M2 4h20v2H2zm1 4h18v8H3zm-1 10h20v2H2z'),
  screen: P('M21 3H3a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7v2H8v2h8v-2h-2v-2h7a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 13H3V5h18z'),
  speaker: P('M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-5 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm0 16a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'),
  food: P('M11 9H9V2H7v7H5V2H3v7a4 4 0 0 0 3.5 4v9h2.5v-9A4 4 0 0 0 11 9V2h0zm5-3v8h2.5v8H21V2a5 5 0 0 0-5 4z'),
  shield: P('M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5zm-2 16-4-4 1.4-1.4L10 14.2l6.6-6.6L18 9z'),
  balloon: P('M12 2a7 7 0 0 0-7 7c0 4 3.4 8 6 8.8V19h-1l-1 3h6l-1-3h-1v-1.2c2.6-.8 6-4.8 6-8.8a7 7 0 0 0-7-7z'),
  toilet: P('M5 2h3v6H5zm11 0h3v6h-3zM4 9h16v2a8 8 0 0 1-6 7.7V22h-4v-3.3A8 8 0 0 1 4 11z'),
  camera: P('M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'),
  pdf: P('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h5v2H8z'),
  pen: P('M3 17.2V21h3.8l11-11-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8z'),
  eye: P('M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
  mail: P('M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z'),
  hand: P('M20 6h-3V4a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v11c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM9 4h6v2H9z'),
  phone: P('M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z'),
  close: P('M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'),
  check: P('M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z'),
  map: P('M15 5.1 9 3 3 5v16l6-2.1 6 2.1 6-2V3zM15 19l-6-2.1V5l6 2.1z'),
  open: P('M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5z'),
  scale: P('M12 3c-.6 0-1 .4-1 1v1H5l-3 7c0 1.7 1.3 3 3 3s3-1.3 3-3L5.6 7H11v12H7v2h10v-2h-4V7h5.4L16 12c0 1.7 1.3 3 3 3s3-1.3 3-3l-3-7h-6V4c0-.6-.4-1-1-1z'),
  ban: P('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4 12a8 8 0 0 1 12.9-6.3L5.7 16.9A8 8 0 0 1 4 12zm8 8a8 8 0 0 1-4.9-1.7L18.3 7.1A8 8 0 0 1 12 20z'),
};
const btn = (href: string, icon: string, text: string, cls = '', attrs = '') =>
  `<a class="btn ${cls}" href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} ${attrs}>${icon}<span>${text}</span></a>`;
const bbtn = (icon: string, text: string, cls = '', attrs = '') => `<button type="button" class="btn ${cls}" ${attrs}>${icon}<span>${text}</span></button>`;

/* ================= the page ================= */
function card(r: Rfq) {
  const n = lines(r).length;
  return `<article class="rq rv" style="--rc:${r.color}">
    <div class="rq-top"><span class="rq-i">${I[r.icon]}</span><span class="rq-no">RFQ ${bd(r.id)}</span></div>
    <h3>${X(r.t)}</h3>
    <p class="rq-who">${X(r.who)}</p>
    <p class="rq-s">${X(r.short)}</p>
    <p class="rq-n">${L(`${n} lines to price`, `${bd(n)}টি লাইনে রেট`)}</p>
    <div class="acts">
      ${btn(`#rfq-${r.slug}`, I.eye, L('Read details', 'বিস্তারিত'), '', `data-open="${r.slug}"`)}
      ${btn(pdfName(r), I.pdf, 'PDF', '', `download`)}
      ${btn(`#quote-${r.slug}`, I.pen, L('Quote online', 'অনলাইনে কোটেশন'), 'pri', `data-quote="${r.slug}"`)}
    </div>
  </article>`;
}

function render(root: HTMLElement, first: boolean) {
  document.documentElement.lang = lang;
  const promises: [string, string, string, string, string][] = [
    [I.open, 'Everything is open', 'সব কিছু খোলা', 'What we need, the exact sizes and numbers, and how we choose: all on this page for anyone to read.', 'কী লাগবে, ঠিক কত মাপ ও কতগুলো, আর কীভাবে বেছে নেওয়া হবে: সবই এই পাতায়, যে কেউ পড়তে পারেন।'],
    [I.scale, 'Item-by-item comparison', 'প্রতিটি লাইন আলাদা তুলনা', 'Rates are compared line by line. Chairs can go to one vendor and the canopy to another, whoever is best for that item.', 'প্রতিটি লাইনের রেট আলাদা করে মেলানো হবে। চেয়ার একজন আর ক্যানোপি আরেকজন পেতে পারেন, যিনি সেই জিনিসে সবচেয়ে ভালো।'],
    [I.ban, 'No middle-man', 'কোনো দালাল নেই', 'Nobody needs to know anyone. Download, fill in, send. All quotes are opened together and the comparison is put up here.', 'কাউকে চেনার দরকার নেই। ডাউনলোড করুন, ভরুন, পাঠান। সব কোটেশন একসঙ্গে খোলা হবে আর তুলনা এখানেই দেওয়া হবে।'],
  ];
  const steps: [string, string, string, string][] = [
    ['Read and download', 'পড়ুন ও ডাউনলোড করুন', 'Open the trade you work in. Read what we need. Download the PDF (Bengali and English).', 'আপনার কাজের বিভাগটি খুলুন। কী লাগবে পড়ুন। PDF ডাউনলোড করুন (বাংলা ও ইংরেজি)।'],
    ['Fill in your rates', 'রেট বসান', 'Write a rate for each line you can supply. Leave the rest blank. Add GST %.', 'যে লাইনগুলো দিতে পারবেন, প্রতিটিতে রেট লিখুন। বাকিগুলো ফাঁকা রাখুন। জিএসটি % লিখুন।'],
    ['Send it', 'পাঠিয়ে দিন', 'Online on this page, or on paper by hand or post, or a scan by e-mail.', 'এই পাতায় অনলাইনে, বা কাগজে হাতে হাতে বা ডাকে, বা স্ক্যান করে ই-মেলে।'],
    ['Open opening', 'সবার সামনে খোলা', `On ${longDate(OPEN_DATE)} all quotes are opened together. The comparison comes up on this page.`, `${longDate(OPEN_DATE)} সব কোটেশন একসঙ্গে খোলা হবে। তুলনা এই পাতায় আসবে।`],
  ];
  const tl: [string, T][] = [
    [RFQ_DATE, ['Requests for quotation published', 'কোটেশনের অনুরোধ প্রকাশ']],
    [LAST_DATE, [`Last date for quotes, ${LAST_TIME[0]}`, `কোটেশন জমার শেষ দিন, ${LAST_TIME[1]}`]],
    [OPEN_DATE, ['All quotes opened together; comparison put up here', 'সব কোটেশন একসঙ্গে খোলা; তুলনা এখানে']],
    ['2026-12-20', ['Work orders given (by item)', 'কাজের আদেশ (লাইন অনুযায়ী)']],
    ['2027-01-09', ['Everything ready and tested at the ground, 2 PM', 'মাঠে সব তৈরি ও পরীক্ষা শেষ, দুপুর ২টো']],
    ['2027-01-10', ['Reunion day', 'পুনর্মিলনের দিন']],
  ];
  const today = new Date().toISOString().slice(0, 10);

  root.innerHTML = `<div class="app">
  <header class="hero rv">
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button><button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
    </div>
    <p class="kick">${L('54th Veterinary Reunion · Open purchase', '৫৪তম ভেটেরিনারি পুনর্মিলন · খোলা ক্রয়')}</p>
    <h1>${L('Purchase', 'ক্রয়')}<span>${L('Requests for quotation', 'কোটেশনের অনুরোধ')}</span></h1>
    <p class="lede">${L('Everything we need to hire or buy for the reunion is listed here, with exact sizes and numbers. Anyone can download the request, fill in rates and send it back, on paper or online. Nothing is hidden.',
      'পুনর্মিলনের জন্য যা কিছু ভাড়া নিতে বা কিনতে হবে, সব এখানে দেওয়া আছে, ঠিক মাপ ও সংখ্যা সহ। যে কেউ অনুরোধটি ডাউনলোড করে রেট বসিয়ে ফেরত পাঠাতে পারেন, কাগজে বা অনলাইনে। কিছুই লুকোনো নয়।')}</p>
    <div class="facts"><span>${L('Last date', 'শেষ দিন')}: ${longDate(LAST_DATE)}, ${X(LAST_TIME)}</span><span>${L('Opening', 'খোলা হবে')}: ${longDate(OPEN_DATE)}</span></div>
    <div class="acts hero-acts">${btn('#need', I.eye, L('See what we need', 'কী কী লাগবে দেখুন'), 'pri big')}${btn('#how', I.pen, L('How to send a quote', 'কীভাবে কোটেশন পাঠাবেন'), 'ghost')}</div>
  </header>

  <ul class="prom">${promises.map((p) => `<li class="rv"><span class="pi">${p[0]}</span><div><b>${L(p[1], p[2])}</b><p>${L(p[3], p[4])}</p></div></li>`).join('')}</ul>

  <nav class="jump" aria-label="${L('Sections', 'অংশ')}">
    <a class="tab" href="#need">${L('What we need', 'কী লাগবে')}</a><a class="tab" href="#how">${L('How to quote', 'কীভাবে কোটেশন')}</a>
    <a class="tab" href="#rules">${L('Rules', 'নিয়ম')}</a><a class="tab" href="#dates">${L('Dates and results', 'তারিখ ও ফলাফল')}</a><a class="tab" href="#plan">${L('Ground plan', 'মাঠের নকশা')}</a><a class="tab" href="#help">${L('Help', 'সাহায্য')}</a>
  </nav>

  <section id="need" class="sec c-1">
    <p class="num">${bd('01')}</p>
    <h2>${L('What we need: 9 requests for quotation', 'কী লাগবে: ৯টি কোটেশনের অনুরোধ')}</h2>
    <p class="sub">${L('One request for each trade. Each one has the exact specification, a ground plan and a rate table. Quote for one trade or several.', 'প্রতিটি কাজের জন্য একটি করে অনুরোধ। প্রতিটিতে ঠিক কী চাই, মাঠের নকশা আর রেটের তালিকা আছে। একটি বা একাধিক কাজের জন্য কোটেশন দিতে পারেন।')}</p>
    <div class="rqs">${RFQS.map(card).join('')}</div>
  </section>

  <section id="how" class="sec c-2">
    <p class="num">${bd('02')}</p>
    <h2>${L('How to send a quote', 'কীভাবে কোটেশন পাঠাবেন')}</h2>
    <ol class="steps">${steps.map((s, i) => `<li class="step rv"><span class="sn">${bd(i + 1)}</span><h3>${L(s[0], s[1])}</h3><p>${L(s[2], s[3])}</p></li>`).join('')}</ol>
    <div class="ways">
      <div class="way rv"><span class="wi">${I.pen}</span><h3>${L('Online', 'অনলাইনে')}</h3><p>${L('Press “Quote online” on the trade. Type your rates; the total adds up by itself. You get a reference number on screen.', 'বিভাগের “অনলাইনে কোটেশন” টিপুন। রেট লিখুন; মোট নিজে থেকেই যোগ হবে। স্ক্রিনে একটা রেফারেন্স নম্বর পাবেন।')}</p></div>
      <div class="way rv"><span class="wi">${I.hand}</span><h3>${L('On paper', 'কাগজে')}</h3><p>${L('Print the PDF, fill it in, sign and stamp every page. Put it in a sealed envelope marked “Quotation, 54th Vet. Reunion, RFQ no. …”. Hand it over or post it to:', 'PDF প্রিন্ট করে ভরুন, প্রতিটি পাতায় সই ও সিলমোহর দিন। মুখবন্ধ খামে “কোটেশন, ৫৪তম ভেট. পুনর্মিলন, RFQ নং …” লিখে হাতে দিন বা ডাকে পাঠান:')}</p><p class="addr">${X(POST_TO)}</p></div>
      <div class="way rv"><span class="wi">${I.mail}</span><h3>${L('By e-mail', 'ই-মেলে')}</h3><p>${L('Scan the signed PDF and send it to', 'সই করা PDF স্ক্যান করে পাঠান')} <a href="mailto:${QUOTE_EMAIL}?subject=Quotation%20for%20RFQ%20">${QUOTE_EMAIL}</a>${L(' with the RFQ number in the subject.', '-এ, বিষয়ে RFQ নম্বর লিখে।')}</p></div>
    </div>
  </section>

  <section id="rules" class="sec c-3">
    <p class="num">${bd('03')}</p>
    <h2>${L('Rules for everyone', 'সবার জন্য নিয়ম')}</h2>
    <p class="sub">${L('The same rules for every vendor and every trade.', 'প্রত্যেক বিক্রেতা ও প্রতিটি কাজের জন্য একই নিয়ম।')}</p>
    <ol class="rules">${TERMS.map((t) => `<li class="rv">${X(t)}</li>`).join('')}</ol>
  </section>

  <section id="dates" class="sec c-4">
    <p class="num">${bd('04')}</p>
    <h2>${L('Dates and results', 'তারিখ ও ফলাফল')}</h2>
    <ol class="tl">${tl.map(([d, t]) => `<li class="rv${d <= today ? ' done' : ''}"><time>${longDate(d)}</time><span>${X(t)}</span></li>`).join('')}</ol>
    <div class="info rv">${L(`Quotes received and the item-by-item comparison will appear here after the opening on ${longDate(OPEN_DATE)}.`, `${longDate(OPEN_DATE)} খোলার পর প্রাপ্ত কোটেশন আর প্রতিটি লাইনের তুলনা এখানে দেখা যাবে।`)}</div>
  </section>

  <section id="plan" class="sec c-5">
    <p class="num">${bd('05')}</p>
    <h2>${L('Ground plan for vendors', 'বিক্রেতাদের জন্য মাঠের নকশা')}</h2>
    <p class="sub">${L('Drawn to scale. All sizes in feet. North at the top. Please measure the ground yourself before you quote.', 'মাপমতো আঁকা। সব মাপ ফুটে। উপরে উত্তর। কোটেশন দেওয়ার আগে নিজে মাঠ মেপে নিন।')}</p>
    <a class="plan rv" href="/purchase/plan.jpg" target="_blank" rel="noopener"><img src="/purchase/plan-sm.jpg" alt="${L('Ground plan of the reunion, 200 by 200 feet', 'পুনর্মিলনের মাঠের নকশা, ২০০ × ২০০ ফুট')}" width="978" height="997" loading="lazy" decoding="async" /></a>
    <div class="acts">${btn('/purchase/plan.jpg', I.map, L('Open the full-size plan', 'বড় নকশা খুলুন'))}${btn('/ground-plan/', I.eye, L('3D view of the ground', 'মাঠের 3D ছবি'), 'ghost')}</div>
    <ul class="ev">${EVENT.map((e) => `<li>${X(e)}</li>`).join('')}</ul>
  </section>

  <section id="help" class="sec c-2">
    <p class="num">${bd('06')}</p>
    <h2>${L('Questions? Want to see the ground?', 'প্রশ্ন আছে? মাঠ দেখতে চান?')}</h2>
    <p class="sub">${L('Call or write to us. Every vendor gets the same answers: if one vendor asks something important, we add the answer to this page for everyone.', 'ফোন করুন বা লিখুন। প্রত্যেক বিক্রেতা একই উত্তর পাবেন: কেউ জরুরি কিছু জানতে চাইলে সেই উত্তর সবার জন্য এই পাতায় যোগ করা হবে।')}</p>
    <div class="acts">${btn('tel:+91' + QUOTE_PHONE, I.phone, bd(QUOTE_PHONE.slice(0, 5) + ' ' + QUOTE_PHONE.slice(5)), 'pri')}${btn('mailto:' + QUOTE_EMAIL, I.mail, QUOTE_EMAIL)}</div>
  </section>
  </div>
  <dialog class="dlg" id="dlg" aria-labelledby="dlg-t"></dialog>`;
  wire(root, first);
}

/* ================= details + online quote (dialog) ================= */
function itemsTable(r: Rfq) {
  return `<div class="tw"><table class="it"><thead><tr><th>${L('No.', 'নং')}</th><th>${L('Item', 'জিনিস')}</th><th>${L('Unit', 'ইউনিট')}</th><th class="r">${L('Qty', 'সংখ্যা')}</th></tr></thead>
  <tbody>${r.parts.map((p) => `<tr class="ph"><th colspan="4">${X(p.t)}</th></tr>${p.lines.map((l) => `<tr><td class="id">${l.id}</td><td>${X(l.t)}${l.s ? ` <i>${X(l.s)}</i>` : ''}</td><td>${X(l.u)}</td><td class="r">${num(l.q)}</td></tr>`).join('')}`).join('')}</tbody></table></div>`;
}

function details(r: Rfq) {
  return `<div class="dd">
    <ul class="ev">${EVENT.map((e) => `<li>${X(e)}</li>`).join('')}</ul>
    ${r.blocks.map((b) => `<h3>${X(b.h)}</h3><ul class="bl">${b.items.map((i) => `<li>${X(i)}</li>`).join('')}</ul>`).join('')}
    ${r.map ? `<h3>${L('Ground plan', 'মাঠের নকশা')}${r.map === 'sound' ? L(' with sound positions', ', সাউন্ডের জায়গা সহ') : r.map === 'security' ? L(' with security posts', ', নিরাপত্তার পোস্ট সহ') : ''}</h3>
      <a class="plan" href="${mapSrc(r)}.jpg" target="_blank" rel="noopener"><img src="${mapSrc(r)}-sm.jpg" alt="${L('Ground plan', 'মাঠের নকশা')}" width="978" height="997" loading="lazy" decoding="async" /></a>` : ''}
    <h3>${L('Lines to price', 'যে লাইনগুলোর রেট চাই')}</h3>
    ${itemsTable(r)}
    <div class="acts">${btn(pdfName(r), I.pdf, L('Download PDF (Bengali + English)', 'PDF ডাউনলোড (বাংলা + ইংরেজি)'), '', 'download')}${bbtn(I.pen, L('Quote online', 'অনলাইনে কোটেশন'), 'pri', `data-tab="q"`)}</div>
  </div>`;
}

type Draft = Record<string, string>;
const dkey = (r: Rfq) => `rfq-draft-${r.slug}`;
const loadDraft = (r: Rfq): Draft => { try { return JSON.parse(localStorage.getItem(dkey(r)) || '{}'); } catch { return {}; } };
const saveDraft = (r: Rfq, d: Draft) => { try { localStorage.setItem(dkey(r), JSON.stringify(d)); } catch { /* ignore */ } };

function field(name: string, label: string, d: Draft, opt: { type?: string; req?: boolean; ph?: string; area?: boolean; full?: boolean; attrs?: string } = {}) {
  const v = esc(d[name] || '');
  const req = opt.req ? ' required' : '';
  const inp = opt.area
    ? `<textarea name="${name}" rows="3"${req} placeholder="${opt.ph || ''}">${v}</textarea>`
    : `<input name="${name}" type="${opt.type || 'text'}" value="${v}"${req} placeholder="${opt.ph || ''}" ${opt.attrs || ''} />`;
  return `<label class="fl${opt.full ? ' full' : ''}"><span>${label}${opt.req ? ' <b>*</b>' : ''}</span>${inp}</label>`;
}

function quoteForm(r: Rfq) {
  const d = loadDraft(r);
  const row = (l: Line) => `<li class="qr" data-id="${l.id}" data-q="${l.q}">
      <div class="qt"><span class="id">${l.id}</span><span>${X(l.t)}${l.s ? ` <i>${X(l.s)}</i>` : ''}</span></div>
      <div class="qn"><span class="qq">${num(l.q)} × ${X(l.u)}</span>
        <label class="rate"><span class="sr">${L('Rate per unit in rupees', 'প্রতি ইউনিটের রেট, টাকায়')}</span><i>₹</i><input name="r_${l.id}" inputmode="decimal" autocomplete="off" placeholder="${L('rate', 'রেট')}" value="${esc(d['r_' + l.id] || '')}" /></label>
        <output class="amt" data-amt="${l.id}">—</output></div>
      <input class="note" name="n_${l.id}" placeholder="${L('Note: brand, model or your suggestion (optional)', 'মন্তব্য: ব্র্যান্ড, মডেল বা আপনার পরামর্শ (ইচ্ছেমতো)')}" value="${esc(d['n_' + l.id] || '')}" />
    </li>`;
  return `<form class="qf" novalidate data-slug="${r.slug}">
    <p class="qhint">${L('Write a rate only for the lines you can supply. Rates are per unit, without GST. Your typing is saved on this phone or computer until you send.', 'যে লাইনগুলো দিতে পারবেন শুধু সেগুলোতে রেট লিখুন। রেট প্রতি ইউনিটের, জিএসটি ছাড়া। পাঠানো পর্যন্ত আপনার লেখা এই ফোন বা কম্পিউটারে রাখা থাকবে।')}</p>
    <fieldset><legend>${L('1. Your firm', '১. আপনার সংস্থা')}</legend><div class="fg">
      ${field('firm', L('Firm name', 'সংস্থার নাম'), d, { req: true })}
      ${field('person', L('Contact person', 'যোগাযোগের ব্যক্তি'), d, { req: true })}
      ${field('mobile', L('Mobile (10 digits)', 'মোবাইল (১০ সংখ্যা)'), d, { req: true, type: 'tel', attrs: 'inputmode="numeric" maxlength="10" pattern="[6-9][0-9]{9}"' })}
      ${field('whatsapp', L('WhatsApp (if different)', 'হোয়াটসঅ্যাপ (আলাদা হলে)'), d, { type: 'tel', attrs: 'inputmode="numeric" maxlength="10"' })}
      ${field('email', L('E-mail', 'ই-মেল'), d, { req: true, type: 'email' })}
      ${field('gstin', L('GSTIN (if any)', 'GSTIN (থাকলে)'), d, { attrs: 'maxlength="15" autocapitalize="characters"' })}
      ${field('address', L('Address', 'ঠিকানা'), d, { req: true, area: true, full: true })}
      ${field('past', L('Similar work done before (short)', 'আগে এরকম কী কাজ করেছেন (সংক্ষেপে)'), d, { area: true, full: true })}
    </div></fieldset>
    <fieldset><legend>${L('2. Your rates', '২. আপনার রেট')}</legend>
      ${r.parts.map((p) => `<h4 class="qp">${X(p.t)}</h4><ul class="ql">${p.lines.map(row).join('')}</ul>`).join('')}
    </fieldset>
    <fieldset><legend>${L('3. Terms', '৩. শর্ত')}</legend><div class="fg">
      <label class="fl"><span>${L('GST', 'জিএসটি')}</span><select name="gst">${[['18', '18%'], ['12', '12%'], ['5', '5%'], ['28', '28%'], ['0', L('No GST / not registered', 'জিএসটি নেই / নথিভুক্ত নয়')]].map(([v, t]) => `<option value="${v}"${(d.gst || '18') === v ? ' selected' : ''}>${bd(t)}</option>`).join('')}</select></label>
      ${field('valid', L('Rates valid till', 'রেট কতদিন বৈধ'), { valid: d.valid || '2027-01-15' }, { type: 'date' })}
      ${(r.ask || []).map((a, i) => field('a' + i, X(a), d, { area: true, full: true })).join('')}
      ${field('payment', L('Payment terms (advance and balance)', 'টাকা দেওয়ার শর্ত (অগ্রিম ও বাকি)'), d, { area: true, full: true })}
      ${field('remarks', L('Anything else (a better or cheaper way, extra items)', 'আর কিছু (ভালো বা সস্তা উপায়, বাড়তি জিনিস)'), d, { area: true, full: true })}
      <label class="fl full"><span>${L('Attach a file (optional): signed quote, catalogue or photos of past work. PDF or picture, up to 5 MB.', 'ফাইল (ইচ্ছেমতো): সই করা কোটেশন, ক্যাটালগ বা আগের কাজের ছবি। PDF বা ছবি, ৫ MB পর্যন্ত।')}</span><input type="file" name="file" accept="application/pdf,image/*" /></label>
    </div></fieldset>
    <label class="decl"><input type="checkbox" name="ok" required /> <span>${L('I confirm these rates are correct and I will supply as per this request if the work is given to me.', 'আমি জানাচ্ছি এই রেটগুলো ঠিক, আর কাজ পেলে এই অনুরোধ অনুযায়ী সরবরাহ করব।')}</span></label>
    <div class="sum" aria-live="polite">
      <div class="sum-n"><span data-s="cnt">${L('0 lines', '০টি লাইন')}</span><b data-s="tot">₹০</b><small data-s="gst"></small></div>
      <button type="submit" class="btn pri big">${I.check}<span>${L('Send my quote', 'কোটেশন পাঠান')}</span></button>
    </div>
    <p class="err" role="alert" hidden></p>
  </form>`;
}

const parseRate = (s: string) => { const v = Number(String(s).replace(/[,₹\s]/g, '').replace(/[০-৯]/g, (c) => String(BD.indexOf(c)))); return isFinite(v) && v > 0 ? v : 0; };

function recalc(f: HTMLFormElement) {
  let sub = 0, cnt = 0;
  f.querySelectorAll<HTMLElement>('.qr').forEach((li) => {
    const id = li.dataset.id!, q = Number(li.dataset.q);
    const rate = parseRate((f.elements.namedItem('r_' + id) as HTMLInputElement).value);
    const out = li.querySelector<HTMLElement>('.amt')!;
    if (rate) { const a = rate * q; sub += a; cnt++; out.textContent = inr(Math.round(a)); li.classList.add('on'); }
    else { out.textContent = '—'; li.classList.remove('on'); }
  });
  const g = Number((f.elements.namedItem('gst') as HTMLSelectElement).value);
  const ga = Math.round(sub * g) / 100;
  f.querySelector('[data-s="cnt"]')!.textContent = L(`${cnt} of ${f.querySelectorAll('.qr').length} lines priced`, `${bd(f.querySelectorAll('.qr').length)}টির মধ্যে ${bd(cnt)}টি লাইনে রেট`);
  f.querySelector('[data-s="tot"]')!.textContent = inr(Math.round(sub + ga));
  f.querySelector('[data-s="gst"]')!.textContent = sub ? L(`${inr(Math.round(sub))} + GST ${inr(Math.round(ga))}`, `${inr(Math.round(sub))} + জিএসটি ${inr(Math.round(ga))}`) : '';
  return { sub, ga, cnt, g };
}

const readFile = (f: File) => new Promise<string>((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => bad(r.error); r.readAsDataURL(f); });

async function submit(r: Rfq, f: HTMLFormElement, dlgEl: HTMLDialogElement) {
  const err = f.querySelector<HTMLElement>('.err')!;
  const fail = (m: string, el?: Element | null) => { err.textContent = m; err.hidden = false; (el as HTMLElement | null)?.focus?.(); };
  err.hidden = true;
  const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value || '').trim();
  for (const n of ['firm', 'person', 'mobile', 'email', 'address']) if (!v(n)) return fail(L('Please fill in all fields marked *.', '* চিহ্ন দেওয়া সব ঘর ভরুন।'), f.elements.namedItem(n) as Element);
  if (!/^[6-9]\d{9}$/.test(v('mobile'))) return fail(L('Mobile number should be 10 digits.', 'মোবাইল নম্বর ১০ সংখ্যার হবে।'), f.elements.namedItem('mobile') as Element);
  if (!/^\S+@\S+\.\S+$/.test(v('email'))) return fail(L('Please check the e-mail.', 'ই-মেল ঠিক আছে কিনা দেখুন।'), f.elements.namedItem('email') as Element);
  const t = recalc(f);
  if (!t.cnt) return fail(L('Please write a rate for at least one line.', 'অন্তত একটি লাইনে রেট লিখুন।'), f.querySelector('.qr input'));
  if (!(f.elements.namedItem('ok') as HTMLInputElement).checked) return fail(L('Please tick the confirmation box.', 'নিশ্চিত করার ঘরে টিক দিন।'), f.elements.namedItem('ok') as Element);
  const fileEl = f.elements.namedItem('file') as HTMLInputElement;
  const file = fileEl.files?.[0];
  if (file && file.size > MAX_FILE) return fail(L('The file is bigger than 5 MB.', 'ফাইলটি ৫ MB-র বেশি।'), fileEl);

  const items = lines(r).map((l) => {
    const rate = parseRate(v('r_' + l.id));
    return rate ? { id: l.id, item: l.t[0], unit: l.u[0], qty: l.q, rate, amount: Math.round(rate * l.q * 100) / 100, note: v('n_' + l.id) } : null;
  }).filter(Boolean);
  const body: Record<string, unknown> = {
    action: 'quote', rfq: r.id, slug: r.slug, title: r.t[0], lang,
    vendor: { firm: v('firm'), person: v('person'), mobile: v('mobile'), whatsapp: v('whatsapp'), email: v('email'), gstin: v('gstin').toUpperCase(), address: v('address'), past: v('past') },
    items, gst: t.g, subtotal: Math.round(t.sub * 100) / 100, gstAmount: t.ga, total: Math.round((t.sub + t.ga) * 100) / 100,
    valid: v('valid'), payment: v('payment'), remarks: v('remarks'),
    answers: (r.ask || []).map((a, i) => ({ q: a[0], a: v('a' + i) })),
  };
  const sendBtn = f.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  sendBtn.disabled = true; sendBtn.classList.add('busy');
  try {
    if (file) body.file = { name: file.name, type: file.type, data: await readFile(file) };
    let ref = 'PREVIEW';
    if (ENDPOINT) {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Server error');
      ref = j.ref;
    }
    try { localStorage.removeItem(dkey(r)); } catch { /* ignore */ }
    const box = dlgEl.querySelector<HTMLElement>('.dlg-b')!;
    box.innerHTML = `<div class="done"><span class="ok">${I.check}</span><h3>${L('Thank you. We have your quote.', 'ধন্যবাদ। আপনার কোটেশন পেয়েছি।')}</h3>
      <p>${L('Your reference number', 'আপনার রেফারেন্স নম্বর')}</p><div class="ref">${esc(ref)}</div>
      <p>${L(`A copy goes to ${esc(String((body.vendor as Record<string, string>).email))}. All quotes are opened together on ${longDate(OPEN_DATE)}.`, `একটি কপি ${esc(String((body.vendor as Record<string, string>).email))}-এ যাবে। ${longDate(OPEN_DATE)} সব কোটেশন একসঙ্গে খোলা হবে।`)}</p>
      ${ENDPOINT ? '' : `<p class="pv">${L('Preview only: nothing was sent from this page.', 'শুধু নমুনা: এই পাতা থেকে কিছু পাঠানো হয়নি।')}</p>`}
      <div class="acts">${bbtn(I.close, L('Close', 'বন্ধ করুন'), 'pri', 'data-close')}</div></div>`;
  } catch {
    fail(L('Sorry, it did not go through. Please check the internet and try again, or e-mail the PDF.', 'দুঃখিত, পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন, বা PDF ই-মেল করুন।'));
  } finally { sendBtn.disabled = false; sendBtn.classList.remove('busy'); }
}

function openDlg(root: HTMLElement, slug: string, tab: 'd' | 'q') {
  const r = bySlug(slug); if (!r) return;
  const dlg = root.querySelector<HTMLDialogElement>('#dlg')!;
  dlg.style.setProperty('--rc', r.color);
  dlg.innerHTML = `<div class="dlg-h">
      <div><p class="dlg-k">RFQ ${bd(r.id)} · ${r.no}</p><h2 id="dlg-t">${X(r.t)}</h2></div>
      <button type="button" class="x" data-close aria-label="${L('Close', 'বন্ধ করুন')}">${I.close}</button>
      <div class="dt" role="tablist">
        <button type="button" role="tab" data-tab="d" aria-selected="${tab === 'd'}">${L('Details', 'বিস্তারিত')}</button>
        <button type="button" role="tab" data-tab="q" aria-selected="${tab === 'q'}">${L('Quote online', 'অনলাইনে কোটেশন')}</button>
      </div></div>
    <div class="dlg-b" data-lenis-prevent>${tab === 'd' ? details(r) : quoteForm(r)}</div>`;
  if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add('modal'); }
  const f = dlg.querySelector<HTMLFormElement>('form.qf');
  if (f) recalc(f);
  dlg.querySelector<HTMLElement>('.dlg-b')!.scrollTop = 0;
  history.replaceState(null, '', `#${tab === 'd' ? 'rfq' : 'quote'}-${slug}`);
}

function closeDlg(root: HTMLElement) {
  const dlg = root.querySelector<HTMLDialogElement>('#dlg');
  if (dlg?.open) dlg.close();
  document.documentElement.classList.remove('modal');
  if (/^#(rfq|quote)-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}

/* ---------- behaviour ---------- */
function scrollToEl(el: Element, off = 150) {
  const lenis = (window as any).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -off });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
}
let io: IntersectionObserver | null = null;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function reveal(root: HTMLElement, first: boolean) {
  const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'));
  if (!first || !('IntersectionObserver' in window) || reduced()) { els.forEach((e) => e.classList.add('in')); return; }
  io?.disconnect();
  io = new IntersectionObserver((ents) => {
    let k = 0;
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target as HTMLElement;
      el.style.transitionDelay = `${Math.min(k++, 6) * 80}ms`;
      el.classList.add('in');
      io!.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io!.observe(e));
}

function wire(root: HTMLElement, first: boolean) {
  reveal(root, first);
  const dlg = root.querySelector<HTMLDialogElement>('#dlg')!;
  dlg.addEventListener('close', () => document.documentElement.classList.remove('modal'));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDlg(root); });
  dlg.addEventListener('input', (e) => {
    const f = (e.target as HTMLElement).closest<HTMLFormElement>('form.qf'); if (!f) return;
    const r = bySlug(f.dataset.slug!)!;
    if ((e.target as HTMLInputElement).type !== 'file') {
      const d: Draft = {};
      Array.from(f.elements).forEach((el) => { const i = el as HTMLInputElement; if (i.name && i.type !== 'file' && i.type !== 'checkbox' && i.value) d[i.name] = i.value; });
      saveDraft(r, d);
    }
    recalc(f);
  });
  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement; submit(bySlug(f.dataset.slug!)!, f, dlg);
  });
  const m = location.hash.match(/^#(rfq|quote)-([a-z]+)$/);
  if (first && m && bySlug(m[2])) openDlg(root, m[2], m[1] === 'rfq' ? 'd' : 'q');
}

export function setPurLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('site-lang', { detail: l }));
}

export function mountPurchase(root: HTMLElement) {
  let first = true;
  const draw = () => { render(root, first); first = false; };
  window.addEventListener('site-lang', (e) => {
    const l = (e as CustomEvent).detail as Lang;
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
    const y = window.scrollY;
    const m = location.hash.match(/^#(rfq|quote)-([a-z]+)$/);
    draw();
    window.scrollTo(0, y);
    if (m) openDlg(root, m[2], m[1] === 'rfq' ? 'd' : 'q');
  });
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const lb = t.closest<HTMLElement>('[data-lang]');
    if (lb) { setPurLang(lb.dataset.lang as Lang); return; }
    const op = t.closest<HTMLElement>('[data-open]');
    if (op) { e.preventDefault(); openDlg(root, op.dataset.open!, 'd'); return; }
    const qu = t.closest<HTMLElement>('[data-quote]');
    if (qu) { e.preventDefault(); openDlg(root, qu.dataset.quote!, 'q'); return; }
    const tb = t.closest<HTMLElement>('[data-tab]');
    if (tb) { const s = location.hash.match(/-([a-z]+)$/)?.[1]; if (s) openDlg(root, s, tb.dataset.tab as 'd' | 'q'); return; }
    if (t.closest('[data-close]')) { closeDlg(root); return; }
    const a = t.closest<HTMLAnchorElement>('a[href^="#"]');
    if (a && !a.closest('dialog')) { e.preventDefault(); const el = root.querySelector(a.getAttribute('href')!); if (el) scrollToEl(el, 160); }
  });
  draw();
}
