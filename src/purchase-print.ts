import { EVENT, LAST_DATE, LAST_TIME, OPEN_DATE, POST_TO, QUOTE_EMAIL, QUOTE_PHONE, RFQ_DATE, TERMS, bySlug } from './purchase-data';
import type { Rfq, T } from './purchase-data';

/* Printable RFQ (A4, Bengali + English together). Opened as /purchase?print=<slug>;
   the PDF files in /public/purchase are made from this view. */

const BD = '০১২৩৪৫৬৭৮৯';
const bn = (v: string | number) => String(v).replace(/[0-9]/g, (d) => BD[Number(d)]);
const dmy = (iso: string) => iso.split('-').reverse().join('.');
const both = (t: T, tag = 'p', cls = '') => `<${tag} class="bi ${cls}"><span class="en">${t[0]}</span><span class="bn">${t[1]}</span></${tag}>`;
const mapSrc = (r: Rfq) => `/purchase/${r.map === 'sound' ? 'plan-sound' : r.map === 'security' ? 'plan-security' : 'plan'}.jpg`;

function blanks(rows: [string, string][]) {
  return `<table class="bk">${rows.map(([e, b]) => `<tr><th><span class="en">${e}</span><span class="bn">${b}</span></th><td></td></tr>`).join('')}</table>`;
}

export function renderPrint(root: HTMLElement, slug: string) {
  const r = bySlug(slug);
  document.documentElement.classList.add('pr');
  document.documentElement.lang = 'en';
  if (!r) { root.textContent = 'Unknown RFQ'; return; }
  let n = 0;
  const rows = r.parts.map((p) => `<tr class="ph"><th colspan="6">${both(p.t, 'span')}</th></tr>` + p.lines.map((l) => {
    n++;
    return `<tr><td class="c">${n}<small>${l.id}</small></td><td>${both(l.t, 'span')}${l.s ? `<small class="spec">${l.s[0]} · ${l.s[1]}</small>` : ''}</td><td class="c">${both(l.u, 'span')}</td><td class="c q">${l.q.toLocaleString('en-IN')}</td><td></td><td></td></tr>`;
  }).join('')).join('');

  root.innerHTML = `<div class="doc" style="--rc:${r.color}">
  <header class="lh">
    <div class="logos"><img src="/logos/wbuafs.webp" alt="" /><img src="/logos/bvc.webp" alt="" /><img src="/logos/bckv.webp" alt="" /></div>
    <div class="lt">
      <p class="org">54th Veterinary Reunion Organizing Committee</p>
      <p class="org bn">৫৪তম ভেটেরিনারি পুনর্মিলন সাংগঠনিক কমিটি</p>
      <p class="adr">Bengal Veterinary College campus, 37 Kshudiram Bose Sarani, Belgachia, Kolkata 700037 · bengalvets.org · ${QUOTE_EMAIL}</p>
    </div>
  </header>
  <div class="memo"><span>Memo No. ${r.no}</span><span>Date ${dmy(RFQ_DATE)} · তারিখ ${bn(dmy(RFQ_DATE))}</span></div>

  <h1><span class="en">Request for Quotation</span><span class="bn">কোটেশনের অনুরোধ</span></h1>
  <h2>${both(r.t, 'span')}</h2>
  ${both([`For: ${r.who[0]}`, `যাঁদের জন্য: ${r.who[1]}`], 'p', 'who')}

  <div class="key">
    <div><b>${both(['Last date', 'শেষ দিন'], 'span')}</b>${both([`${dmy(LAST_DATE)}, ${LAST_TIME[0]}`, `${bn(dmy(LAST_DATE))}, ${LAST_TIME[1]}`], 'span')}</div>
    <div><b>${both(['Opening', 'খোলা হবে'], 'span')}</b>${both([`${dmy(OPEN_DATE)}, in front of the committee`, `${bn(dmy(OPEN_DATE))}, কমিটির সামনে`], 'span')}</div>
    <div class="wide"><b>${both(['Send by', 'পাঠাবেন'], 'span')}</b>${both([
      `Online: bengalvets.org/purchase · E-mail (signed scan): ${QUOTE_EMAIL} · By hand or post in a sealed envelope to: ${POST_TO[0]}`,
      `অনলাইনে: bengalvets.org/purchase · ই-মেলে (সই করা স্ক্যান): ${QUOTE_EMAIL} · হাতে বা ডাকে মুখবন্ধ খামে: ${POST_TO[1]}`], 'span')}</div>
    <div class="wide"><b>${both(['Questions, site visit', 'প্রশ্ন, মাঠ দেখা'], 'span')}</b><span>${QUOTE_PHONE.slice(0, 5)} ${QUOTE_PHONE.slice(5)} · ${QUOTE_EMAIL}</span></div>
  </div>

  <h3>${both(['About the event', 'অনুষ্ঠানের কথা'], 'span')}</h3>
  <ul class="pl">${EVENT.map((e) => both(e, 'li')).join('')}</ul>

  ${r.blocks.map((b) => `<h3>${both(b.h, 'span')}</h3><ul class="pl">${b.items.map((i) => both(i, 'li')).join('')}</ul>`).join('')}

  ${r.map ? `<section class="mp"><h3>${both(['Ground plan (drawn to scale, sizes in feet, north at the top)', 'মাঠের নকশা (মাপমতো আঁকা, মাপ ফুটে, উপরে উত্তর)'], 'span')}</h3><img src="${mapSrc(r)}" alt="Ground plan" /></section>` : ''}

  <section class="rt">
    <h3>${both(['Rate table: write your rates', 'রেটের তালিকা: আপনার রেট লিখুন'], 'span')}</h3>
    ${both(['Rate per unit in rupees, without GST. Leave a line blank if you do not supply it. Amount = Qty × Rate.', 'প্রতি ইউনিটের রেট টাকায়, জিএসটি ছাড়া। যা দেবেন না সেই লাইন ফাঁকা রাখুন। মোট = সংখ্যা × রেট।'], 'p', 'note')}
    <table class="tb">
      <thead><tr><th class="c">${both(['No.', 'নং'], 'span')}</th><th>${both(['Item and specification', 'জিনিস ও বিবরণ'], 'span')}</th><th class="c">${both(['Unit', 'ইউনিট'], 'span')}</th><th class="c">${both(['Qty', 'সংখ্যা'], 'span')}</th><th class="c w">${both(['Rate ₹', 'রেট ₹'], 'span')}</th><th class="c w">${both(['Amount ₹', 'মোট ₹'], 'span')}</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><th colspan="5">${both(['Total without GST', 'জিএসটি ছাড়া মোট'], 'span')}</th><td></td></tr>
        <tr><th colspan="5">${both(['GST ______ %', 'জিএসটি ______ %'], 'span')}</th><td></td></tr>
        <tr class="gt"><th colspan="5">${both(['Grand total', 'সর্বমোট'], 'span')}</th><td></td></tr>
      </tfoot>
    </table>
  </section>

  ${r.ask?.length ? `<h3>${both(['Please also answer', 'এগুলোরও উত্তর দিন'], 'span')}</h3>${blanks(r.ask.map((a) => [a[0], a[1]] as [string, string]))}` : ''}

  <section class="vd">
    <h3>${both(['Your details', 'আপনার বিবরণ'], 'span')}</h3>
    ${blanks([
      ['Firm name', 'সংস্থার নাম'], ['Contact person', 'যোগাযোগের ব্যক্তি'], ['Address', 'ঠিকানা'], ['Mobile / WhatsApp', 'মোবাইল / হোয়াটসঅ্যাপ'],
      ['E-mail', 'ই-মেল'], ['GSTIN / PAN', 'GSTIN / প্যান'], ['Rates valid till', 'রেট কতদিন বৈধ'], ['Payment terms (advance, balance)', 'টাকা দেওয়ার শর্ত (অগ্রিম, বাকি)'],
      ['Similar work done before', 'আগে এরকম কী কাজ করেছেন'], ['Remarks / a better or cheaper way', 'মন্তব্য / ভালো বা সস্তা উপায়'],
    ])}
    ${both(['I confirm these rates are correct and I will supply as per this request if the work is given to me.', 'আমি জানাচ্ছি এই রেটগুলো ঠিক, আর কাজ পেলে এই অনুরোধ অনুযায়ী সরবরাহ করব।'], 'p', 'decl')}
    <div class="sig"><div><span class="ln"></span>${both(['Signature with seal', 'সিলমোহর সহ সই'], 'span')}</div><div><span class="ln"></span>${both(['Name and date', 'নাম ও তারিখ'], 'span')}</div></div>
  </section>

  <section class="tm">
    <h3>${both(['Rules for every vendor', 'প্রত্যেক বিক্রেতার জন্য নিয়ম'], 'span')}</h3>
    <ol class="pl">${TERMS.map((t) => both(t, 'li')).join('')}</ol>
    <p class="iss">${both(['Issued by the Organizing Secretary, 54th Veterinary Reunion Organizing Committee', 'প্রকাশ করেছেন সাংগঠনিক সম্পাদক, ৫৪তম ভেটেরিনারি পুনর্মিলন সাংগঠনিক কমিটি'], 'span')}</p>
  </section>
  </div>`;
}
