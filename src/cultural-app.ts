/* bengalvets.org/cultural — Cultural Sub-committee: downloads (Artiste Agreement).
   Plain DOM inside the site's header + footer (added later by cultural-shell).
   To change a file: replace it in public/cultural/ with the SAME name and bump V below. */

const V = '3'; // version of the agreement files (cache-buster)
const BASE = '/cultural/54th-Reunion_Artiste-Agreement_';

type Dl = { href: string; label: string; sub: string; kind: 'pdf' | 'doc'; main?: boolean; size: string };
const FILES: Dl[] = [
  { href: `${BASE}Bengali-English.pdf?v=${V}`, label: 'PDF · Bengali + English', sub: 'বাংলা ও ইংরেজি · 2 pages · print and use', kind: 'pdf', main: true, size: '0.6 MB' },
  { href: `${BASE}Bengali-English.docx?v=${V}`, label: 'Word file (editable)', sub: 'বাংলা ও ইংরেজি · fill on the computer', kind: 'doc', size: '0.8 MB' },
  { href: `${BASE}Bengali.pdf?v=${V}`, label: 'PDF · Bengali only', sub: 'শুধু বাংলা · 1 page', kind: 'pdf', size: '0.6 MB' },
  { href: `${BASE}English.pdf?v=${V}`, label: 'PDF · English only', sub: 'শুধু ইংরেজি · 1 page', kind: 'pdf', size: '0.5 MB' },
];

const STEPS: [string, string][] = [
  ['Print two copies', 'দুটি কপি প্রিন্ট করুন — use the Bengali or the English page.'],
  ['Fill the blanks', 'Artiste / troupe name, contact, type of art, timings, total amount and advance.'],
  ['Ref. No. from the office', 'Take the next Ref. No. (54th Vet. Vets Reunion/…) from the reunion office before giving it.'],
  ['Sign and share', 'The artiste signs and dates it. One copy stays with the artiste, one with the Organizing Committee.'],
];

const I = {
  pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h5v2H8z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM7.5 12h1.6l.9 4 1-4h1.4l1 4 .9-4h1.6l-1.8 6h-1.4l-1-3.8-1 3.8H9.3z"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14v-2H5zm7-3 6-6-1.4-1.4-3.6 3.6V4h-2v9.2L7.4 9.6 6 11z"/></svg>',
};

function html() {
  const card = (f: Dl) => `
    <a class="dl${f.main ? ' main' : ''}" href="${f.href}" download>
      <span class="di ${f.kind}">${f.kind === 'pdf' ? I.pdf : I.doc}</span>
      <span class="dt"><b>${f.label}</b><small>${f.sub} · ${f.size}</small></span>
      <span class="dg">${I.down}</span>
    </a>`;
  return `
  <section class="hero rv">
    <p class="kick">Cultural Sub-committee · 54th Reunion of Bengal Vets</p>
    <h1>Artiste <span>Agreement</span></h1>
    <p class="lede">শিল্পী চুক্তিপত্র — one simple page for every artiste or troupe performing on Sunday, 10<sup>th</sup> January 2027.</p>
    <div class="facts"><span class="hot">Bengali + English</span><span>PDF &amp; Word</span><span>One page each</span></div>
  </section>

  <section class="sec c-1 rv" id="download">
    <p class="num">01</p>
    <h2>Download</h2>
    <p class="sub">Pick the file you need. The PDF is ready to print; the Word file can be filled on a computer.</p>
    <div class="dls">${FILES.map(card).join('')}</div>
  </section>

  <section class="sec c-2 rv">
    <p class="num">02</p>
    <h2>Preview</h2>
    <p class="sub">Tap a page to open the full PDF.</p>
    <div class="pv2">
      <a class="flyer" href="${BASE}Bengali.pdf?v=${V}" target="_blank" rel="noopener" aria-label="Open the Bengali page (PDF)">
        <img src="/cultural/agreement-bn.webp?v=${V}" width="480" height="679" alt="Artiste Agreement, Bengali page" loading="lazy" decoding="async"><span>বাংলা</span></a>
      <a class="flyer" href="${BASE}English.pdf?v=${V}" target="_blank" rel="noopener" aria-label="Open the English page (PDF)">
        <img src="/cultural/agreement-en.webp?v=${V}" width="480" height="679" alt="Artiste Agreement, English page" loading="lazy" decoding="async"><span>English</span></a>
    </div>
  </section>

  <section class="sec c-3 rv">
    <p class="num">03</p>
    <h2>How to use</h2>
    <ol class="seq">${STEPS.map(([k, v], i) => `<li><i>${i + 1}</i><div><b>${k}</b><span>${v}</span></div></li>`).join('')}</ol>
  </section>`;
}

function reveal(root: HTMLElement) {
  const els = [...root.querySelectorAll<HTMLElement>('.rv')];
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el, i) => { el.style.transitionDelay = (i < 3 ? i * 80 : 0) + 'ms'; io.observe(el); });
}

export function mountCultural(root: HTMLElement) {
  root.innerHTML = html();
  reveal(root);
}
