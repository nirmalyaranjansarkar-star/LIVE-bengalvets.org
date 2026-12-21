/* bengalvets.org/project: the 54th Reunion as one project.
   Top: "Reunion on Timeline", one bar per big task. Below: one timeline per sub-committee.
   Data comes from src/project-data.ts, rebuilt once a day from the master tracker sheet.
   Only sub-committee cost totals reach this page; no vendor or company amount. */
import { PROJECT } from './project-data';
import type { Big, Task, St } from './project-types';

type Lang = 'bn' | 'en';
const KEY = 'lang-proj';
const readLang = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'bn'; } catch { return 'bn'; } };
let lang: Lang = readLang();
let root: HTMLElement;
let snapMode = false;
const openBig = new Set<string>();

const L = (en: string, bn: string) => (lang === 'bn' ? bn : en);
const bd = (v: string | number) => (lang === 'bn' ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(v));
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const DAY = 86400000;
const t0 = Date.parse(PROJECT.from + 'T00:00:00+05:30');
const t1 = Date.parse(PROJECT.to + 'T00:00:00+05:30') + DAY;
const tToday = Date.parse(PROJECT.today + 'T00:00:00+05:30');
const tEvent = Date.parse(PROJECT.event + 'T00:00:00+05:30');
const frac = (iso: string, end = false) => {
  const t = Date.parse(iso + 'T00:00:00+05:30') + (end ? DAY : 0);
  return Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
};
const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_BN = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
const dmy = (iso: string) => {
  if (!iso) return '';
  const [, m, d] = iso.split('-').map(Number);
  return `${bd(d)} ${lang === 'bn' ? MON_BN[m - 1] : MON_EN[m - 1]}`;
};
const scName = (code: string) => { const s = PROJECT.sc.find((x) => x.code === code); return s ? L(s.en, s.bn) : code; };
const bigName = (b: Big) => L(b.en, b.bn || b.en);
const lakh = (n: number) => {
  if (n >= 100000) return `₹${bd((n / 100000).toFixed(n % 100000 ? 2 : 0).replace(/\.?0+$/, ''))} ${L('lakh', 'লাখ')}`;
  return `₹${bd(n.toLocaleString('en-IN'))}`;
};

const ST: Record<St, { en: string; bn: string }> = {
  done: { en: 'Done', bn: 'শেষ' },
  track: { en: 'On track', bn: 'চলছে' },
  soon: { en: 'Due in 3 days', bn: '৩ দিনের মধ্যে' },
  late: { en: 'Late', bn: 'দেরি' },
  unknown: { en: 'No news', bn: 'খবর নেই' },
  wait: { en: 'Not started', bn: 'শুরু হয়নি' },
};
const stLabel = (s: St) => L(ST[s].en, ST[s].bn);
const daysLeft = Math.round((tEvent - tToday) / DAY);

/* ---------- pieces ---------- */
function axis() {
  const ticks: string[] = [];
  for (let t = t0; t < t1; t += DAY) {
    const d = new Date(t + 5.5 * 3600000);
    const day = d.getUTCDate();
    const nearMonth = day >= 29 || day <= 3;
    if (day === 1 || (d.getUTCDay() === 1 && !nearMonth)) {
      const f = (t - t0) / (t1 - t0);
      const iso = d.toISOString().slice(0, 10);
      ticks.push(`<span class="tick${day === 1 ? ' m' : ''}" data-x="${f.toFixed(4)}">${dmy(iso)}</span>`);
    }
  }
  return `<div class="g-row g-axis" aria-hidden="true"><div class="g-lab"></div><div class="g-track">${ticks.join('')}</div></div>`;
}

function lines() {
  const fT = (tToday - t0) / (t1 - t0) + 0.5 / ((t1 - t0) / DAY);
  const fE = (tEvent - t0) / (t1 - t0) + 0.5 / ((t1 - t0) / DAY);
  return `<div class="g-line today" data-x="${fT.toFixed(4)}"><b>${L('Today', 'আজ')}</b></div>
    <div class="g-line event" data-x="${fE.toFixed(4)}"><b>${L('10 Jan', '১০ জানু')}</b></div>`;
}

function bar(s: string, d: string, p: number | null, st: St, title: string) {
  const a = frac(s), b = Math.max(frac(d, true), a + 0.012);
  const over = Date.parse(d + 'T00:00:00+05:30') + DAY > t1;
  return `<div class="bar st-${st}" data-l="${a.toFixed(4)}" data-w="${(b - a).toFixed(4)}" title="${esc(title)}">
      <i class="fill" data-p="${p ?? 0}"></i><em${over ? ' class="in"' : ''}>${p == null ? '?' : bd(p) + '%'}</em>${over ? '<u>→</u>' : ''}</div>`;
}

function bigRow(b: Big) {
  const deps = b.dep.map((id) => PROJECT.big.find((x) => x.id === id)).filter(Boolean) as Big[];
  const open = openBig.has(b.id);
  const tasks = PROJECT.tasks.filter((t) => t.b === b.id);
  const sub = open ? `<ul class="sub">${tasks.map((t) => `<li class="st-${t.st}"><span class="dot"></span><span class="tt">${esc(t.t)}</span>
      <span class="meta">${esc(t.o)} · ${dmy(t.d)} · ${t.p == null ? L('no news', 'খবর নেই') : bd(t.p) + '%'}</span></li>`).join('')}</ul>` : '';
  return `<div class="g-row big${open ? ' open' : ''}" data-big="${b.id}">
    <button class="g-lab" type="button" aria-expanded="${open}">
      <span class="nm">${esc(bigName(b))}</span>
      <span class="ow"><span class="chip st-${b.st}">${stLabel(b.st)}</span>${esc(scName(b.sc))} · ${L('due', 'শেষ তারিখ')} ${dmy(b.d)}</span>
      ${deps.length ? `<span class="dep">${L('Waits on', 'অপেক্ষা')}: ${deps.map((x) => esc(bigName(x))).join(', ')}</span>` : ''}
    </button>
    <div class="g-track">${bar(b.s, b.d, b.p, b.st, `${bigName(b)}: ${dmy(b.s)} ${L('to', 'থেকে')} ${dmy(b.d)}`)}</div>
    ${sub}
  </div>`;
}

function taskRow(t: Task) {
  return `<div class="g-row tk">
    <div class="g-lab"><span class="nm">${esc(t.t)}</span><span class="ow"><span class="chip st-${t.st}">${stLabel(t.st)}</span>${esc(t.o)}</span>${t.n ? `<span class="dep">${esc(t.n)}</span>` : ''}</div>
    <div class="g-track">${bar(t.s, t.d, t.p, t.st, `${t.t}: ${dmy(t.s)} ${L('to', 'থেকে')} ${dmy(t.d)}`)}</div>
  </div>`;
}

function gantt(rows: string, cls = '') {
  return `<div class="gantt ${cls}"><div class="g-in">${axis()}<div class="g-body">${rows}${lines()}</div></div></div>`;
}

function legend() {
  const order: St[] = ['done', 'track', 'soon', 'late', 'unknown', 'wait'];
  return `<div class="legend">${order.map((s) => `<span class="st-${s}"><i></i>${stLabel(s)}</span>`).join('')}</div>`;
}

function counts(list: Task[]) {
  const c = (s: St) => list.filter((t) => t.st === s).length;
  return { all: list.length, done: c('done'), late: c('late'), soon: c('soon'), unknown: c('unknown') };
}

function hero() {
  const c = counts(PROJECT.tasks);
  const [d, tm] = PROJECT.at.split('T');
  return `<header class="hero rv">
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button>
      <button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
    </div>
    <p class="kick">${L('54th Reunion · Project management', '৫৪তম পুনর্মিলন · প্রকল্প পরিচালনা')}</p>
    <h1>${L('Reunion on Timeline', 'সময়রেখায় পুনর্মিলন')}</h1>
    <p class="lede">${L('Every big job for Sunday 10 January 2027, who owns it, when it must finish and how far it has gone. Each sub-committee can see where the whole reunion stands and how fast it has to move.',
      'রবিবার ১০ জানুয়ারি ২০২৭-এর প্রতিটি বড় কাজ, কোন উপসমিতির দায়িত্ব, কবে শেষ করতে হবে আর কতটা এগিয়েছে। প্রতিটি উপসমিতি দেখতে পাবে পুরো পুনর্মিলন কোথায় দাঁড়িয়ে আর কত তাড়াতাড়ি এগোতে হবে।')}</p>
    <div class="facts">
      <span class="big-n">${bd(daysLeft)} ${L('days left', 'দিন বাকি')}</span>
      <span>${bd(c.done)}/${bd(c.all)} ${L('tasks done', 'কাজ শেষ')}</span>
      <span class="f-late">${bd(c.late)} ${L('late', 'দেরিতে')}</span>
      <span class="f-soon">${bd(c.soon)} ${L('due in 3 days', '৩ দিনের মধ্যে')}</span>
      <span class="f-at">${L('Updated', 'হালনাগাদ')} ${dmy(d)}, ${bd(tm)}</span>
    </div>
  </header>`;
}

function attention() {
  const late = PROJECT.tasks.filter((t) => t.st === 'late').sort((a, b) => a.d.localeCompare(b.d));
  const soon = PROJECT.tasks.filter((t) => t.st === 'soon').sort((a, b) => a.d.localeCompare(b.d));
  const unk = PROJECT.tasks.filter((t) => t.st === 'unknown');
  const li = (t: Task) => `<li class="st-${t.st}"><span class="dot"></span><span class="tt">${esc(t.t)}</span><span class="meta">${esc(scName(t.sc))} · ${esc(t.o)} · ${dmy(t.d)}</span></li>`;
  return `<section class="sec att rv" id="now">
    <h2>${L('Needs a push now', 'এখনই নজর দরকার')}</h2>
    <div class="att-cols">
      <div><h3 class="h-late">${L('Late', 'দেরি হয়েছে')} <b>${bd(late.length)}</b></h3>${late.length ? `<ul class="sub">${late.map(li).join('')}</ul>` : `<p class="none">${L('Nothing late.', 'কোনো কাজ দেরিতে নেই।')}</p>`}</div>
      <div><h3 class="h-soon">${L('Due in the next 3 days', 'পরের ৩ দিনে শেষ করতে হবে')} <b>${bd(soon.length)}</b></h3>${soon.length ? `<ul class="sub">${soon.map(li).join('')}</ul>` : `<p class="none">${L('Nothing due.', 'কিছু নেই।')}</p>`}</div>
    </div>
    ${unk.length ? `<p class="unk">${L(`${unk.length} tasks have no news yet. Owners, please send a word.`, `${bd(unk.length)}টি কাজের কোনো খবর এখনও আসেনি। দায়িত্বপ্রাপ্তরা একটু জানান।`)}</p>` : ''}
  </section>`;
}

function mainTimeline() {
  const rows = [...PROJECT.big].sort((a, b) => a.d.localeCompare(b.d) || a.s.localeCompare(b.s)).map(bigRow).join('');
  return `<section class="sec tl rv" id="timeline">
    <h2>${L('Big tasks', 'বড় কাজগুলি')}</h2>
    <p class="hint">${L('Sorted by deadline. Tap a task to see its steps. The bar runs from start to deadline; the dark part is how much is done.',
      'শেষ তারিখ অনুযায়ী সাজানো। কাজের নামে চাপ দিলে ধাপগুলি দেখা যাবে। বার শুরু থেকে শেষ তারিখ পর্যন্ত; গাঢ় অংশ যতটা কাজ হয়েছে।')}</p>
    ${legend()}
    ${gantt(rows, 'g-main')}
  </section>`;
}

function scSections() {
  const list = PROJECT.sc.map((s) => ({ s, tasks: PROJECT.tasks.filter((t) => t.sc === s.code).sort((a, b) => a.d.localeCompare(b.d)) })).filter((x) => x.tasks.length);
  const jump = `<nav class="jump" aria-label="${L('Sub-committees', 'উপসমিতি')}">${list.map(({ s, tasks }) => {
    const c = counts(tasks);
    return `<a class="tab${c.late ? ' has-late' : ''}" href="#sc-${s.code}">${esc(L(s.en, s.bn))}${c.late ? ` <b>${bd(c.late)}</b>` : ''}</a>`;
  }).join('')}</nav>`;
  const secs = list.map(({ s, tasks }) => {
    const c = counts(tasks);
    const pct = Math.round(tasks.filter((t) => t.p != null).reduce((a, t) => a + (t.p || 0), 0) / Math.max(1, tasks.filter((t) => t.p != null).length));
    return `<section class="sec scs rv" id="sc-${s.code}">
      <p class="num">${bd(s.code)}</p>
      <h2>${esc(L(s.en, s.bn))}</h2>
      <p class="scm">${bd(c.done)}/${bd(c.all)} ${L('done', 'শেষ')} · ${L('about', 'প্রায়')} ${bd(pct)}% ${c.late ? `· <span class="t-late">${bd(c.late)} ${L('late', 'দেরিতে')}</span>` : ''} ${c.soon ? `· <span class="t-soon">${bd(c.soon)} ${L('due soon', 'শীঘ্রই')}</span>` : ''}
      ${s.cost ? ` · ${L('Rough cost', 'আনুমানিক খরচ')} ${lakh(s.cost)}` : ''}</p>
      ${gantt(tasks.map(taskRow).join(''), 'g-sc')}
    </section>`;
  }).join('');
  return `<div class="sc-wrap"><h2 class="sc-h rv">${L('Sub-committee by sub-committee', 'উপসমিতি অনুযায়ী')}</h2>${jump}${secs}</div>`;
}

function foot() {
  return `<p class="note rv">${L('Rough costs are first estimates for planning, not final bills. Owners: send changes to your sub-committee chair or the IT team; the page updates once a day.',
    'আনুমানিক খরচ পরিকল্পনার জন্য প্রথম হিসাব, চূড়ান্ত বিল নয়। কোনো পরিবর্তন থাকলে উপসমিতির চেয়ারম্যান বা আইটি টিমকে জানান; পাতাটি দিনে একবার হালনাগাদ হয়।')}</p>`;
}

/* ---------- render ---------- */
function place() {
  root.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
    const f = Number(el.dataset.x);
    if (el.classList.contains('tick')) el.style.left = `${f * 100}%`;
    else el.style.left = `calc(var(--lab) + (100% - var(--lab)) * ${f})`;
  });
  root.querySelectorAll<HTMLElement>('.bar').forEach((el) => {
    el.style.left = `${Number(el.dataset.l) * 100}%`;
    el.style.width = `${Number(el.dataset.w) * 100}%`;
  });
  root.querySelectorAll<HTMLElement>('.fill').forEach((el) => { el.style.width = `${Number(el.dataset.p)}%`; });
}

function reveal() {
  const els = root.querySelectorAll('.rv');
  if (snapMode || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

function render() {
  document.documentElement.lang = lang;
  root.innerHTML = snapMode
    ? hero() + mainTimeline() + `<p class="snap-url">bengalvets.org/project</p>`
    : hero() + attention() + mainTimeline() + scSections() + foot();
  place();
  reveal();
}

export function mountProject(el: HTMLElement, snap = false) {
  root = el;
  snapMode = snap;
  if (snap) { document.body.classList.add('snap'); if (new URLSearchParams(location.search).get('lang') === 'en') lang = 'en'; else lang = 'bn'; }
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const lb = t.closest<HTMLElement>('[data-lang]');
    if (lb) {
      lang = lb.dataset.lang === 'en' ? 'en' : 'bn';
      try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
      window.dispatchEvent(new CustomEvent('site-lang', { detail: lang }));
      render();
      return;
    }
    const row = t.closest<HTMLElement>('.g-row.big');
    if (row && t.closest('.g-lab')) {
      const id = row.dataset.big!;
      if (openBig.has(id)) openBig.delete(id); else openBig.add(id);
      render();
      root.querySelector<HTMLElement>(`[data-big="${id}"] .g-lab`)?.focus();
    }
  });
  window.addEventListener('site-lang', (e) => {
    const l = (e as CustomEvent).detail === 'en' ? 'en' : 'bn';
    if (l !== lang) { lang = l; render(); }
  });
  render();
}
