import { DATA } from './finance-data';
import type { Company, Liaison } from './finance-types';

/* bengalvets.org/finance — Sub-committee: Finance, Accounts & Audit.
   Plain DOM inside the site's React shell (header + footer). Data comes from src/finance-data.ts,
   made twice a day by the sponsor database script. No network calls. */

const DAY = 86400000;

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
const ordinal = (i: number) => i + (['th', 'st', 'nd', 'rd'][((i % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][i % 100] || 'th');
const istDate = (iso: string) => new Date(iso + 'T00:00:00+05:30').getTime();
const daysAgo = (iso: string) => (iso ? Math.max(0, Math.floor((Date.now() - istDate(iso)) / DAY)) : -1);
const nice = (iso: string) => (iso ? new Date(iso + 'T12:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
const chip = (st: string) => `<span class="chip ${esc(st.replace(/\s/g, ''))}">${esc(st)}</span>`;
const short = (name: string) => DATA.liaisons.find((l) => l.n === name)?.sh || name.replace(/^Dr\.\s*/, '');
/* links inside the page: a company opens its card, a person or a sector opens its list */
const coLink = (c: Company) => `<button type="button" class="lnk" data-co="${esc(c.id)}">${esc(c.n)}</button>`;
const personLink = (name: string, label?: string) => name
  ? `<button type="button" class="lnk soft" data-person="${esc(name)}">${esc(label ?? short(name))}</button>` : '<span class="muted">no contact yet</span>';
const sectorLink = (s: string) => `<button type="button" class="lnk soft" data-sector="${esc(s)}">${esc(s)}</button>`;
const go = (id: string, label: string) => `<button type="button" class="lnk" data-go="${esc(id)}">${label}</button>`;

/** a 3-part bar: received | promised-not-yet-received | rest. Widths are set later by CSSOM (CSP-safe). */
const bar = (got: number, prom: number, whole: number, cls = 'mini') => {
  const w = whole || 1;
  return `<div class="${cls}" role="img" aria-label="${esc(inr(got))} received, ${esc(inr(prom))} promised, of ${esc(inr(whole))}">` +
    `<i class="g" data-w="${Math.min(100, (got / w) * 100)}"></i><i class="p" data-w="${Math.min(100, (Math.max(0, prom - got) / w) * 100)}"></i><i class="e"></i></div>`;
};
/** show the first n rows, with a 'Show all' button for the rest */
const clip = (rows: string[], n: number) => rows.length <= n
  ? `<div class="rows">${rows.join('')}</div>`
  : `<div class="clip"><div class="rows">${rows.map((r, i) => (i >= n ? r.replace('<div class="row">', '<div class="row x">') : r)).join('')}</div><button type="button" class="more" data-more="${rows.length}">Show all ${rows.length}</button></div>`;
const sec = (id: string, title: string, hint: string, body: string) =>
  `<section class="sec rv" id="${id}"><h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}${body}</section>`;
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
  if (lenis) lenis.scrollTo(el, { offset: -128 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 128, behavior: 'smooth' });
}

export function mountFinance(root: HTMLElement) {
  /* view only: no copy, right-click, drag or print of the figures */
  const stop = (e: Event) => { if (!(e.target instanceof HTMLSelectElement)) e.preventDefault(); };
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach((t) => root.addEventListener(t, stop));

  if (Date.now() >= Date.parse(DATA.closes)) {
    root.innerHTML = '<p class="closed">This page is closed.<br>Thank you for making the 54th Reunion happen. 🌸</p>';
    return;
  }

  const C = DATA.companies;
  const byId = new Map(C.map((c) => [c.id, c]));
  const S = DATA.streams;
  const T = DATA.target;
  const promised = S.reduce((a, s) => a + s.promised, 0);
  const received = S.reduce((a, s) => a + s.received, 0);
  const left = Math.max(0, T - promised);
  const event = istDate(DATA.event);
  const daysLeft = Math.max(0, Math.ceil((event - Date.now()) / DAY));
  const span = Math.max(1, Math.round((event - istDate('2026-11-30')) / DAY));
  const circ = 2 * Math.PI * 38;

  /* --- masthead + section chips --- */
  const NAV: [string, string][] = [['streams', 'Streams'], ['team', 'Team'], ['promises', 'Promises'], ['paid', 'Received'], ['sectors', 'Sectors'],
    ['waiting', 'Waiting'], ['find', 'Find a company'], ['accounts', 'Accounts & audit'], ['budget', 'Budget']];
  const mast = `<header class="mast">
      <p class="kick">Sub-committee · Finance, Accounts &amp; Audit</p>
      <h1>Finance, Accounts &amp; Audit</h1>
      <p class="lede">Where the money for the 54th Reunion comes from, where it stands today, and how it is kept. Tap any name or amount to see more.</p>
      <p class="stamp">Last updated <b>${esc(DATA.updated)}</b> · updated twice a day, 7:30–8 AM and 3–4 PM</p>
    </header>
    <nav class="jump" aria-label="On this page">${NAV.map(([id, t]) => `<button type="button" class="tab" data-go="${id}">${t}</button>`).join('')}</nav>`;

  /* --- 1. hero --- */
  const hero = `<section class="hero rv" id="glance" aria-label="Fund at a glance">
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
      <button type="button" class="kpi" data-go="streams"><b class="num">${lakh(T)}</b><span>Our target →</span></button>
      <button type="button" class="kpi" data-go="promises"><b class="num">${lakh(promised)}</b><span>Promised →</span></button>
      <button type="button" class="kpi" data-go="paid"><b class="num">${lakh(received)}</b><span>Received in bank →</span></button>
      <button type="button" class="kpi" data-go="waiting"><b class="num">${lakh(left)}</b><span>Still to raise →</span></button>
    </div>
  </section>`;

  /* --- 2. streams --- */
  const sMax = Math.max(...S.map((s) => s.promised), 1);
  const streamGo: Record<string, string> = { sponsorship: 'promises', stall: 'promises', registration: '', souvenir: '', banner: '', district: '' };
  const streams = sec('streams', 'Money from every stream', 'Each way money comes in, side by side. Tap a stream to see who gave.',
    `<div class="rows">${S.map((s) => `<div class="row${streamGo[s.key] && s.promised ? ' tap' : ''}"${streamGo[s.key] && s.promised ? ` data-go="${streamGo[s.key]}" role="button" tabindex="0"` : ''}>
      <div class="t">${esc(s.label)}<small>${esc(s.sub)}</small></div>
      <div class="v num">${s.promised ? lakh(s.promised) : '<span class="muted">—</span>'}</div>
      ${s.promised ? bar(s.received, s.promised, sMax) : ''}
      <div class="s">${s.promised ? `${s.count} ${s.key === 'registration' ? 'delegates' : s.count === 1 ? 'giver' : 'givers'} · ${lakh(s.received)} in bank` : ''}${s.note ? `${s.promised ? ' · ' : ''}${esc(s.note)}` : ''}${s.key === 'registration' ? ' · <a class="lnk" href="/register">Register</a>' : ''}${['souvenir', 'banner'].includes(s.key) ? ' · <a class="lnk" href="/sponsor#tariffs">Book one</a>' : ''}</div>
    </div>`).join('')}</div>`);

  /* --- 3. team ranking --- */
  const ranked = [...DATA.liaisons].sort((a, b) => (b.t ? b.p / b.t : -1) - (a.t ? a.p / a.t : -1) || b.p - a.p);
  const medal = (i: number) => (i < 3 ? `<div class="medal m${i + 1}">${['🥇', '🥈', '🥉'][i]}</div>` : `<div class="medal">${ordinal(i + 1)}</div>`);
  const team = sec('team', 'Our team', 'Who is bringing in how much. Rank is by the share of each person’s target that is promised. Targets are rough. Tap a name to see the companies.',
    `<div>${ranked.map((l: Liaison, i) => `<div class="rank tap" data-person="${esc(l.n)}" role="button" tabindex="0">
      ${l.t ? medal(i) : '<div class="medal">·</div>'}
      <div class="nm">${esc(l.n)}<small>${esc(l.sh)} · ${l.c} ${l.c === 1 ? 'company' : 'companies'}</small></div>
      <div class="pc num">${l.t ? pct(l.p, l.t) + '%' : '—'}</div>
      ${l.t ? bar(l.r, l.p, Math.max(l.t, l.p)) : ''}
      <div class="s">${lakh(l.p)} promised${l.t ? ` of ${lakh(l.t)}` : ''} · ${lakh(l.r)} in bank</div>
    </div>`).join('')}</div>
    <div class="pick"><label for="pickP">See one person’s companies</label>
      <select id="pickP" class="sel"><option value="">Choose a name</option>${ranked.map((l) => `<option value="${esc(l.n)}">${esc(l.n)}</option>`).join('')}<option value="__none">No contact person yet</option></select></div>
    <div id="outP"></div>`);

  /* --- 4. biggest promises --- */
  const top = C.filter((c) => c.p > 0).sort((a, b) => b.p - a.p);
  const tMax = Math.max(...top.map((c) => c.p), 1);
  const promises = sec('promises', 'Biggest promises', 'Who promised the most, and how much of it has reached the bank.',
    top.length ? clip(top.map((c) => `<div class="row">
      <div class="t">${coLink(c)}<small>${personLink(c.l)}</small></div>
      <div class="v num"><button type="button" class="lnk amt" data-co="${esc(c.id)}">${lakh(c.p)}</button></div>
      ${bar(c.r, c.p, tMax)}
      <div class="s">${pct(c.r, c.p)}% paid${c.g === 'Stall' ? ' · stall' : ''}${c.lc ? ` · promised ${nice(c.lc)}` : ''}</div>
    </div>`), 6) : '<p class="empty">No promises yet.</p>');

  /* --- 5. received, thank you --- */
  const paid = C.filter((c) => c.r > 0).sort((a, b) => b.r - a.r);
  const thanks = sec('paid', 'Money received · thank you', `${paid.length} ${paid.length === 1 ? 'giver has' : 'givers have'} paid ${lakh(paid.reduce((a, c) => a + c.r, 0))}. A receipt goes out once the bank confirms. Tap an amount for details.`,
    paid.length ? `<div class="rows">${paid.map((c) => `<div class="row">
      <div class="t">${coLink(c)}<small>${personLink(c.l)}</small></div>
      <div class="v num"><button type="button" class="lnk amt" data-co="${esc(c.id)}">${inr(c.r)}</button></div>
      <div class="s">${[c.pr || c.pm, c.pc ? `In bank: ${c.pc}` : '', c.rc ? `Receipt ${c.rc}` : ''].filter(Boolean).map(esc).join(' · ')}</div>
    </div>`).join('')}</div>` : '<p class="empty">No money received yet.</p>');

  /* --- 6. sectors --- */
  const sRows = [...new Set(C.map((c) => c.s))].map((s) => {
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
      <button type="button" class="tab" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="tab" data-f="week" aria-pressed="false">Over a week</button>
      <button type="button" class="tab" data-f="talk" aria-pressed="false">Talking</button>
      <button type="button" class="tab" data-f="none" aria-pressed="false">Not contacted</button></div>
    <div id="outW"></div>`);

  /* --- 8. find a company --- */
  const byName = [...C].sort((a, b) => a.n.localeCompare(b.n));
  const find = sec('find', 'Find a company', 'Pick any company to see its details.',
    `<div class="pick"><label for="pickC">Company</label>
      <select id="pickC" class="sel"><option value="">Choose a company</option>${byName.map((c) => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</select></div>`);

  /* --- 9. accounts & audit --- */
  const A = DATA.accounts;
  const accounts = sec('accounts', 'Accounts &amp; audit', 'How the reunion’s money is kept and checked. Figures come from the bank statements and the General Body.',
    `${A.cards.map((k) => `<div class="acard">
        <p class="kick">${esc(k.kicker)}</p><h3>${esc(k.title)}</h3>
        <div class="agrid">${k.figures.map((f) => `<div class="kpi still"><b class="num">${inr(f.value)}</b><span>${esc(f.label)}</span></div>`).join('')}</div>
        ${k.note ? `<p class="s">${esc(k.note)}</p>` : ''}
      </div>`).join('')}
      <div class="acard"><p class="kick">Audit trail</p><h3>How every rupee is checked</h3>
        <ol class="steps">${A.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <dl class="dl">${A.status.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </div>`);

  /* --- 10. budget --- */
  const B = DATA.budget;
  const bPlan = B.reduce((a, b) => a + b.planned, 0);
  const bMax = Math.max(...B.map((b) => b.planned), 1);
  const budget = sec('budget', 'Budget', B.length ? `Planned spending ${lakh(bPlan)}. Money in against money out.` : '',
    B.length ? `<div class="rows">${B.map((b) => `<div class="row"><div class="t">${esc(b.head)}</div><div class="v num">${lakh(b.planned)}</div>
      ${bar(b.spent, b.spent, bMax)}<div class="s">${lakh(b.spent)} spent${b.note ? ' · ' + esc(b.note) : ''}</div></div>`).join('')}</div>`
      : '<p class="empty">The budget will show here after the Organising Committee fixes it.</p>');

  const note = `<aside class="foot-note">🌸 Something wrong, or new news? Write it in the WhatsApp group <b>“Sponsors &amp; Advertisement”</b>. It is added at the next update (7:30–8 AM or 3–4 PM).
      Want to give? <a class="lnk" href="/sponsor">Fill the sponsorship form</a>.</aside>`;

  root.innerHTML = `${mast}<div class="app">${hero + streams + team + promises + thanks + sectorHtml + wait + find + accounts + budget}</div>${note}
    <dialog class="modal" id="coModal" aria-labelledby="coTitle"><div class="mbox" id="coBox"></div></dialog>`;

  requestAnimationFrame(() => {
    const ring = root.querySelector<SVGCircleElement>('#ring');
    if (ring) ring.style.strokeDashoffset = String(circ * (1 - Math.min(1, daysLeft / span)));
  });

  /* --- lists --- */
  const list = (cs: Company[], showWho = true) => cs.length
    ? clip(cs.map((c) => `<div class="row"><div class="t">${coLink(c)}${showWho ? `<small>${personLink(c.l)}</small>` : ''}</div>
        <div class="v num">${c.p ? lakh(c.p) : chip(c.st)}</div>
        <div class="s">${c.p ? chip(c.st) + ' ' : ''}${esc(c.t)}${c.g === 'Stall' ? ' · stall' : ''}${c.lc ? ` · last contact ${nice(c.lc)}` : ''}${c.g53 ? ` · gave ${lakh(c.g53)} last year` : ''}</div></div>`), 8)
    : '<p class="empty">Nothing here yet.</p>';

  const $ = <T extends Element>(sel: string) => root.querySelector(sel) as T;
  const pickP = $<HTMLSelectElement>('#pickP');
  const outP = $<HTMLElement>('#outP');
  const showPerson = (v: string) => {
    pickP.value = v;
    const cs = C.filter((c) => (v === '__none' ? !c.l : c.l === v)).sort(order);
    outP.innerHTML = v ? `<div class="card"><h3>${esc(v === '__none' ? 'No contact person yet' : v)}</h3>${list(cs, false)}</div>` : '';
    grow(outP);
  };
  pickP.addEventListener('change', () => showPerson(pickP.value));

  const pickS = $<HTMLSelectElement>('#pickS');
  const outS = $<HTMLElement>('#outS');
  const showSector = (s: string) => {
    pickS.value = s;
    const cs = C.filter((c) => c.s === s).sort(order);
    outS.innerHTML = s ? `<div class="card"><h3>${esc(s)}</h3>${list(cs)}</div>` : '';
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
        <div class="v">${d >= 0 ? `<span class="chip ${d >= 14 ? 'age2' : d >= 7 ? 'age1' : ''}">${d === 0 ? 'today' : d === 1 ? '1 day' : d + ' days'}</span>` : chip(c.st)}</div>
        <div class="s">${esc(c.st)} · ${sectorLink(c.s)}${c.lc ? ` · last contact ${nice(c.lc)}` : ''}${c.g53 ? ` · gave ${lakh(c.g53)} last year` : ''}</div></div>`), 10)
      : '<p class="empty">None in this list. 🌸</p>';
  };
  root.querySelectorAll<HTMLButtonElement>('#waiting .tab').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f || 'all';
    root.querySelectorAll('#waiting .tab').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    drawWait();
  }));
  drawWait();

  /* --- company pop-up --- */
  const modal = $<HTMLDialogElement>('#coModal');
  const box = $<HTMLElement>('#coBox');
  const openCo = (id: string) => {
    const c = byId.get(id);
    if (!c) return;
    const d = daysAgo(c.lc);
    const rows: [string, string][] = [
      ['Sector', `${c.s}${c.t && c.t !== c.s ? ' · ' + c.t : ''}`],
      ['They give', c.g + (c.k ? ` (${c.k} stall${c.k > 1 ? 's' : ''})` : '')],
      ['Promised', c.p ? inr(c.p) : '—'],
      ['Received', c.r ? inr(c.r) : '—'],
      ['Last contact', c.lc ? `${nice(c.lc)} (${d === 0 ? 'today' : d + (d === 1 ? ' day' : ' days') + ' ago'})` : '—'],
      ['Gave last year', c.g53 ? inr(c.g53) : '—'],
    ];
    if (c.pm || c.pr) rows.push(['Payment', c.pr || c.pm]);
    if (c.pc) rows.push(['In bank', c.pc]);
    if (c.rc) rows.push(['Receipt', c.rc]);
    box.innerHTML = `<button type="button" class="x" data-close aria-label="Close">×</button>
      <p class="kick">${esc(c.s)} · ${esc(c.id)}</p><h3 id="coTitle">${esc(c.n)}</h3>${chip(c.st)}
      ${c.p ? bar(c.r, c.p, c.p) : ''}
      <dl class="dl"><dt>Our contact</dt><dd>${personLink(c.l, c.l || '')}</dd>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <div class="mfoot">${sectorLink(c.s)} <span class="muted">·</span> <a class="lnk" href="/sponsor">Sponsorship form</a></div>`;
    grow(box);
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  };
  const closeCo = () => { if (modal.open) modal.close(); };
  modal.addEventListener('click', (e) => { if (e.target === modal) closeCo(); });
  $<HTMLSelectElement>('#pickC').addEventListener('change', (e) => { const v = (e.target as HTMLSelectElement).value; if (v) openCo(v); });

  /* --- one click handler for every link on the page --- */
  const act = (t: HTMLElement) => {
    const el = t.closest<HTMLElement>('[data-co],[data-person],[data-sector],[data-go],[data-more],[data-close]');
    if (!el || !root.contains(el)) return false;
    const { co, person, sector, go: target, more } = el.dataset;
    if (el.hasAttribute('data-close')) { closeCo(); return true; }
    if (more) {
      const wrap = el.parentElement as HTMLElement;
      const open = wrap.classList.toggle('open');
      el.textContent = open ? 'Show less' : `Show all ${more}`;
      grow(wrap);
      return true;
    }
    if (co) { openCo(co); return true; }
    if (person) { closeCo(); showPerson(person); scrollToEl(outP); return true; }
    if (sector) { closeCo(); showSector(sector); scrollToEl(outS); return true; }
    if (target) { const s = target === 'top' ? root : root.querySelector('#' + target); if (s) scrollToEl(s); return true; }
    return false;
  };
  root.addEventListener('click', (e) => { if (act(e.target as HTMLElement)) e.preventDefault(); });
  root.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute('role') === 'button' && act(t)) e.preventDefault();
  });

  /* reveal + grow bars when sections come into view */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); grow(e.target); io?.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  root.querySelectorAll('.rv').forEach((el) => (io ? io.observe(el) : (el.classList.add('in'), grow(el))));
}
