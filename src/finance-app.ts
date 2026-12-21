import { DATA } from './finance-data';
import { BN } from './finance-bn';
import type { Company, Liaison } from './finance-types';

/* bengalvets.org/finance — Sub-committee: Finance, Accounts & Audit.
   Plain DOM inside the site's header + footer. Bengali by default, English on the switch.
   Data comes from src/finance-data.ts, made twice a day by the sponsor database script. No network calls. */

const DAY = 86400000;
export type Lang = 'bn' | 'en';
const KEY = 'lang-fin';
export const readFinLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readFinLang();

/* ---------- words ---------- */
const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const DIG = '০১২৩৪৫৬৭৮৯';
const bd = (s: string) => (lang === 'bn' ? s.replace(/\d/g, (d) => DIG[+d]) : s);
const tr = (s: string) => {
  if (lang !== 'bn' || !s) return s;
  if (BN[s]) return BN[s];
  const m = s.match(/^(\d+) booked · (\d+) leads$/);
  if (m) return bd(`${m[1]}টি বুক হয়েছে · ${m[2]}টি কথা চলছে`);
  return s;
};
const MON_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

/* ---------- helpers ---------- */
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const inr = (n: number) => bd('₹' + Math.round(n || 0).toLocaleString('en-IN'));
const lakh = (n: number) => {
  if (!n) return bd('₹0');
  if (Math.abs(n) < 100000) return inr(n);
  const v = n / 100000;
  return bd('₹' + (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(/0$/, ''))) + L(' L', ' লাখ');
};
const num = (n: number) => bd(String(n));
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const pc = (a: number, b: number) => bd(pct(a, b) + '%');
const ordinal = (i: number) => (lang === 'bn' ? bd(String(i)) : i + (['th', 'st', 'nd', 'rd'][((i % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][i % 100] || 'th'));
const istDate = (iso: string) => new Date(iso + 'T00:00:00+05:30').getTime();
const daysAgo = (iso: string) => (iso ? Math.max(0, Math.floor((Date.now() - istDate(iso)) / DAY)) : -1);
const nice = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00+05:30');
  return lang === 'bn' ? bd(String(d.getDate())) + ' ' + MON_BN[d.getMonth()] : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
const ago = (d: number) => (d === 0 ? L('today', 'আজ') : lang === 'bn' ? bd(String(d)) + ' দিন' : d === 1 ? '1 day' : d + ' days');
const updatedText = () => {
  if (lang !== 'bn') return DATA.updated;
  const d = new Date(DATA.updatedISO);
  const ist = new Date(d.getTime() + (330 + d.getTimezoneOffset()) * 60000);
  const h = ist.getHours(), m = ist.getMinutes();
  const part = h < 5 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  return bd(`${ist.getDate()} ${MON_BN[ist.getMonth()]} ${ist.getFullYear()}, ${part} ${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`);
};
const chip = (st: string) => `<span class="chip ${esc(st.replace(/[^A-Za-z]/g, ''))}">${esc(tr(st))}</span>`;
const short = (name: string) => DATA.liaisons.find((l) => l.n === name)?.sh || name.replace(/^Dr\.\s*/, '');
const nCo = (n: number) => (lang === 'bn' ? bd(n + 'টি সংস্থা') : `${n} ${n === 1 ? 'company' : 'companies'}`);
/* links inside the page: a company opens its card, a person or a sector opens its list */
const coLink = (c: Company) => `<button type="button" class="lnk" data-co="${esc(c.id)}">${esc(c.n)}</button>`;
const personLink = (name: string, label?: string) => name
  ? `<button type="button" class="lnk soft" data-person="${esc(name)}">${esc(label ?? short(name))}</button>` : `<span class="muted">${L('no contact yet', 'যোগাযোগকারী এখনও ঠিক হয়নি')}</span>`;
const sectorLink = (s: string) => `<button type="button" class="lnk soft" data-sector="${esc(s)}">${esc(tr(s))}</button>`;

/** a 3-part bar: received | promised-not-yet-received | rest. Widths are set later by CSSOM (CSP-safe). */
const bar = (got: number, prom: number, whole: number, cls = 'mini', cash = 0) => {
  const w = whole || 1;
  return `<div class="${cls}" role="img" aria-label="${esc(L(`${inr(got)} received${cash ? `, ${inr(cash)} with collectors` : ''}, ${inr(prom)} promised, of ${inr(whole)}`, `${inr(whole)}-এর মধ্যে ${inr(prom)} কথা দেওয়া, ${inr(got)} এসেছে${cash ? `, ${inr(cash)} সংগ্রাহকদের কাছে` : ''}`))}">` +
    `<i class="g" data-w="${Math.min(100, (got / w) * 100)}"></i>${cash ? `<i class="c" data-w="${Math.min(100, (cash / w) * 100)}"></i>` : ''}<i class="p" data-w="${Math.min(100, (Math.max(0, prom - got - cash) / w) * 100)}"></i><i class="e"></i></div>`;
};
const showAll = (n: number) => L(`Show all ${n}`, `সব ${bd(String(n))}টি দেখুন`);
/** show the first n rows, with a 'Show all' button for the rest */
const clip = (rows: string[], n: number) => rows.length <= n
  ? `<div class="rows">${rows.join('')}</div>`
  : `<div class="clip"><div class="rows">${rows.map((r, i) => (i >= n ? r.replace('<div class="row">', '<div class="row x">') : r)).join('')}</div><button type="button" class="more" data-more="${rows.length}">${showAll(rows.length)}</button></div>`;

/* sections: number, icon, colour class, title, one-line help */
type Sec = { id: string; icon: string; en: string; bn: string };
const SECS: Sec[] = [
  { id: 'streams', icon: '🪙', en: 'Streams', bn: 'আয়ের পথ' },
  { id: 'fund', icon: '📞', en: 'Fund Raiser', bn: 'ফান্ড রেইজার' },
  { id: 'team', icon: '🤝', en: 'Team', bn: 'আমাদের দল' },
  { id: 'promises', icon: '📜', en: 'Promises', bn: 'প্রতিশ্রুতি' },
  { id: 'paid', icon: '🙏', en: 'Received', bn: 'টাকা এসেছে' },
  { id: 'sectors', icon: '🧭', en: 'Sectors', bn: 'ক্ষেত্র' },
  { id: 'waiting', icon: '⏳', en: 'Waiting', bn: 'অপেক্ষায়' },
  { id: 'find', icon: '🔎', en: 'Find', bn: 'খুঁজুন' },
  { id: 'accounts', icon: '📒', en: 'Accounts & audit', bn: 'হিসাব ও অডিট' },
  { id: 'budget', icon: '🧾', en: 'Budget', bn: 'বাজেট' },
];
const sec = (id: string, title: string, hint: string, body: string) => {
  const i = SECS.findIndex((s) => s.id === id);
  return `<section class="sec rv c-${id}" id="${id}" aria-labelledby="h-${id}">
    <div class="sec-head"><span class="badge" aria-hidden="true">${bd(String(i + 1))}</span><span class="ico" aria-hidden="true">${SECS[i].icon}</span>
      <div><h2 id="h-${id}">${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}</div></div>
    <div class="sec-body">${body}</div></section>`;
};
const grow = (root: ParentNode) => {
  root.querySelectorAll<HTMLElement>('[data-w]').forEach((el) => {
    const w = parseFloat(el.dataset.w || '0');
    el.style.flexBasis = w > 0 ? `max(${w}%, 4px)` : '0px';
  });
};
const STATUS_ORDER = ['Paid', 'Promised', 'Talking', 'Letter sent', 'Not yet'];
const order = (a: Company, b: Company) => b.p - a.p || STATUS_ORDER.indexOf(a.st) - STATUS_ORDER.indexOf(b.st) || a.n.localeCompare(b.n);

/** smooth scroll that respects the fixed site header (uses Lenis when the site has it on) */
function scrollToEl(el: Element) {
  const lenis = (window as any).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -150 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 150, behavior: 'smooth' });
}

/** language switch shared with the site header (the header listens for 'site-lang') */
export function setFinLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('site-lang', { detail: l }));
}

export function mountFinance(root: HTMLElement) {
  /* view only: no copy, right-click, drag or print of the figures */
  const stop = (e: Event) => { if (!(e.target instanceof HTMLSelectElement)) e.preventDefault(); };
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach((t) => root.addEventListener(t, stop));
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
  draw();
}

function render(root: HTMLElement, first: boolean) {
  document.documentElement.lang = lang;
  if (Date.now() >= Date.parse(DATA.closes)) {
    root.innerHTML = `<p class="closed">${L('This page is closed.<br>Thank you for making the 54th Reunion happen. 🌸', 'এই পাতা বন্ধ হয়েছে।<br>৫৪তম পুনর্মিলন সফল করার জন্য সবাইকে ধন্যবাদ। 🌸')}</p>`;
    return;
  }

  const C = DATA.companies;
  const byId = new Map(C.map((c) => [c.id, c]));
  const S = DATA.streams;
  const T = DATA.target;
  const promised = S.reduce((a, s) => a + s.promised, 0);
  const received = S.reduce((a, s) => a + s.received, 0);
  const left = Math.max(0, T - promised);
  const cash = DATA.withCollectors?.amount || 0;
  const cashN = DATA.withCollectors?.count || 0;
  const event = istDate(DATA.event);
  const daysLeft = Math.max(0, Math.ceil((event - Date.now()) / DAY));
  const span = Math.max(1, Math.round((event - istDate('2026-11-30')) / DAY));
  const circ = 2 * Math.PI * 38;

  /* --- masthead, language switch, section chips --- */
  const toggle = `<div class="lang" role="group" aria-label="ভাষা / Language">
      <button type="button" data-lang="bn" aria-pressed="${lang === 'bn'}">বাংলা</button>
      <button type="button" data-lang="en" aria-pressed="${lang === 'en'}">English</button></div>`;
  const mast = `<header class="mast">
      <div class="mast-top"><p class="kick">${L('Sub-committee · Finance, Accounts &amp; Audit', 'সাব-কমিটি · অর্থ, হিসাব ও অডিট')}</p>${toggle}</div>
      <h1>${L('Finance, Accounts &amp; Audit', 'অর্থ, হিসাব ও অডিট')}</h1>
      <p class="lede">${L('Where the money for the 54th Reunion comes from, where it stands today, and how it is kept.',
        '৫৪তম পুনর্মিলনের টাকা কোথা থেকে আসছে, আজ কোথায় দাঁড়িয়ে, আর কীভাবে রাখা হচ্ছে।')}</p>
      <p class="tip">👆 ${L('Tap any <u>underlined</u> name or amount to see more.', 'যেকোনো <u>দাগ টানা</u> নাম বা টাকার অঙ্কে চাপ দিলে বিস্তারিত দেখা যাবে।')}</p>
      <p class="stamp">🕘 ${L('Last updated', 'শেষ আপডেট')} <b>${esc(updatedText())}</b> · ${L('updated twice a day, about 9 AM and 4 PM', 'রোজ দু’বার আপডেট হয়, সকাল ৯টা ও বিকেল ৪টে নাগাদ')}</p>
    </header>
    <nav class="jump" aria-label="${L('On this page', 'এই পাতায়')}">${SECS.map((s, i) => `<button type="button" class="tab c-${s.id}" data-go="${s.id}"><i aria-hidden="true">${bd(String(i + 1))}</i>${L(s.en, s.bn)}</button>`).join('')}</nav>`;

  /* --- in short --- */
  const short1 = `<p class="inshort"><b>${L('In short:', 'এক কথায়:')}</b> ${L(
    `we need <b>${lakh(T)}</b>. <b>${lakh(promised)}</b> has been promised so far, and <b class="tg">${lakh(received)}</b> of it is in the bank${cash ? `, and <b class="tc">${lakh(cash)}</b> is cash with our collectors` : ''}. <b class="tb">${lakh(left)}</b> is still to be raised, with <b>${daysLeft} days</b> to go.`,
    `দরকার <b>${lakh(T)}</b>। এখনও পর্যন্ত <b>${lakh(promised)}</b> দেওয়ার কথা পাওয়া গেছে, তার মধ্যে <b class="tg">${lakh(received)}</b> ব্যাঙ্কে এসেছে${cash ? `, আর <b class="tc">${lakh(cash)}</b> নগদ সংগ্রাহকদের হাতে আছে` : ''}। আরও <b class="tb">${lakh(left)}</b> তুলতে হবে, হাতে আর <b>${num(daysLeft)} দিন</b>।`)}</p>`;

  /* --- 1. hero --- */
  const hero = `<section class="hero rv" id="glance" aria-label="${L('Fund at a glance', 'এক নজরে তহবিল')}">
    <div class="hero-top">
      <div class="big num"><span class="cap">${L('Promised so far', 'এখনও পর্যন্ত প্রতিশ্রুতি')}</span>${lakh(promised)}<small>${L(`out of our target of <b>${lakh(T)}</b>`, `লক্ষ্য <b>${lakh(T)}</b>-এর মধ্যে`)} · <b class="pcg">${pc(promised, T)}</b></small></div>
      <div class="days" role="img" aria-label="${L(`${daysLeft} days to the reunion`, `পুনর্মিলনের আর ${num(daysLeft)} দিন বাকি`)}">
        <svg viewBox="0 0 88 88" aria-hidden="true"><circle class="ring-bg" cx="44" cy="44" r="38"/>
          <circle class="ring-fg" id="ring" cx="44" cy="44" r="38" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${circ.toFixed(1)}"/>
          <text class="ring-txt" x="44" y="48" text-anchor="middle">${num(daysLeft)}</text><text class="ring-sub" x="44" y="62" text-anchor="middle">${L('DAYS', 'দিন')}</text></svg>
        <div class="lab">${L('to 10 January', '১০ জানুয়ারি পর্যন্ত')}</div>
      </div>
    </div>
    ${bar(received, promised, Math.max(T, promised), 'bar', cash)}
    <div class="legend"><span><i class="dot g"></i>${L('In bank', 'ব্যাঙ্কে এসেছে')} ${lakh(received)}</span>${cash ? `<span title="${esc(L(`${cashN} payment(s) in cash, to be handed to the Treasurer`, `${num(cashN)}টি নগদ জমা, কোষাধ্যক্ষের হাতে দেওয়া হবে`))}"><i class="dot c"></i>${L('Cash with collectors', 'নগদ, সংগ্রাহকদের হাতে')} ${lakh(cash)}</span>` : ''}<span><i class="dot p"></i>${L('Promised, not yet paid', 'কথা দিয়েছে, এখনও দেয়নি')} ${lakh(Math.max(0, promised - received - cash))}</span><span><i class="dot e"></i>${L('Still to raise', 'আরও তুলতে হবে')} ${lakh(left)}</span></div>
    <div class="kpis">
      <button type="button" class="kpi k1" data-go="streams"><span class="ki" aria-hidden="true">🎯</span><b class="num">${lakh(T)}</b><span>${L('Our target', 'আমাদের লক্ষ্য')} →</span></button>
      <button type="button" class="kpi k2" data-go="promises"><span class="ki" aria-hidden="true">📜</span><b class="num">${lakh(promised)}</b><span>${L('Promised', 'প্রতিশ্রুতি')} →</span></button>
      <button type="button" class="kpi k3" data-go="paid"><span class="ki" aria-hidden="true">🏦</span><b class="num">${lakh(received)}</b><span>${L('In the bank', 'ব্যাঙ্কে এসেছে')} →</span></button>
      <button type="button" class="kpi k4" data-go="waiting"><span class="ki" aria-hidden="true">⛰️</span><b class="num">${lakh(left)}</b><span>${L('Still to raise', 'আরও তুলতে হবে')} →</span></button>
    </div>
  </section>`;

  /* --- 2. streams --- */
  const sMax = Math.max(...S.map((s) => s.promised), 1);
  const streamGo: Record<string, string> = { sponsorship: 'promises', stall: 'promises', registration: '', souvenir: '', banner: '', district: '' };
  const giver = (s: { key: string; count: number }) => (lang === 'bn' ? bd(s.count + (s.key === 'registration' ? ' জন প্রতিনিধি' : ' জন দাতা'))
    : `${s.count} ${s.key === 'registration' ? 'delegates' : s.count === 1 ? 'giver' : 'givers'}`);
  const streams = sec('streams', L('Money from every stream', 'কোন পথে কত টাকা'), L('Each way money comes in, side by side. Tap a stream to see who gave.', 'টাকা আসার প্রতিটি পথ পাশাপাশি। কে দিল দেখতে একটি সারিতে চাপ দিন।'),
    `<div class="rows">${S.map((s) => `<div class="row${streamGo[s.key] && s.promised ? ' tap' : ''}"${streamGo[s.key] && s.promised ? ` data-go="${streamGo[s.key]}" role="button" tabindex="0"` : ''}>
      <div class="t">${esc(tr(s.label))}<small>${esc(tr(s.sub))}</small></div>
      <div class="v num">${s.promised ? lakh(s.promised) : '<span class="muted">—</span>'}</div>
      ${s.promised ? bar(s.received, s.promised, sMax) : ''}
      <div class="s">${s.promised ? `${giver(s)} · ${lakh(s.received)} ${L('in bank', 'ব্যাঙ্কে')}` : ''}${s.note ? `${s.promised ? ' · ' : ''}${esc(tr(s.note))}` : ''}${s.key === 'registration' ? ` · <a class="lnk" href="/register#form">${L('Register', 'নাম লেখান')}</a>` : ''}${['souvenir', 'banner'].includes(s.key) ? ` · <a class="lnk" href="/sponsor#tariffs">${L('Book one', 'বুক করুন')}</a>` : ''}</div>
    </div>`).join('')}</div>`);

  /* --- Fund Raiser: companies we approached centrally (our letter / mail). Blank = not confirmed yet, to phone again --- */
  const FR = C.filter((c) => c.cl).sort((a, b) => a.n.localeCompare(b.n));
  const yes = (c: Company) => c.st === 'Paid' || c.st === 'Promised';
  const frYes = FR.filter(yes);
  const frRow = (c: Company, i: number) => {
    const y = yes(c);
    return `<tr data-y="${y ? 1 : 0}"><td class="n">${bd(String(i + 1))}</td><td class="co">${coLink(c)}</td><td>${c.l ? esc(c.l) : ''}</td>` +
      `<td class="ok">${y ? `<span class="yes">✓ ${L('Yes', 'হ্যাঁ')}</span>` : ''}</td><td class="num">${y && c.p ? inr(c.p) : ''}</td>` +
      `<td>${y ? esc(tr(c.g)) : ''}</td><td class="num">${c.r ? inr(c.r) : ''}</td></tr>`;
  };
  const fund = sec('fund', L('Fund Raiser', 'ফান্ড রেইজার'),
    L('Companies we approached centrally by letter and e-mail (not the district collection). A blank cell means no confirmation yet: these are the ones to phone again.',
      'যে কোম্পানিগুলোকে কেন্দ্রীয়ভাবে চিঠি ও ই-মেল পাঠানো হয়েছে (জেলার সংগ্রহ নয়)। ফাঁকা ঘর মানে এখনও কনফার্ম হয়নি: এদের আবার ফোন করা হবে।'),
    `<div class="frk"><div><b class="num">${bd(String(FR.length))}</b><span>${L('approached', 'কোম্পানি')}</span></div>
      <div><b class="num">${bd(String(frYes.length))}</b><span>${L('confirmed', 'কনফার্ম')}</span></div>
      <div><b class="num">${bd(String(FR.length - frYes.length))}</b><span>${L('to phone', 'ফোন বাকি')}</span></div>
      <div><b class="num">${lakh(frYes.reduce((a, c) => a + c.p, 0))}</b><span>${L('confirmed ₹', 'কনফার্ম টাকা')}</span></div>
      <div><b class="num">${lakh(FR.reduce((a, c) => a + c.r, 0))}</b><span>${L('paid ₹', 'জমা টাকা')}</span></div></div>
    <div class="tabs fr-tabs" role="group" aria-label="${L('Show', 'দেখান')}">
      <button type="button" class="tab" data-fr="all" aria-pressed="true">${L('All', 'সব')} (${bd(String(FR.length))})</button>
      <button type="button" class="tab" data-fr="1" aria-pressed="false">${L('Confirmed', 'কনফার্ম')} (${bd(String(frYes.length))})</button>
      <button type="button" class="tab" data-fr="0" aria-pressed="false">${L('Not confirmed', 'কনফার্ম হয়নি')} (${bd(String(FR.length - frYes.length))})</button></div>
    <div class="frw" tabindex="0" role="region" aria-label="${L('Fund Raiser list', 'ফান্ড রেইজার তালিকা')}"><table class="fr">
      <thead><tr><th>${L('No.', 'ক্রম')}</th><th>${L('Company', 'কোম্পানি')}</th><th>${L('Approached by', 'কে যোগাযোগ করেছেন')}</th><th>${L('Confirmed', 'কনফার্ম')}</th>
      <th class="num">${L('Amount confirmed', 'কত টাকা কনফার্ম')}</th><th>${L('For', 'কীসের জন্য')}</th><th class="num">${L('Paid', 'জমা পড়েছে')}</th></tr></thead>
      <tbody>${FR.map(frRow).join('')}</tbody></table></div>`);

  /* --- 3. team ranking --- */
  const ranked = [...DATA.liaisons].sort((a, b) => b.r - a.r || b.p - a.p);
  const medal = (i: number) => (i < 3 ? `<div class="medal m${i + 1}">${['🥇', '🥈', '🥉'][i]}</div>` : `<div class="medal">${ordinal(i + 1)}</div>`);
  const team = sec('team', L('Our team', 'আমাদের দল'), L('Who is bringing in how much. Rank is by the money that has actually come into the bank; when that is equal, by the money promised. Tap a name to see the companies.',
    'কে কত টাকা আনছেন। যাঁর আনা টাকা সত্যিই ব্যাঙ্কে বেশি ঢুকেছে, তিনি আগে; সমান হলে যাঁর প্রতিশ্রুতি বেশি। নামে চাপ দিলে সংস্থাগুলি দেখা যাবে।'),
    `<div>${ranked.map((l: Liaison, i) => `<div class="rank tap" data-person="${esc(l.n)}" role="button" tabindex="0">
      ${l.r > 0 ? medal(i) : '<div class="medal">·</div>'}
      <div class="nm">${esc(l.n)}<small>${esc(l.sh)} · ${nCo(l.c)}</small></div>
      <div class="pc num">${lakh(l.r)}</div>
      ${l.t ? bar(l.r, l.p, Math.max(l.t, l.p)) : ''}
      <div class="s">${L(`${lakh(l.p)} promised${l.t ? ` of ${lakh(l.t)}` : ''} · ${lakh(l.r)} in bank`, `${l.t ? `${lakh(l.t)}-এর মধ্যে ` : ''}${lakh(l.p)} প্রতিশ্রুতি · ${lakh(l.r)} ব্যাঙ্কে`)}</div>
    </div>`).join('')}</div>
    <div class="pick"><label for="pickP">${L('See one person’s companies', 'একজনের সংস্থাগুলি দেখুন')}</label>
      <select id="pickP" class="sel"><option value="">${L('Choose a name', 'নাম বাছুন')}</option>${ranked.map((l) => `<option value="${esc(l.n)}">${esc(l.n)}</option>`).join('')}<option value="__none">${L('No contact person yet', 'যোগাযোগকারী এখনও ঠিক হয়নি')}</option></select></div>
    <div id="outP"></div>`);

  /* --- 4. biggest promises --- */
  const top = C.filter((c) => c.p > 0).sort((a, b) => b.p - a.p);
  const tMax = Math.max(...top.map((c) => c.p), 1);
  const promises = sec('promises', L('Biggest promises', 'সবচেয়ে বড় প্রতিশ্রুতি'), L('Who promised the most, and how much of it has reached the bank.', 'কে সবচেয়ে বেশি দেওয়ার কথা দিয়েছেন, আর তার কতটা ব্যাঙ্কে পৌঁছেছে।'),
    top.length ? clip(top.map((c) => `<div class="row">
      <div class="t">${coLink(c)}<small>${personLink(c.l)}</small></div>
      <div class="v num"><button type="button" class="lnk amt" data-co="${esc(c.id)}">${lakh(c.p)}</button></div>
      ${bar(c.r, c.p, tMax)}
      <div class="s">${L(`${pc(c.r, c.p)} paid`, `${pc(c.r, c.p)} দেওয়া হয়েছে`)}${c.g === 'Stall' ? ` · ${tr('Stall').toLowerCase()}` : ''}${c.lc ? ` · ${L('promised', 'কথা দিয়েছেন')} ${nice(c.lc)}` : ''}</div>
    </div>`), 6) : `<p class="empty">${L('No promises yet.', 'এখনও কোনো প্রতিশ্রুতি নেই।')}</p>`);

  /* --- 5. received, thank you --- */
  const paid = C.filter((c) => c.r > 0).sort((a, b) => b.r - a.r);
  const paidSum = lakh(paid.reduce((a, c) => a + c.r, 0));
  const thanks = sec('paid', L('Money received · thank you', 'টাকা এসেছে · ধন্যবাদ'),
    L(`${paid.length} ${paid.length === 1 ? 'giver has' : 'givers have'} paid ${paidSum}. A receipt goes out once the bank confirms. Tap an amount for details.`,
      `${num(paid.length)} জন দাতা ${paidSum} দিয়েছেন। ব্যাঙ্ক নিশ্চিত করলে রসিদ পাঠানো হয়। বিস্তারিত দেখতে টাকার অঙ্কে চাপ দিন।`),
    paid.length ? `<div class="rows">${paid.map((c) => `<div class="row">
      <div class="t">${coLink(c)}<small>${personLink(c.l)}</small></div>
      <div class="v num"><button type="button" class="lnk amt" data-co="${esc(c.id)}">${inr(c.r)}</button></div>
      <div class="s">${[c.pr ? bd(c.pr.replace(/^Cheque/, tr('Cheque'))) : tr(c.pm), c.pc ? `${L('In bank', 'ব্যাঙ্কে')}: ${tr(c.pc)}` : '', c.rc ? `${L('Receipt', 'রসিদ')} ${c.rc}` : ''].filter(Boolean).map(esc).join(' · ')}</div>
    </div>`).join('')}</div>` : `<p class="empty">${L('No money received yet.', 'এখনও কোনো টাকা আসেনি।')}</p>`);

  /* --- 6. sectors --- */
  const sRows = [...new Set(C.map((c) => c.s))].map((s) => {
    const cs = C.filter((c) => c.s === s);
    return { s, n: cs.length, p: cs.reduce((a, c) => a + c.p, 0), r: cs.reduce((a, c) => a + c.r, 0), yes: cs.filter((c) => c.p > 0).length };
  }).sort((a, b) => b.p - a.p || b.n - a.n);
  const secMax = Math.max(...sRows.map((r) => r.p), 1);
  const sectorHtml = sec('sectors', L('By sector', 'ক্ষেত্র অনুযায়ী'), L('Tap a sector to see its companies.', 'কোনো ক্ষেত্রে চাপ দিলে তার সংস্থাগুলি দেখা যাবে।'),
    `<div>${sRows.map((r) => `<div class="sbar" data-sector="${esc(r.s)}" role="button" tabindex="0">
      <div class="nm">${esc(tr(r.s))}<small>${L(`${r.yes} of ${r.n} promised`, bd(`${r.n}টির মধ্যে ${r.yes}টি কথা দিয়েছে`))}</small></div>
      ${bar(r.r, r.p, secMax)}
      <div class="v num">${r.p ? lakh(r.p) : '<span class="muted">—</span>'}</div></div>`).join('')}</div>
    <div class="pick"><label for="pickS">${L('Sector', 'ক্ষেত্র')}</label>
      <select id="pickS" class="sel"><option value="">${L('Choose a sector', 'ক্ষেত্র বাছুন')}</option>${sRows.map((r) => `<option value="${esc(r.s)}">${esc(tr(r.s))}</option>`).join('')}</select></div>
    <div id="outS"></div>`);

  /* --- 7. waiting for an answer --- */
  const waiting = C.filter((c) => !c.p && !c.r && c.st !== 'Not yet')
    .map((c) => ({ c, d: daysAgo(c.lc) }))
    .sort((a, b) => b.d - a.d || a.c.n.localeCompare(b.c.n));
  const notYet = C.filter((c) => c.st === 'Not yet').length;
  const wait = sec('waiting', L('Waiting for an answer', 'উত্তরের অপেক্ষায়'),
    L(`${waiting.length} companies have our letter but have not promised yet. ${notYet} more are still to be contacted. Longest wait first.`,
      bd(`${waiting.length}টি সংস্থা আমাদের চিঠি পেয়েছে, এখনও কথা দেয়নি। আরও ${notYet}টির সঙ্গে যোগাযোগ বাকি। যারা সবচেয়ে বেশি দিন অপেক্ষায়, তারা আগে।`)),
    `<div class="tabs" role="group" aria-label="${L('Filter', 'বাছাই')}">
      <button type="button" class="tab" data-f="all" aria-pressed="true">${L('All', 'সব')}</button>
      <button type="button" class="tab" data-f="week" aria-pressed="false">${L('Over a week', 'এক সপ্তাহের বেশি')}</button>
      <button type="button" class="tab" data-f="talk" aria-pressed="false">${L('Talking', 'কথা চলছে')}</button>
      <button type="button" class="tab" data-f="none" aria-pressed="false">${L('Not contacted', 'যোগাযোগ হয়নি')}</button></div>
    <div id="outW"></div>`);

  /* --- 8. find a company --- */
  const byName = [...C].sort((a, b) => a.n.localeCompare(b.n));
  const find = sec('find', L('Find a company', 'সংস্থা খুঁজুন'), L('Pick any company to see its details.', 'যেকোনো সংস্থা বাছলে তার বিস্তারিত দেখা যাবে।'),
    `<div class="pick"><label for="pickC">${L('Company', 'সংস্থা')}</label>
      <select id="pickC" class="sel"><option value="">${L('Choose a company', 'সংস্থা বাছুন')}</option>${byName.map((c) => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</select></div>`);

  /* --- 9. accounts & audit --- */
  const A = DATA.accounts;
  const accounts = sec('accounts', L('Accounts &amp; audit', 'হিসাব ও অডিট'), L('How the reunion’s money is kept and checked. Figures come from the bank statements and the General Body.',
    'পুনর্মিলনের টাকা কীভাবে রাখা ও যাচাই করা হয়। অঙ্কগুলি ব্যাঙ্ক স্টেটমেন্ট ও সাধারণ সভা থেকে নেওয়া।'),
    `${A.cards.map((k) => `<div class="acard">
        <p class="kick">${esc(tr(k.kicker))}</p><h3>${esc(tr(k.title))}</h3>
        <div class="agrid">${k.figures.map((f) => `<div class="kpi still"><b class="num">${inr(f.value)}</b><span>${esc(tr(f.label))}</span></div>`).join('')}</div>
        ${k.note ? `<p class="s">${esc(tr(k.note))}</p>` : ''}
      </div>`).join('')}
      <div class="acard"><p class="kick">${L('Audit trail', 'অডিটের ধাপ')}</p><h3>${L('How every rupee is checked', 'প্রতিটি টাকা কীভাবে যাচাই হয়')}</h3>
        <ol class="steps">${A.steps.map((s) => `<li>${esc(tr(s))}</li>`).join('')}</ol>
        <dl class="dl">${A.status.map(([k, v]) => `<dt>${esc(tr(k))}</dt><dd>${esc(tr(v))}</dd>`).join('')}</dl>
      </div>`);

  /* --- 10. budget --- */
  const B = DATA.budget;
  const bPlan = B.reduce((a, b) => a + b.planned, 0);
  const bMax = Math.max(...B.map((b) => b.planned), 1);
  const budget = sec('budget', L('Budget', 'বাজেট'), B.length ? L(`Planned spending ${lakh(bPlan)}. Money in against money out.`, `পরিকল্পিত খরচ ${lakh(bPlan)}। আয় বনাম ব্যয়।`) : '',
    B.length ? `<div class="rows">${B.map((b) => `<div class="row"><div class="t">${esc(tr(b.head))}</div><div class="v num">${lakh(b.planned)}</div>
      ${bar(b.spent, b.spent, bMax)}<div class="s">${lakh(b.spent)} ${L('spent', 'খরচ হয়েছে')}${b.note ? ' · ' + esc(tr(b.note)) : ''}</div></div>`).join('')}</div>`
      : `<p class="empty">${L('The budget will show here after the Organising Committee fixes it.', 'সাংগঠনিক কমিটি বাজেট ঠিক করলে এখানে দেখা যাবে।')}</p>`);

  const note = `<aside class="foot-note">🌸 ${L('Something wrong, or new news? Write it in the WhatsApp group <b>“Sponsors &amp; Advertisement”</b>. It is added at the next update (about 9 AM or 4 PM).',
      'কিছু ভুল আছে, বা নতুন খবর? হোয়াটসঅ্যাপ গ্রুপ <b>“Sponsors &amp; Advertisement”</b>-এ লিখুন। পরের আপডেটে (সকাল ৯টা বা বিকেল ৪টে নাগাদ) যোগ হবে।')}
      ${L('Want to give?', 'দিতে চান?')} <a class="lnk" href="/sponsor">${L('Fill the sponsorship form', 'স্পনসরশিপ ফর্ম পূরণ করুন')}</a>.</aside>`;

  root.innerHTML = `${mast}<div class="app">${short1 + hero + streams + fund + team + promises + thanks + sectorHtml + wait + find + accounts + budget}</div>${note}
    <dialog class="modal" id="coModal" aria-labelledby="coTitle"><div class="mbox" id="coBox"></div></dialog>`;
  const inner = root;

  requestAnimationFrame(() => {
    const ring = root.querySelector<SVGCircleElement>('#ring');
    if (ring) ring.style.strokeDashoffset = String(circ * (1 - Math.min(1, daysLeft / span)));
  });

  /* --- lists --- */
  const list = (cs: Company[], showWho = true) => cs.length
    ? clip(cs.map((c) => `<div class="row"><div class="t">${coLink(c)}${showWho ? `<small>${personLink(c.l)}</small>` : ''}</div>
        <div class="v num">${c.p ? lakh(c.p) : chip(c.st)}</div>
        <div class="s">${c.p ? chip(c.st) + ' ' : ''}${esc(tr(c.t))}${c.g === 'Stall' ? ` · ${tr('Stall')}` : ''}${c.lc ? ` · ${L('last contact', 'শেষ যোগাযোগ')} ${nice(c.lc)}` : ''}${c.g53 ? ` · ${L(`gave ${lakh(c.g53)} last year`, `গত বছর ${lakh(c.g53)} দিয়েছিল`)}` : ''}</div></div>`), 8)
    : `<p class="empty">${L('Nothing here yet.', 'এখানে এখনও কিছু নেই।')}</p>`;

  const $ = <E extends Element>(sel: string) => inner.querySelector(sel) as E;
  const pickP = $<HTMLSelectElement>('#pickP');
  const outP = $<HTMLElement>('#outP');
  const showPerson = (v: string) => {
    pickP.value = v;
    const cs = C.filter((c) => (v === '__none' ? !c.l : c.l === v)).sort(order);
    outP.innerHTML = v ? `<div class="card"><h3>${esc(v === '__none' ? L('No contact person yet', 'যোগাযোগকারী এখনও ঠিক হয়নি') : v)}</h3>${list(cs, false)}</div>` : '';
    grow(outP);
  };
  pickP.addEventListener('change', () => showPerson(pickP.value));

  const pickS = $<HTMLSelectElement>('#pickS');
  const outS = $<HTMLElement>('#outS');
  const showSector = (s: string) => {
    pickS.value = s;
    const cs = C.filter((c) => c.s === s).sort(order);
    outS.innerHTML = s ? `<div class="card"><h3>${esc(tr(s))}</h3>${list(cs)}</div>` : '';
  };
  pickS.addEventListener('change', () => showSector(pickS.value));

  const outW = $<HTMLElement>('#outW');
  let filter = 'all';
  const drawWait = () => {
    const rows = filter === 'none'
      ? C.filter((c) => c.st === 'Not yet').sort((a, b) => a.n.localeCompare(b.n)).map((c) => ({ c, d: -1 }))
      : waiting.filter((w) => (filter === 'week' ? w.d >= 7 : filter === 'talk' ? w.c.st === 'Talking' : true));
    outW.innerHTML = rows.length ? clip(rows.map(({ c, d }) => `<div class="row">
        <div class="t">${coLink(c)}<small>${personLink(c.l)}</small></div>
        <div class="v">${d >= 0 ? `<span class="chip ${d >= 14 ? 'age2' : d >= 7 ? 'age1' : ''}">${ago(d)}</span>` : chip(c.st)}</div>
        <div class="s">${esc(tr(c.st))} · ${sectorLink(c.s)}${c.lc ? ` · ${L('last contact', 'শেষ যোগাযোগ')} ${nice(c.lc)}` : ''}${c.g53 ? ` · ${L(`gave ${lakh(c.g53)} last year`, `গত বছর ${lakh(c.g53)} দিয়েছিল`)}` : ''}</div></div>`), 10)
      : `<p class="empty">${L('None in this list.', 'এই তালিকায় কেউ নেই।')} 🌸</p>`;
  };
  inner.querySelectorAll<HTMLButtonElement>('#waiting .tab').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f || 'all';
    inner.querySelectorAll('#waiting .tab').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    drawWait();
  }));
  drawWait();

  inner.querySelectorAll<HTMLButtonElement>('#fund .tab').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.fr || 'all';
    inner.querySelectorAll('#fund .tab').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    let n = 0;
    inner.querySelectorAll<HTMLTableRowElement>('#fund tbody tr').forEach((tr) => {
      const show = f === 'all' || tr.dataset.y === f;
      tr.hidden = !show;
      if (show) (tr.firstElementChild as HTMLElement).textContent = bd(String(++n));
    });
  }));

  /* --- company pop-up --- */
  const modal = $<HTMLDialogElement>('#coModal');
  const box = $<HTMLElement>('#coBox');
  const openCo = (id: string) => {
    const c = byId.get(id);
    if (!c) return;
    const d = daysAgo(c.lc);
    const rows: [string, string][] = [
      [L('Sector', 'ক্ষেত্র'), `${tr(c.s)}${c.t && c.t !== c.s ? ' · ' + tr(c.t) : ''}`],
      [L('They give', 'কী দেবেন'), tr(c.g) + (c.k ? L(` (${c.k} stall${c.k > 1 ? 's' : ''})`, bd(` (${c.k}টি স্টল)`)) : '')],
      [L('Promised', 'প্রতিশ্রুতি'), c.p ? inr(c.p) : '—'],
      [L('Received', 'এসেছে'), c.r ? inr(c.r) : '—'],
      [L('Last contact', 'শেষ যোগাযোগ'), c.lc ? `${nice(c.lc)} (${d === 0 ? L('today', 'আজ') : L(`${ago(d)} ago`, `${ago(d)} আগে`)})` : '—'],
      [L('Gave last year', 'গত বছর দিয়েছিল'), c.g53 ? inr(c.g53) : '—'],
    ];
    if (c.pm || c.pr) rows.push([L('Payment', 'জমার ধরন'), c.pr ? bd(c.pr.replace(/^Cheque/, tr('Cheque'))) : tr(c.pm)]);
    if (c.pc) rows.push([L('In bank', 'ব্যাঙ্কে'), tr(c.pc)]);
    if (c.rc) rows.push([L('Receipt', 'রসিদ'), c.rc]);
    box.innerHTML = `<button type="button" class="x" data-close aria-label="${L('Close', 'বন্ধ করুন')}">×</button>
      <p class="kick">${esc(tr(c.s))} · ${esc(c.id)}</p><h3 id="coTitle">${esc(c.n)}</h3>${chip(c.st)}
      ${c.p ? bar(c.r, c.p, c.p) : ''}
      <dl class="dl"><dt>${L('Our contact', 'আমাদের যোগাযোগকারী')}</dt><dd>${personLink(c.l, c.l || '')}</dd>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <div class="mfoot">${sectorLink(c.s)} <span class="muted">·</span> <a class="lnk" href="/sponsor">${L('Sponsorship form', 'স্পনসরশিপ ফর্ম')}</a></div>`;
    grow(box);
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  };
  const closeCo = () => { if (modal.open) modal.close(); };
  modal.addEventListener('click', (e) => { if (e.target === modal) closeCo(); });
  $<HTMLSelectElement>('#pickC').addEventListener('change', (e) => { const v = (e.target as HTMLSelectElement).value; if (v) openCo(v); });

  /* --- one click handler for every link on the page (on a fresh wrapper each render) --- */
  const act = (t: HTMLElement) => {
    const el = t.closest<HTMLElement>('[data-co],[data-person],[data-sector],[data-go],[data-more],[data-close],[data-lang]');
    if (!el || !inner.contains(el)) return false;
    const { co, person, sector, go: target, more, lang: l } = el.dataset;
    if (l) { if (l !== lang) setFinLang(l as Lang); return true; }
    if (el.hasAttribute('data-close')) { closeCo(); return true; }
    if (more) {
      const wrap = el.parentElement as HTMLElement;
      const open = wrap.classList.toggle('open');
      el.textContent = open ? L('Show less', 'কম দেখুন') : showAll(+more);
      grow(wrap);
      return true;
    }
    if (co) { openCo(co); return true; }
    if (person) { closeCo(); showPerson(person); scrollToEl(outP); return true; }
    if (sector) { closeCo(); showSector(sector); scrollToEl(outS); return true; }
    if (target) { const s = inner.querySelector('#' + target); if (s) scrollToEl(s); return true; }
    return false;
  };
  const onClick = (e: Event) => { if (act(e.target as HTMLElement)) e.preventDefault(); };
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute('role') === 'button' && act(t)) e.preventDefault();
  };
  const prev = (root as any).__fin as { onClick: EventListener; onKey: EventListener; io?: IntersectionObserver; spy?: IntersectionObserver } | undefined;
  if (prev) {
    root.removeEventListener('click', prev.onClick); root.removeEventListener('keydown', prev.onKey);
    prev.io?.disconnect(); prev.spy?.disconnect();
  }
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey as EventListener);

  /* reveal + grow bars when sections come into view (no animation again after a language switch) */
  const hasIO = 'IntersectionObserver' in window;
  const io = hasIO && first
    ? new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); grow(e.target); io?.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' })
    : undefined;
  root.querySelectorAll('.rv').forEach((el) => (io ? io.observe(el) : (el.classList.add('in'), grow(el))));

  /* the chip of the section on screen lights up in that section's colour */
  const jump = $<HTMLElement>('.jump');
  const spy = hasIO ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const b = jump.querySelector<HTMLElement>(`[data-go="${e.target.id}"]`);
    jump.querySelectorAll('.tab').forEach((x) => x.removeAttribute('aria-current'));
    if (b) { b.setAttribute('aria-current', 'true'); jump.scrollTo({ left: b.offsetLeft - 16, behavior: 'smooth' }); }
  }), { rootMargin: '-35% 0px -60% 0px' }) : undefined;
  root.querySelectorAll('.sec').forEach((el) => spy?.observe(el));
  (root as any).__fin = { onClick, onKey, io, spy };

  /* a shared link like /finance#fund opens at that section (the page is drawn by script, so the browser cannot jump by itself) */
  if (first && /^#[a-z]+$/.test(location.hash)) {
    const target = inner.querySelector(location.hash);
    if (target) setTimeout(() => scrollToEl(target), 120);
  }
}
