import './finance.css';
import { DATA } from './finance-data';
import type { Company, Liaison } from './finance-types';

/* bengalvets.org/finance: hidden, view-only page for the 54th Reunion fund.
   Data comes from src/finance-data.ts (made by the sponsor database script). No network calls. */

const DAY = 86400000;
const app = document.getElementById('app') as HTMLElement;
const stamp = document.getElementById('stamp') as HTMLElement;

/* ---------- view only ---------- */
const stop = (e: Event) => e.preventDefault();
['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach((t) =>
  document.addEventListener(t, (e) => { if (!(e.target instanceof HTMLSelectElement)) stop(e); }));
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c', 'u', 'a'].includes(e.key.toLowerCase())) stop(e);
});

/* ---------- helpers ---------- */
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const inr = (n: number) => '₹' + Math.round(n || 0).toLocaleString('en-IN');
const lakh = (n: number) => {
  if (!n) return '₹0';
  if (Math.abs(n) < 100000) return inr(n);
  const v = n / 100000;
  return '₹' + (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(/0$/, '')) + ' L';
};
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const short = (name: string) => DATA.liaisons.find((l) => l.n === name)?.sh || name.replace(/^Dr\.\s*/, '') || 'no contact yet';
const ordinal = (i: number) => i + (['th', 'st', 'nd', 'rd'][((i % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][i % 100] || 'th');
const istDate = (iso: string) => new Date(iso + 'T00:00:00+05:30').getTime();
const daysAgo = (iso: string) => (iso ? Math.max(0, Math.floor((Date.now() - istDate(iso)) / DAY)) : -1);
const nice = (iso: string) => (iso ? new Date(iso + 'T12:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
const chip = (st: string) => `<span class="chip ${esc(st.replace(/\s/g, ''))}">${esc(st)}</span>`;
/** a 3-part bar: received | promised-not-yet-received | rest. Widths are set later by CSSOM (CSP-safe). */
const bar = (got: number, prom: number, whole: number, cls = 'mini') => {
  const w = whole || 1;
  return `<div class="${cls}" role="img" aria-label="${esc(inr(got))} received, ${esc(inr(prom))} promised, of ${esc(inr(whole))}">` +
    `<i class="g" data-w="${Math.min(100, (got / w) * 100)}"></i><i class="p" data-w="${Math.min(100, (Math.max(0, prom - got) / w) * 100)}"></i><i class="e"></i></div>`;
};
/** show the first n rows, with a 'Show all' button for the rest */
const clip = (rows: string[], n: number) => rows.length <= n
  ? `<div class="rows">${rows.join('')}</div>`
  : `<div class="clip"><div class="rows">${rows.map((r, i) => (i >= n ? r.replace('<div class="row">', '<div class="row x">') : r)).join('')}</div><button class="more" data-more="${rows.length}">Show all ${rows.length}</button></div>`;
const sec = (id: string, title: string, hint: string, body: string) =>
  `<section class="sec rv" id="${id}"><h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}${body}</section>`;

/** fill bars inside an element (animated when it comes into view) */
const grow = (root: ParentNode) => {
  root.querySelectorAll<HTMLElement>('[data-w]').forEach((el) => {
    const w = parseFloat(el.dataset.w || '0');
    el.style.flexBasis = w > 0 ? `max(${w}%, 4px)` : '0px';
  });
};
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); grow(e.target); io?.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' })
  : null;
const watch = () => document.querySelectorAll('.rv').forEach((el) => (io ? io.observe(el) : (el.classList.add('in'), grow(el))));

/* ---------- closed after 30 Jan 2027 ---------- */
if (Date.now() >= Date.parse(DATA.closes)) {
  document.title = 'Page closed · 54th Veterinary Reunion';
  app.innerHTML = '<p class="closed">This page is closed.<br>Thank you for making the 54th Reunion happen. 🌸</p>';
  stamp.textContent = '';
} else {
  render();
}

function render() {
  const C = DATA.companies;
  const S = DATA.streams;
  const T = DATA.target;
  const promised = S.reduce((a, s) => a + s.promised, 0);
  const received = S.reduce((a, s) => a + s.received, 0);
  const left = Math.max(0, T - promised);
  const event = istDate(DATA.event);
  const daysLeft = Math.max(0, Math.ceil((event - Date.now()) / DAY));
  const span = Math.max(1, Math.round((event - istDate('2026-11-30')) / DAY));
  const circ = 2 * Math.PI * 38;

  stamp.innerHTML = `Last updated <b>${esc(DATA.updated)}</b>`;

  /* --- 1. hero --- */
  const hero = `<section class="hero rv" aria-label="Fund at a glance">
    <div class="hero-top">
      <div class="big num">${lakh(promised)}<small>promised so far, out of our target of <b>${lakh(T)}</b> (${pct(promised, T)}%)</small></div>
      <div class="days" role="img" aria-label="${daysLeft} days to the reunion">
        <svg viewBox="0 0 88 88" aria-hidden="true"><circle class="ring-bg" cx="44" cy="44" r="38"/>
          <circle class="ring-fg" id="ring" cx="44" cy="44" r="38" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${circ.toFixed(1)}"/>
          <text class="ring-txt" x="44" y="48" text-anchor="middle">${daysLeft}</text><text class="ring-sub" x="44" y="62" text-anchor="middle">DAYS</text></svg>
        <div class="lab">to 10 January</div>
      </div>
    </div>
    ${bar(received, promised, Math.max(T, promised), 'bar')}
    <div class="legend"><span><i class="dot g"></i>In bank ${lakh(received)}</span><span><i class="dot p"></i>Promised, not yet paid ${lakh(promised - received)}</span><span><i class="dot e"></i>Still to raise ${lakh(left)}</span></div>
    <div class="kpis">
      <div class="kpi"><b class="num">${lakh(T)}</b><span>Our target</span></div>
      <div class="kpi"><b class="num">${lakh(promised)}</b><span>Promised</span></div>
      <div class="kpi"><b class="num">${lakh(received)}</b><span>Received in bank</span></div>
      <div class="kpi"><b class="num">${lakh(left)}</b><span>Still to raise</span></div>
    </div>
  </section>`;

  /* --- 2. streams --- */
  const sMax = Math.max(...S.map((s) => s.promised), 1);
  const streams = sec('streams', 'Money from every stream', 'Each way money comes in, side by side.',
    `<div class="rows">${S.map((s) => `<div class="row">
      <div class="t">${esc(s.label)}<small>${esc(s.sub)}</small></div>
      <div class="v num">${s.promised ? lakh(s.promised) : '<span class="muted">—</span>'}</div>
      ${s.promised ? bar(s.received, s.promised, sMax) : ''}
      <div class="s">${s.promised ? `${s.count} ${s.key === 'registration' ? 'delegates' : s.count === 1 ? 'giver' : 'givers'} · ${lakh(s.received)} in bank` : ''}${s.note ? `${s.promised ? ' · ' : ''}${esc(s.note)}` : ''}</div>
    </div>`).join('')}</div>`);

  /* --- 3. team ranking --- */
  const ranked = [...DATA.liaisons].sort((a, b) => (b.t ? b.p / b.t : -1) - (a.t ? a.p / a.t : -1) || b.p - a.p);
  const medal = (i: number) => (i < 3 ? `<div class="medal m${i + 1}">${['🥇', '🥈', '🥉'][i]}</div>` : `<div class="medal">${ordinal(i + 1)}</div>`);
  const team = sec('team', 'Our team', 'Who is bringing in how much. Rank is by the share of each person’s target that is promised. Targets are rough.',
    `<div>${ranked.map((l: Liaison, i) => `<div class="rank">
      ${l.t ? medal(i) : '<div class="medal">·</div>'}
      <div class="nm">${esc(l.n)}<small>${esc(l.sh)} · ${l.c} ${l.c === 1 ? 'company' : 'companies'}</small></div>
      <div class="pc num">${l.t ? pct(l.p, l.t) + '%' : '—'}</div>
      ${l.t ? bar(l.r, l.p, Math.max(l.t, l.p)) : ''}
      <div class="s">${lakh(l.p)} promised${l.t ? ` of ${lakh(l.t)}` : ''} · ${lakh(l.r)} in bank</div>
    </div>`).join('')}</div>
    <div class="pick"><label for="pickP">See one person’s companies</label>
      <select id="pickP" class="sel"><option value="">Choose a name</option>${ranked.map((l) => `<option value="${esc(l.n)}">${esc(l.n)}</option>`).join('')}<option value="__none">Not fixed yet</option></select></div>
    <div id="outP"></div>`);

  /* --- 4. biggest promises --- */
  const top = C.filter((c) => c.p > 0).sort((a, b) => b.p - a.p);
  const tMax = Math.max(...top.map((c) => c.p), 1);
  const promises = sec('promises', 'Biggest promises', 'Who promised the most, and how much of it has reached the bank.',
    top.length ? clip(top.map((c) => `<div class="row">
      <div class="t">${esc(c.n)}<small>${esc(short(c.l))}</small></div>
      <div class="v num">${lakh(c.p)}</div>
      ${bar(c.r, c.p, tMax)}
      <div class="s">${pct(c.r, c.p)}% paid${c.g === 'Stall' ? ' · stall' : ''}${c.lc ? ` · promised ${nice(c.lc)}` : ''}</div>
    </div>`), 6) : '<p class="empty">No promises yet.</p>');

  /* --- 5. received, thank you --- */
  const paid = C.filter((c) => c.r > 0).sort((a, b) => b.r - a.r);
  const thanks = sec('paid', 'Money received · thank you', `${paid.length} ${paid.length === 1 ? 'giver has' : 'givers have'} paid ${lakh(paid.reduce((a, c) => a + c.r, 0))}. A receipt goes out once the bank confirms.`,
    paid.length ? `<div class="rows">${paid.map((c) => `<div class="row">
      <div class="t">${esc(c.n)}<small>${esc(short(c.l))}</small></div>
      <div class="v num">${inr(c.r)}</div>
      <div class="s">${[c.pr || c.pm, c.pc ? `In bank: ${c.pc}` : '', c.rc ? `Receipt ${c.rc}` : ''].filter(Boolean).map(esc).join(' · ')}</div>
    </div>`).join('')}</div>` : '<p class="empty">No money received yet.</p>');

  /* --- 6. sectors --- */
  const sectors = [...new Set(C.map((c) => c.s))];
  const sRows = sectors.map((s) => {
    const cs = C.filter((c) => c.s === s);
    return { s, n: cs.length, p: cs.reduce((a, c) => a + c.p, 0), r: cs.reduce((a, c) => a + c.r, 0), yes: cs.filter((c) => c.p > 0).length };
  }).sort((a, b) => b.p - a.p || b.n - a.n);
  const secMax = Math.max(...sRows.map((r) => r.p), 1);
  const sectorHtml = sec('sectors', 'By sector', 'Tap a sector to see its companies.',
    `<div>${sRows.map((r) => `<div class="sbar" data-sector="${esc(r.s)}" role="button" tabindex="0">
      <div class="nm">${esc(r.s)}<small>${r.yes} of ${r.n} promised</small></div>
      ${bar(r.r, r.p, secMax)}
      <div class="v num">${r.p ? lakh(r.p) : '<span class="muted">—</span>'}</div></div>`).join('')}</div>
    <div class="pick"><label for="pickS">Sector</label>
      <select id="pickS" class="sel"><option value="">Choose a sector</option>${sRows.map((r) => `<option>${esc(r.s)}</option>`).join('')}</select></div>
    <div id="outS"></div>`);

  /* --- 7. waiting for an answer --- */
  const waiting = C.filter((c) => !c.p && !c.r && c.st !== 'Not yet')
    .map((c) => ({ c, d: daysAgo(c.lc) }))
    .sort((a, b) => b.d - a.d || a.c.n.localeCompare(b.c.n));
  const notYet = C.filter((c) => c.st === 'Not yet').length;
  const wait = sec('waiting', 'Waiting for an answer', `${waiting.length} companies have our letter but have not promised yet. ${notYet} more are still to be contacted. Longest wait first.`,
    `<div class="tabs" role="group" aria-label="Filter">
      <button class="tab" data-f="all" aria-pressed="true">All</button>
      <button class="tab" data-f="week" aria-pressed="false">Over a week</button>
      <button class="tab" data-f="talk" aria-pressed="false">Talking</button>
      <button class="tab" data-f="none" aria-pressed="false">Not contacted</button></div>
    <div id="outW"></div>`);

  /* --- 8. find a company --- */
  const byName = [...C].sort((a, b) => a.n.localeCompare(b.n));
  const find = sec('find', 'Find a company', 'Pick any company to see its details.',
    `<div class="pick"><label for="pickC">Company</label>
      <select id="pickC" class="sel"><option value="">Choose a company</option>${byName.map((c) => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</select></div>
    <div id="outC"></div>`);

  /* --- 9. budget --- */
  const B = DATA.budget;
  const bPlan = B.reduce((a, b) => a + b.planned, 0);
  const bMax = Math.max(...B.map((b) => b.planned), 1);
  const budget = sec('budget', 'Budget', B.length ? `Planned spending ${lakh(bPlan)}. Money in against money out.` : '',
    B.length ? `<div class="rows">${B.map((b) => `<div class="row"><div class="t">${esc(b.head)}</div><div class="v num">${lakh(b.planned)}</div>
      ${bar(b.spent, b.spent, bMax)}<div class="s">${lakh(b.spent)} spent${b.note ? ' · ' + esc(b.note) : ''}</div></div>`).join('')}</div>`
      : '<p class="empty">The budget will show here after the committee fixes it.</p>');

  app.innerHTML = hero + streams + team + promises + thanks + sectorHtml + wait + find + budget;

  /* ring */
  requestAnimationFrame(() => {
    const ring = document.getElementById('ring');
    if (ring) ring.style.strokeDashoffset = String(circ * (1 - Math.min(1, daysLeft / span)));
  });

  /* --- interactions --- */
  const list = (cs: Company[], showWho = true) => cs.length
    ? clip(cs.map((c) => `<div class="row"><div class="t">${esc(c.n)}${showWho ? `<small>${esc(short(c.l))}</small>` : ''}</div>
        <div class="v num">${c.p ? lakh(c.p) : chip(c.st)}</div>
        <div class="s">${c.p ? chip(c.st) + ' ' : ''}${esc(c.t)}${c.g === 'Stall' ? ' · stall' : ''}${c.lc ? ` · last contact ${nice(c.lc)}` : ''}${c.g53 ? ` · gave ${lakh(c.g53)} last year` : ''}</div></div>`), 8)
    : '<p class="empty">Nothing here yet.</p>';
  const order = (a: Company, b: Company) => b.p - a.p || ['Paid', 'Promised', 'Talking', 'Letter sent', 'Not yet'].indexOf(a.st) - ['Paid', 'Promised', 'Talking', 'Letter sent', 'Not yet'].indexOf(b.st) || a.n.localeCompare(b.n);

  const pickP = document.getElementById('pickP') as HTMLSelectElement;
  const outP = document.getElementById('outP') as HTMLElement;
  pickP.addEventListener('change', () => {
    const v = pickP.value;
    const cs = C.filter((c) => (v === '__none' ? !c.l : c.l === v)).sort(order);
    outP.innerHTML = v ? `<div class="card"><h3>${esc(v === '__none' ? 'No contact person yet' : v)}</h3>${list(cs, false)}</div>` : '';
    grow(outP);
  });

  const pickS = document.getElementById('pickS') as HTMLSelectElement;
  const outS = document.getElementById('outS') as HTMLElement;
  const showSector = (s: string) => {
    pickS.value = s;
    const cs = C.filter((c) => c.s === s).sort(order);
    outS.innerHTML = s ? `<div class="card"><h3>${esc(s)}</h3>${list(cs)}</div>` : '';
  };
  pickS.addEventListener('change', () => showSector(pickS.value));
  document.querySelectorAll<HTMLElement>('.sbar').forEach((el) => {
    const go = () => { showSector(el.dataset.sector || ''); outS.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  const outW = document.getElementById('outW') as HTMLElement;
  let filter = 'all';
  let all = false;
  const drawWait = () => {
    let rows: { c: Company; d: number }[];
    if (filter === 'none') rows = C.filter((c) => c.st === 'Not yet').sort((a, b) => a.n.localeCompare(b.n)).map((c) => ({ c, d: -1 }));
    else rows = waiting.filter((w) => (filter === 'week' ? w.d >= 7 : filter === 'talk' ? w.c.st === 'Talking' : true));
    const shown = all ? rows : rows.slice(0, 12);
    outW.innerHTML = rows.length ? `<div class="rows">${shown.map(({ c, d }) => `<div class="row">
        <div class="t">${esc(c.n)}<small>${esc(short(c.l))}</small></div>
        <div class="v">${d >= 0 ? `<span class="chip ${d >= 14 ? 'age2' : d >= 7 ? 'age1' : ''}">${d === 0 ? 'today' : d === 1 ? '1 day' : d + ' days'}</span>` : chip(c.st)}</div>
        <div class="s">${esc(c.st)} · ${esc(c.s)}${c.lc ? ` · last contact ${nice(c.lc)}` : ''}${c.g53 ? ` · gave ${lakh(c.g53)} last year` : ''}</div></div>`).join('')}</div>
        ${rows.length > 12 ? `<button class="more" id="moreW">${all ? 'Show less' : `Show all ${rows.length}`}</button>` : ''}`
      : '<p class="empty">None in this list. 🌸</p>';
    document.getElementById('moreW')?.addEventListener('click', () => { all = !all; drawWait(); });
  };
  document.querySelectorAll<HTMLButtonElement>('#waiting .tab').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f || 'all'; all = false;
    document.querySelectorAll('#waiting .tab').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    drawWait();
  }));
  drawWait();

  const pickC = document.getElementById('pickC') as HTMLSelectElement;
  const outC = document.getElementById('outC') as HTMLElement;
  pickC.addEventListener('change', () => {
    const c = C.find((x) => x.id === pickC.value);
    if (!c) { outC.innerHTML = ''; return; }
    const d = daysAgo(c.lc);
    const rows: [string, string][] = [
      ['Sector', `${c.s}${c.t && c.t !== c.s ? ' · ' + c.t : ''}`],
      ['They give', c.g + (c.k ? ` (${c.k} stall${c.k > 1 ? 's' : ''})` : '')],
      ['Our contact', c.l || 'Not fixed yet'],
      ['Promised', c.p ? inr(c.p) : '—'],
      ['Received', c.r ? inr(c.r) : '—'],
      ['Last contact', c.lc ? `${nice(c.lc)} (${d === 0 ? 'today' : d + (d === 1 ? ' day' : ' days') + ' ago'})` : '—'],
      ['Gave last year', c.g53 ? inr(c.g53) : '—'],
    ];
    if (c.pm || c.pr) rows.push(['Payment', c.pr || c.pm]);
    if (c.pc) rows.push(['In bank', c.pc]);
    if (c.rc) rows.push(['Receipt', c.rc]);
    outC.innerHTML = `<div class="card"><h3>${esc(c.n)}</h3>${chip(c.st)}
      ${c.p ? bar(c.r, c.p, c.p) : ''}
      <dl class="dl">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`;
    grow(outC);
  });

  app.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-more]');
    if (!b) return;
    const box = b.parentElement as HTMLElement;
    const open = box.classList.toggle('open');
    b.textContent = open ? 'Show less' : `Show all ${b.dataset.more}`;
    grow(box);
  });

  watch();
}
