import { HOTELS } from './accommodation-hotels';
import { CHECKED, COMMITTEE, FARMERS, IVRI, VENUE, WBLDC } from './accommodation-data';
import type { Band, Hotel, Rating } from './accommodation-types';

/* bengalvets.org/accommodation — Accommodation & Transportation Sub-committee.
   Plain DOM inside the site's header + footer (added later by accommodation-shell).
   Bengali by default, English on the switch. No network calls; the map is drawn here in SVG
   (the site's security rules allow no outside map tiles). The street map is an OpenStreetMap
   frame, loaded only when asked for. */

export type Lang = 'bn' | 'en';
const KEY = 'lang-acc';
const readLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readLang();
const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const bd = (v: string | number) => (lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(v));
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const inr = (n: number) => '₹' + bd(n.toLocaleString('en-IN'));
const telOf = (ph: string) => { const d = ph.replace(/\D/g, ''); return d.startsWith('1800') ? d : '+91' + d.replace(/^0/, ''); };
const fmtMob = (ph: string) => ph.length === 10 ? `${ph.slice(0, 5)} ${ph.slice(5)}` : ph;

/* ---------- state ---------- */
type Filter = 'all' | Band;
type Sort = 'km' | 'price' | 'rating';
let filter: Filter = 'all';
let sort: Sort = 'km';
let picked = 0;            // hotel number highlighted on the map
let street = false;        // street-map frame on?

const BAND: Record<Band, { en: string; bn: string; sen: string; sbn: string }> = {
  a: { en: 'Walking distance', bn: 'হাঁটা পথে', sen: 'up to 1 km', sbn: '১ কিমি পর্যন্ত' },
  b: { en: 'Short ride', bn: 'অল্প দূরে', sen: '1–3.5 km', sbn: '১–৩.৫ কিমি' },
  c: { en: 'Salt Lake Sector 1', bn: 'সল্টলেক সেক্টর ১', sen: '4–6 km', sbn: '৪–৬ কিমি' },
};

/* ---------- small svg icons ---------- */
const I = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  web: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.3-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h3a15.7 15.7 0 0 0 1.3 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.3-3.6C8.8 5.5 8.4 6.7 8.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1-2.3 1.3-3.6h3a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 9 2 3 4v18l6-2 6 2 6-2V2zm-1 15.7-4-1.4V4.3l4 1.4z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h8v2H8z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z"/></svg>',
};
const btn = (href: string, icon: string, text: string, cls = '') =>
  `<a class="btn ${cls}" href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${icon}<span>${text}</span></a>`;

/* ---------- map projection (equirectangular, fine for 5 km) ---------- */
const B = { n: 22.6255, s: 22.5835, w: 88.3695, e: 88.4185 };
const KX = Math.cos((22.6 * Math.PI) / 180) * 111.32; // km per degree of longitude here
const KY = 110.57;
const PX = 196;                                        // pixels per km in the svg
const W = Math.round((B.e - B.w) * KX * PX);
const H = Math.round((B.n - B.s) * KY * PX);
const xy = (lat: number, lng: number): [number, number] => [(lng - B.w) * KX * PX, (B.n - lat) * KY * PX];

/** pins that sit on top of each other are pushed apart; a thin line goes back to the true spot */
function layoutPins(list: Hotel[]) {
  const pts = list.map((h) => { const [x, y] = xy(h.lat, h.lng); return { h, x0: x, y0: y, x, y }; });
  const D = 34;
  for (let it = 0; it < 120; it++) {
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      let dx = b.x - a.x, dy = b.y - a.y; let d = Math.hypot(dx, dy);
      if (d >= D) continue;
      if (d < 0.01) { dx = 1; dy = (j % 2 ? 1 : -1) * 0.5; d = 1.1; }
      const push = (D - d) / 2;
      a.x -= (dx / d) * push; a.y -= (dy / d) * push;
      b.x += (dx / d) * push; b.y += (dy / d) * push;
    }
    pts.forEach((p) => { p.x += (p.x0 - p.x) * 0.02; p.y += (p.y0 - p.y) * 0.02; });
  }
  return pts;
}

function mapSvg() {
  const [vx, vy] = xy(VENUE.lat, VENUE.lng);
  const [wx, wy] = xy(WBLDC.lat, WBLDC.lng);
  const [fx, fy] = xy(FARMERS.lat, FARMERS.lng);
  /* ring label: first spot on the ring (up-right, right, down-right) that is inside the picture */
  const rings = [1, 2, 3].map((k) => {
    const r = k * PX;
    const spot = [-45, 0, 45].map((d) => [vx + r * Math.cos((d * Math.PI) / 180) + 6, vy + r * Math.sin((d * Math.PI) / 180) - 6])
      .find(([x, y]) => x > 10 && x < W - 60 && y > 24 && y < H - 10) || [vx + 6, vy - r - 6];
    return `<circle cx="${vx}" cy="${vy}" r="${r}" class="ring"/><text x="${spot[0]}" y="${spot[1]}" class="ringt">${bd(k)} ${L('km', 'কিমি')}</text>`;
  }).join('');
  const areas: [number, number, string, string][] = [
    [22.6118, 88.3815, 'BELGACHIA', 'বেলগাছিয়া'],
    [22.5965, 88.3745, 'SHYAMBAZAR', 'শ্যামবাজার'],
    [22.6085, 88.4045, 'LAKE TOWN', 'লেক টাউন'],
    [22.6245, 88.4005, 'DUM DUM', 'দমদম'],
    [22.5850, 88.3985, 'SALT LAKE · SECTOR 1', 'সল্টলেক · সেক্টর ১'],
  ];
  const areaTxt = areas.map(([la, ln, en, bn]) => { const [x, y] = xy(la, ln); return `<text x="${x}" y="${y}" class="area">${L(en, bn)}</text>`; }).join('');
  const pins = layoutPins(HOTELS).map((p) => {
    const h = p.h, on = filter === 'all' || filter === h.band;
    const lead = Math.hypot(p.x - p.x0, p.y - p.y0) > 4 ? `<line x1="${p.x0}" y1="${p.y0}" x2="${p.x}" y2="${p.y}" class="lead"/><circle cx="${p.x0}" cy="${p.y0}" r="3" class="dot b-${h.band}"/>` : '';
    return `<g class="pin b-${h.band}${on ? '' : ' dim'}${picked === h.no ? ' sel' : ''}" data-no="${h.no}" tabindex="0" role="button" aria-label="${esc(h.n)}">
      <title>${esc(h.n)} · ${bd(h.km)} ${L('km', 'কিমি')}</title>${lead}
      <circle cx="${p.x}" cy="${p.y}" r="15" class="pc"/><text x="${p.x}" y="${p.y + 5}" class="pn">${bd(h.no)}</text></g>`;
  }).join('');
  const star = (cx: number, cy: number, r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
    return pts.join(' ');
  };
  const sx = W - 40 - PX, sy = H - 34;
  return `<svg viewBox="0 0 ${W} ${H}" class="msvg" role="img" aria-label="${L('Drawn map of hotels around the venue', 'মাঠের চারপাশের হোটেলের আঁকা ম্যাপ')}">
    <defs><pattern id="g" width="${PX / 4}" height="${PX / 4}" patternUnits="userSpaceOnUse"><path d="M ${PX / 4} 0 L 0 0 0 ${PX / 4}" class="grid"/></pattern>
    <radialGradient id="glow"><stop offset="0" stop-color="#b8502a" stop-opacity=".22"/><stop offset="1" stop-color="#b8502a" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <circle cx="${vx}" cy="${vy}" r="${PX * 1.1}" fill="url(#glow)"/>
    ${rings}${areaTxt}${pins}
    <g class="own"><circle cx="${wx + 14}" cy="${wy - 12}" r="11"/><text x="${wx + 14}" y="${wy - 8}">L</text></g>
    <g class="own"><circle cx="${fx - 16}" cy="${fy + 14}" r="11"/><text x="${fx - 16}" y="${fy + 18}">F</text></g>
    <polygon points="${star(vx, vy, 19)}" class="venue"/>
    <text x="${vx - 24}" y="${vy - 26}" class="vlab">${L('Venue', 'মাঠ')}</text>
    <g class="scale"><line x1="${sx}" y1="${sy}" x2="${sx + PX}" y2="${sy}"/><line x1="${sx}" y1="${sy - 6}" x2="${sx}" y2="${sy + 6}"/><line x1="${sx + PX}" y1="${sy - 6}" x2="${sx + PX}" y2="${sy + 6}"/>
      <text x="${sx + PX / 2}" y="${sy - 10}">${bd(1)} ${L('km', 'কিমি')}</text></g>
    <g class="north" transform="translate(${W - 44} 52)"><polygon points="0,-26 10,6 0,0 -10,6"/><text y="24">N</text></g>
  </svg>`;
}

const streetFrame = () => {
  const bbox = [B.w, B.s, B.e, B.n].join('%2C');
  return `<iframe class="osm" title="OpenStreetMap" loading="lazy" referrerpolicy="no-referrer"
    src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&amp;layer=mapnik&amp;marker=${VENUE.lat}%2C${VENUE.lng}"></iframe>`;
};

/* ---------- pieces ---------- */
const stars = (r: Rating, label: string, max = 5) => r
  ? `<span class="rt" title="${esc(label)}"><b>${label}</b> ★ ${bd(r[0])}${max === 10 ? '/' + bd(10) : ''} <i>(${bd(r[1].toLocaleString('en-IN'))})</i></span>` : '';
const rate = (h: Hotel) => !h.lo
  ? `<span class="rate ask">${L('Ask the hotel for rate', 'দাম হোটেলে জিজ্ঞেস করুন')}</span>`
  : `<span class="rate">≈ ${inr(h.lo)}${h.hi > h.lo ? ` – ${inr(h.hi)}` : ''} <i>/ ${L('night', 'রাত')}</i></span>`;

function hotelCard(h: Hotel, i: number) {
  const acts = [
    h.ph ? btn('tel:' + telOf(h.ph), I.phone, bd(h.ph), 'pri') : '',
    btn(h.map, I.pin, L('Google Map', 'গুগল ম্যাপ')),
    h.web ? btn(h.web, I.web, L('Website', 'ওয়েবসাইট')) : '',
    `<button type="button" class="btn ghost" data-show="${h.no}">${I.map}<span>${L('On our map', 'আমাদের ম্যাপে')}</span></button>`,
  ].join('');
  return `<article class="hc b-${h.band} rv${picked === h.no ? ' sel' : ''}" id="h${h.no}" data-i="${i}">
    <div class="hno">${bd(h.no)}</div>
    <div class="hbody">
      <h3>${esc(h.n)}</h3>
      <p class="meta">${esc(L(h.ten, h.tbn))} · ${esc(L(h.aen, h.abn))}</p>
      <div class="chips"><span class="km">${bd(h.km)} ${L('km by road', 'কিমি (রাস্তায়)')}</span>${rate(h)}</div>
      <div class="rts">${stars(h.g, 'Google')}${stars(h.mmt, 'MMT')}${stars(h.ta, 'TripAdvisor')}${stars(h.bk, 'Booking', 10)}</div>
      <p class="addr">${esc(h.ad)}</p>
      ${h.nen ? `<p class="note">${esc(L(h.nen, h.nbn))}</p>` : ''}
      <div class="acts">${acts}</div>
    </div></article>`;
}

function sorted() {
  const list = HOTELS.filter((h) => filter === 'all' || h.band === filter);
  const price = (h: Hotel) => h.lo || 1e9;
  if (sort === 'price') list.sort((a, b) => price(a) - price(b) || a.km - b.km);
  else if (sort === 'rating') list.sort((a, b) => (b.g?.[0] || 0) - (a.g?.[0] || 0) || a.km - b.km);
  else list.sort((a, b) => a.km - b.km || a.no - b.no);
  return list;
}

function hotelsHtml() {
  const list = sorted();
  if (sort !== 'km' || filter !== 'all') return `<div class="hgrid">${list.map(hotelCard).join('')}</div>`;
  return (['a', 'b', 'c'] as Band[]).map((b) => {
    const part = list.filter((h) => h.band === b);
    return `<h3 class="bandh b-${b}"><span></span>${L(BAND[b].en, BAND[b].bn)} <i>· ${L(BAND[b].sen, BAND[b].sbn)} · ${bd(part.length)} ${L('places', 'টি')}</i></h3>
      <div class="hgrid">${part.map(hotelCard).join('')}</div>`;
  }).join('');
}

function filtersHtml() {
  const count = (f: Filter) => HOTELS.filter((h) => f === 'all' || h.band === f).length;
  const chip = (f: Filter, label: string) =>
    `<button type="button" class="chip${filter === f ? ' on' : ''}${f !== 'all' ? ' b-' + f : ''}" data-f="${f}" aria-pressed="${filter === f}">${f !== 'all' ? '<span class="sw"></span>' : ''}${label} <i>${bd(count(f))}</i></button>`;
  return `<div class="filters">
    <div class="chips2">${chip('all', L('All', 'সব'))}${chip('a', L(BAND.a.en, BAND.a.bn))}${chip('b', L(BAND.b.en, BAND.b.bn))}${chip('c', L(BAND.c.en, BAND.c.bn))}</div>
    <label class="sort">${L('Sort', 'সাজান')}
      <select data-sort>
        <option value="km"${sort === 'km' ? ' selected' : ''}>${L('Nearest first', 'কাছের আগে')}</option>
        <option value="price"${sort === 'price' ? ' selected' : ''}>${L('Lowest rate first', 'কম দাম আগে')}</option>
        <option value="rating"${sort === 'rating' ? ' selected' : ''}>${L('Best Google rating', 'সেরা গুগল রেটিং')}</option>
      </select></label></div>`;
}

function render(root: HTMLElement, first: boolean) {
  document.documentElement.lang = lang;
  const nights = L('Nights of 9→10 and 10→11 January 2027', 'রাত: ৯→১০ ও ১০→১১ জানুয়ারি ২০২৭');
  const chair = COMMITTEE[0];
  const member = (m: typeof chair, big = false) => `<div class="mem rv${big ? ' big' : ''}">
      <span class="role">${L(m.ren, m.rbn)}</span>
      <h3>${L(m.nen, m.nbn)}</h3>
      <a class="mph" href="tel:+91${m.ph}">${bd(fmtMob(m.ph))}</a>
      <div class="acts">${btn('tel:+91' + m.ph, I.phone, L('Call', 'ফোন'), 'pri')}${btn('https://wa.me/91' + m.ph, I.wa, 'WhatsApp')}</div>
    </div>`;

  root.innerHTML = `<div class="app">
  <header class="hero rv">
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button><button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
    </div>
    <p class="kick">${L('54th Veterinary Reunion · Sub-committee', '৫৪তম ভেটেরিনারি পুনর্মিলন · উপ-সমিতি')}</p>
    <h1>${L('Accommodation', 'থাকার ব্যবস্থা')}</h1>
    <p class="lede">${L('Where to stay for the reunion at the BVC Ground, Belgachia: three places near the ground, and 23 hotels within 6 km with rates, ratings, phone numbers and a map.',
      'বেলগাছিয়া BVC মাঠে পুনর্মিলনে এসে কোথায় থাকবেন: মাঠের কাছে তিনটি জায়গা, আর ৬ কিমির মধ্যে ২৩টি হোটেল — দাম, রেটিং, ফোন নম্বর ও ম্যাপ সহ।')}</p>
    <div class="facts"><span>${nights}</span><span>${L('Reunion day: Sunday 10 Jan 2027', 'পুনর্মিলন: রবিবার, ১০ জানুয়ারি ২০২৭')}</span></div>
  </header>

  <nav class="jump" aria-label="${L('Sections', 'অংশ')}">
    <a class="tab" href="#committee">${L('Sub-committee', 'উপ-সমিতি')}</a><a class="tab" href="#ldc">${L('WBLDC guest house', 'WBLDC গেস্ট হাউস')}</a>
    <a class="tab" href="#farmers">${L("Farmers' Hostel", 'ফার্মার্স হস্টেল')}</a><a class="tab" href="#ivri">${L('IVRI guest house', 'IVRI গেস্ট হাউস')}</a><a class="tab" href="#map">${L('Map', 'ম্যাপ')}</a><a class="tab" href="#hotels">${L('Hotels', 'হোটেল')}</a>
  </nav>

  <section id="committee" class="sec c-1">
    <p class="num">০১</p>
    <h2>${L('Accommodation & Transportation Sub-committee', 'থাকা ও যাতায়াত উপ-সমিতি')}</h2>
    <p class="sub">${L('For any help with your stay, call us.', 'থাকার ব্যাপারে যেকোনো সাহায্যের জন্য ফোন করুন।')}</p>
    <div class="mgrid">${member(chair, true)}${COMMITTEE.slice(1).map((m) => member(m)).join('')}</div>
  </section>

  <section id="ldc" class="sec c-2">
    <p class="num">০২</p>
    <span class="tag">${L('Near the ground · available', 'মাঠের কাছে · পাওয়া যাচ্ছে')}</span>
    <h2>${L('WBLDC Guest House “Subhokhon”, Belgachia', 'WBLDC গেস্ট হাউস “শুভক্ষণ”, বেলগাছিয়া')}</h2>
    <p class="sub">${L('West Bengal Livestock Development Corporation Ltd. A few minutes’ walk from the ground.', 'পশ্চিমবঙ্গ প্রাণী সম্পদ উন্নয়ন নিগম লিমিটেড। মাঠ থেকে হেঁটে কয়েক মিনিট।')}</p>
    <div class="ldc">
      <div class="room rv"><p class="rk">${L('VIP suite (AC)', 'ভিআইপি স্যুট (এসি)')}</p><p class="rp">${inr(1890)} <i>${L('incl. GST', 'GST সহ')}</i></p>
        <p class="rs">${L('per suite per day · 3 suites · TV, geyser, intercom, bed tea, sitting room', 'প্রতি স্যুট প্রতিদিন · ৩টি স্যুট · টিভি, গিজার, ইন্টারকম, বেড-টি, বসার ঘর')}</p></div>
      <div class="room rv"><p class="rk">${L('Dormitory bed', 'ডরমিটরি বেড')}</p><p class="rp">${inr(315)} <i>${L('incl. GST', 'GST সহ')}</i></p>
        <p class="rs">${L('per bed per day · 54 beds', 'প্রতি বেড প্রতিদিন · ৫৪টি বেড')}</p></div>
    </div>
    <p class="small">${L('Rates including GST, as given by the Organizing Secretary (16.12.2026).', 'GST সহ দাম, সাংগঠনিক সম্পাদকের দেওয়া তথ্য অনুযায়ী (১৬.১২.২০২৬)।')}</p>
    <p class="info">${L('The sub-committee is arranging rooms here for reunion guests and families. Booking news will be put on this page soon.',
      'উপ-সমিতি এখানে পুনর্মিলনের অতিথি ও পরিবারের জন্য ঘরের ব্যবস্থা করছে। বুকিং-এর খবর শীঘ্রই এই পাতায় দেওয়া হবে।')}</p>
    <dl class="kv">
      <dt>${L('Address', 'ঠিকানা')}</dt><dd>22 Raja Manindra Road, Dutta Bagan, Paikpara, Belgachia, Kolkata 700037</dd>
      <dt>${L('Phone', 'ফোন')}</dt><dd class="phs">${WBLDC.phones.map((p) => `<a href="tel:${p.tel}">${L(p.en, p.bn)}: <b>${bd(p.ph)}</b></a>`).join('')}</dd>
      <dt>${L('E-mail', 'ই-মেল')}</dt><dd><a href="mailto:${WBLDC.mail}">${WBLDC.mail}</a></dd>
      <dt>${L('Google', 'গুগল')}</dt><dd>★ ${bd(WBLDC.google[0])} <i>(${bd(WBLDC.google[1])} ${L('reviews', 'রিভিউ')})</i></dd>
      <dt>${L('Nearby', 'কাছে')}</dt><dd>${L('Belgachia Metro 2 min · Kolkata station 5 min · Airport 20 min (by car)', 'বেলগাছিয়া মেট্রো ২ মিনিট · কলকাতা স্টেশন ৫ মিনিট · এয়ারপোর্ট ২০ মিনিট (গাড়িতে)')}</dd>
    </dl>
    <details class="rules"><summary>${L('WBLDC’s own rules (when you book directly)', 'WBLDC-র নিজের নিয়ম (সরাসরি বুক করলে)')}</summary>
      <ul>
        <li>${L('Full payment online when booking; photo ID needed at check-in.', 'বুকিং-এর সময় পুরো টাকা অনলাইনে; ঢোকার সময় ছবিসহ পরিচয়পত্র লাগবে।')}</li>
        <li>${L('Cancel at least 15 days before; 25% is cut.', 'অন্তত ১৫ দিন আগে বাতিল করতে হবে; ২৫% কাটা যাবে।')}</li>
        <li>${L('No entry after 10:30 PM. No alcohol.', 'রাত ১০:৩০-এর পর ঢোকা যাবে না। মদ নিষেধ।')}</li>
        <li>${L('Parking for about 10 small cars.', 'প্রায় ১০টি ছোট গাড়ি রাখার জায়গা।')}</li>
      </ul></details>
    <div class="acts">${btn('tel:+913329850100', I.phone, L('Call office', 'অফিসে ফোন'), 'pri')}${btn(WBLDC.book, I.web, L('WBLDC booking site', 'WBLDC বুকিং সাইট'))}${btn(WBLDC.map, I.pin, L('Google Map', 'গুগল ম্যাপ'))}${btn(WBLDC.list, I.doc, L('Room list (PDF)', 'ঘরের তালিকা (PDF)'))}${btn('mailto:' + WBLDC.mail, I.mail, L('E-mail', 'ই-মেল'))}</div>
  </section>

  <section id="farmers" class="sec c-3">
    <p class="num">০৩</p>
    <span class="tag">${L('Next to the ground · available', 'মাঠের একদম পাশে · পাওয়া যাচ্ছে')}</span>
    <h2>${L("Farmers' Hostel, WBUAFS Belgachia", 'ফার্মার্স হস্টেল, WBUAFS বেলগাছিয়া')}</h2>
    <p class="sub">${L('On the university campus, about 150 m from the ground. Beds for delegates who come alone.', 'বিশ্ববিদ্যালয় ক্যাম্পাসেই, মাঠ থেকে প্রায় ১৫০ মিটার। একা আসা ডেলিগেটদের জন্য বেড।')}</p>
    <dl class="kv">
      <dt>${L('Address', 'ঠিকানা')}</dt><dd>66/1/C Khudiram Bose Road, Belgachia, Kolkata 700037</dd>
      <dt>${L('Beds & rate', 'বেড ও দাম')}</dt><dd>${L('Will be told by the sub-committee soon.', 'উপ-সমিতি শীঘ্রই জানাবে।')}</dd>
      <dt>${L('Booking', 'বুকিং')}</dt><dd>${L('Through this website, soon. Till then, call the Convener.', 'শীঘ্রই এই ওয়েবসাইটে। ততদিন আহ্বায়ককে ফোন করুন।')}</dd>
    </dl>
    <div class="acts">${btn('tel:+91' + COMMITTEE[3].ph, I.phone, L('Call Convener', 'আহ্বায়ককে ফোন'), 'pri')}${btn(FARMERS.map, I.pin, L('Google Map', 'গুগল ম্যাপ'))}</div>
  </section>

  <section id="ivri" class="sec c-1">
    <p class="num">০৪</p>
    <span class="tag">${L('Belgachia · book by e-mail', 'বেলগাছিয়া · ই-মেলে বুকিং')}</span>
    <h2>${L('ICAR-IVRI Eastern Regional Station Guest House, Belgachia', 'ICAR-IVRI পূর্বাঞ্চলীয় কেন্দ্রের গেস্ট হাউস, বেলগাছিয়া')}</h2>
    <p class="sub">${L('Guest house of the ICAR-Indian Veterinary Research Institute, Eastern Regional Station.', 'ICAR-ভারতীয় পশুচিকিৎসা গবেষণা প্রতিষ্ঠানের পূর্বাঞ্চলীয় কেন্দ্রের গেস্ট হাউস।')}</p>
    <dl class="kv">
      <dt>${L('Address', 'ঠিকানা')}</dt><dd>ICAR-IVRI Eastern Regional Station, Belgachia Road, Tala, MIG Housing, Kolkata 700037</dd>
      <dt>${L('Booking', 'বুকিং')}</dt><dd>${L('Send your booking request by e-mail to', 'বুকিং-এর অনুরোধ ই-মেলে পাঠান:')} <a href="mailto:${IVRI.mail}">${IVRI.mail}</a>. ${L('Write your name, phone, number of people and nights (9 or 10 Jan 2027).', 'আপনার নাম, ফোন, কতজন ও কোন রাত (৯ বা ১০ জানুয়ারি ২০২৭) লিখবেন।')}</dd>
      <dt>${L('Beds & rate', 'বেড ও দাম')}</dt><dd>${L('Ask in your e-mail, or call the sub-committee.', 'ই-মেলে জেনে নিন, অথবা উপ-সমিতিকে ফোন করুন।')}</dd>
    </dl>
    <div class="acts">${btn('mailto:' + IVRI.mail + '?subject=' + encodeURIComponent('Guest house booking request: 54th Veterinary Reunion, Belgachia'), I.mail, L('E-mail booking request', 'ই-মেলে বুকিং অনুরোধ'), 'pri')}${btn('tel:+91' + COMMITTEE[3].ph, I.phone, L('Call Convener', 'আহ্বায়ককে ফোন'))}${btn(IVRI.map, I.pin, L('Google Map', 'গুগল ম্যাপ'))}</div>
  </section>

  <section id="map" class="sec c-4">
    <p class="num">০৫</p>
    <h2>${L('Map: what is where', 'ম্যাপ: কোথায় কী')}</h2>
    <p class="sub">${L('Tap a number to see that hotel. Rings show straight-line distance from the ground.', 'নম্বরে চাপ দিলে সেই হোটেল দেখাবে। গোল দাগগুলো মাঠ থেকে সোজাসুজি দূরত্ব।')}</p>
    <div class="mtabs" role="tablist">
      <button type="button" role="tab" data-street="0" class="${street ? '' : 'on'}" aria-selected="${!street}">${L('Hotel map', 'হোটেল ম্যাপ')}</button>
      <button type="button" role="tab" data-street="1" class="${street ? 'on' : ''}" aria-selected="${street}">${L('Street map', 'রাস্তার ম্যাপ')}</button>
    </div>
    <div class="mwrap${street ? ' st' : ''}">${street ? streetFrame() : mapSvg()}</div>
    <p class="mhint">${L('Slide the map sideways to see all of it.', 'পুরো ম্যাপ দেখতে পাশে সরান।')}</p>
    <div class="legend">
      <span><i class="lv"></i>${L('Venue (BVC Ground)', 'মাঠ (BVC গ্রাউন্ড)')}</span>
      <span><i class="lo">L</i>${L('WBLDC guest house', 'WBLDC গেস্ট হাউস')}</span>
      <span><i class="lo">F</i>${L("Farmers' Hostel", 'ফার্মার্স হস্টেল')}</span>
      ${(['a', 'b', 'c'] as Band[]).map((b) => `<span><i class="lb b-${b}"></i>${L(BAND[b].en, BAND[b].bn)}</span>`).join('')}
    </div>
    ${street ? `<p class="small">${L('Street map © OpenStreetMap contributors. The marker is the venue.', 'রাস্তার ম্যাপ © OpenStreetMap। চিহ্নটি পুনর্মিলনের মাঠ।')}</p>` : ''}
  </section>

  <section id="hotels" class="sec c-5">
    <p class="num">০৬</p>
    <h2>${L('Hotels near the venue', 'মাঠের কাছের হোটেল')}</h2>
    <p class="sub">${L('Rates are only a guide. Please call the hotel and confirm before you book.', 'দাম শুধু আন্দাজের জন্য। বুক করার আগে হোটেলে ফোন করে নিশ্চিত হয়ে নিন।')}</p>
    ${filtersHtml()}
    <div class="hlist">${hotelsHtml()}</div>
  </section>

  <aside class="foot-note">
    <p><b>${L('About this list', 'এই তালিকা সম্পর্কে')}</b></p>
    <ul>
      <li>${L(`Checked on ${CHECKED.split('-').reverse().join('.')}. Distance is by road from the venue (Google Maps).`, `${bd(CHECKED.split('-').reverse().join('.'))} তারিখে দেখা। দূরত্ব মাঠ থেকে রাস্তায় (গুগল ম্যাপ)।`)}</li>
      <li>${L('Rates: MakeMyTrip price with tax as shown that day, and Booking.com price for the night of 9 Jan 2027 (2 adults). Prices change often.', 'দাম: সেদিন MakeMyTrip-এ দেখানো দাম (ট্যাক্স সহ), আর Booking.com-এ ৯ জানুয়ারি ২০২৭ রাতের দাম (২ জন)। দাম প্রায়ই বদলায়।')}</li>
      <li>${L('Ratings: Google, MakeMyTrip (MMT), TripAdvisor (out of 5) and Booking.com (out of 10). Number of reviews in brackets.', 'রেটিং: গুগল, MakeMyTrip (MMT), TripAdvisor (৫-এর মধ্যে) ও Booking.com (১০-এর মধ্যে)। বন্ধনীতে রিভিউ সংখ্যা।')}</li>
      <li>${L('Some numbers are the central line of OYO or FabHotels, not the hotel’s own desk.', 'কিছু নম্বর OYO বা FabHotels-এর কেন্দ্রীয় লাইন, হোটেলের নিজের নয়।')}</li>
      <li>${L('The reunion committee does not recommend any hotel and is not responsible for private bookings.', 'পুনর্মিলন কমিটি কোনো হোটেলের সুপারিশ করে না, এবং নিজে করা বুকিং-এর দায় নেয় না।')}</li>
    </ul>
  </aside>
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
function reveal(root: HTMLElement, first: boolean) {
  const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'));
  if (!first || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
  io?.disconnect();
  io = new IntersectionObserver((ents) => {
    let k = 0;
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target as HTMLElement;
      el.style.transitionDelay = `${Math.min(k++, 6) * 70}ms`;
      el.classList.add('in');
      io!.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io!.observe(e));
}

function redrawPart(root: HTMLElement, sel: string, html: string) {
  const el = root.querySelector(sel);
  if (el) el.innerHTML = html;
  root.querySelectorAll('.hlist .rv').forEach((e) => e.classList.add('in'));
}

function pick(root: HTMLElement, no: number, go: 'card' | 'map') {
  picked = no;
  root.querySelectorAll('.pin.sel, .hc.sel').forEach((e) => e.classList.remove('sel'));
  root.querySelector(`.pin[data-no="${no}"]`)?.classList.add('sel');
  const card = root.querySelector(`#h${no}`);
  if (!card) { filter = 'all'; refreshHotels(root); }
  root.querySelector(`#h${no}`)?.classList.add('sel');
  if (go === 'card') scrollToEl(root.querySelector(`#h${no}`)!, 170);
  else {
    if (street) { street = false; refreshMap(root); root.querySelector(`.pin[data-no="${no}"]`)?.classList.add('sel'); }
    const wrap = root.querySelector<HTMLElement>('.mwrap');
    const pc = root.querySelector<SVGCircleElement>(`.pin[data-no="${no}"] .pc`);
    if (wrap && pc && wrap.scrollWidth > wrap.clientWidth) wrap.scrollTo({ left: (pc.cx.baseVal.value / W) * wrap.scrollWidth - wrap.clientWidth / 2, behavior: 'smooth' });
    scrollToEl(root.querySelector('#map')!, 120);
  }
}

function refreshMap(root: HTMLElement) {
  const wrap = root.querySelector('.mwrap')!;
  wrap.classList.toggle('st', street);
  const keep = wrap.scrollLeft;
  wrap.innerHTML = street ? streetFrame() : mapSvg();
  wrap.scrollLeft = keep;
  root.querySelectorAll<HTMLButtonElement>('[data-street]').forEach((b) => { const on = (b.dataset.street === '1') === street; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
}
function refreshHotels(root: HTMLElement) {
  redrawPart(root, '.filters', filtersHtml().replace(/^<div class="filters">|<\/div>$/g, ''));
  redrawPart(root, '.hlist', hotelsHtml());
  if (!street) refreshMap(root);
}

/** on a phone the drawn map is wider than the screen: start with the venue in view */
function centreMap(root: HTMLElement) {
  const wrap = root.querySelector<HTMLElement>('.mwrap');
  if (!wrap || street || wrap.scrollWidth <= wrap.clientWidth) return;
  const [vx] = xy(VENUE.lat, VENUE.lng);
  wrap.scrollLeft = Math.max(0, (vx / W) * wrap.scrollWidth - wrap.clientWidth * 0.35);
}

function wire(root: HTMLElement, first: boolean) {
  reveal(root, first);
  centreMap(root);
}

export function setAccLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('site-lang', { detail: l }));
}

export function mountAccommodation(root: HTMLElement) {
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
  /* one set of listeners on the root; the inside is redrawn freely */
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const lb = t.closest<HTMLElement>('[data-lang]');
    if (lb) { setAccLang(lb.dataset.lang as Lang); return; }
    const f = t.closest<HTMLElement>('[data-f]');
    if (f) { filter = f.dataset.f as Filter; refreshHotels(root); return; }
    const s = t.closest<HTMLElement>('[data-street]');
    if (s) { street = s.dataset.street === '1'; refreshMap(root); return; }
    const sh = t.closest<HTMLElement>('[data-show]');
    if (sh) { pick(root, Number(sh.dataset.show), 'map'); return; }
    const pin = t.closest<SVGGElement>('.pin');
    if (pin) { pick(root, Number(pin.dataset.no), 'card'); return; }
    const tab = t.closest<HTMLAnchorElement>('.jump a');
    if (tab) { e.preventDefault(); const el = root.querySelector(tab.getAttribute('href')!); if (el) scrollToEl(el, 160); }
  });
  root.addEventListener('keydown', (e) => {
    const pin = (e.target as HTMLElement).closest?.('.pin') as SVGGElement | null;
    if (pin && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(root, Number(pin.dataset.no), 'card'); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLSelectElement;
    if (t.matches('[data-sort]')) { sort = t.value as Sort; refreshHotels(root); }
  });
  draw();
}
