import {
  APPEAL, CATEGORIES, CHAIR, DEADLINE, DEADLINE_ISO, ENDPOINT, FLYER_JPG, FLYER_PDF, HELP_PHONE, LETTER, MAX_MB,
  SEQUENCE, SEQUENCE_NOTE, SESSION, SPEAKERS, SUBJECT, SUBMIT_EMAIL, THEME, THEME_LEAD, TOPICS, WELCOME,
} from './abstracts-data';

/* bengalvets.org/abstracts — Scientific Sub-committee: Call for Abstracts + online submission.
   Plain DOM inside the site's header + footer (added later by abstracts-shell). English page. */

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const sup = (s: string) => esc(s).replace(/(\d)(st|nd|rd|th)\b/g, '$1<sup>$2</sup>');
const MB = 1024 * 1024;

const I = {
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h8v2H8z"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14v-2H5zm7-3 6-6-1.4-1.4-3.6 3.6V4h-2v9.2L7.4 9.6 6 11z"/></svg>',
  img: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5z"/></svg>',
  send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 23 12 2 3v7l15 2-15 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
};

const daysLeft = () => Math.ceil((new Date(DEADLINE_ISO).getTime() - Date.now()) / 86400000);
const closed = () => Date.now() > new Date(DEADLINE_ISO).getTime();

function speakersHtml() {
  if (!SPEAKERS.length) {
    return `<div class="tba"><span class="tbi">${I.mic}</span><div><b>Invited speakers: to be announced</b>
      <p>Two eminent speakers will speak on the theme at the Scientific Session. Their names will be shown here as soon as they confirm.</p></div></div>`;
  }
  return `<p class="spk-k">Speakers of the Scientific Session</p><p class="spk-when">${esc(SESSION)}</p><ul class="spk">${SPEAKERS.map((s) => `<li><span class="tbi">${I.mic}</span><div><b>${esc(s.name)}</b><small>${esc(s.role)}</small>${s.topic ? `<em>${esc(s.topic)}</em>` : ''}</div></li>`).join('')}</ul>`;
}

function formHtml() {
  if (closed()) {
    return `<div class="closed"><b>The last date (${sup(DEADLINE)}) has passed.</b> For any question, please call ${esc(HELP_PHONE)}.</div>`;
  }
  const opt = (a: string[]) => a.map((x) => `<option>${esc(x)}</option>`).join('');
  return `
  <form id="af" novalidate>
    <div class="fg">
      <div class="fl"><label for="a_name">Your full name <span class="req">*</span></label>
        <input id="a_name" maxlength="80" autocomplete="name" placeholder="Dr. …"><small>The person sending this form (usually the corresponding author).</small></div>
      <div class="fl"><label for="a_email">E-mail <span class="req">*</span></label>
        <input id="a_email" type="email" maxlength="100" autocomplete="email" placeholder="name@example.com"><small>A copy and the reference number will come here.</small></div>
      <div class="fl"><label for="a_mobile">Mobile / WhatsApp <span class="req">*</span></label>
        <input id="a_mobile" type="tel" inputmode="tel" maxlength="16" autocomplete="tel" placeholder="10-digit mobile"></div>
      <div class="fl"><label for="a_cat">You are <span class="req">*</span></label>
        <select id="a_cat"><option value="">Choose…</option>${opt(CATEGORIES)}</select></div>
      <div class="fl wide"><label for="a_aff">Designation and institution <span class="req">*</span></label>
        <input id="a_aff" maxlength="200" placeholder="e.g. Assistant Professor, Dept. of …, WBUAFS"></div>
      <div class="fl wide"><label for="a_title">Title of the abstract <span class="req">*</span></label>
        <input id="a_title" maxlength="250" placeholder="As in your Word file"></div>
      <div class="fl wide"><label for="a_authors">All authors <span class="req">*</span></label>
        <textarea id="a_authors" rows="2" maxlength="600" placeholder="Full names, in order. Put * after the corresponding author."></textarea></div>
      <div class="fl"><label for="a_topic">Main area <span class="req">*</span></label>
        <select id="a_topic"><option value="">Choose…</option>${opt(TOPICS)}</select></div>
      <div class="fl"><label for="a_kw">Keywords <span class="opt">(as in the file)</span></label>
        <input id="a_kw" maxlength="200" placeholder="4 to 6, separated by commas"></div>
      <div class="fl wide">
        <span class="lab">Your abstract as an MS Word file (.doc or .docx) <span class="req">*</span></span>
        <label class="drop" id="a_drop" for="a_file" tabindex="0">
          <span class="di">${I.doc}</span>
          <span class="dt"><b id="a_fname">Tap to choose the Word file</b><small id="a_fhint">.doc or .docx · up to ${MAX_MB} MB · Times New Roman, 12-point, 1.5 line spacing</small></span>
        </label>
        <input id="a_file" type="file" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>
      </div>
      <div class="fl wide"><label for="a_msg">Message to the Scientific Sub-committee <span class="opt">(optional)</span></label>
        <textarea id="a_msg" rows="2" maxlength="800"></textarea></div>
      <div class="hp" aria-hidden="true"><label for="a_site">Leave empty</label><input id="a_site" tabindex="-1" autocomplete="off"></div>
    </div>
    <label class="agree"><input type="checkbox" id="a_ok"><span>This is original work. All the authors agree to send it for publication in the Official Reunion Souvenir.</span></label>
    <p class="err" id="a_err" role="alert"></p>
    <button class="btn pri big" type="submit" id="a_btn">${I.send}<span>Submit abstract</span></button>
    ${ENDPOINT ? '' : '<p class="pv">Preview: this form is not switched on yet. Nothing will be sent.</p>'}
  </form>`;
}

function html() {
  const d = daysLeft();
  const left = closed() ? 'Closed' : d <= 1 ? 'Last day today' : `${d} days left`;
  return `
  <section class="hero rv">
    <p class="kick">Scientific Sub-committee · 54th Reunion of Bengal Vets</p>
    <h1>Call for <span>Abstracts</span></h1>
    <p class="lede">Publication in the Official Souvenir – 54<sup>th</sup> Reunion of Bengal Vets (10<sup>th</sup> January 2027)</p>
    <div class="facts"><span class="hot">Last date: ${sup(DEADLINE)}</span><span>${esc(left)}</span><span>MS Word · up to 500 words</span></div>
    <div class="acts hero-acts">
      <a class="btn pri big" href="#submit">${I.send}<span>Submit your abstract</span></a>
      <a class="btn big" href="${FLYER_PDF}" download>${I.down}<span>Flyer (PDF)</span></a>
      <a class="btn big ghost" href="${FLYER_JPG}" download>${I.img}<span>Flyer image</span></a>
    </div>
  </section>

  <div class="two">
    <section class="sec c-1 rv letter">
      <p class="dear">Dear Esteemed Colleagues and Members of the Veterinary Fraternity,</p>
      ${LETTER.map((p) => `<p>${esc(p).replace('54th Reunion of Bengal Vets', '<b>54th Reunion of Bengal Vets</b>').replace('10th January 2027', '<b>10th January 2027</b>')}</p>`).join('')}
      <blockquote class="theme"><span>${esc(THEME_LEAD)}</span><q>${esc(THEME).replace(': ', ':<br><em>')}</em></q></blockquote>
      <p>${esc(WELCOME)}</p>
    </section>
    <a class="flyer rv" href="${FLYER_PDF}" target="_blank" rel="noopener" aria-label="Open the flyer (PDF)">
      <img src="/abstracts/flyer-sm.webp" width="420" height="594" alt="Call for Abstracts flyer, 54th Reunion of Bengal Vets" loading="lazy" decoding="async">
      <span>Open the flyer</span>
    </a>
  </div>

  <section class="sec c-2 rv" id="guidelines">
    <p class="num">01</p>
    <h2>Abstract Format &amp; Submission Guidelines</h2>
    <p class="sub"><i>${esc(SEQUENCE_NOTE)}</i></p>
    <ol class="seq">${SEQUENCE.map(([k, v], i) => `<li><i>${i + 1}</i><div><b>${esc(k)}</b><span>${esc(v)}</span></div></li>`).join('')}</ol>
    <h3 class="h3">Additional Instructions</h3>
    <ul class="addl">
      <li><b>Document Formatting:</b> Submit as an editable MS Word file (.doc or .docx), formatted in Times New Roman, 12-point font, with 1.5 line spacing.</li>
      <li><b>Submission Mode:</b> Send the abstract via email to <a href="mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}">${SUBMIT_EMAIL}</a> with the subject line: <b>${esc(SUBJECT)}</b> or through the link provided in the website (<a href="#submit">the form below</a>).</li>
      <li><b>Submission Deadline:</b> <span class="red">${sup(DEADLINE)}</span></li>
      <li><b>Editorial Review:</b> All submissions will undergo peer screening by the Scientific Sub-committee prior to publication.</li>
    </ul>
  </section>

  <section class="sec c-3 rv" id="speakers">
    <p class="num">02</p>
    <h2>Scientific Session</h2>
    <p class="sub">Theme: <b>${esc(THEME)}</b></p>
    ${speakersHtml()}
  </section>

  <section class="sec c-4 rv" id="submit">
    <p class="num">03</p>
    <h2>Submit your abstract online</h2>
    <p class="sub">Fill this form and attach the Word file. It goes straight to the Scientific Sub-committee (${SUBMIT_EMAIL}). You will get a reference number and an e-mail copy.</p>
    <div id="formbox">${formHtml()}</div>
  </section>

  <p class="appeal rv">${esc(APPEAL)}</p>

  <section class="sec c-5 rv sign">
    <div class="who"><small>With warm regards,</small><b>${esc(CHAIR.name)}</b><span>${esc(CHAIR.role)}<br>${esc(CHAIR.org)}</span></div>
    <div class="help"><small>For any clarification related to abstract submission contact:</small>
      <a class="ph" href="tel:+91${HELP_PHONE}">${I.phone}<span>${HELP_PHONE}</span></a>
      <div class="acts">
        <a class="btn" href="https://wa.me/91${HELP_PHONE}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a>
        <a class="btn" href="mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}">${I.mail}<span>E-mail</span></a>
      </div>
    </div>
  </section>`;
}

/* ---------- form ---------- */
const mobileOk = (v: string) => {
  let d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('+91')) d = d.slice(3); else if (d.startsWith('91') && d.length === 12) d = d.slice(2); else if (d.startsWith('0') && d.length === 11) d = d.slice(1);
  if (/^[6-9]\d{9}$/.test(d)) return d;
  return /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, '')) ? v.replace(/[\s-]/g, '') : '';
};
const isWord = (f: File) => /\.(docx?|DOCX?)$/.test(f.name);
const wordType = (f: File) => f.type || (/\.docx$/i.test(f.name) ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/msword');
const toB64 = (f: File) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(new Error('The file could not be read')); r.readAsDataURL(f); });

function wireForm() {
  const form = document.getElementById('af') as HTMLFormElement | null;
  if (!form) return;
  const file = $<HTMLInputElement>('a_file'), drop = $('a_drop'), err = $('a_err');
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  const setFile = () => {
    const f = file.files?.[0];
    drop.classList.remove('bad', 'has');
    if (!f) { $('a_fname').textContent = 'Tap to choose the Word file'; return; }
    if (!isWord(f)) { file.value = ''; drop.classList.add('bad'); $('a_fname').textContent = 'Please choose a Word file (.doc or .docx).'; return; }
    if (f.size > MAX_MB * MB) { file.value = ''; drop.classList.add('bad'); $('a_fname').textContent = `This file is over ${MAX_MB} MB. Please make it smaller.`; return; }
    drop.classList.add('has'); $('a_fname').textContent = f.name; $('a_fhint').textContent = (f.size / 1024).toFixed(0) + ' KB · tap to change';
  };
  file.addEventListener('change', setFile);
  ['dragover', 'dragenter'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); const dt = (e as DragEvent).dataTransfer; if (dt?.files?.length) { file.files = dt.files; setFile(); } });

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    const v = (id: string) => ($<HTMLInputElement>(id).value || '').trim();
    const bad: string[] = [];
    const need = (id: string, ok: boolean, label: string) => { $(id).classList.toggle('bad', !ok); if (!ok) bad.push(label); };
    need('a_name', v('a_name').length >= 3, 'your name');
    need('a_email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('a_email')), 'a correct e-mail');
    const mob = mobileOk(v('a_mobile'));
    need('a_mobile', !!mob, 'a correct mobile number');
    need('a_cat', !!v('a_cat'), 'who you are');
    need('a_aff', v('a_aff').length >= 3, 'designation and institution');
    need('a_title', v('a_title').length >= 5, 'the title');
    need('a_authors', v('a_authors').length >= 3, 'all authors');
    need('a_topic', !!v('a_topic'), 'the main area');
    const f = file.files?.[0];
    drop.classList.toggle('bad', !f); if (!f) bad.push('the Word file');
    const ok = $<HTMLInputElement>('a_ok').checked;
    $('a_ok').closest('.agree')!.classList.toggle('bad', !ok); if (!ok) bad.push('the tick box');
    if (bad.length) { err.textContent = 'Please fill: ' + bad.join(', ') + '.'; form.querySelector('.bad')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (v('a_site')) return; /* bots fill the hidden box */

    const btn = $<HTMLButtonElement>('a_btn'); btn.disabled = true; btn.querySelector('span')!.textContent = 'Sending… please wait';
    try {
      const data = {
        action: 'abstract', name: v('a_name'), email: v('a_email'), mobile: mob, category: v('a_cat'), affiliation: v('a_aff'),
        title: v('a_title'), authors: v('a_authors'), topic: v('a_topic'), keywords: v('a_kw'), message: v('a_msg'),
        file: { name: f!.name, type: wordType(f!), data: await toB64(f!) }, page: location.href.split('#')[0],
      };
      let ref = 'PREVIEW';
      if (ENDPOINT) {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || 'Server error');
        ref = j.ref;
      }
      $('formbox').innerHTML = `<div class="done"><span class="ok">${I.check}</span><h3>Thank you. Your abstract has reached us.</h3>
        <p>Your reference number</p><div class="ref">${esc(ref)}</div>
        <p>A copy is coming to <b>${esc(data.email)}</b>. The Scientific Sub-committee will write to you after the review.</p>
        <p class="small">Another abstract? <a href="/abstracts?more=1#submit">Send one more</a>.</p>
        ${ENDPOINT ? '' : '<p class="pv">Preview only: nothing was sent from this page.</p>'}</div>`;
      $('submit').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (x) {
      btn.disabled = false; btn.querySelector('span')!.textContent = 'Submit abstract';
      err.innerHTML = `Could not send (${esc((x as Error).message)}). Please try again, or e-mail the file to <a href="mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}">${SUBMIT_EMAIL}</a>.`;
    }
  });
}

/* ---------- reveal ---------- */
function reveal(root: HTMLElement) {
  const els = [...root.querySelectorAll<HTMLElement>('.rv')];
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el, i) => { el.style.transitionDelay = (i < 3 ? i * 80 : 0) + 'ms'; io.observe(el); });
}

export function mountAbstracts(root: HTMLElement) {
  root.innerHTML = html();
  wireForm();
  reveal(root);
  if (location.hash === '#submit') requestAnimationFrame(() => $('submit').scrollIntoView({ block: 'start' }));
}
