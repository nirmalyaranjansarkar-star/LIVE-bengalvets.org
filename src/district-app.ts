/* same web app as the registration form (src/upi-pay.tsx REG_ENDPOINT); kept here so this page stays small */
const REG_ENDPOINT = (location.hostname.endsWith('bengalvets.org') || new URLSearchParams(location.search).has('live'))
  ? 'https://script.google.com/macros/s/AKfycbye9HE6xS2yv1r6W1syzQ-YrnPlb94Nux8hb9-W3s2zwf-U0xwm37whxUINH4AS077ang/exec' : '';

/* bengalvets.org/district: who is coming from each district, and how much each vet has raised for sponsorship.
   Live: the registration script (action=district) reads the district sheet + the sponsor tracker.
   It sends names, district, category, batch, head count, confirmed yes/no, and sponsorship totals only.
   No phone, e-mail, address or payment detail ever reaches this page. Shown till 11 Jan 2027. */

export type Lang = 'bn' | 'en';
type Member = { d: string; n: string; c: string; b: string; p: number; ok: boolean; g?: number; k?: number; v?: number };
type Liaison = { n: string; d: string; m: number; co: number; pr: number; rc: number };
type Feed = { ok: boolean; closed?: boolean; error?: string; at?: string; members: Member[]; liaisons: Liaison[]; noLiaison: { co: number; pr: number; rc: number } };

const KEY = 'lang-dist';
const UNTIL = Date.parse('2027-01-12T00:00:00+05:30');
const readLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readLang();
const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const bd = (v: string | number) => (lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(v));
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const num = (n: number) => bd(n.toLocaleString('en-IN'));
const inr = (n: number) => '₹' + num(n);

const DIST_BN: Record<string, string> = {
  Alipurduar: 'আলিপুরদুয়ার', Bankura: 'বাঁকুড়া', Birbhum: 'বীরভূম', 'Cooch Behar': 'কোচবিহার', 'Dakshin Dinajpur': 'দক্ষিণ দিনাজপুর',
  Darjeeling: 'দার্জিলিং', Hooghly: 'হুগলী', Howrah: 'হাওড়া', Jalpaiguri: 'জলপাইগুড়ি', Jhargram: 'ঝাড়গ্রাম', Kalimpong: 'কালিম্পং',
  Kolkata: 'কলকাতা', Malda: 'মালদা', Murshidabad: 'মুর্শিদাবাদ', Nadia: 'নদীয়া', 'North 24 Parganas': 'উত্তর ২৪ পরগনা',
  'Paschim Bardhaman': 'পশ্চিম বর্ধমান', 'Paschim Medinipur': 'পশ্চিম মেদিনীপুর', 'Purba Bardhaman': 'পূর্ব বর্ধমান',
  'Purba Medinipur': 'পূর্ব মেদিনীপুর', Purulia: 'পুরুলিয়া', 'South 24 Parganas': 'দক্ষিণ ২৪ পরগনা', 'Uttar Dinajpur': 'উত্তর দিনাজপুর',
  'Outside WB / other': 'রাজ্যের বাইরে / অন্যান্য', 'Not given': 'জেলা লেখা নেই',
};
const UNKNOWN = '__unknown';
const dName = (d: string) => (d === UNKNOWN ? L('District not known yet', 'জেলা এখনও জানা নেই') : lang === 'bn' ? DIST_BN[d] || d : d);
const LAST = new Set(['Outside WB / other', 'Not given', UNKNOWN]);
const cat = (c: string) => {
  if (/retired/i.test(c)) return L('Retired vet', 'অবসরপ্রাপ্ত');
  if (/in-?service|serving/i.test(c)) return L('In-service vet', 'কর্মরত');
  if (/\bPG\b|post/i.test(c)) return L('PG student', 'পিজি ছাত্র/ছাত্রী');
  if (/\bUG\b|under/i.test(c)) return L('UG student', 'ইউজি ছাত্র/ছাত্রী');
  return esc(c);
};
const batch = (b: string) => esc(lang === 'bn' ? bd(b.replace(/Pass/i, 'পাস').replace(/Adm\.?/i, 'ভর্তি')) : b);

/* ---------- state ---------- */
let root: HTMLElement;
let feed: Feed | null = null;
let failed = '';
let query = '';
let open = new Set<string>();

type Row = { n: string; c: string; b: string; p: number; ok: boolean; reg: boolean; g: number; k: number; v: number; pr: number; rc: number; co: number };
type Dist = { d: string; rows: Row[]; members: number; ok: number; people: number; gst: number; kid: number; drv: number; notReg: number; pr: number; rc: number };

function group(f: Feed): Dist[] {
  const map = new Map<string, Dist>();
  const get = (d: string) => { let x = map.get(d); if (!x) { x = { d, rows: [], members: 0, ok: 0, people: 0, gst: 0, kid: 0, drv: 0, notReg: 0, pr: 0, rc: 0 }; map.set(d, x); } return x; };
  const rows: Row[] = f.members.map((m) => ({ n: m.n, c: m.c, b: m.b, p: m.p, ok: m.ok, reg: true, g: m.g || 0, k: m.k || 0, v: m.v || 0, pr: 0, rc: 0, co: 0 }));
  f.members.forEach((m, i) => { const x = get(m.d); const r = rows[i]; x.rows.push(r); x.members++; if (m.ok) x.ok++; x.people += m.p; x.gst += r.g; x.kid += r.k; x.drv += r.v; });
  for (const l of f.liaisons) {
    if (l.m >= 0 && rows[l.m]) { const r = rows[l.m]; r.pr += l.pr; r.rc += l.rc; r.co += l.co; const x = get(f.members[l.m].d); x.pr += l.pr; x.rc += l.rc; }
    else { const x = get(l.d || UNKNOWN); x.rows.push({ n: l.n, c: '', b: '', p: 0, ok: false, reg: false, g: 0, k: 0, v: 0, pr: l.pr, rc: l.rc, co: l.co }); x.notReg++; x.pr += l.pr; x.rc += l.rc; }
  }
  const list = [...map.values()];
  list.forEach((x) => x.rows.sort((a, b) => a.n.replace(/^(dr|prof)\.?\s+/i, '').localeCompare(b.n.replace(/^(dr|prof)\.?\s+/i, ''))));
  return list.sort((a, b) => (Number(LAST.has(a.d)) - Number(LAST.has(b.d))) || (b.members - a.members) || a.d.localeCompare(b.d));
}

/* ---------- views ---------- */
function hero(at?: string) {
  return `<header class="hero">
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button><button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
    </div>
    <p class="kick">${L('54th Veterinary Reunion · Sunday 10 January 2027', '৫৪তম ভেটেরিনারি পুনর্মিলন · রবিবার, ১০ জানুয়ারি ২০২৭')}</p>
    <h1>${L('District by district', 'জেলাভিত্তিক হিসাব')}</h1>
    <p class="lede">${L('Who is coming from each district, and how much each of our vets has raised for sponsorship. The list fills itself from the registration form.',
      'কোন জেলা থেকে কারা আসছেন, আর আমাদের কোন ভেটেরিনারিয়ান স্পনসরশিপে কত টাকা তুলেছেন। রেজিস্ট্রেশন ফর্ম থেকে তালিকা নিজে থেকেই ভরে ওঠে।')}</p>
    ${at ? `<p class="asof"><span class="live" aria-hidden="true"></span>${L('Updated', 'হালনাগাদ')} ${esc(bd(at.replace('AM', lang === 'bn' ? 'সকাল' : 'AM').replace('PM', lang === 'bn' ? 'বিকেল' : 'PM')))}</p>` : ''}
  </header>`;
}

function kpis(list: Dist[], f: Feed) {
  const m = f.members.length, ok = f.members.filter((x) => x.ok).length, ppl = f.members.reduce((s, x) => s + x.p, 0);
  const pr = list.reduce((s, x) => s + x.pr, 0), rc = list.reduce((s, x) => s + x.rc, 0);
  const gst = list.reduce((s, x) => s + x.gst, 0), kid = list.reduce((s, x) => s + x.kid, 0), drv = list.reduce((s, x) => s + x.drv, 0);
  return `<section class="kpis" aria-label="${L('Totals', 'মোট')}">
    <div class="k"><b>${num(m)}</b><span>${L('members registered', 'জন সদস্য রেজিস্ট্রেশন করেছেন')}</span></div>
    <div class="k"><b>${num(ok)}</b><span>${L('payment seen in bank', 'জনের টাকা ব্যাংকে দেখা গেছে')}</span></div>
    <div class="k"><b>${num(ppl)}</b><span>${L(`people in all · family/guests ${num(gst)} · children ${num(kid)} · drivers ${num(drv)}`, `জন মোট · পরিবার/অতিথি ${num(gst)} · শিশু ${num(kid)} · ড্রাইভার ${num(drv)}`)}</span></div>
    <div class="k money"><b>${inr(pr)}</b><span>${L(`small sponsorship our vets raised in the districts · ${inr(rc)} in the bank`, `জেলায় ভেটেরিনারিয়ানদের তোলা ছোট স্পনসরশিপ · ব্যাংকে এসেছে ${inr(rc)}`)}</span></div>
  </section>`;
}

function chartMembers(list: Dist[]) {
  const rows = list.filter((x) => x.members > 0);
  const max = Math.max(1, ...rows.map((x) => x.members));
  return `<section class="sec c-1" id="chart">
    <h2>${L('Members from each district', 'জেলা অনুযায়ী সদস্য')}</h2>
    <p class="sub">${L('Tap a district to see the names.', 'নাম দেখতে জেলার উপর চাপ দিন।')}</p>
    <div class="legend"><span><i class="sw s-ok"></i>${L('Payment seen in bank', 'টাকা ব্যাংকে দেখা গেছে')}</span><span><i class="sw s-wait"></i>${L('Payment being checked', 'টাকা দেখা হচ্ছে')}</span></div>
    <div class="bars">${rows.map((x) => {
      const w1 = (x.ok / max) * 100, w2 = ((x.members - x.ok) / max) * 100;
      const tip = `${dName(x.d)}: ${num(x.members)} ${L('members', 'সদস্য')} · ${num(x.ok)} ${L('confirmed', 'নিশ্চিত')} · ${num(x.members - x.ok)} ${L('being checked', 'দেখা হচ্ছে')} · ${num(x.people)} ${L('people', 'জন')}`;
      return `<button type="button" class="bar" data-go="${esc(x.d)}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">
        <span class="bl">${esc(dName(x.d))}</span>
        <span class="bt"><span class="seg s-ok" data-w="${w1.toFixed(2)}"></span>${x.members - x.ok > 0 ? `<span class="seg s-wait" data-w="${w2.toFixed(2)}"></span>` : ''}<span class="bv">${num(x.members)}</span></span>
      </button>`;
    }).join('')}</div>
  </section>`;
}

function chartMoney(list: Dist[], f: Feed) {
  const rows = list.filter((x) => x.pr > 0 || x.rc > 0).sort((a, b) => (Number(a.d === UNKNOWN) - Number(b.d === UNKNOWN)) || (b.pr - a.pr));
  const max = Math.max(1, ...rows.map((x) => Math.max(x.pr, x.rc)));
  return `<section class="sec c-2" id="money">
    <h2>${L('Sponsorship raised, district by district', 'জেলা অনুযায়ী স্পনসরশিপ')}</h2>
    <p class="sub">${L('Small sponsorship (up to ₹10,000 each: adverts, banners, donations) that vets of each district raised, in cash or online in their name. Big company sponsorship is not counted here. The figure on the right has already reached the bank.',
      'প্রতিটি জেলার ভেটেরিনারিয়ানরা নিজেদের নামে, নগদে বা অনলাইনে, যে ছোট স্পনসরশিপ (প্রতিটি ₹১০,০০০ পর্যন্ত: বিজ্ঞাপন, ব্যানার, অনুদান) তুলেছেন। কোম্পানির বড় স্পনসরশিপ এখানে ধরা হয়নি। ডান দিকের অঙ্কটি ব্যাংকে ইতিমধ্যে এসেছে।')}</p>
    <div class="bars">${rows.map((x) => {
      const tip = `${dName(x.d)}: ${L('raised', 'তোলা')} ${inr(x.pr)} · ${L('in bank', 'ব্যাংকে')} ${inr(x.rc)}`;
      return `<button type="button" class="bar m" data-go="${esc(x.d)}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">
        <span class="bl">${esc(dName(x.d))}</span>
        <span class="bt"><span class="seg s-pr" data-w="${((x.pr / max) * 100).toFixed(2)}"></span><span class="bv">${inr(x.pr)}</span></span>
        <span class="rc">${x.rc ? `${L('in bank', 'ব্যাংকে')} ${inr(x.rc)}` : ''}</span>
      </button>`;
    }).join('')}</div>
  </section>`;
}

const cnt = (n: number) => (n ? bd(n) : L('No', 'না'));
const gTxt = (r: Row) => (r.reg ? cnt(r.g) : '—');
const kTxt = (r: Row) => (r.reg ? cnt(r.k) : '—');
const drvTxt = (r: Row) => (!r.reg ? '—' : r.v ? (r.v > 1 ? `${L('Yes', 'হ্যাঁ')} (${bd(r.v)})` : L('Yes', 'হ্যাঁ')) : L('No', 'না'));
const pill = (cls: string, long: string, short: string) => `<span class="st ${cls}"><span class="lg">${long}</span><span class="sh">${short}</span></span>`;
const status = (r: Row) => (r.reg
  ? (r.ok ? pill('ok', L('Registered, paid', 'রেজিস্ট্রেশন হয়েছে, টাকা জমা'), L('Paid', 'টাকা জমা'))
    : pill('wait', L('Registered, payment being checked', 'রেজিস্ট্রেশন হয়েছে, টাকা দেখা হচ্ছে'), L('Payment being checked', 'টাকা দেখা হচ্ছে')))
  : pill('no', L('Not registered yet', 'এখনও রেজিস্ট্রেশন করেননি'), L('Not registered', 'রেজিস্ট্রেশন হয়নি')));

function sumChips(x: Dist) {
  const c: string[] = [];
  if (x.members) {
    c.push(`<span class="ch"><b>${num(x.members)}</b> ${L('registered', 'রেজিস্ট্রেশন')}</span>`);
    c.push(`<span class="ch ok"><b>${num(x.ok)}</b> ${L('paid', 'টাকা জমা')}</span>`);
    if (x.members - x.ok) c.push(`<span class="ch wait"><b>${num(x.members - x.ok)}</b> ${L('being checked', 'দেখা হচ্ছে')}</span>`);
    c.push(`<span class="ch"><b>${num(x.gst)}</b> ${L('family/guests', 'পরিবার/অতিথি')}</span>`);
    c.push(`<span class="ch"><b>${num(x.kid)}</b> ${L('children', 'শিশু')}</span>`);
    c.push(`<span class="ch"><b>${num(x.drv)}</b> ${L('drivers', 'ড্রাইভার')}</span>`);
    c.push(`<span class="ch"><b>${num(x.people)}</b> ${L('people in all', 'জন মোট')}</span>`);
  }
  if (x.notReg) c.push(`<span class="ch no"><b>${num(x.notReg)}</b> ${L('not registered', 'রেজিস্ট্রেশন করেননি')}</span>`);
  c.push(`<span class="ch pr">${L('Sponsorship', 'স্পনসরশিপ')} <b>${inr(x.pr)}</b>${x.rc ? ` · ${L('in bank', 'ব্যাংকে')} ${inr(x.rc)}` : ''}</span>`);
  return c.join('');
}

function table(x: Dist) {
  const q = query.trim().toLowerCase();
  const rows = q ? x.rows.filter((r) => r.n.toLowerCase().includes(q)) : x.rows;
  if (q && !rows.length) return '';
  const isOpen = open.has(x.d) || !!q;
  return `<details class="dbox" data-d="${esc(x.d)}" id="d-${esc(x.d.replace(/\W+/g, '-'))}"${isOpen ? ' open' : ''}>
    <summary>
      <span class="dn">${esc(dName(x.d))}</span>
      <span class="chips">${sumChips(x)}</span>
    </summary>
    <p class="swipe">${L('Swipe the table sideways to see all columns →', 'সব কলম দেখতে টেবিলটি পাশে সরান →')}</p>
    <div class="tw"><table>
      <thead><tr><th class="nr">#</th><th>${L('Name', 'নাম')}</th><th>${L('Registration', 'রেজিস্ট্রেশন')}</th><th class="r">${L('Family / guests', 'পরিবার / অতিথি')}</th><th class="r">${L('Children', 'শিশু')}</th><th>${L('Driver', 'ড্রাইভার')}</th><th class="r"><span class="lg">${L('Sponsorship raised', 'স্পনসরশিপ তুলেছেন')}</span><span class="sh">${L('Sponsorship', 'স্পনসরশিপ')}</span></th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr>
        <td class="nr">${bd(i + 1)}</td>
        <td class="nm">${esc(r.n)}${r.reg ? `<span class="sub2">${cat(r.c)}${r.b ? ' · ' + batch(r.b) : ''}</span>` : ''}</td>
        <td>${status(r)}</td>
        <td class="r">${gTxt(r)}</td>
        <td class="r">${kTxt(r)}</td>
        <td>${drvTxt(r)}</td>
        <td class="r mo">${r.pr ? `${inr(r.pr)}${r.rc ? `<small>${L('in bank', 'ব্যাংকে')} ${inr(r.rc)}</small>` : ''}` : '<span class="nil">—</span>'}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </details>`;
}

function lists(list: Dist[]) {
  return `<section class="sec c-3" id="names">
    <h2>${L('Each district: names and summary', 'জেলা অনুযায়ী নাম ও হিসাব')}</h2>
    <p class="sub">${L('Tap a district to see every name: registered or not, family or guests coming, children, driver, and the small sponsorship each vet raised.',
      'জেলার নামে চাপ দিলে সবার নাম আসবে: রেজিস্ট্রেশন করেছেন কি না, পরিবার/অতিথি কজন, শিশু কজন, ড্রাইভার আসছে কি না, আর নিজের নামে কত টাকার ছোট স্পনসরশিপ তুলেছেন।')}</p>
    <label class="search"><span class="sr">${L('Search by name', 'নাম দিয়ে খুঁজুন')}</span>
      <input type="search" id="q" value="${esc(query)}" placeholder="${L('Search by name', 'নাম দিয়ে খুঁজুন')}" autocomplete="off" /></label>
    <div id="dl">${list.map(table).join('') || `<p class="empty">${L('No name matches.', 'এই নামে কাউকে পাওয়া গেল না।')}</p>`}</div>
  </section>`;
}

function foot() {
  return `<p class="note">${L('Names, category, batch, family and driver come from the registration form. "Paid" means the payment has been seen in the bank statement. Sponsorship here means only the small sponsorship (up to ₹10,000 each) a vet raised through the sponsor form, as the vet who contacted the sponsor, the cash collector, or as the donor; big company sponsorship is not counted. Phone numbers, e-mails and payment details are never shown here. This page will be taken down after the reunion.',
    'নাম, বিভাগ, ব্যাচ, পরিবার আর ড্রাইভারের তথ্য রেজিস্ট্রেশন ফর্ম থেকে নেওয়া। "টাকা জমা" মানে টাকা ব্যাংক স্টেটমেন্টে দেখা গেছে। এখানে স্পনসরশিপ মানে শুধু স্পনসর ফর্মে ভেটেরিনারিয়ানের নামে তোলা ছোট স্পনসরশিপ (প্রতিটি ₹১০,০০০ পর্যন্ত): যিনি যোগাযোগ করেছেন, যিনি নগদ নিয়েছেন, বা যিনি নিজে দিয়েছেন। কোম্পানির বড় স্পনসরশিপ ধরা হয়নি। ফোন নম্বর, ই-মেল বা টাকার খুঁটিনাটি এখানে কখনও দেখানো হয় না। পুনর্মিলনের পরে পাতাটি সরিয়ে নেওয়া হবে।')}</p>`;
}

function render() {
  document.documentElement.lang = lang;
  if (Date.now() >= UNTIL || feed?.closed) {
    root.innerHTML = `${hero()}<section class="sec closed"><h2>${L('This page is closed', 'এই পাতাটি বন্ধ হয়েছে')}</h2><p class="sub">${L('The 54th Veterinary Reunion is over. Thank you for coming.', '৫৪তম ভেটেরিনারি পুনর্মিলন শেষ হয়েছে। আসার জন্য ধন্যবাদ।')}</p></section>`;
    return;
  }
  if (!feed) {
    root.innerHTML = `${hero()}${failed
      ? `<section class="sec"><h2>${L('Could not load the list', 'তালিকা আনা গেল না')}</h2><p class="sub">${L('Please check your internet and try again.', 'ইন্টারনেট দেখে আবার চেষ্টা করুন।')}</p><button type="button" class="btn pri" id="retry">${L('Try again', 'আবার চেষ্টা করুন')}</button></section>`
      : `<section class="sec load" aria-busy="true"><div class="sk"></div><div class="sk"></div><div class="sk s"></div><p class="sub">${L('Loading the latest list…', 'সর্বশেষ তালিকা আনা হচ্ছে…')}</p></section>`}`;
    return;
  }
  const list = group(feed);
  root.innerHTML = `${hero(feed.at)}${kpis(list, feed)}
    <nav class="jump" aria-label="${L('Sections', 'অংশ')}"><a class="tab" href="#names">${L('Districts and names', 'জেলা ও নাম')}</a><a class="tab" href="#chart">${L('Members chart', 'সদস্যের চার্ট')}</a><a class="tab" href="#money">${L('Sponsorship chart', 'স্পনসরশিপের চার্ট')}</a></nav>
    ${lists(list)}${chartMembers(list)}${chartMoney(list, feed)}${foot()}<div class="tip" id="tip" role="status" hidden></div>`;
  // The site CSP blocks style="" attributes, so bar widths are set through the CSSOM.
  root.querySelectorAll<HTMLElement>('.seg[data-w]').forEach((el) => { el.style.width = `${el.dataset.w}%`; });
}

function redrawList() {
  if (!feed) return;
  const dl = root.querySelector('#dl');
  if (dl) { const list = group(feed); dl.innerHTML = list.map(table).join('') || `<p class="empty">${L('No name matches.', 'এই নামে কাউকে পাওয়া গেল না।')}</p>`; }
}

async function load() {
  failed = '';
  render();
  if (Date.now() >= UNTIL) return;
  if (!REG_ENDPOINT) { failed = 'preview'; render(); return; }
  try {
    const r = await fetch(REG_ENDPOINT + '?action=district', { cache: 'no-store' });
    const j = (await r.json()) as Feed;
    if (!j.ok) throw new Error(j.error || 'bad');
    feed = j;
  } catch (e) { failed = String(e); }
  render();
}

export function mountDistrict(el: HTMLElement) {
  root = el;
  root.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    const lb = t.closest('[data-lang]') as HTMLElement | null;
    if (lb) { lang = lb.dataset.lang as Lang; try { localStorage.setItem(KEY, lang); } catch { /* private mode */ } window.dispatchEvent(new CustomEvent('site-lang', { detail: lang })); render(); return; }
    const tp = root.querySelector('#tip') as HTMLElement | null; if (tp) tp.hidden = true;
    if (t.closest('#retry')) { load(); return; }
    const go = t.closest('[data-go]') as HTMLElement | null;
    if (go) {
      const d = go.dataset.go!; open.add(d); query = ''; redrawList();
      const q = root.querySelector('#q') as HTMLInputElement | null; if (q) q.value = '';
      const sec = root.querySelector(`details[data-d="${CSS.escape(d)}"]`) as HTMLElement | null;
      sec?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  });
  root.addEventListener('toggle', (ev) => {
    const d = (ev.target as HTMLElement).closest("details.dbox") as HTMLDetailsElement | null;
    if (!d) return; const k = d.dataset.d!; if (d.open) open.add(k); else open.delete(k);
  }, true);
  root.addEventListener('input', (ev) => {
    const t = ev.target as HTMLInputElement; if (t.id !== 'q') return;
    query = t.value; redrawList();
  });
  const tipAt = (ev: PointerEvent) => {
    const tip = root.querySelector('#tip') as HTMLElement | null; if (!tip) return;
    const b = (ev.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
    if (!b || ev.pointerType === 'touch') { tip.hidden = true; return; }
    tip.textContent = b.dataset.tip!; tip.hidden = false;
    const x = Math.min(ev.clientX + 14, innerWidth - tip.offsetWidth - 8), y = ev.clientY - tip.offsetHeight - 12;
    tip.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, y)}px)`;
  };
  root.addEventListener('pointermove', tipAt);
  window.addEventListener('scroll', () => { const tip = root.querySelector('#tip') as HTMLElement | null; if (tip) tip.hidden = true; }, { passive: true });
  root.addEventListener('pointerleave', () => { const tip = root.querySelector('#tip') as HTMLElement | null; if (tip) tip.hidden = true; });
  window.addEventListener('site-lang', (e) => { const v = (e as CustomEvent).detail; if ((v === 'bn' || v === 'en') && v !== lang) { lang = v; render(); } });
  load();
}
