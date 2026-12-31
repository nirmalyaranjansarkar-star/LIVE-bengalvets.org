import { CHAIRMAN, COCHAIRS, CONVENOR, COUNT, CREW, IT, MEMBERS, STUDENTS } from './reception-data';
import type { Person } from './reception-data';
import { addOnFees, fees } from './content';

/* bengalvets.org/reception — Reception & Registration Sub-committee.
   Plain DOM inside the site's header + footer (added later by reception-shell).
   Bengali by default, English on the switch. No network calls. */

export type Lang = 'bn' | 'en';
const KEY = 'lang-rec';
const readLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readLang();
const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const bd = (v: string | number) => (lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(v));
const inr = (n: number) => (n ? '₹' + bd(n.toLocaleString('en-IN')) : L('Free', 'বিনামূল্যে'));
const dmy = (iso: string) => bd(iso.split('-').reverse().join('.'));

/* ---------- icons ---------- */
const I = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z"/></svg>',
  form: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM9 17H7v-2h2zm0-4H7v-2h2zm0-4H7V7h2zm8 8h-6v-2h6zm0-4h-6v-2h6zm0-4h-6V7h6z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>',
  count: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0h-1.1a4.6 4.6 0 0 1 2.1 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z"/></svg>',
  card: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM8 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm5 10H3v-.8C3 14.5 6.3 14 8 14s5 .5 5 2.2zm6-2h-4v-2h4zm0-4h-4V9h4z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7h-2.2A3 3 0 0 0 12 4.4 3 3 0 0 0 6.2 7H4a2 2 0 0 0-2 2v2h20V9a2 2 0 0 0-2-2zM9 7a1 1 0 1 1 1-1v1zm6 0h-1V6a1 1 0 1 1 1 1zM3 13v7c0 1.1.9 2 2 2h6v-9zm10 9h6a2 2 0 0 0 2-2v-7h-8z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 10.6 5.4 16.2 11H4v2h12.2l-5.6 5.6L12 20l8-8z"/></svg>',
};
const btn = (href: string, icon: string, text: string, cls = '') =>
  `<a class="btn ${cls}" href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${icon}<span>${text}</span></a>`;

/* ---------- what the sub-committee does ---------- */
type State = 'live' | 'run' | 'start' | 'plan' | 'day';
const STATE: Record<State, [string, string]> = {
  live: ['Live now', 'চালু'],
  run: ['Running', 'চলছে'],
  start: ['Starting', 'শুরু হচ্ছে'],
  plan: ['Planned', 'পরিকল্পনা'],
  day: ['On 10 January', '১০ জানুয়ারি'],
};
const JOBS: { icon: string; st: State; en: string; bn: string; ten: string; tbn: string }[] = [
  { icon: I.mail, st: 'run', en: 'Invite everyone', bn: 'সবাইকে আমন্ত্রণ',
    ten: 'E-mail invitations to every veterinarian on our list. Invitation letters to the Chief Minister, Ministers, MLAs, department officers and university teachers.',
    tbn: 'আমাদের তালিকার প্রত্যেক পশুচিকিৎসককে ই-মেলে আমন্ত্রণ। মুখ্যমন্ত্রী, মন্ত্রী, বিধায়ক, বিভাগের আধিকারিক ও বিশ্ববিদ্যালয়ের শিক্ষকদের আমন্ত্রণপত্র।' },
  { icon: I.form, st: 'live', en: 'Online registration', bn: 'অনলাইন রেজিস্ট্রেশন',
    ten: 'With the IT Sub-committee: one simple form on this website for delegates, family members, children and drivers, with photos for the ID card and memento.',
    tbn: 'আইটি উপ-সমিতির সঙ্গে মিলে: এই ওয়েবসাইটে একটাই সহজ ফর্ম। ডেলিগেট, পরিবারের সদস্য, শিশু ও ড্রাইভার সবার জন্য। আইডি কার্ড ও মেমেন্টোর ছবিও এখানেই।' },
  { icon: I.wa, st: 'start', en: 'Follow-up and RSVP on WhatsApp', bn: 'হোয়াটসঅ্যাপে খোঁজ ও উত্তর',
    ten: 'We message and call friends batch by batch: Are you coming? How many with you? Then we help them finish the form.',
    tbn: 'ব্যাচ ধরে ধরে বন্ধুদের মেসেজ ও ফোন: আসছ তো? সঙ্গে কতজন? তারপর ফর্ম ভরতে সাহায্য।' },
  { icon: I.count, st: 'run', en: 'Keep the head count', bn: 'কতজন আসছেন, সেই হিসাব',
    ten: 'How many delegates, guests, children and drivers are coming. We update the numbers from time to time and share them with the food, stay and management teams.',
    tbn: 'কতজন ডেলিগেট, অতিথি, শিশু ও ড্রাইভার আসছেন। সংখ্যা মাঝে মাঝেই নতুন করা হয়, আর খাবার, থাকা ও ব্যবস্থাপনা দলকে জানানো হয়।' },
  { icon: I.card, st: 'run', en: 'Receipt and QR ID card', bn: 'রসিদ ও QR আইডি কার্ড',
    ten: 'When your money reaches the reunion bank account, your receipt and ID card (and your guests’ cards) come to you by e-mail.',
    tbn: 'টাকা পুনর্মিলনের ব্যাংক অ্যাকাউন্টে পৌঁছলে রসিদ ও আইডি কার্ড (অতিথিদের কার্ডও) ই-মেলে চলে আসবে।' },
  { icon: I.gift, st: 'plan', en: 'Reunion kit and memento', bn: 'রিইউনিয়ন কিট ও মেমেন্টো',
    ten: 'A kit with your ID card, wrist band and car sticker, sent before the day. A memento with your own photo, given by hand at the reunion.',
    tbn: 'আইডি কার্ড, হাতের ব্যান্ড ও গাড়ির স্টিকার সহ একটি কিট, আগেই পাঠানো হবে। নিজের ছবি দেওয়া মেমেন্টো, পুনর্মিলনের দিন হাতে দেওয়া হবে।' },
  { icon: I.flag, st: 'day', en: 'Welcome on the day', bn: 'দিনের দিন স্বাগত',
    ten: 'Registration and help desks at the gate, quick QR check-in, flag hoisting by our senior-most lady veterinarian, honouring our seniors above 80, and the Kolkata Police band.',
    tbn: 'গেটে রেজিস্ট্রেশন ও সাহায্য কেন্দ্র, তাড়াতাড়ি QR দেখিয়ে ঢোকা, সবচেয়ে প্রবীণ মহিলা পশুচিকিৎসকের হাতে পতাকা উত্তোলন, ৮০ বছরের বেশি প্রবীণদের সম্মান, আর কলকাতা পুলিশ ব্যান্ড।' },
];

/* ---------- pieces ---------- */
const nm = (p: [string, string]) => L(p[0], p[1]);
const fmtMob = (ph: string) => `${ph.slice(0, 5)} ${ph.slice(5)}`;
const lead = (p: Person, big = false) => `<div class="mem rv${big ? ' big' : ''}">
    <span class="role">${L(p.ren, p.rbn)}</span><h3>${L(p.nen, p.nbn)}</h3>
    ${p.ph ? `<a class="mph" href="tel:+91${p.ph}">${bd(fmtMob(p.ph))}</a>
    <div class="acts">${btn('tel:+91' + p.ph, I.phone, L('Call', 'ফোন'), 'pri')}${btn('https://wa.me/91' + p.ph, I.wa, 'WhatsApp')}</div>` : ''}</div>`;

function countHtml() {
  const c = COUNT;
  const crew = CREW.reduce((a, t) => a + t.n, 0);
  const people = c.registered + c.guests + c.children + c.drivers + c.sponsorReps + crew;
  const tile = (n: number, en: string, bn: string, cls = '', sub = '') =>
    `<div class="tile rv ${cls}"><b data-n="${n}">${bd(n)}</b><span>${L(en, bn)}</span>${sub}</div>`;
  const pct = c.invited ? Math.min(100, Math.round((c.registered / c.invited) * 1000) / 10) : 0;
  const paid = `<em class="paid">${L(`${c.verified} payment checked`, `${c.verified} জনের টাকা মিলেছে`).replace(/\d+/g, (d) => bd(d))}</em>`;
  return `<div class="tiles">
      ${tile(people, 'People in all', 'মোট মানুষ', 'sum')}
      ${tile(c.registered, 'Delegates', 'ডেলিগেট', 'main', paid)}
      ${tile(c.guests, 'Guests (10+ years)', 'অতিথি (১০+ বছর)')}
      ${tile(c.children, 'Children (below 10)', 'শিশু (১০-এর কম)')}
      ${tile(c.drivers, 'Drivers', 'ড্রাইভার')}
      ${tile(c.sponsorReps, 'Sponsor representatives', 'স্পনসরের প্রতিনিধি')}
      ${tile(crew, 'Crew members', 'ক্রু সদস্য', 'crew')}
    </div>
    <div class="crew rv">
      <p class="ck">${L('Crew, team by team', 'ক্রু, দল অনুযায়ী')}</p>
      <ul>${CREW.map((t) => `<li${t.n ? '' : ' class="z"'}><span>${L(t.en, t.bn)}</span><b>${bd(t.n)}</b></li>`).join('')}</ul>
    </div>
    <div class="bar rv" role="img" aria-label="${L(`${c.registered} of ${c.invited} invited`, `${c.invited} জনের মধ্যে ${c.registered} জন`)}">
      <div class="bar-t"><span>${L('Delegates registered out of invited', 'আমন্ত্রিতদের মধ্যে রেজিস্টার করেছেন')}</span><b>${bd(c.registered)} / ${bd(c.invited)}</b></div>
      <div class="bar-o"><i style="--w:${Math.max(pct, 1.2)}%"></i></div>
    </div>
    <p class="small">${L(`Updated on ${dmy(c.asOf)}. Only totals, no names. Crew and sponsor people are counted when their ID card form comes in.`,
      `${dmy(c.asOf)} তারিখে নতুন করা হয়েছে। শুধু মোট সংখ্যা, কারও নাম নয়। ক্রু ও স্পনসরের লোকজন গোনা হয় তাঁদের আইডি কার্ডের ফর্ম এলে।`)}</p>`;
}

function render(root: HTMLElement, first: boolean) {
  document.documentElement.lang = lang;
  const steps: [string, string, string, string][] = [
    ['Fill the form', 'ফর্ম ভরুন', 'Open bengalvets.org/register. Add your family and drivers there too. Keep two photos ready.', 'bengalvets.org/register খুলুন। পরিবার ও ড্রাইভারের নামও ওখানেই দিন। দুটি ছবি হাতের কাছে রাখুন।'],
    ['Pay online', 'অনলাইনে টাকা দিন', 'Pay by UPI or bank transfer to the reunion account shown on the form. Write the UTR number in the form.', 'ফর্মে দেওয়া পুনর্মিলনের অ্যাকাউন্টে UPI বা ব্যাংক ট্রান্সফারে টাকা দিন। UTR নম্বর ফর্মে লিখুন।'],
    ['We check the bank', 'আমরা ব্যাংক মিলিয়ে দেখি', 'The Treasurer’s team matches your payment with the bank account.', 'কোষাধ্যক্ষের দল আপনার টাকা ব্যাংক অ্যাকাউন্টের সঙ্গে মিলিয়ে দেখে।'],
    ['Receipt and ID card', 'রসিদ ও আইডি কার্ড', 'Your receipt and QR ID card come by e-mail. Show the QR at the gate on 10 January.', 'রসিদ ও QR আইডি কার্ড ই-মেলে আসবে। ১০ জানুয়ারি গেটে QR দেখালেই হবে।'],
  ];

  root.innerHTML = `<div class="app">
  <header class="hero rv">
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button><button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
    </div>
    <p class="kick">${L('54th Veterinary Reunion · Sub-committee', '৫৪তম ভেটেরিনারি পুনর্মিলন · উপ-সমিতি')}</p>
    <h1>${L('Reception &amp; Registration', 'অভ্যর্থনা ও রেজিস্ট্রেশন')}</h1>
    <p class="lede">${L('We invite every friend, help them register, find out who is coming and with how many, and welcome everyone at the gate on the day.',
      'আমরা প্রত্যেক বন্ধুকে আমন্ত্রণ জানাই, রেজিস্ট্রেশনে সাহায্য করি, কে কতজনকে নিয়ে আসছেন তার খোঁজ রাখি, আর দিনের দিন গেটে সবাইকে স্বাগত জানাই।')}</p>
    <div class="facts"><span>${L('Reunion day: Sunday 10 Jan 2027', 'পুনর্মিলন: রবিবার, ১০ জানুয়ারি ২০২৭')}</span><span>${L('BVC Ground, Belgachia', 'BVC মাঠ, বেলগাছিয়া')}</span></div>
    <div class="acts hero-acts">${btn('/register#form', I.form, L('Register now', 'এখনই রেজিস্টার করুন'), 'pri big')}${btn('#count', I.count, L('Who is coming', 'কতজন আসছেন'), 'ghost')}</div>
  </header>

  <nav class="jump" aria-label="${L('Sections', 'অংশ')}">
    <a class="tab" href="#count">${L('Who is coming', 'কতজন আসছেন')}</a><a class="tab" href="#members">${L('Members', 'সদস্য')}</a>
    <a class="tab" href="#work">${L('What we do', 'আমাদের কাজ')}</a><a class="tab" href="#how">${L('How to register', 'কীভাবে রেজিস্টার')}</a><a class="tab" href="#help">${L('Help', 'সাহায্য')}</a>
  </nav>

  <section id="count" class="sec c-1">
    <p class="num">${bd('01')}</p>
    <span class="live">${L('Live tracker', 'লাইভ ট্র্যাকার')}</span>
    <h2>${L('Who is coming', 'কতজন আসছেন')}</h2>
    <p class="sub">${L('Everyone who will be at the ground on 10 January: delegates, their guests, drivers, sponsor people and the crew.', '১০ জানুয়ারি মাঠে যাঁরা থাকবেন: ডেলিগেট, তাঁদের অতিথি, ড্রাইভার, স্পনসরের লোক আর ক্রু।')}</p>
    ${countHtml()}
  </section>

  <section id="members" class="sec c-2">
    <p class="num">${bd('02')}</p>
    <h2>${L('Members of the sub-committee', 'উপ-সমিতির সদস্য')}</h2>
    <p class="sub">${L('As in the Organizing Committee list of 31.12.2026.', '৩১.১২.২০২৬-এর সাংগঠনিক কমিটির তালিকা অনুযায়ী।')}</p>
    <div class="mgrid">${lead(CHAIRMAN, true)}${lead(CONVENOR)}</div>
    <h3 class="grp">${L('Co-Chairpersons', 'কো-চেয়ারপার্সন')}</h3>
    <ul class="names rv">${COCHAIRS.map((p) => `<li>${nm(p)}</li>`).join('')}</ul>
    <h3 class="grp">${L('Members', 'সদস্য')}</h3>
    <ul class="names rv">${MEMBERS.map((p) => `<li>${nm(p)}</li>`).join('')}</ul>
    <h3 class="grp">${L('Student members', 'ছাত্রছাত্রী সদস্য')}</h3>
    <ul class="names st rv">${STUDENTS.map((p) => `<li>${nm(p)}</li>`).join('')}</ul>
    <div class="partner rv">
      <p class="pk">${L('Works hand in hand with', 'যাদের সঙ্গে হাতে হাত মিলিয়ে কাজ')}</p>
      <p class="pn"><b>${L('IT Sub-committee', 'আইটি উপ-সমিতি')}</b> · ${IT.map((p) => `${L(p.nen, p.nbn)} <i>(${L(p.ren.split(',')[0], p.rbn.split(',')[0])})</i>`).join(' · ')}</p>
    </div>
  </section>

  <section id="work" class="sec c-3">
    <p class="num">${bd('03')}</p>
    <h2>${L('What we do', 'আমাদের কাজ')}</h2>
    <p class="sub">${L('From the first invitation to the welcome at the gate.', 'প্রথম আমন্ত্রণ থেকে গেটে স্বাগত জানানো পর্যন্ত।')}</p>
    <ol class="jobs">${JOBS.map((j, i) => `<li class="job rv s-${j.st}">
        <span class="ji">${j.icon}</span>
        <div><p class="jt"><span class="jn">${bd(i + 1)}</span>${L(j.en, j.bn)} <em class="st-${j.st}">${L(...STATE[j.st])}</em></p>
        <p class="jd">${L(j.ten, j.tbn)}</p></div></li>`).join('')}</ol>
  </section>


  <section id="how" class="sec c-4">
    <p class="num">${bd('04')}</p>
    <h2>${L('How to register', 'কীভাবে রেজিস্টার করবেন')}</h2>
    <ol class="steps">${steps.map((s, i) => `<li class="step rv"><span class="sn">${bd(i + 1)}</span><h3>${L(s[0], s[1])}</h3><p>${L(s[2], s[3])}</p></li>`).join('')}</ol>
    <div class="fees rv">
      <table><caption>${L('Registration fee', 'রেজিস্ট্রেশন ফি')}</caption>
        <tbody>${fees.slice().reverse().map((f) => `<tr><th>${L(f.label, f.bn)}</th><td>${inr(f.amount)}</td></tr>`).join('')}</tbody></table>
      <table><caption>${L('Coming with you', 'সঙ্গে যাঁরা আসছেন')}</caption>
        <tbody>${addOnFees.map((f) => `<tr><th>${L(f.label, f.bn)}</th><td>${inr(f.amount)}</td></tr>`).join('')}</tbody></table>
    </div>
    <div class="acts">${btn('/register#form', I.form, L('Open the registration form', 'রেজিস্ট্রেশন ফর্ম খুলুন'), 'pri')}${btn('/accommodation', I.arrow, L('Need a place to stay?', 'থাকার জায়গা লাগবে?'))}</div>
  </section>

  <section id="help" class="sec c-5">
    <p class="num">${bd('05')}</p>
    <h2>${L('Need help?', 'সাহায্য লাগবে?')}</h2>
    <p class="sub">${L('Stuck on the form, or did not get your receipt? Write to us or call the office.', 'ফর্মে আটকে গেছেন, বা রসিদ পাননি? আমাদের লিখুন বা অফিসে ফোন করুন।')}</p>
    <dl class="kv">
      <dt>${L('E-mail', 'ই-মেল')}</dt><dd><a href="mailto:contact@bengalvets.org">contact@bengalvets.org</a> · <a href="mailto:veterinaryreunion@gmail.com">veterinaryreunion@gmail.com</a></dd>
      <dt>${L('Office', 'অফিস')}</dt><dd>${L('Dr. Sourav Chandra, Office Secretary', 'ডাঃ সৌরভ চন্দ্র, দপ্তর সম্পাদক')} · <a href="tel:+919433330888"><b>${bd('94333 30888')}</b></a></dd>
    </dl>
    <div class="acts">${btn('mailto:contact@bengalvets.org', I.mail, L('E-mail us', 'ই-মেল করুন'), 'pri')}${btn('tel:+919433330888', I.phone, L('Call the office', 'অফিসে ফোন'))}</div>
  </section>
</div>`;
  wire(root, first);
}

/* ---------- behaviour ---------- */
function scrollToEl(el: Element, off = 150) {
  const lenis = (window as any).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -off });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
}

let io: IntersectionObserver | null = null;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** numbers roll up from 0 the first time they come into view */
function rollUp(el: HTMLElement) {
  const b = el.querySelector<HTMLElement>('b[data-n]');
  if (!b) return;
  const to = Number(b.dataset.n);
  if (!to || reduced()) return;
  const t0 = performance.now(), dur = 900;
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    b.textContent = bd(Math.round(to * ease(k)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function reveal(root: HTMLElement, first: boolean) {
  const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'));
  if (!first || !('IntersectionObserver' in window) || reduced()) { els.forEach((e) => e.classList.add('in')); return; }
  io?.disconnect();
  io = new IntersectionObserver((ents) => {
    let k = 0;
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target as HTMLElement;
      el.style.transitionDelay = `${Math.min(k++, 6) * 70}ms`;
      el.classList.add('in');
      if (el.classList.contains('tile')) rollUp(el);
      io!.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io!.observe(e));
}

function wire(root: HTMLElement, first: boolean) { reveal(root, first); }

export function setRecLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('site-lang', { detail: l }));
}

export function mountReception(root: HTMLElement) {
  let first = true;
  const draw = () => { render(root, first); first = false; };
  window.addEventListener('site-lang', (e) => {
    const l = (e as CustomEvent).detail as Lang;
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
    const y = window.scrollY;
    draw();
    window.scrollTo(0, y);
  });
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const lb = t.closest<HTMLElement>('[data-lang]');
    if (lb) { setRecLang(lb.dataset.lang as Lang); return; }
    const a = t.closest<HTMLAnchorElement>('a[href^="#"]');
    if (a) { e.preventDefault(); const el = root.querySelector(a.getAttribute('href')!); if (el) scrollToEl(el, 160); }
  });
  draw();
}
