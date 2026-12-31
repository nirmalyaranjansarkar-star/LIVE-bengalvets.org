import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  CalendarDays, MapPin, Mic2, Users, Camera, ImagePlus, Check, CheckCircle2, Copy, Plus, Minus, Trash2,
  Mail, Phone, MessageCircle, ShieldCheck, Sparkles, Landmark, Send, AlertCircle, Link2, Heart, Car, BadgeCheck, Crop, XCircle, Video,
} from 'lucide-react';
import { CropModal, loadSource, type CropKind, type Pic, type Src } from './photo-crop';
import { Shell, Logo, ease, tap, wa } from './shell';
import { useLang } from './i18n';
import { PayBox, UtrBox, rupees } from './upi-pay';
import { site, logos } from './content';
import { CLIP_WA_SHOW, clipWa, clipProblem, mb, sendClip, REG_ENDPOINT } from './clip-send';
import {
  CATEGORIES, type CategoryId, GUEST_FEE, DRIVER_FEE, MAX_GUESTS, MAX_CHILDREN, MAX_DRIVERS, BANK, TITLES, STUDENT_TITLES, COLLEGES,
  SECTORS, PRIVATE_PRACTICE, sectorHints, PG_DEGREES, UG_YEARS, RELATIONS, FOOD, STAY, PERFORM, PAY_MODES, COUNTRY_CODES, YEARS, OTHER, OUTSIDE_INDIA,
  STATES, STATE_NAMES, PIN_PREFIX, HIGHLIGHTS, SYMPOSIUM,
} from './register-data';
import './index.css';

/* Google Apps Script web app (Sheet + Drive + Gmail). Empty = preview mode: the form works but nothing is sent. */
/* Test copies (e.g. *.pages.dev branch previews) never send, unless opened with ?live=1. */
const ENDPOINT = REG_ENDPOINT;

/* ───────────── helpers ───────────── */
const inr = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');
const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;
const tidyName = (v: string) => {
  const t = v.replace(/\s+/g, ' ').trim();
  if (!t) return t;
  if (t === t.toLowerCase() || t === t.toUpperCase()) return t.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
  return t;
};
const digits = (v: string) => v.replace(/\D/g, '');
const cleanIndian = (v: string) => { let d = digits(v); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
const phoneOk = (code: string, v: string) => (code === '+91' ? /^[6-9]\d{9}$/.test(cleanIndian(v)) : /^\d{6,14}$/.test(digits(v)));
const phoneFull = (code: string, v: string) => code + ' ' + (code === '+91' ? cleanIndian(v) : digits(v));
const urlOk = (v: string) => /^https?:\/\/\S+\.\S+/.test(v.trim());
const store = {
  get(k: string) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { window.localStorage.setItem(k, v); } catch { /* private mode */ } },
  del(k: string) { try { window.localStorage.removeItem(k); } catch { /* private mode */ } },
};
/* Where a vet is registered. Most are with WBVC; the name or prefix is typed for any other council. */
const REG_OTHER = 'Other state veterinary council';
const REG_BODIES = ['WBVC (West Bengal Veterinary Council)', 'VCI (Veterinary Council of India)', REG_OTHER];
const regFull = (f: { category: string; regNo: string; regBody: string; regOther: string }) => {
  const no = f.regNo.trim();
  if (!(f.category === 'inservice' || f.category === 'retired') || !no) return no;
  const body = f.regBody === REG_OTHER ? (f.regOther.trim() || 'Other state council') : (f.regBody.split(' ')[0] || 'WBVC');
  return `${body}: ${no}`;
};
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* One smooth scroll for the whole page: goes through Lenis when it runs, so the two never fight. */
const smoothTo = (target: HTMLElement | number, offset = 0) => {
  const lenis = (window as any).__lenis;
  if (lenis && !reduced()) { lenis.scrollTo(target, { offset, duration: 1.1 }); return; }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y + offset, behavior: reduced() ? 'auto' : 'smooth' });
};

/* Shrink a photo in the browser before upload (CSP-safe: no blob: URLs). */
async function processImage(file: File, maxSide: number, quality = 0.86, minSide = 0): Promise<Pic> {
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) throw new Error('Please choose a photo (JPG or PNG).');
  if (file.size > 25 * 1024 * 1024) throw new Error('This file is too big (over 25 MB).');
  const src = await loadSource(file, minSide, maxSide);
  const w = src.w, h = src.h;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(src.img, 0, 0, w, h);
  const full = c.toDataURL('image/jpeg', quality);
  const tk = Math.min(1, 360 / Math.max(w, h));
  const t = document.createElement('canvas'); t.width = Math.round(w * tk); t.height = Math.round(h * tk);
  t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height);
  const base = file.name.replace(/\.[^.]+$/, '') || 'photo';
  const data = full.split(',')[1];
  return { name: base + '.jpg', type: 'image/jpeg', data, preview: t.toDataURL('image/jpeg', 0.8), w, h, size: Math.round(data.length * 0.75) };
}
async function readPdf(file: File): Promise<Pic> {
  if (file.size > 5 * 1024 * 1024) throw new Error('The PDF is over 5 MB. Please attach a smaller file or a screenshot.');
  const url: string = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });
  const data = url.split(',')[1];
  return { name: file.name, type: 'application/pdf', data, preview: '', w: 0, h: 0, size: file.size };
}

/* ───────────── form state ───────────── */
type Guest = { name: string; relation: string; food: string; phone?: string; email?: string };
type Child = { name: string; age: string; food: string };
type Driver = { name: string; phone: string; unknown?: boolean };
type Form = {
  title: string; first: string; middle: string; last: string; email: string; email2: string;
  code: string; mobile: string; waSame: boolean; wacode: string; whatsapp: string;
  category: CategoryId | ''; college: string; collegeOther: string; admYear: string; passYear: string; regNo: string; regBody: string; regOther: string;
  sector: string; desig: string; posting: string; postDist: string; retYear: string;
  pgDegree: string; pgDept: string; ugYear: string;
  house: string; area: string; po: string; town: string; block: string; state: string; district: string; districtOther: string; pin: string; country: string;
  food: string; stay: string; needs: string;
  guests: Guest[]; children: Child[]; drivers: Driver[]; vehicle: string;
  mode: string; paid: string; pdate: string; utr: string; paidAlready: boolean;
  cash: boolean; cashName: string; cashMobile: string; cashEmail: string; cashDist: string;
  friends: string; message: string; ideas: string; memory: string; links: string[];
  perform: string[]; performNote: string; clip: boolean; volunteer: boolean; symposium: string; paper: boolean;
  agree: boolean; consent: boolean; refund: boolean;
};
const EMPTY: Form = {
  title: 'Dr.', first: '', middle: '', last: '', email: '', email2: '',
  code: '+91', mobile: '', waSame: true, wacode: '+91', whatsapp: '',
  category: '', college: '', collegeOther: '', admYear: '', passYear: '', regNo: '', regBody: REG_BODIES[0], regOther: '',
  sector: '', desig: '', posting: '', postDist: '', retYear: '', pgDegree: '', pgDept: '', ugYear: '',
  house: '', area: '', po: '', town: '', block: '', state: 'West Bengal', district: '', districtOther: '', pin: '', country: '',
  food: 'Non-veg', stay: STAY[0], needs: '',
  guests: [], children: [], drivers: [], vehicle: '',
  mode: '', paid: '', pdate: '', utr: '', paidAlready: false,
  cash: false, cashName: '', cashMobile: '', cashEmail: '', cashDist: '',
  friends: '', message: '', ideas: '', memory: '', links: [''],
  perform: [], performNote: '', clip: false, volunteer: false, symposium: 'Yes', paper: false,
  agree: false, consent: false, refund: false,
};
const DRAFT = 'bvr54-register-draft-v1';

type Photos = { id?: Pic; memento?: Pic; shot?: Pic; guests: (Pic | undefined)[]; children: (Pic | undefined)[]; old: Pic[] };

function validate(f: Form, p: Photos) {
  const e: Record<string, string> = {};
  const need = (k: keyof Form, msg = 'Please fill this.') => { if (!String(f[k] ?? '').trim()) e[k] = msg; };
  const name = (k: 'first' | 'middle' | 'last', req: boolean) => {
    const v = f[k].trim();
    if (!v) { if (req) e[k] = 'Please fill this.'; return; }
    if (!NAME_RE.test(v)) e[k] = 'Use English letters only (A–Z, dot, space).';
  };
  name('first', true); name('middle', false); name('last', true);
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please write a correct e-mail, like name@gmail.com';
  if (!e.email && f.email2.trim().toLowerCase() !== f.email.trim().toLowerCase()) e.email2 = 'Both e-mails must be the same.';
  if (!phoneOk(f.code, f.mobile)) e.mobile = f.code === '+91' ? 'Write a 10-digit Indian mobile number (starts with 6, 7, 8 or 9).' : 'Write the number without the country code (6–14 digits).';
  if (!f.waSame && !phoneOk(f.wacode, f.whatsapp)) e.whatsapp = f.wacode === '+91' ? 'Write a 10-digit WhatsApp number.' : 'Write the WhatsApp number (6–14 digits).';
  if (!f.category) e.category = 'Please choose your category.';
  if (f.category === 'ug' && !STUDENT_TITLES.includes(f.title)) e.title = 'Students: please choose Mr., Ms. or Miss.';
  need('college', 'Please choose your college.');
  if (f.college === 'Other college') need('collegeOther', 'Please write the college name.');
  if (f.category === 'ug') need('admYear', 'Please choose the year.');
  if (f.category === 'inservice' || f.category === 'retired') {
    need('passYear', 'Please choose the year.');
  }
  if (f.category === 'inservice') { need('sector', 'Please choose.'); if (f.sector !== PRIVATE_PRACTICE) need('desig'); need('posting'); }
  if (f.category === 'retired') { need('desig'); need('retYear', 'Please choose the year.'); }
  if (f.category === 'pg') { need('regNo', 'Please write your university registration / roll number.'); need('pgDegree', 'Please choose.'); need('pgDept'); }
  if (f.category === 'ug') { need('regNo', 'Please write your university registration / roll number.'); need('ugYear', 'Please choose.'); }
  need('area'); need('town'); need('state', 'Please choose.');
  if (f.state === OUTSIDE_INDIA) { need('country'); need('pin', 'Please write the postal code.'); }
  else {
    need('district', 'Please choose.');
    if (f.district === OTHER) need('districtOther', 'Please write the district.');
    if (!/^[1-9]\d{5}$/.test(f.pin.trim())) e.pin = 'PIN code has 6 digits.';
  }
  if (!p.id) e.idPhoto = 'Please add your photo for the ID card.';
  if (!p.memento) e.memento = 'Please add your photo for the memento.';
  f.guests.forEach((g, i) => {
    if (!g.name.trim()) e['g' + i] = 'Please write the name.'; else if (!NAME_RE.test(g.name.trim())) e['g' + i] = 'English letters only.';
    if (!p.guests[i]) e['gp' + i] = 'A photo is needed for the guest ID card.';
    if ((g.phone || '').trim() && !phoneOk('+91', g.phone || '')) e['gm' + i] = '10-digit mobile.';
    if ((g.email || '').trim() && !EMAIL_RE.test((g.email || '').trim())) e['ge' + i] = 'Check the e-mail.';
  });
  f.children.forEach((c, i) => { if (!c.name.trim()) e['c' + i] = 'Please write the name.'; if (!c.age) e['ca' + i] = 'Age?'; });
  f.drivers.forEach((d, i) => { if (!d.unknown && !d.name.trim()) e['d' + i] = 'Please write the name.'; if (d.phone.trim() && !phoneOk('+91', d.phone)) e['dp' + i] = '10-digit mobile.'; });
  /* 10.12.2026: normal way = one-tap UPI after Submit (nothing to fill). Only people who paid BEFORE give the proof. */
  if (f.paidAlready) {
    need('mode', 'Please choose.');
    const tot = totalOf(f);
    if (!(+f.paid > 0)) e.paid = 'Write the amount you paid.';
    else if (+f.paid < tot) e.paid = `You paid less than the total (${inr(tot)}). Please pay the rest and write the full amount.`;
    need('pdate', 'Please choose the date.');
    if (!/^[A-Za-z0-9]{6,30}$/.test(f.utr.trim())) e.utr = 'Write the transaction ID / UTR (6–30 letters or numbers, no spaces).';
  }
  /* 15.12.2026 NRS: cash given to a person (bank transfers failing). Name, mobile and e-mail of that person are needed. */
  if (f.cash) {
    if (!f.cashName.trim()) e.cashName = 'Write the name of the person you gave the cash to.';
    else if (!NAME_RE.test(f.cashName.trim())) e.cashName = 'Use English letters only (A–Z, dot, space).';
    if (!phoneOk('+91', f.cashMobile)) e.cashMobile = 'Write a 10-digit mobile number.';
    if (!EMAIL_RE.test(f.cashEmail.trim())) e.cashEmail = 'Write a correct e-mail, like name@gmail.com';
    else if (f.cashEmail.trim().toLowerCase() === f.email.trim().toLowerCase()) e.cashEmail = 'This must be the e-mail of the person who took the cash, not yours.';
  }
  f.links.forEach((l, i) => { if (l.trim() && !urlOk(l)) e['l' + i] = 'This link should start with https://'; });
  if (!f.agree) e.agree = 'Please tick this.';
  if (!f.consent) e.consent = 'Please tick this.';
  if (!f.refund) e.refund = 'Please tick this.';
  return e;
}
const feeOf = (f: Form) => CATEGORIES.find((c) => c.id === f.category)?.fee ?? 0;
const totalOf = (f: Form) => feeOf(f) + f.guests.length * GUEST_FEE + f.drivers.length * DRIVER_FEE;

/* which step each error belongs to (for the checklist and "jump to first error") */
const STEP_KEYS: [string, RegExp][] = [
  ['s1', /^(title|first|middle|last|email|email2|mobile|whatsapp)$/],
  ['s2', /^(category|college|collegeOther|admYear|passYear|regNo|regBody|regOther|sector|desig|posting|retYear|pgDegree|pgDept|ugYear)$/],
  ['s3', /^(area|town|state|district|districtOther|pin|country)$/],
  ['s4', /^(idPhoto|memento)$/],
  ['s5', /^(g|gp|gm|ge|c|ca|d|dp)\d+$/],
  ['s6', /^(mode|paid|pdate|utr|shot|cashName|cashMobile|cashEmail)$/],
  ['s7', /^l\d+$/],
  ['s8', /^(agree|consent|refund)$/],
];
const STEP_NAMES: Record<string, string> = { s1: 'Your name & contact', s2: 'Category & details', s3: 'Postal address', s4: 'Your two photos', s5: 'Who is coming', s6: 'Payment', s7: 'Memories (optional)', s8: 'Confirm' };

/* ───────────── small UI parts ───────────── */
const inputCls = (bad?: boolean) =>
  `mt-1.5 w-full rounded-2xl border bg-white/80 px-4 py-3 text-[16px] text-ink shadow-[inset_0_1px_2px_rgba(43,32,25,.06)] outline-none transition placeholder:text-ink-mute/60 focus:border-marigold-500 focus:bg-white focus:ring-4 focus:ring-marigold-300/40 ${bad ? 'border-brick-500 ring-2 ring-brick-500/15' : 'border-ink/15 hover:border-ink/30'}`;

/* req: true = red star, false/undefined = "(optional)", null = no mark at all */
function Label({ children, req, hint }: { children: ReactNode; req?: boolean | null; hint?: string }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-ink">
      <span>{children}{req ? <span className="text-brick-500"> *</span> : req === null ? null : <span className="ml-1 font-normal text-ink-mute">(optional)</span>}</span>
      {hint && <span className="text-xs font-normal text-ink-mute">{hint}</span>}
    </span>
  );
}
function Err({ msg }: { msg?: string }) {
  return (
    <AnimatePresence initial={false}>
      {msg && (
        <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease }}
          className="mt-1.5 flex items-start gap-1.5 overflow-hidden text-[13px] font-medium text-brick-600" role="alert">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />{msg}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
function Text({ id, label, req, hint, value, onChange, onBlur, err, type = 'text', placeholder, wide, max = 120, inputMode, autoComplete, area, rows = 3 }: {
  id: string; label: string; req?: boolean | null; hint?: string; value: string; onChange: (v: string) => void; onBlur?: () => void; err?: string;
  type?: string; placeholder?: string; wide?: boolean; max?: number; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; autoComplete?: string; area?: boolean; rows?: number;
}) {
  return (
    <label htmlFor={id} className={`block ${wide ? 'sm:col-span-2' : ''}`} data-field={id}>
      <Label req={req} hint={hint}>{label}</Label>
      {area ? (
        <textarea id={id} value={value} maxLength={max} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
          className={inputCls(!!err) + ' resize-y leading-relaxed'} aria-invalid={!!err} />
      ) : (
        <input id={id} type={type} value={value} maxLength={max} placeholder={placeholder} inputMode={inputMode} autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className={inputCls(!!err)} aria-invalid={!!err} />
      )}
      {area && max > 200 && <span className="mt-1 block text-right text-[11px] text-ink-mute">{value.length}/{max}</span>}
      <Err msg={err} />
    </label>
  );
}
function Pick({ id, label, req, hint, value, onChange, options, err, wide, placeholder = 'Choose…' }: {
  id: string; label: string; req?: boolean | null; hint?: string; value: string; onChange: (v: string) => void; options: readonly string[]; err?: string; wide?: boolean; placeholder?: string;
}) {
  return (
    <label htmlFor={id} className={`block ${wide ? 'sm:col-span-2' : ''}`} data-field={id}>
      <Label req={req} hint={hint}>{label}</Label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls(!!err) + ' appearance-none bg-[length:14px] bg-[right_1rem_center] bg-no-repeat pr-10'}
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2354443a' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} aria-invalid={!!err}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <Err msg={err} />
    </label>
  );
}
function Toggle({ checked, onChange, children, err, id }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; err?: string; id: string }) {
  return (
    <div data-field={id}>
      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${checked ? 'border-marigold-500 bg-marigold-200/30' : err ? 'border-brick-500 bg-white/60' : 'border-ink/10 bg-white/60 hover:border-ink/25'}`}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-marigold-300/60 ${checked ? 'border-brick-500 bg-brick-500 text-white' : 'border-ink/25 bg-white'}`}>
          {checked && <Check size={16} strokeWidth={3} />}
        </span>
        <span className="text-[15px] leading-relaxed text-ink-soft">{children}</span>
      </label>
      <Err msg={err} />
    </div>
  );
}
/* optional: a short phone video for the reunion song video: upload it here, or WhatsApp it (helpers in clip-send.ts) */
function ClipCard({ checked, onChange, name, batch, file, onFile }: { checked: boolean; onChange: (v: boolean) => void; name: string; batch: string; file: File | null; onFile: (f: File | null) => void }) {
  const pick = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const take = (fl?: File | null) => {
    if (!fl) return;
    const p = clipProblem(fl);
    setErr(p);
    if (!p) { onFile(fl); onChange(true); }
  };
  return (
    <div data-field="clip" className="overflow-hidden rounded-3xl border border-ink/10 bg-kohl-950 text-sand-50 shadow-2xl shadow-black/20">
      <div className="p-5 md:p-6">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-marigold-300"><Video size={14} /> Be in the reunion song <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] tracking-[0.18em] text-sand-200/80">optional</span></p>
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">Your face. Your voice. Your batch.</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-sand-200/80">We are making the music video of “ফিরে আয় বেলগাছিয়া” with short phone videos from Belgachia people of every batch. Your friends will see you and know you are coming.</p>
        <div className="mt-4 rounded-2xl bg-white/5 p-4 text-[15px] leading-relaxed">
          <p className="font-bn text-sand-50">“আমি ডাঃ ______, ______ ব্যাচ। ১০ই জানুয়ারি আমি আসছি। তোরা আসছিস তো?”</p>
          <p className="mt-2 text-sm text-sand-200/70">4 to 5 seconds · phone held sideways · face the light · any language</p>
        </div>
      </div>
      <div className="grid gap-3 border-t border-white/10 bg-white/[0.03] p-5 md:grid-cols-2 md:p-6">
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sand-200/60">Way 1 · upload here</p>
          <input ref={pick} type="file" accept="video/*" className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
          {file ? (
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marigold-400 text-kohl-900"><Check size={18} strokeWidth={3} /></span>
              <span className="min-w-0 flex-1 text-sm"><b className="block truncate text-sand-50">{file.name}</b><span className="text-sand-200/70">{mb(file.size)} · it goes with this form</span></span>
              <button type="button" onClick={() => { onFile(null); setErr(''); }} aria-label="Remove the video" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sand-100 transition hover:bg-white/20"><Trash2 size={14} /></button>
            </div>
          ) : (
            <motion.button type="button" {...tap} onClick={() => pick.current?.click()} className="btn-marigold mt-3 w-full justify-center"><Video size={16} /> Choose my video</motion.button>
          )}
          <p className="mt-2 text-xs text-sand-200/60">Up to 30 MB. A 5-second phone video is much less.</p>
          {err && <p role="alert" className="mt-2 text-sm text-marigold-200">{err}</p>}
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sand-200/60">Way 2 · WhatsApp</p>
          <p className="mt-3 text-[15px] text-sand-100">Send it to <b className="whitespace-nowrap text-marigold-300">{CLIP_WA_SHOW}</b> with your name and batch.</p>
          <motion.a {...tap} href={clipWa(name, batch)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-sand-50 transition hover:border-marigold-300 hover:text-marigold-200"><MessageCircle size={16} /> WhatsApp my video</motion.a>
        </div>
        <label className="flex cursor-pointer items-start gap-3 md:col-span-2">
          <input id="clip" type="checkbox" checked={checked || !!file} disabled={!!file} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
          <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-marigold-300/60 ${checked || file ? 'border-marigold-400 bg-marigold-400 text-kohl-900' : 'border-sand-200/40'}`}>
            {(checked || file) && <Check size={16} strokeWidth={3} />}
          </span>
          <span className="text-[15px] text-sand-100">{file ? 'Your video will be sent with this form.' : 'Yes, I will send my short video.'}</span>
        </label>
      </div>
    </div>
  );
}
function Chips({ options, value, onChange, multi, label }: { options: readonly string[]; value: string | string[]; onChange: (v: any) => void; multi?: boolean; label: string }) {
  const on = (o: string) => (multi ? (value as string[]).includes(o) : value === o);
  return (
    <div role={multi ? 'group' : 'radiogroup'} aria-label={label} className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => (
        <motion.button key={o} type="button" whileTap={{ scale: 0.96 }} role={multi ? undefined : 'radio'} aria-checked={multi ? undefined : on(o)} aria-pressed={multi ? on(o) : undefined}
          onClick={() => onChange(multi ? (on(o) ? (value as string[]).filter((x) => x !== o) : [...(value as string[]), o]) : o)}
          className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${on(o) ? 'border-kohl-900 bg-kohl-900 text-sand-50' : 'border-ink/15 bg-white/70 text-ink-soft hover:border-ink/40'}`}>
          {on(o) && <Check size={13} className="-ml-1 mr-1 inline" strokeWidth={3} />}{o}
        </motion.button>
      ))}
    </div>
  );
}
function Counter({ label, sub, value, onChange, max, price, icon }: { label: string; sub: string; value: number; onChange: (n: number) => void; max: number; price: string; icon: ReactNode }) {
  return (
    <div className={`flex items-center gap-4 rounded-2xl border p-4 transition ${value ? 'border-marigold-500 bg-marigold-200/25' : 'border-ink/10 bg-white/60'}`}>
      <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-kohl-900 text-marigold-300 sm:flex">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{label}</p>
        <p className="text-xs text-ink-mute">{sub} · <b className="text-brick-600">{price}</b></p>
      </div>
      <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-ink/10">
        <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => onChange(Math.max(0, value - 1))} disabled={!value} aria-label={`One less: ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-sand-100 disabled:opacity-30"><Minus size={16} /></motion.button>
        <span className="w-7 text-center font-display text-xl tabular-nums" aria-live="polite">{value}</span>
        <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`One more: ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-marigold-400 text-kohl-900 transition hover:bg-marigold-300 disabled:opacity-30"><Plus size={16} /></motion.button>
      </div>
    </div>
  );
}

function PhotoDrop({ id, label, hint, pic, onPick, onClear, onAdjust, err, busy, tall, small }: {
  id: string; label: string; hint: string; pic?: Pic; onPick: (f: File) => void; onClear: () => void; onAdjust?: () => void; err?: string; busy?: boolean; tall?: boolean; small?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div data-field={id}>
      <input ref={ref} id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ''; }} />
      <motion.button type="button" {...(small ? {} : tap)} onClick={() => ref.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) onPick(f); }}
        className={`group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition ${tall ? 'aspect-[4/5]' : small ? 'aspect-square' : 'aspect-[4/3]'} ${pic ? 'border-transparent' : over ? 'border-marigold-500 bg-marigold-200/40' : err ? 'border-brick-500 bg-white/60' : 'border-ink/20 bg-white/50 hover:border-marigold-500 hover:bg-white/80'}`}
        aria-label={pic ? `${label}: change photo` : `${label}: add photo`}>
        {pic ? (
          <>
            <img src={pic.preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-kohl-950/80 to-transparent p-3 pt-8 text-xs font-semibold text-white">Tap to change</span>
          </>
        ) : busy ? (
          <span className="flex flex-col items-center gap-2 text-sm text-ink-mute"><span className="h-6 w-6 animate-spin rounded-full border-2 border-marigold-500 border-t-transparent" />Preparing…</span>
        ) : (
          <span className="flex flex-col items-center gap-2 px-3">
            <span className={`flex items-center justify-center rounded-full bg-kohl-900 text-marigold-300 transition group-hover:scale-105 ${small ? 'h-9 w-9' : 'h-12 w-12'}`}>{small ? <Camera size={16} /> : <ImagePlus size={20} />}</span>
            {!small && <span className="font-semibold text-ink">{label}</span>}
            <span className={`text-ink-mute ${small ? 'text-[11px]' : 'text-xs'}`}>{hint}</span>
          </span>
        )}
      </motion.button>
      {pic && !small && (
        <div className="mt-2 flex items-center justify-between text-xs text-ink-mute">
          <span className="flex items-center gap-1 text-[#2f6b3a]"><CheckCircle2 size={14} /> Added ({pic.w}×{pic.h})</span>
          <span className="flex items-center gap-3">
            {onAdjust && <button type="button" onClick={onAdjust} className="flex items-center gap-1 font-semibold text-ink hover:underline"><Crop size={13} /> Crop / turn</button>}
            <button type="button" onClick={onClear} className="flex items-center gap-1 font-semibold text-brick-600 hover:underline"><Trash2 size={13} /> Remove</button>
          </span>
        </div>
      )}
      <Err msg={err} />
    </div>
  );
}

function Step({ id, n, title, lead, children, done, optional }: { id: string; n: number; title: string; lead?: ReactNode; children: ReactNode; done?: boolean; optional?: boolean }) {
  return (
    <motion.section id={id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, ease }}
      className="card scroll-mt-32 p-6 md:p-9">
      <header className="flex items-start gap-4">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold transition-colors ${done ? 'bg-[#2f6b3a] text-white' : 'bg-marigold-400 text-kohl-900'}`}>
          {done ? <Check size={20} strokeWidth={3} /> : n}
        </span>
        <div className="min-w-0 self-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}{optional && <span className="ml-2 align-middle font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink-mute">optional</span>}</h2>
          {lead && <p className="mt-1.5 hidden text-base leading-relaxed text-ink-soft md:block">{lead}</p>}
        </div>
      </header>
      {lead && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft md:hidden">{lead}</p>}
      <div className="mt-7">{children}</div>
    </motion.section>
  );
}

/* live preview of the delegate ID card */
function IdCard({ f, pic }: { f: Form; pic?: Pic }) {
  const name = [f.title, tidyName(f.first), tidyName(f.middle), tidyName(f.last)].filter(Boolean).join(' ');
  const dist = f.state === OUTSIDE_INDIA ? f.country : f.district === OTHER ? f.districtOther : f.district;
  return (
    <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-25px_rgba(43,32,25,.55)] ring-1 ring-ink/10">
      <div className="flex items-center justify-center gap-1.5 bg-kohl-900 px-3 py-2.5">
        {logos.map((l) => <Logo key={l.src} src={l.sm} srcSet={l.srcSet} sizes="24px" alt="" size="h-6 w-6" />)}
        <span className="ml-1 font-display text-[13px] font-semibold text-sand-50">54<sup className="text-[8px]">th</sup> Reunion</span>
      </div>
      <div className="px-5 pb-4 pt-4 text-center">
        <div className="mx-auto h-28 w-24 overflow-hidden rounded-xl bg-sand-100 ring-2 ring-marigold-400">
          {pic ? <img src={pic.preview} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-ink-mute/50"><Camera size={26} /></span>}
        </div>
        <p className="mt-3 font-display text-[17px] font-semibold leading-tight text-ink">{name.length > 4 ? name : 'Your name'}</p>
        <p className="mt-1 text-[11px] text-ink-mute">{[(f.category === 'ug' ? f.admYear : f.passYear) && `Batch ${f.category === 'ug' ? f.admYear : f.passYear}`, dist].filter(Boolean).join(' · ') || 'Batch · District'}</p>
      </div>
      <div className="bg-brick-500 py-2 text-center text-[11px] font-bold uppercase tracking-[0.3em] text-white">Delegate</div>
      <div className="bg-sand-50 py-1.5 text-center text-[10px] text-ink-mute">Sunday · 10 January 2027 · Belgachia</div>
    </div>
  );
}

function CopyRow({ k, v }: { k: string; v: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex flex-col items-start gap-0.5 border-b border-white/10 py-2.5 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <span className="text-sm text-sand-200/70">{k}</span>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(v).then(() => { setOk(true); setTimeout(() => setOk(false), 1400); }).catch(() => {}); }}
        className="flex min-w-0 items-center gap-2 text-left font-semibold text-sand-50 hover:text-marigold-300 sm:text-right" aria-label={`Copy ${k}`}>
        <span className="break-words">{v}</span>{ok ? <Check size={14} className="shrink-0 text-marigold-300" /> : <Copy size={14} className="shrink-0 opacity-60" />}
      </button>
    </div>
  );
}

/* ───────────── top of page ───────────── */
function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-kohl-950 text-sand-50">
      <picture>
        <source media="(max-width: 640px)" srcSet="/img/hero-1-sm.webp" />
        <img src="/img/hero-1.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-60" width={1920} height={640} fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-kohl-950/70 via-kohl-950/45 to-kohl-950" />
      <motion.div className="mx-auto max-w-7xl px-5 pb-16 pt-40 md:pb-24 md:pt-48" initial="h" animate="v" variants={{ v: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}>
        {[
          <p key="k" className="kicker !text-marigold-300">Delegate registration · 54th Reunion</p>,
          <h1 key="h" className="mt-4 max-w-4xl font-display text-5xl font-medium leading-[1.03] tracking-tight md:text-7xl">Come home to <span className="italic text-marigold-300">Belgachia</span>.</h1>,
          <p key="t" lang="bn" className="mt-4 font-bn text-xl text-sand-200 md:text-2xl">{site.tagline}</p>,
          <p key="d" className="mt-6 max-w-3xl text-base leading-relaxed text-sand-200/85 md:text-lg">
            Register for the <b className="text-sand-50">54th Reunion of Past &amp; Present Students</b> of {site.institutions}, and the <b className="text-sand-50">National Symposium</b> on “{SYMPOSIUM}”.
          </p>,
          <div key="c" className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <span className="flex items-center gap-2 rounded-full bg-marigold-400 px-4 py-2 text-kohl-900"><CalendarDays size={16} /> Sunday · 10 January 2027</span>
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20 backdrop-blur"><MapPin size={16} /> WBUAFS Main Campus, Belgachia, Kolkata</span>
          </div>,
          <div key="b" className="mt-9 flex flex-wrap gap-3">
            <motion.a {...tap} href="#form" className="btn-marigold btn-pulse !px-8 !py-4 text-base">Start registration</motion.a>
            <motion.a {...tap} href="#fees" className="btn-ghost !border-white/40 !px-7 !py-4 text-base text-sand-50 hover:bg-white/10">See the fees</motion.a>
          </div>,
        ].map((el) => <motion.div key={el.key} variants={{ h: { opacity: 0, y: 16 }, v: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } }}>{el}</motion.div>)}
      </motion.div>
    </section>
  );
}

/* a short letter + trust strip: warm, familiar, safe */
function Welcome() {
  const trust: [ReactNode, string, string][] = [
    [<BadgeCheck size={18} />, 'Official page', 'Run by the Organizing Committee of the 54th Reunion, on bengalvets.org.'],
    [<Landmark size={18} />, 'Receipt for every rupee', 'Money goes only to the reunion bank account. You get a receipt by e-mail.'],
    [<ShieldCheck size={18} />, 'Your details stay private', 'Only the committee sees them. We never sell or share them.'],
    [<Phone size={18} />, 'A real person to call', `${site.contactName}, ${site.contactRole} · +91 ${site.contactPhone}`],
  ];
  return (
    <section className="px-5 pt-16 md:pt-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-12">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
          className="card relative overflow-hidden p-8 md:col-span-7 md:p-11">
          <p className="kicker">A letter to you</p>
          <p lang="bn" className="mt-4 font-bn text-2xl leading-snug text-ink md:text-[28px]">বন্ধু, পুরোনো ক্যাম্পাস তোমার অপেক্ষায়।</p>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-ink-soft md:text-lg">
            <p>Do you remember the corridors of the old red building, the canteen tea, the hostel nights before exams, and the friends who became family?</p>
            <p>They are coming back to Belgachia on <b className="text-ink">Sunday, 10 January 2027</b>. Your batchmates, your juniors, your seniors, your teachers. One day to laugh like students again, and to show the young ones where we all began.</p>
            <p>Your seat is waiting. Bring your family too.</p>
          </div>
          <p className="mt-7 text-sm text-ink-mute">With warm regards,<br /><span className="font-semibold text-ink">Organizing Committee, 54th Reunion</span></p>
        </motion.div>
        <motion.ul initial="h" whileInView="v" viewport={{ once: true }} variants={{ v: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-5 md:grid-cols-1">
          {trust.map(([icon, t, d]) => (
            <motion.li key={t} variants={{ h: { opacity: 0, y: 16 }, v: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
              className="flex gap-4 rounded-[24px] border border-ink/10 bg-white/55 p-5 backdrop-blur-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marigold-400 text-kohl-900">{icon}</span>
              <span><span className="block font-semibold text-ink">{t}</span><span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">{d}</span></span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

function About() {
  const strip = [
    { src: '/img/reunion53-gate-sm.webp', cap: 'The gate · 53rd Reunion' },
    { src: '/img/r53-students-sm.webp', cap: 'Present students' },
    { src: '/img/bvc-heritage-1893-sm.webp', cap: 'Bengal Veterinary College, 1893' },
    { src: '/img/r53-bvc-lit-sm.webp', cap: 'The old building, lit up' },
  ];
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };
  return (
    <section className="px-5 pb-20 pt-6 md:pb-28">
      <motion.div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-12" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}>
        <motion.div variants={item} className="card p-7 md:col-span-7 md:p-10">
          <p className="kicker">What is happening</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">One day. Every batch. One campus.</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft md:text-lg">
            Since 1893, Belgachia has trained the veterinarians of Bengal. On <b className="text-ink">Sunday, 10 January 2027</b>, past and present students meet again on the old campus, with friends, families and teachers.
          </p>
          <ul className="mt-7 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-center gap-3 text-[15px] text-ink-soft"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marigold-400/25 text-brick-600"><Sparkles size={13} /></span>{h}</li>
            ))}
          </ul>
          <div className="mt-7 rounded-2xl bg-sand-100 p-5 ring-1 ring-ink/5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Mic2 size={16} className="text-brick-500" /> National Symposium</p>
            <p className="mt-1 font-display text-lg italic leading-snug text-brick-700">“{SYMPOSIUM}”</p>
          </div>
        </motion.div>

        <motion.div variants={item} id="fees" className="scroll-mt-32 overflow-hidden rounded-[28px] bg-kohl-900 p-7 text-sand-50 shadow-2xl shadow-black/30 md:col-span-5 md:p-9">
          <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">Registration fees</p>
          <ul className="mt-5 divide-y divide-white/10">
            {CATEGORIES.map((c) => (
              <li key={c.id} className="flex items-baseline justify-between gap-4 py-3"><span className="text-sand-200/85">{(c as { show?: string }).show ?? c.label}</span><span className="font-display text-2xl text-sand-50">{inr(c.fee)}</span></li>
            ))}
          </ul>
          <div className="ticket-cut my-5 opacity-60" />
          <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">Coming with you</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between gap-4"><span className="text-sand-200/85">Family member / guest, 10 years and above</span><b>{inr(GUEST_FEE)} each</b></li>
            <li className="flex justify-between gap-4"><span className="text-sand-200/85">Children below 10 years</span><b className="text-marigold-300">Free</b></li>
            <li className="flex justify-between gap-4"><span className="text-sand-200/85">Driver</span><b>{inr(DRIVER_FEE)} each</b></li>
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-sand-200/60">The form adds it all up for you. Fill the form first, then pay by IMPS, NEFT or net banking to the reunion bank account.</p>
        </motion.div>

        {strip.map((p, i) => (
          <motion.figure key={p.src} variants={item} className={`group relative overflow-hidden rounded-[24px] ${i === 0 || i === 3 ? 'md:col-span-4' : 'md:col-span-2'} aspect-[4/3] md:aspect-auto md:h-56`}>
            <img src={p.src} alt={p.cap} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-kohl-950/80 to-transparent p-4 pt-10 text-xs font-semibold text-white">{p.cap}</figcaption>
          </motion.figure>
        ))}
      </motion.div>

      <div className="mx-auto mt-16 max-w-7xl">
        <p className="kicker">How it works</p>
        <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          {[
            ['Fill', 'Fill this form with your two photos.'],
            ['Pay by bank transfer', 'Press Submit. Your exact amount and our bank account appear. Send it by IMPS, NEFT or net banking.'],
            ['Get e-mail', 'You get an e-mail at once with your registration number.'],
            ['Receipt & ID card', 'After the money is checked in the bank, the receipt and your ID card (with QR code) come by e-mail. Show the card on your phone or print it.'],
          ].map(([t, d], i) => (
            <motion.li key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease, delay: i * 0.08 }}
              className="rounded-[24px] border border-ink/10 bg-white/50 p-6">
              <span className="num-outline font-display text-5xl !text-transparent" style={{ WebkitTextStroke: '1.5px #a8402e' }}>{i + 1}</span>
              <p className="mt-2 font-display text-xl font-semibold">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── the form ───────────── */
/* The 3 things to keep ready before filling the form (shown in the language picked at the top). */
function KeepReady({ bn }: { bn: boolean }) {
  const items = bn ? [
    ['আইডি কার্ডের ছবি', 'পাসপোর্টের মতো সাধারণ ছবি, সামনে থেকে তোলা। তোমার নিজের, আর পরিবারের সদস্য বা অতিথি এলে তাঁদেরও।'],
    ['মেমেন্টোর ছবি', 'তোমার নিজের সবচেয়ে সুন্দর ছবি, হাসিমুখে হলে আরও ভালো। এই ছবি মেমেন্টোতে ছাপা হবে, সবাই দেখবে।'],
    ['নেট ব্যাংকিং বা ব্যাংকের অ্যাপ', 'টাকা দেবে একদম শেষে, IMPS, NEFT বা নেট ব্যাংকিং দিয়ে। ট্রানজ্যাকশন আইডি বা পেমেন্টের স্ক্রিনশট জমা দিতে হবে না।'],
  ] : [
    ['ID card photo', 'A plain, passport-type photo, front view. For you, and for your family members or guests if they are coming.'],
    ['Memento photo', 'Your own best photo, smiling if you can. It will be printed on your memento for everyone to see.'],
    ['Net banking or your bank app', 'You pay at the very end by IMPS, NEFT or net banking. No transaction ID or payment screenshot to send.'],
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}
      className="mt-6 rounded-[24px] bg-kohl-900 p-6 text-sand-50 shadow-2xl shadow-black/20 ring-1 ring-white/10 md:p-7" lang={bn ? 'bn' : 'en'}>
      <p className={`text-xs font-semibold uppercase tracking-[0.2em] text-marigold-300 ${bn ? 'font-bn !normal-case !tracking-normal text-sm' : ''}`}>{bn ? 'শুরু করার আগে এই ৩টি জিনিস রেডি রাখো' : 'Keep these 3 ready before you start'}</p>
      <ol className="mt-4 grid gap-4 md:grid-cols-3">
        {items.map(([h, d], i) => (
          <li key={h} className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-marigold-400 font-display text-base font-semibold text-kohl-900">{bn ? '১২৩'[i] : i + 1}</span>
            <span><b className={`block text-sand-50 ${bn ? 'font-bn' : ''}`}>{h}</b><span className={`mt-1 block text-sm leading-relaxed text-sand-200/80 ${bn ? 'font-bn' : ''}`}>{d}</span></span>
          </li>
        ))}
      </ol>
      <p className={`mt-4 border-t border-white/10 pt-3 text-sm text-sand-200/80 ${bn ? 'font-bn' : ''}`}>{bn ? 'অতিথি ও পরিবারের সদস্যদের জন্য একজনের একটাই ছবি (আইডি কার্ডের জন্য) যথেষ্ট।' : 'For guests and family members, one photo each (for their ID card) is enough.'}</p>
    </motion.div>
  );
}

function Register() {
  const bn = useLang().lang === 'bn';
  const [f, setF] = useState<Form>(() => {
    const raw = store.get(DRAFT);
    if (!raw) return EMPTY;
    try { return { ...EMPTY, ...JSON.parse(raw), agree: false, consent: false, refund: false }; } catch { return EMPTY; }
  });
  const [restored] = useState(() => !!store.get(DRAFT));
  const [photos, setPhotos] = useState<Photos>({ guests: [], children: [], old: [] });
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [photoErr, setPhotoErr] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [clipFile, setClipFile] = useState<File | null>(null);
  const [sendNote, setSendNote] = useState('');
  const [sendErr, setSendErr] = useState('');
  const [sendDup, setSendDup] = useState(false);  /* 17.12.2026: already registered -> point to /modify for family */
  const [done, setDone] = useState<null | { ref: string; email: string; total: number; name: string; amount: number; updated?: boolean; cashTo?: string; clip?: 'ok' | 'fail' }>(null);
  const paidTouched = useRef(false);
  const [bar, setBar] = useState(false);
  /* Links like /register#form open straight at the form. The page is drawn by script after the
     browser has already looked for #form, so jump there ourselves (twice, in case photos above move it). */
  useEffect(() => {
    let lastY = -1;
    const go = (smooth: boolean) => {
      const q = new URLSearchParams(location.search);
      /* ?f / ?wa (shared WhatsApp links, whose preview card drops the #form part) also open the form */
      const id = decodeURIComponent(location.hash.slice(1)) || (q.has('f') || q.has('wa') ? 'form' : '');
      if (!/^(form|fees)$/.test(id)) return;
      const el = document.getElementById(id); if (!el) return;
      const hdr = document.querySelector('header');
      const off = Math.round(Math.min(220, Math.max(80, (hdr ? hdr.getBoundingClientRect().bottom : 80) + 8)));
      if (smooth) { smoothTo(el, -off); return; }
      const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - off);
      const lenis = (window as any).__lenis;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      lastY = y;
    };
    if ('scrollRestoration' in history && (/^#(form|fees)$/.test(location.hash) || /[?&](f|wa)\b/.test(location.search))) history.scrollRestoration = 'manual';
    const t1 = window.setTimeout(() => go(false), 80);
    const t2 = window.setTimeout(() => { if (lastY < 0 || Math.abs(window.scrollY - lastY) < 8) go(false); }, 900);
    const onHash = () => go(true);
    window.addEventListener('hashchange', onHash);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('hashchange', onHash); };
  }, []);
  useEffect(() => {
    const el = document.getElementById('form');
    if (!el || !('IntersectionObserver' in window)) { setBar(true); return; }
    const io = new IntersectionObserver(([e]) => setBar(e.isIntersecting), { rootMargin: '0px 0px -40% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v }));
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors = useMemo(() => validate(f, photos), [f, photos]);
  const show = (k: string) => (tried || touched[k] ? errors[k] : undefined) || photoErr[k];
  const total = totalOf(f);
  const fee = feeOf(f);
  const stepDone = (s: string) => {
    const re = STEP_KEYS.find(([k]) => k === s)![1];
    return !Object.keys(errors).some((k) => re.test(k));
  };

  /* keep the amount paid in step with the total until the person edits it */
  useEffect(() => { if (!paidTouched.current) setF((s) => ({ ...s, paid: total ? String(total) : '' })); }, [total]);

  /* save a draft (text only, never photos) */
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => { const { agree, consent, refund, ...rest } = f; store.set(DRAFT, JSON.stringify(rest)); }, 600);
    return () => clearTimeout(t);
  }, [f, done]);

  const setCount = (key: 'guests' | 'children' | 'drivers', n: number) => {
    setF((s) => {
      const cur = s[key] as any[];
      const blank = key === 'guests' ? { name: '', relation: '', food: 'Non-veg', phone: '', email: '' } : key === 'children' ? { name: '', age: '', food: 'Non-veg' } : { name: '', phone: '' };
      const next = n > cur.length ? [...cur, ...Array.from({ length: n - cur.length }, () => ({ ...blank }))] : cur.slice(0, n);
      return { ...s, [key]: next };
    });
    if (key !== 'drivers') setPhotos((p) => ({ ...p, [key]: (p[key] as any[]).slice(0, n) }));
  };
  const setRow = (key: 'guests' | 'children' | 'drivers', i: number, k: string, v: string) =>
    setF((s) => ({ ...s, [key]: (s[key] as any[]).map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));

  /* ID, memento and guest photos open the cropper first (move, zoom, turn) */
  const srcs = useRef<Record<string, Src>>({});
  const [crop, setCrop] = useState<null | { slot: string; src: Src; kind: CropKind; max: number; q: number; put: (p: Pic) => void }>(null);
  const pickToCrop = async (slot: string, file: File, kind: CropKind, opts: { max: number; q: number; min?: number }, put: (p: Pic) => void) => {
    setBusy((b) => ({ ...b, [slot]: true })); setPhotoErr((e) => ({ ...e, [slot]: '' }));
    try { const src = await loadSource(file, opts.min); srcs.current[slot] = src; setCrop({ slot, src, kind, max: opts.max, q: opts.q, put }); }
    catch (x: any) {
      /* Backup: the phone could not open the photo for adjusting, so send it as it is (JPG/PNG up to 8 MB).
         The team fits it for the card later. Nobody has to shrink or screenshot anything. */
      const raw = /^image\/(jpeg|png)$/.test(file.type) && file.size <= 8 * 1024 * 1024 && !/too small/.test(x?.message || '');
      if (raw) {
        try {
          const url: string = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });
          put({ name: file.name, type: file.type, data: url.split(',')[1], preview: url, w: 0, h: 0, size: file.size });
          return;
        } catch { /* fall through to the message */ }
      }
      setPhotoErr((e) => ({ ...e, [slot]: x?.message || 'Could not read this photo.' }));
    }
    finally { setBusy((b) => ({ ...b, [slot]: false })); }
  };
  const reCrop = (slot: string, kind: CropKind, opts: { max: number; q: number }, put: (p: Pic) => void) => {
    const src = srcs.current[slot]; if (src) setCrop({ slot, src, kind, ...opts, put });
  };
  const ID_OPTS = { max: 1200, q: 0.9, min: 300 };
  const MEMENTO_OPTS = { max: 2400, q: 0.92, min: 600 };
  const GUEST_OPTS = { max: 1000, q: 0.88 };
  const putId = (p: Pic) => setPhotos((s) => ({ ...s, id: p }));
  const putMemento = (p: Pic) => setPhotos((s) => ({ ...s, memento: p }));

  const addShot = async (file: File) => {
    setBusy((b) => ({ ...b, shot: true })); setPhotoErr((e) => ({ ...e, shot: '' }));
    try {
      const pic = file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? await readPdf(file) : await processImage(file, 1800, 0.85);
      setPhotos((p) => ({ ...p, shot: pic }));
    } catch (x: any) { setPhotoErr((e) => ({ ...e, shot: x?.message || 'Could not read this file.' })); }
    finally { setBusy((b) => ({ ...b, shot: false })); }
  };
  const addOld = async (files: FileList) => {
    const list = Array.from(files).slice(0, Math.max(0, 6 - photos.old.length));
    if (!list.length) return;
    setBusy((b) => ({ ...b, old: true })); setPhotoErr((e) => ({ ...e, old: '' }));
    const out: Pic[] = [];
    for (const file of list) { try { out.push(await processImage(file, 2000, 0.85)); } catch (x: any) { setPhotoErr((e) => ({ ...e, old: `${file.name}: ${x?.message}` })); } }
    setPhotos((p) => ({ ...p, old: [...p.old, ...out].slice(0, 6) }));
    setBusy((b) => ({ ...b, old: false }));
  };

  const scrollToFirstError = () => {
    const first = Object.keys(errors)[0];
    if (!first) return;
    const el = document.querySelector(`[data-field="${first === 'idPhoto' ? 'idPhoto' : first}"]`) || document.getElementById(first);
    if (!el) return;
    smoothTo(el as HTMLElement, -Math.round(window.innerHeight * 0.3));
    const input = el.querySelector('input,select,textarea,button') as HTMLElement | null;
    setTimeout(() => input?.focus({ preventScroll: true }), 900);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true); setSendErr(''); setSendDup(false);
    if (Object.keys(errors).length) { scrollToFirstError(); return; }
    const ref = 'BVR54-RG-' + Date.now().toString(36).toUpperCase().slice(-6);
    const fullName = [f.title, tidyName(f.first), tidyName(f.middle), tidyName(f.last)].filter(Boolean).join(' ');
    const cat = CATEGORIES.find((c) => c.id === f.category)!;
    const data = {
      ref, submitted: new Date().toISOString(), page: location.href,
      title: f.title, first: tidyName(f.first), middle: tidyName(f.middle), last: tidyName(f.last), fullName,
      email: f.email.trim().toLowerCase(), mobile: phoneFull(f.code, f.mobile), whatsapp: f.waSame ? phoneFull(f.code, f.mobile) : phoneFull(f.wacode, f.whatsapp),
      category: cat.label, fee: cat.fee,
      college: f.college === 'Other college' ? f.collegeOther.trim() : f.college, admYear: f.category === 'ug' ? f.admYear : '', passYear: f.passYear, regNo: regFull(f),
      sector: f.sector, desig: f.desig.trim() || (f.category === 'inservice' && f.sector === PRIVATE_PRACTICE ? 'Private practitioner' : ''), posting: f.posting.trim(), postDist: f.postDist.trim(), retYear: f.retYear,
      pgDegree: f.pgDegree, pgDept: f.pgDept.trim(), ugYear: f.ugYear,
      house: f.house.trim(), area: f.area.trim(), po: f.po.trim(), town: f.town.trim(), block: f.block.trim(),
      district: f.state === OUTSIDE_INDIA ? '' : f.district === OTHER ? f.districtOther.trim() : f.district,
      state: f.state === OUTSIDE_INDIA ? '' : f.state, country: f.state === OUTSIDE_INDIA ? f.country.trim() : 'India', pin: f.pin.trim(),
      food: f.food, stay: f.stay, needs: f.needs.trim(),
      guests: f.guests.map((g, i) => ({ name: tidyName(g.name), relation: g.relation, food: g.food, phone: cleanIndian(g.phone || ''), email: (g.email || '').trim(), photo: photos.guests[i] ? { name: photos.guests[i]!.name, type: photos.guests[i]!.type, data: photos.guests[i]!.data } : null })),
      children: f.children.map((c, i) => ({ name: tidyName(c.name), age: c.age, food: c.food, photo: photos.children[i] ? { name: photos.children[i]!.name, type: photos.children[i]!.type, data: photos.children[i]!.data } : null })),
      drivers: f.drivers.map((d) => ({ name: d.unknown ? `Driver of ${fullName}` : tidyName(d.name), phone: d.phone.trim() ? phoneFull('+91', d.phone) : '' })),
      vehicle: f.vehicle.trim().toUpperCase(),
      total, ...(f.cash ? { payFlow: 'cash', mode: 'Cash', paid: total, pdate: new Date().toISOString().slice(0, 10), utr: '',
        cash: { name: [/^dr\.?\s/i.test(f.cashName.trim()) ? '' : 'Dr.', tidyName(f.cashName.replace(/^dr\.?\s*/i, ''))].filter(Boolean).join(' '),
          mobile: phoneFull('+91', f.cashMobile), email: f.cashEmail.trim().toLowerCase(), district: f.category === 'inservice' ? f.cashDist : '' } }
        : f.paidAlready ? { mode: f.mode, paid: +f.paid, pdate: f.pdate, utr: f.utr.trim().toUpperCase() } : { payFlow: 'upi' }),
      friends: f.friends.trim(), message: f.message.trim(), ideas: f.ideas.trim(), memory: f.memory.trim(), links: f.links.map((l) => l.trim()).filter(Boolean),
      perform: clipFile ? [...f.perform, 'Video invite clip (uploaded in form)'] : f.clip ? [...f.perform, 'Video invite clip (will send on WhatsApp)'] : f.perform, performNote: f.performNote.trim(), volunteer: f.volunteer, symposium: f.symposium, paper: f.paper,
      consent: true,
      idPhoto: { name: photos.id!.name, type: photos.id!.type, data: photos.id!.data },
      memento: { name: photos.memento!.name, type: photos.memento!.type, data: photos.memento!.data },
      ...(f.paidAlready && photos.shot ? { screenshot: { name: photos.shot.name, type: photos.shot.type, data: photos.shot.data } } : {}),
      oldPhotos: photos.old.map((p) => ({ name: p.name, type: p.type, data: p.data })),
    };
    const body = JSON.stringify(data);
    if (body.length > 45 * 1024 * 1024) { setSendErr('Your photos are too big together. Please remove some old photos and try again.'); return; }
    setSending(true);
    try {
      let amount = 0, gotRef = ref, updated = false;
      if (ENDPOINT) {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
        const j = await r.json();
        /* 12.12.2026: same person already registered and payment confirmed: show the plain message, not "check your internet". */
        if (!j.ok && j.code === 'registered') { setSendErr(j.error); setSendDup(true); return; }
        if (!j.ok) throw new Error(j.error || 'Server error');
        amount = Number(j.amount) || 0; gotRef = j.ref || ref; updated = !!j.updated;
      } else {
        await new Promise((ok) => setTimeout(ok, 900));
        if (!f.paidAlready && !f.cash) amount = total + 0.37;
      }
      /* The video goes in its own request after the form is saved, so a big or failed video never loses the registration. */
      let clip: 'ok' | 'fail' | undefined;
      if (clipFile) {
        setSendNote('Form saved. Now sending your video…');
        try { await sendClip(ENDPOINT, clipFile, { ref: gotRef, name: fullName, batch: data.passYear || data.admYear || '', mobile: data.mobile, email: data.email }); clip = 'ok'; }
        catch { clip = 'fail'; }
      }
      store.del(DRAFT);
      setDone({ ref: gotRef, email: data.email, total, name: fullName, amount: f.cash ? 0 : amount, updated, cashTo: f.cash ? (data as any).cash.name : '', clip });
      smoothTo(document.getElementById('form')!, -120);
    } catch (x: any) {
      setSendErr(`Could not send. Please check your internet and try again. If it still fails, e-mail ${site.registrationEmail}. (${x?.message || 'error'})`);
    } finally { setSending(false); setSendNote(''); }
  };

  const today = new Date().toISOString().slice(0, 10);
  const districts = f.state && STATES[f.state] ? [...STATES[f.state], OTHER] : [OTHER];
  const pinHint = (() => {
    const pre = PIN_PREFIX[f.state];
    if (!pre || !/^\d{6}$/.test(f.pin)) return '';
    return pre.some((p) => f.pin.startsWith(p)) ? '' : `PIN codes in ${f.state} usually start with ${pre.join(', ')}. Please check.`;
  })();
  const isVet = f.category === 'inservice' || f.category === 'retired';
  const regLabel = isVet ? 'Veterinary Council registration no.' : 'University registration / roll no.';

  if (done) return <Done d={done} preview={!ENDPOINT} bn={bn} />;

  return (
    <section id="form" className="scroll-mt-28 px-5 pb-28 pt-4 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="kicker">The form</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">Register yourself</h2>
          <p className="mt-3 text-base leading-relaxed text-ink-soft md:text-lg">{bn ? <>প্রায় ১০ মিনিট লাগবে। <span className="text-brick-500">*</span> চিহ্ন দেওয়া ঘরগুলো ভরতেই হবে।</> : <>It takes about 10 minutes. Fields with <span className="text-brick-500">*</span> are needed.</>}</p>
          <KeepReady bn={bn} />
          {restored && (
            <p className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-marigold-200/50 px-4 py-3 text-sm text-ink-soft">
              We kept what you typed last time on this device (photos must be added again).
              <button type="button" className="font-semibold text-brick-600 underline" onClick={() => { store.del(DRAFT); setF(EMPTY); }}>Start fresh</button>
            </p>
          )}
        </div>

        <form id="regform" noValidate onSubmit={submit} className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            {/* 1. name & contact */}
            <Step id="s1" n={1} title="Your name and contact" done={stepDone('s1')}
              lead={<>Write your name as you want it on the ID card and certificate. <b>All messages will come to your e-mail</b>, so please check it twice.</>}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="grid grid-cols-[110px_1fr] gap-3 sm:col-span-2">
                  <label htmlFor="title" className="block"><Label req>Title</Label>
                    <select id="title" data-field="title" value={f.title} onChange={(e) => { set('title', e.target.value); touch('title'); }} className={inputCls(!!show('title'))}>
                      {!f.title && <option value="" disabled>Choose</option>}
                      {(f.category === 'ug' ? STUDENT_TITLES : TITLES).map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <Err msg={show('title')} />
                  </label>
                  <Text id="first" label="First name" req value={f.first} onChange={(v) => set('first', v)} onBlur={() => { touch('first'); set('first', tidyName(f.first)); }} err={show('first')} autoComplete="given-name" placeholder="e.g. Sourav" />
                </div>
                <Text id="middle" label="Middle name" value={f.middle} onChange={(v) => set('middle', v)} onBlur={() => { touch('middle'); set('middle', tidyName(f.middle)); }} err={show('middle')} autoComplete="additional-name" />
                <Text id="last" label="Last name (surname)" req value={f.last} onChange={(v) => set('last', v)} onBlur={() => { touch('last'); set('last', tidyName(f.last)); }} err={show('last')} autoComplete="family-name" placeholder="e.g. Chandra" />
                <Text id="email" label="E-mail" req type="email" value={f.email} onChange={(v) => set('email', v.trim())} onBlur={() => touch('email')} err={show('email')} autoComplete="email" inputMode="email" placeholder="name@gmail.com"
                  hint="all messages come here" />
                <Text id="email2" label="E-mail again" req type="email" value={f.email2} onChange={(v) => set('email2', v.trim())} onBlur={() => touch('email2')} err={show('email2')} autoComplete="off" inputMode="email" placeholder="type it once more" />
                <div data-field="mobile">
                  <Label req>Mobile number</Label>
                  <div className="flex gap-2">
                    <select aria-label="Country code" value={f.code} onChange={(e) => set('code', e.target.value)} className={inputCls() + ' !w-[104px] shrink-0 px-3'}>
                      {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.code} {c.name.split(' ')[0]}</option>)}
                    </select>
                    <input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} value={f.mobile} placeholder="98300 12345"
                      onChange={(e) => set('mobile', e.target.value.replace(/[^\d +-]/g, ''))} onBlur={() => touch('mobile')} className={inputCls(!!show('mobile'))} aria-invalid={!!show('mobile')} />
                  </div>
                  <Err msg={show('mobile')} />
                </div>
                <div data-field="whatsapp">
                  <Label req>WhatsApp number</Label>
                  {f.waSame ? (
                    <div className={inputCls() + ' flex items-center justify-between !bg-sand-100/70 text-ink-soft'}>
                      <span className="truncate">{phoneOk(f.code, f.mobile) ? phoneFull(f.code, f.mobile) : 'Same as mobile'}</span>
                      <button type="button" className="shrink-0 text-sm font-semibold text-brick-600" onClick={() => set('waSame', false)}>Different?</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select aria-label="WhatsApp country code" value={f.wacode} onChange={(e) => set('wacode', e.target.value)} className={inputCls() + ' !w-[104px] shrink-0 px-3'}>
                        {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.code} {c.name.split(' ')[0]}</option>)}
                      </select>
                      <input id="whatsapp" type="tel" inputMode="numeric" maxLength={16} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/[^\d +-]/g, ''))}
                        onBlur={() => touch('whatsapp')} className={inputCls(!!show('whatsapp'))} aria-invalid={!!show('whatsapp')} />
                    </div>
                  )}
                  {!f.waSame && <button type="button" className="mt-1.5 text-xs font-semibold text-brick-600" onClick={() => set('waSame', true)}>Same as mobile</button>}
                  <Err msg={show('whatsapp')} />
                </div>
              </div>
            </Step>

            {/* 2. category */}
            <Step id="s2" n={2} title="Your category and details" done={stepDone('s2')} lead="Your fee depends on your category. Tell us your batch, so we can seat you with your friends.">
              <div data-field="category" role="radiogroup" aria-label="Delegate category" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORIES.map((c) => {
                  const on = f.category === c.id;
                  return (
                    <motion.button key={c.id} type="button" role="radio" aria-checked={on} {...tap} onClick={() => { set('category', c.id); touch('category'); if (c.id === 'ug' && !STUDENT_TITLES.includes(f.title)) { set('title', ''); touch('title'); } else if (c.id !== 'ug' && !TITLES.includes(f.title)) set('title', 'Dr.'); }}
                      className={`relative overflow-hidden rounded-2xl border-2 p-5 text-left transition-colors ${on ? 'border-kohl-900 bg-kohl-900 text-sand-50' : show('category') ? 'border-brick-500 bg-white/60' : 'border-ink/10 bg-white/60 hover:border-ink/30'}`}>
                      {on && <motion.span layoutId="cat-glow" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-marigold-400/30 blur-2xl" transition={{ duration: 0.5, ease }} />}
                      <span className="relative flex items-start justify-between gap-3">
                        <span>
                          <span className="block font-semibold">{(c as { show?: string }).show ?? c.label}</span>
                          <span className={`mt-0.5 block text-xs ${on ? 'text-sand-200/70' : 'text-ink-mute'}`}>{c.note}</span>
                        </span>
                        <span className={`font-display text-2xl ${on ? 'text-marigold-300' : 'text-brick-600'}`}>{inr(c.fee)}</span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
              <Err msg={show('category')} />

              <AnimatePresence mode="wait" initial={false}>
                {f.category && (
                  <motion.div key={f.category} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease }}
                    className="mt-7 grid grid-cols-1 gap-5 border-t border-ink/10 pt-7 sm:grid-cols-2">
                    <Pick id="college" label={f.category === 'ug' || f.category === 'pg' ? 'Your college' : 'B.V.Sc. from'} req value={f.college} onChange={(v) => set('college', v)} options={COLLEGES} err={show('college')} wide />
                    {f.college === 'Other college' && <Text id="collegeOther" label="College name" req value={f.collegeOther} onChange={(v) => set('collegeOther', v)} onBlur={() => touch('collegeOther')} err={show('collegeOther')} wide />}
                    {f.category === 'ug' && <Pick id="admYear" label="Year of admission (batch)" req value={f.admYear} onChange={(v) => set('admYear', v)} options={YEARS} err={show('admYear')} />}
                    {isVet || f.category === 'pg'
                      ? <Pick id="passYear" label="Year of passing B.V.Sc." req={isVet} value={f.passYear} onChange={(v) => set('passYear', v)} options={YEARS} err={show('passYear')} />
                      : <Pick id="ugYear" label="Now studying in" req value={f.ugYear} onChange={(v) => set('ugYear', v)} options={UG_YEARS} err={show('ugYear')} />}
                    {isVet && <Pick id="regBody" label="Registered with (Veterinary Council)" req={null} value={f.regBody} onChange={(v) => set('regBody', v)} options={REG_BODIES} />}
                    {isVet && f.regBody === REG_OTHER && <Text id="regOther" label="Which state council? (name or prefix)" req={null} value={f.regOther} onChange={(v) => set('regOther', v)} max={40} placeholder="e.g. Bihar / BSVC" />}
                    <Text id="regNo" label={regLabel} req={isVet ? null : true} value={f.regNo} onChange={(v) => set('regNo', v)} onBlur={() => touch('regNo')} err={show('regNo')} max={40} />

                    {f.category === 'inservice' && <>
                      <Pick id="sector" label="Your field of work" req value={f.sector} onChange={(v) => set('sector', v)} options={SECTORS} err={show('sector')} />
                      {(() => { const h = sectorHints(f.sector); return <>
                        <Text id="desig" label={h.desig} req={h.desigOpt ? undefined : true} value={f.desig} onChange={(v) => set('desig', v)} onBlur={() => touch('desig')} err={h.desigOpt ? undefined : show('desig')} placeholder={h.desigPh} />
                        <Text id="posting" label={h.post} req value={f.posting} onChange={(v) => set('posting', v)} onBlur={() => touch('posting')} err={show('posting')} placeholder={h.postPh} />
                        <Text id="postDist" label={h.dist} value={f.postDist} onChange={(v) => set('postDist', v)} placeholder="e.g. Hooghly" />
                      </>; })()}
                    </>}
                    {f.category === 'retired' && <>
                      <Text id="desig" label="Last designation" req value={f.desig} onChange={(v) => set('desig', v)} onBlur={() => touch('desig')} err={show('desig')} />
                      <Text id="posting" label="Last posting / office" value={f.posting} onChange={(v) => set('posting', v)} />
                      <Pick id="retYear" label="Year of retirement" req value={f.retYear} onChange={(v) => set('retYear', v)} options={YEARS} err={show('retYear')} />
                    </>}
                    {f.category === 'pg' && <>
                      <Pick id="pgDegree" label="Course" req value={f.pgDegree} onChange={(v) => set('pgDegree', v)} options={PG_DEGREES} err={show('pgDegree')} />
                      <Text id="pgDept" label="Department / subject" req value={f.pgDept} onChange={(v) => set('pgDept', v)} onBlur={() => touch('pgDept')} err={show('pgDept')} placeholder="e.g. Veterinary Medicine" />
                    </>}
                  </motion.div>
                )}
              </AnimatePresence>
            </Step>

            {/* 3. address */}
            <Step id="s3" n={3} title="Postal address" done={stepDone('s3')} lead="Your memento and letters will be sent to this address by post. Please write it fully.">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Text id="house" label="House no. / house name" value={f.house} onChange={(v) => set('house', v)} autoComplete="address-line1" placeholder="e.g. 12B, ‘Shantinir’" />
                <Text id="area" label="Area / street / locality" req value={f.area} onChange={(v) => set('area', v)} onBlur={() => touch('area')} err={show('area')} autoComplete="address-line2" placeholder="e.g. Station Road, Ward 5" />
                <Text id="town" label="Town / city / village" req value={f.town} onChange={(v) => set('town', v)} onBlur={() => touch('town')} err={show('town')} autoComplete="address-level3" />
                <Text id="po" label="Post office" value={f.po} onChange={(v) => set('po', v)} placeholder="e.g. Chandannagar H.O." />
                <Text id="block" label="Block / municipality" value={f.block} onChange={(v) => set('block', v)} placeholder="e.g. Polba-Dadpur" />
                <Pick id="state" label="State" req value={f.state} onChange={(v) => { set('state', v); set('district', ''); }} options={STATE_NAMES} err={show('state')} />
                {f.state === OUTSIDE_INDIA ? (
                  <Text id="country" label="Country" req value={f.country} onChange={(v) => set('country', v)} onBlur={() => touch('country')} err={show('country')} autoComplete="country-name" />
                ) : (
                  <Pick id="district" label="District" req value={f.district} onChange={(v) => set('district', v)} options={districts} err={show('district')} placeholder={f.state ? 'Choose district…' : 'Choose the state first'} />
                )}
                {f.district === OTHER && f.state !== OUTSIDE_INDIA && <Text id="districtOther" label="District name" req value={f.districtOther} onChange={(v) => set('districtOther', v)} onBlur={() => touch('districtOther')} err={show('districtOther')} />}
                <div>
                  <Text id="pin" label={f.state === OUTSIDE_INDIA ? 'Postal code' : 'PIN code'} req value={f.pin} max={f.state === OUTSIDE_INDIA ? 12 : 6} inputMode={f.state === OUTSIDE_INDIA ? 'text' : 'numeric'} autoComplete="postal-code"
                    onChange={(v) => set('pin', f.state === OUTSIDE_INDIA ? v : v.replace(/\D/g, ''))} onBlur={() => touch('pin')} err={show('pin')} placeholder={f.state === OUTSIDE_INDIA ? '' : '700037'} />
                  {pinHint && !show('pin') && <p className="mt-1.5 text-[13px] text-marigold-600">{pinHint}</p>}
                </div>
              </div>
            </Step>

            {/* 4. photos */}
            <Step id="s4" n={4} title="Your two photos" done={stepDone('s4')} lead="Both are needed. One goes on your delegate ID card. The other is printed on your memento, so please give your best, clear photo. After you choose a photo, you can crop it, move it, zoom and turn it.">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1fr_auto]">
                <div>
                  <PhotoDrop id="idPhoto" label="Photo for ID card" hint="Face clearly seen, front view, plain background (like a passport photo)" tall pic={photos.id} busy={busy.idPhoto}
                    onPick={(file) => pickToCrop('idPhoto', file, 'id', ID_OPTS, putId)}
                    onAdjust={() => reCrop('idPhoto', 'id', ID_OPTS, putId)}
                    onClear={() => { delete srcs.current.idPhoto; setPhotos((s) => ({ ...s, id: undefined })); }} err={show('idPhoto')} />
                </div>
                <div>
                  <PhotoDrop id="memento" label="Photo for memento" hint="Your best, clear photo. It will be printed on your memento" tall pic={photos.memento} busy={busy.memento}
                    onPick={(file) => pickToCrop('memento', file, 'memento', MEMENTO_OPTS, putMemento)}
                    onAdjust={() => reCrop('memento', 'memento', MEMENTO_OPTS, putMemento)}
                    onClear={() => { delete srcs.current.memento; setPhotos((s) => ({ ...s, memento: undefined })); }} err={show('memento')} />
                </div>
                <div className="md:w-[260px]">
                  <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink-mute">Your ID card (preview)</p>
                  <IdCard f={f} pic={photos.id} />
                </div>
              </div>
              <PhotoTips />
            </Step>

            {/* 5. who is coming */}
            <Step id="s5" n={5} title="Who is coming with you?" done={stepDone('s5')} lead="Each guest (10 years and above) gets an own ID card that says whose guest they are. A photo of each guest is needed for the card. The total updates by itself.">
              <div className="grid grid-cols-1 gap-3">
                <Counter label="Family members / guests" sub="10 years and above" price={`${inr(GUEST_FEE)} each`} value={f.guests.length} max={MAX_GUESTS} onChange={(n) => setCount('guests', n)} icon={<Users size={18} />} />
                <Counter label="Children" sub="below 10 years" price="Free" value={f.children.length} max={MAX_CHILDREN} onChange={(n) => setCount('children', n)} icon={<Heart size={18} />} />
                <Counter label="Drivers" sub="your car driver" price={`${inr(DRIVER_FEE)} each`} value={f.drivers.length} max={MAX_DRIVERS} onChange={(n) => setCount('drivers', n)} icon={<Car size={18} />} />
              </div>

              <AnimatePresence initial={false}>
                {[...f.guests.map((g, i) => ({ kind: 'g' as const, i, g })), ...f.children.map((c, i) => ({ kind: 'c' as const, i, c }))].map((row) => (
                  <motion.div key={row.kind + row.i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                    <div className="mt-4 grid grid-cols-[72px_1fr] gap-4 rounded-2xl border border-ink/10 bg-white/50 p-4 sm:grid-cols-[88px_1fr]">
                      <PhotoDrop id={`${row.kind}p${row.i}`} label="Photo" hint={row.kind === 'g' ? 'needed for the ID card' : 'optional'} small
                        pic={row.kind === 'g' ? photos.guests[row.i] : photos.children[row.i]} busy={busy[`${row.kind}p${row.i}`]}
                        onPick={(file) => pickToCrop(`${row.kind}p${row.i}`, file, 'guest', GUEST_OPTS, (p) => setPhotos((s) => {
                          const key = row.kind === 'g' ? 'guests' : 'children'; const arr = [...s[key]]; arr[row.i] = p; return { ...s, [key]: arr };
                        }))}
                        onClear={() => {}} err={row.kind === 'g' ? show(`gp${row.i}`) || photoErr[`gp${row.i}`] : photoErr[`${row.kind}p${row.i}`]} />
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brick-500 sm:col-span-2">{row.kind === 'g' ? `Guest ${row.i + 1} · ${inr(GUEST_FEE)}` : `Child ${row.i + 1} · free`}</p>
                        {row.kind === 'g' ? <>
                          <Text id={`g${row.i}`} label="Full name" req value={row.g.name} onChange={(v) => setRow('guests', row.i, 'name', v)} onBlur={() => { touch(`g${row.i}`); setRow('guests', row.i, 'name', tidyName(row.g.name)); }} err={show(`g${row.i}`)} />
                          <Pick id={`gr${row.i}`} label="Relation" value={row.g.relation} onChange={(v) => setRow('guests', row.i, 'relation', v)} options={RELATIONS} />
                          <Text id={`gm${row.i}`} label="Guest's mobile" hint="optional" type="tel" inputMode="numeric" max={14} value={row.g.phone ?? ''} onChange={(v) => setRow('guests', row.i, 'phone', v.replace(/[^\d +]/g, ''))} onBlur={() => touch(`gm${row.i}`)} err={show(`gm${row.i}`)} />
                          <Text id={`ge${row.i}`} label="Guest's e-mail" hint="optional" type="email" inputMode="email" max={80} value={row.g.email ?? ''} onChange={(v) => setRow('guests', row.i, 'email', v.trim())} onBlur={() => touch(`ge${row.i}`)} err={show(`ge${row.i}`)} />
                          <div className="sm:col-span-2"><span className="text-sm font-semibold">Food</span><Chips label="Food" options={FOOD} value={row.g.food} onChange={(v) => setRow('guests', row.i, 'food', v)} /></div>
                        </> : <>
                          <Text id={`c${row.i}`} label="Child's name" req value={row.c.name} onChange={(v) => setRow('children', row.i, 'name', v)} onBlur={() => { touch(`c${row.i}`); setRow('children', row.i, 'name', tidyName(row.c.name)); }} err={show(`c${row.i}`)} />
                          <Pick id={`ca${row.i}`} label="Age" req value={row.c.age} onChange={(v) => setRow('children', row.i, 'age', v)} options={['Below 1', '1', '2', '3', '4', '5', '6', '7', '8', '9']} err={show(`ca${row.i}`)} />
                          <div className="sm:col-span-2"><span className="text-sm font-semibold">Food</span><Chips label="Food" options={FOOD} value={row.c.food} onChange={(v) => setRow('children', row.i, 'food', v)} /></div>
                        </>}
                      </div>
                    </div>
                  </motion.div>
                ))}
                {f.drivers.map((d, i) => (
                  <motion.div key={'d' + i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white/50 p-4 sm:grid-cols-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brick-500 sm:col-span-2">Driver {i + 1} · {inr(DRIVER_FEE)}</p>
                      <div>
                        {d.unknown
                          ? <label className="block" data-field={`d${i}`}><Label req>Driver's name</Label><span className="mt-2 block rounded-2xl bg-sand-100 px-4 py-3 text-ink-soft ring-1 ring-ink/10">Driver of {[f.title, tidyName(f.first), tidyName(f.last)].filter(Boolean).join(' ') || (bn ? 'তোমার নাম' : 'you')}</span></label>
                          : <Text id={`d${i}`} label="Driver's name" req value={d.name} onChange={(v) => setRow('drivers', i, 'name', v)} onBlur={() => { touch(`d${i}`); setRow('drivers', i, 'name', tidyName(d.name)); }} err={show(`d${i}`)} />}
                        <label className="mt-2 flex cursor-pointer items-start gap-2 text-sm text-ink-soft">
                          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#e1951a]" checked={!!d.unknown}
                            onChange={(e) => { const on = e.target.checked; setF((s) => ({ ...s, drivers: s.drivers.map((r, j) => (j === i ? { ...r, unknown: on, name: on ? '' : r.name } : r)) })); }} />
                          <span lang={bn ? 'bn' : 'en'} className={bn ? 'font-bn' : ''}>{bn ? 'ড্রাইভারের নাম জানা না থাকলে এখানে টিক দাও। নাম হবে "Driver of (তোমার নাম)"।' : 'Don\'t know the driver\'s name? Tick here. It will be written as "Driver of (your name)".'}</span>
                        </label>
                      </div>
                      <Text id={`dp${i}`} label="Driver's mobile" type="tel" inputMode="numeric" max={14} value={d.phone} onChange={(v) => setRow('drivers', i, 'phone', v.replace(/[^\d +]/g, ''))} onBlur={() => touch(`dp${i}`)} err={show(`dp${i}`)} />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {f.drivers.length > 0 && (
                <div className="mt-4"><Text id="vehicle" label="Car number (for the parking pass)" value={f.vehicle} onChange={(v) => set('vehicle', v.toUpperCase())} placeholder="e.g. WB 16 AB 1234" max={16} /></div>
              )}

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-ink/10 pt-7 sm:grid-cols-2">
                <div><span className="text-sm font-semibold">Your food <span className="font-normal text-ink-mute">(for lunch)</span></span><Chips label="Your food" options={FOOD} value={f.food} onChange={(v) => set('food', v)} /></div>
                <Pick id="stay" label="Do you need a place to stay in Kolkata?" value={f.stay} onChange={(v) => set('stay', v || STAY[0])} options={STAY} placeholder={STAY[0]}
                  hint="The team may contact you. Please also contact the Accommodation Committee. Charges extra. A place to stay is not guaranteed." />
                <Text id="needs" label="Any special need?" value={f.needs} onChange={(v) => set('needs', v)} wide placeholder="e.g. wheelchair, help with stairs, diabetic food" max={200} />
              </div>
            </Step>

            {/* 6. payment (10.12.2026: one-tap UPI after Submit; proof only for people who already paid) */}
            <Step id="s6" n={6} title={bn ? 'পেমেন্ট' : 'Payment'} done={stepDone('s6')} lead={f.cash
              ? (bn ? <>যাঁর হাতে নগদ টাকা দিয়েছ, তাঁর নাম, মোবাইল আর ই-মেল লেখো।</> : <>Write the name, mobile and e-mail of the person you gave the cash to.</>)
              : f.paidAlready
              ? <>Write the details of the money you already sent. A screenshot is optional.</>
              : bn ? <>টাকা দেবে একদম শেষে। <b className="text-ink">Submit</b> চাপার পরে তোমার নিজের অঙ্ক আর আমাদের ব্যাংক অ্যাকাউন্ট দেখানো হবে। <b className="text-ink">IMPS, NEFT বা নেট ব্যাংকিং</b> দিয়ে পাঠাও। ট্রানজ্যাকশন আইডি বা স্ক্রিনশট জমা দিতে হবে না।</>
              : <>You pay at the very end. After you press <b className="text-ink">Submit</b>, your own amount and our bank account are shown. Send it by <b className="text-ink">IMPS, NEFT or net banking</b>. No transaction ID or screenshot to send.</>}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-[24px] border border-ink/10 bg-white/60 p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-kicker text-brick-500">Amount to pay</p>
                  <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                    <li className="flex justify-between"><span>{f.category ? CATEGORIES.find((c) => c.id === f.category)!.short : 'Delegate fee'}</span><span>{f.category ? inr(fee) : '—'}</span></li>
                    {f.guests.length > 0 && <li className="flex justify-between"><span>Guests × {f.guests.length}</span><span>{inr(f.guests.length * GUEST_FEE)}</span></li>}
                    {f.children.length > 0 && <li className="flex justify-between"><span>Children × {f.children.length}</span><span>Free</span></li>}
                    {f.drivers.length > 0 && <li className="flex justify-between"><span>Drivers × {f.drivers.length}</span><span>{inr(f.drivers.length * DRIVER_FEE)}</span></li>}
                  </ul>
                  <div className="ticket-cut my-4" />
                  <p className="flex items-baseline justify-between"><span className="font-semibold">Total</span><motion.span key={total} initial={{ scale: 1.15, color: '#a8402e' }} animate={{ scale: 1, color: '#2b2019' }} transition={{ duration: 0.5, ease }} className="font-display text-4xl">{inr(total)}</motion.span></p>
                  {!f.category && <p className="mt-2 text-xs text-brick-600">Choose your category in step 2 to see the total.</p>}
                </div>
                {f.cash ? (
                  <div className="rounded-[24px] bg-kohl-900 p-6 text-sand-50">
                    <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{bn ? 'নগদে দিলে' : 'If you paid in cash'}</p>
                    <ol className="mt-3 space-y-3 text-sm leading-relaxed text-sand-200/90">
                      {(bn ? [
                        'মোট টাকা নগদে দাও কোনো ভেটেরিনারি ডাক্তার বা কমিটির সদস্যের হাতে।',
                        'তাঁর নাম, মোবাইল আর ই-মেল নিচে লেখো। তিনিও একটা ই-মেল পাবেন।',
                        'Submit চাপলে কিছুক্ষণের মধ্যে তোমার আইডি কার্ড ই-মেলে যাবে।',
                        'তিনি টাকাটা ট্রেজারারের হাতে দিলে তোমার মানি রসিদ ই-মেলে যাবে।',
                      ] : [
                        'Give the total in cash to a veterinary doctor or a committee member.',
                        'Write their name, mobile and e-mail below. They also get an e-mail.',
                        'After Submit, your ID card comes by e-mail soon.',
                        'Your money receipt comes by e-mail once they hand the cash to the Treasurer.',
                      ]).map((t, i) => (
                        <li key={i} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marigold-400 text-xs font-bold text-kohl-900">{i + 1}</span><span className={bn ? 'font-bn' : ''}>{t}</span></li>
                      ))}
                    </ol>
                  </div>
                ) : f.paidAlready ? (
                <div className="rounded-[24px] bg-kohl-900 p-6 text-sand-50">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-kicker text-marigold-300"><Landmark size={14} /> Reunion bank account</p>
                    <div className="mt-3">{BANK.map(([k, v]) => <CopyRow key={k} k={k} v={v} />)}</div>
                    <p className="mt-3 text-xs text-sand-200/60">Tap a line to copy it. Pay by NEFT, IMPS or internet banking.</p>
                    <p className="mt-3 flex gap-2 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-sand-200/80"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-marigold-300" /> This is the only reunion account. We will never ask for your OTP, PIN, password or card number.</p>
                  </div>
                ) : (
                  <div className="rounded-[24px] bg-kohl-900 p-6 text-sand-50">
                    <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{bn ? 'কীভাবে টাকা দেবে' : 'How you pay'}</p>
                    <ol className="mt-3 space-y-3 text-sm leading-relaxed text-sand-200/90">
                      {(bn ? [
                        'নিচে Submit চাপো।',
                        'তোমার ঠিক অঙ্কটা (কয়েক পয়সা সমেত) আর আমাদের ব্যাংক অ্যাকাউন্ট দেখানো হবে।',
                        'ব্যাংকের অ্যাপ বা নেট ব্যাংকিং থেকে IMPS বা NEFT দিয়ে ঠিক ওই অঙ্কটা পাঠাও।',
                        'ব্যস! পরের দিন ব্যাংকে মিলিয়ে রসিদ আর আইডি কার্ড ই-মেলে যাবে।',
                      ] : [
                        'Press Submit at the bottom.',
                        'Your exact amount (with a few paise) and our bank account are shown.',
                        'From your bank app or net banking, send exactly that amount by IMPS or NEFT.',
                        'That’s all. We match it in the bank the next day and e-mail your receipt and ID card.',
                      ]).map((t, i) => (
                        <li key={i} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marigold-400 text-xs font-bold text-kohl-900">{i + 1}</span><span className={bn ? 'font-bn' : ''}>{t}</span></li>
                      ))}
                    </ol>
                    <p className={`mt-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-xs font-semibold leading-relaxed text-emerald-100 ${bn ? 'font-bn' : ''}`}>{bn ? 'এখন UPI নেওয়া হচ্ছে না, কারণ আমাদের ব্যাংক দিনে কয়েকটার পরেই UPI পেমেন্ট আটকে দেয়। IMPS, NEFT আর নেট ব্যাংকিং সবসময় কাজ করে।' : 'UPI is not used now, because our bank stops UPI payments after a few a day. IMPS, NEFT and net banking always work.'}</p>
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-kicker text-marigold-300"><Landmark size={14} /> {bn ? 'রি-ইউনিয়নের ব্যাংক অ্যাকাউন্ট (NEFT / RTGS / IMPS / নেট ব্যাংকিং)' : 'Reunion bank account (NEFT / RTGS / IMPS / net banking)'}</p>
                      <div className="mt-2">{BANK.map(([k, v]) => <CopyRow key={k} k={k} v={v} />)}</div>
                      <p className={`mt-2 text-xs leading-relaxed text-sand-200/70 ${bn ? 'font-bn' : ''}`}>{bn ? 'এই অ্যাকাউন্টে মোট টাকা পাঠাও, তারপর নিচে “আগেই টাকা পাঠিয়ে দিয়েছি” টিক দিয়ে UTR লেখো। লাইনে চাপলে কপি হবে।' : 'Send the total to this account. Then tick “I have already paid” below and write the UTR. Tap a line to copy it.'}</p>
                    </div>
                    <div className={`mt-4 rounded-xl border border-marigold-400/40 bg-marigold-400/10 p-3 text-sm leading-relaxed text-sand-100 ${bn ? 'font-bn' : ''}`}>
                      <p className="font-semibold text-marigold-200">{bn ? 'কেন ₹১,৫০০ নয়, ₹১,৫০০.৩৭?' : 'Why ₹1,500.37 and not ₹1,500?'}</p>
                      <p className="mt-1 text-sand-200/85">{bn ? 'তোমার জন্য অঙ্কের শেষে কয়েক পয়সা যোগ হয় (₹১-এর কম)। এটা কোনো চার্জ বা কাটা টাকা নয়, তোমার ফি-র মধ্যেই ধরা হয়। এই পয়সা দেখেই ব্যাংকে তোমার টাকাটা চিনে নিই, তাই ট্রানজ্যাকশন আইডি বা স্ক্রিনশট লাগে না। রসিদে তুমি যত টাকা পাঠিয়েছ ঠিক ততটাই লেখা থাকবে। টাকা একবারই দেবে।' : 'A few paise (less than ₹1) are added just for you. This is not a fee or a cut: it is counted in your payment. These paise let us find your money in the bank without a transaction ID or screenshot. Your receipt shows the exact amount you sent. Pay only once.'}</p>
                    </div>
                  </div>
                )}
              </div>
              <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-ink/10 bg-white/50 p-4 text-sm text-ink-soft" data-field="paidAlready">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#a8402e]" checked={f.paidAlready} onChange={(e) => { set('paidAlready', e.target.checked); if (e.target.checked) set('cash', false); }} />
                <span>{bn ? <>আমি <b className="text-ink">আগেই টাকা পাঠিয়ে দিয়েছি</b> (NEFT, IMPS বা নেট ব্যাংকিং দিয়ে)। তাহলে ট্রানজ্যাকশন আইডি (UTR) দাও। স্ক্রিনশট দিলে ভালো, না দিলেও চলবে।</> : <>I have <b className="text-ink">already paid</b> (by NEFT, IMPS or net banking). Then give the transaction ID (UTR). A screenshot helps but is not required.</>}</span>
              </label>
              <AnimatePresence initial={false}>
                {f.paidAlready && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Pick id="mode" label="How did you pay?" req value={f.mode} onChange={(v) => set('mode', v)} options={PAY_MODES} err={show('mode')} />
                <Text id="paid" label="Amount paid (₹)" req type="number" inputMode="numeric" value={f.paid} onChange={(v) => { paidTouched.current = true; set('paid', v.replace(/\D/g, '')); }} onBlur={() => touch('paid')} err={show('paid')} />
                <label htmlFor="pdate" className="block" data-field="pdate"><Label req>Date of payment</Label>
                  <input id="pdate" type="date" max={today} min="2026-11-01" value={f.pdate} onChange={(e) => set('pdate', e.target.value)} onBlur={() => touch('pdate')} className={inputCls(!!show('pdate'))} />
                  <Err msg={show('pdate')} />
                </label>
                <Text id="utr" label="Transaction ID / UTR" req value={f.utr} onChange={(v) => set('utr', v.replace(/\s/g, ''))} onBlur={() => touch('utr')} err={show('utr')} max={30} hint="from your bank SMS or bank app" placeholder="e.g. 403512345678" />
                <div className="sm:col-span-2" data-field="shot">
                  <Label>Payment screenshot (optional)</Label>
                  <ShotDrop pic={photos.shot} busy={busy.shot} onPick={addShot} onClear={() => setPhotos((s) => ({ ...s, shot: undefined }))} err={show('shot')} />
                </div>
              </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <label className={`mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm text-ink-soft transition hover:border-ink/25 ${f.cash ? 'border-marigold-500 bg-marigold-200/30' : 'border-ink/10 bg-white/50'}`} data-field="cash">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#a8402e]" checked={f.cash} onChange={(e) => { set('cash', e.target.checked); if (e.target.checked) set('paidAlready', false); }} />
                <span className={bn ? 'font-bn' : ''}>{bn ? <>আমি <b className="text-ink">নগদে টাকা দিয়েছি</b> (কোনো ভেটেরিনারি ডাক্তার বা কমিটির সদস্যের হাতে)। তাহলে তাঁর নাম, মোবাইল আর ই-মেল দাও।</> : <>I have <b className="text-ink">paid in cash</b> (to a veterinary doctor or a committee member). Then give their name, mobile and e-mail.</>}</span>
              </label>
              <AnimatePresence initial={false}>
                {f.cash && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
                    <p className="mt-6 text-[11px] font-semibold uppercase tracking-kicker text-brick-500">{bn ? 'কার হাতে টাকা দিয়েছ' : 'Paid to whom'}</p>
                    <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      {f.category === 'inservice' && (
                        <Pick id="cashDist" label={bn ? 'তাঁর জেলা' : 'Their district'} value={f.cashDist} onChange={(v) => set('cashDist', v)} options={STATES['West Bengal']} placeholder={bn ? 'জেলা বাছো' : 'Choose a district'} />
                      )}
                      <Text id="cashName" label={bn ? 'নাম' : 'Name'} req value={f.cashName} onChange={(v) => set('cashName', v)} onBlur={() => { touch('cashName'); set('cashName', tidyName(f.cashName)); }} err={show('cashName')} placeholder="e.g. Dr. Sourav Chandra" />
                      <Text id="cashMobile" label={bn ? 'মোবাইল নম্বর' : 'Mobile number'} req type="tel" inputMode="numeric" value={f.cashMobile} onChange={(v) => set('cashMobile', v.replace(/[^\d +-]/g, ''))} onBlur={() => touch('cashMobile')} err={show('cashMobile')} placeholder="98300 12345" max={16} />
                      <Text id="cashEmail" label={bn ? 'ই-মেল' : 'E-mail'} req type="email" inputMode="email" value={f.cashEmail} onChange={(v) => set('cashEmail', v.trim())} onBlur={() => touch('cashEmail')} err={show('cashEmail')} placeholder="name@gmail.com" hint={bn ? 'যিনি টাকা নিয়েছেন তাঁর' : 'of the person who took the cash'} />
                    </div>
                    <p className={`mt-4 rounded-xl bg-marigold-200/40 p-3 text-xs leading-relaxed text-ink-soft ${bn ? 'font-bn' : ''}`}>{bn ? <>মোট <b className="text-ink">{inr(total)}</b> নগদে দিতে হবে। আইডি কার্ড শিগগিরই ই-মেলে যাবে। মানি রসিদ যাবে তিনি টাকাটা ট্রেজারারকে দেওয়ার পরে।</> : <>The total to give in cash is <b className="text-ink">{inr(total)}</b>. Your ID card comes by e-mail soon. The money receipt comes after they hand the cash to the Treasurer.</>}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* 31.12.2026: a payer said the form "did not show Submit". Say plainly that nothing is sent until Submit. */}
              <p className={`mt-6 flex items-start gap-3 rounded-2xl border-2 border-brick-500/40 bg-brick-500/5 p-4 text-[15px] leading-relaxed text-ink ${bn ? 'font-bn' : ''}`}>
                <Send size={18} className="mt-0.5 shrink-0 text-brick-500" />
                <span>{bn
                  ? <><b>তোমার ফর্ম এখনও জমা হয়নি।</b> সব ভরা হলে কমলা রঙের <b>Submit</b> বোতাম চাপো। বোতামটা পাতার একদম নিচে আছে, আর ফোনের স্ক্রিনের নিচেও সবসময় দেখা যায়। Submit না চাপলে ফর্ম আমাদের কাছে আসে না।</>
                  : <><b>Your form is not sent yet.</b> When everything is filled, press the orange <b>Submit</b> button. It is at the very bottom of this page, and on a phone it also stays at the bottom of your screen. Without Submit, the form does not reach us.</>}</span>
              </p>
            </Step>

            {/* 7. memories */}
            <Step id="s7" n={7} title="Memories, friends and ideas" optional done={false}
              lead="This is the fun part. Your words may go on the reunion banners, and your old photos and videos into our reunion films.">
              <div className="grid grid-cols-1 gap-5">
                <Text id="friends" label="Which friends do you want to see there?" area rows={2} max={500} value={f.friends} onChange={(v) => set('friends', v)}
                  placeholder="Names and batch, e.g. Dr. A. Ghosh (1988), Dr. P. Das (1988)…" hint="we will tell them you are asking for them" />
                <Text id="message" label="A message for your friends / batch" area rows={2} max={200} value={f.message} onChange={(v) => set('message', v)} placeholder="One or two lines. We may print it on a banner with your name." />
                <Text id="ideas" label="What would you love to have at the reunion?" area rows={3} max={1000} value={f.ideas} onChange={(v) => set('ideas', v)} placeholder="A batch photo corner, a hostel tour, a song from our time…" />
                <Text id="memory" label="Share a memory of your college days" area rows={4} max={2000} value={f.memory} onChange={(v) => set('memory', v)} placeholder="A teacher, a friend, the hostel, a funny day…" />

                <ClipCard file={clipFile} onFile={setClipFile} checked={f.clip} onChange={(v) => set('clip', v)} name={f.first.trim() ? [f.title, tidyName(f.first), tidyName(f.last)].filter(Boolean).join(' ') : ''} batch={f.passYear || f.admYear} />

                <div data-field="old">
                  <Label hint="up to 6 photos">Old photos from your college days</Label>
                  <OldPhotos pics={photos.old} busy={busy.old} onAdd={addOld} onRemove={(i) => setPhotos((s) => ({ ...s, old: s.old.filter((_, j) => j !== i) }))} />
                  <Err msg={photoErr.old} />
                </div>

                <div>
                  <Label hint="Google Drive, YouTube or Google Photos links">Old video links</Label>
                  {f.links.map((l, i) => (
                    <div key={i} data-field={`l${i}`} className="mt-2">
                      <div className="flex gap-2">
                        <span className="mt-1.5 flex h-[50px] w-11 shrink-0 items-center justify-center rounded-2xl bg-sand-200/60 text-ink-mute"><Link2 size={16} /></span>
                        <input id={`l${i}`} type="url" inputMode="url" value={l} placeholder="https://…" maxLength={500} onBlur={() => touch(`l${i}`)}
                          onChange={(e) => setF((s) => ({ ...s, links: s.links.map((x, j) => (j === i ? e.target.value : x)) }))} className={inputCls(!!show(`l${i}`))} aria-label={`Video link ${i + 1}`} />
                        {f.links.length > 1 && <button type="button" aria-label="Remove link" onClick={() => setF((s) => ({ ...s, links: s.links.filter((_, j) => j !== i) }))} className="mt-1.5 flex h-[50px] w-11 shrink-0 items-center justify-center rounded-2xl text-brick-600 hover:bg-brick-500/10"><Trash2 size={16} /></button>}
                      </div>
                      <Err msg={show(`l${i}`)} />
                    </div>
                  ))}
                  {f.links.length < 6 && <button type="button" onClick={() => set('links', [...f.links, ''])} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-brick-600"><Plus size={15} /> Add another link</button>}
                  <p className="mt-2 text-xs text-ink-mute">Please set the link to “Anyone with the link can view”.</p>
                </div>

                <div className="grid grid-cols-1 gap-6 border-t border-ink/10 pt-6">
                  <div>
                    <span className="text-sm font-semibold">Would you like to perform on stage?</span>
                    <Chips multi label="Perform" options={PERFORM} value={f.perform} onChange={(v: string[]) => set('perform', v)} />
                    {f.perform.length > 0 && <div className="mt-3"><Text id="performNote" label="Tell us a little" value={f.performNote} onChange={(v) => set('performNote', v)} placeholder="e.g. Rabindrasangeet solo, 5 minutes" max={200} /></div>}
                  </div>
                  <div>
                    <span className="text-sm font-semibold">Will you attend the National Symposium?</span>
                    <Chips label="Symposium" options={['Yes', 'No', 'Not sure']} value={f.symposium} onChange={(v: string) => set('symposium', v)} />
                  </div>
                  <Toggle id="paper" checked={f.paper} onChange={(v) => set('paper', v)}>I want to present a paper or poster at the symposium. <span className="text-ink-mute">(The Scientific Sub-committee will write to you.)</span></Toggle>
                  <Toggle id="volunteer" checked={f.volunteer} onChange={(v) => set('volunteer', v)}>I would like to help the organizing team as a volunteer.</Toggle>
                </div>
              </div>
            </Step>

            {/* 8. confirm */}
            <Step id="s8" n={8} title="Confirm and send" done={stepDone('s8')}>
              <div className="space-y-3">
                <Toggle id="agree" checked={f.agree} onChange={(v) => set('agree', v)} err={show('agree')}>All the details I gave are true. I understand that the <b>receipt comes only after the money is seen in the reunion bank account</b>.</Toggle>
                <Toggle id="consent" checked={f.consent} onChange={(v) => set('consent', v)} err={show('consent')}>The committee may use my photos, message and memories for the ID card, memento, souvenir, banners, videos and the website.</Toggle>
                <Toggle id="refund" checked={f.refund} onChange={(v) => set('refund', v)} err={show('refund')}>
                  I have read the <a href="/refund-and-cancellation-policy" target="_blank" className="font-semibold text-brick-600 underline">refund policy</a> and the <a href="/privacy-policy" target="_blank" className="font-semibold text-brick-600 underline">privacy policy</a>. Fees are not refunded, except if the event is cancelled or I paid twice by mistake.
                </Toggle>
              </div>

              <AnimatePresence>
                {tried && Object.keys(errors).length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 rounded-2xl border border-brick-500/30 bg-brick-500/5 p-4 text-sm text-brick-700" role="alert">
                    <p className="font-semibold">A few things are missing:</p>
                    <ul className="mt-1 list-disc pl-5">
                      {STEP_KEYS.filter(([s]) => !stepDone(s)).map(([s]) => <li key={s}><a href={'#' + s} className="underline">{STEP_NAMES[s]}</a></li>)}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
              {sendErr && <p className="mt-6 rounded-2xl bg-brick-500/10 p-4 text-sm font-medium text-brick-700" role="alert">{sendErr}{sendDup && <> <a href="/modify" className="font-semibold underline">{bn ? 'পরিবারের লোক বা অতিথি যোগ করতে এখানে যাও।' : 'To add family or guests, open this page.'}</a></>}</p>}

              <motion.button type="submit" disabled={sending} {...tap} className="btn-marigold mt-8 w-full !py-5 text-lg disabled:cursor-wait disabled:opacity-70">
                {sending ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-kohl-900 border-t-transparent" /> {sendNote || 'Sending your photos… please wait'}</> : <><Send size={18} /> Submit registration · {inr(total)}</>}
              </motion.button>
              <p className="mt-3 text-center text-xs text-ink-mute">Your details go only to the Organizing Committee. Need help? {site.contactName}, +91 {site.contactPhone}</p>
            </Step>
          </div>

          {/* sticky slip */}
          <aside className="hidden lg:sticky lg:top-28 lg:col-span-4 lg:block">
            <Slip f={f} total={total} stepDone={stepDone} sending={sending} bn={bn} />
          </aside>
        </form>
      </div>

      {/* phone: total bar */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-sand-50/90 px-4 py-3 backdrop-blur-md transition-transform duration-500 lg:hidden ${bar ? 'translate-y-0' : 'translate-y-full'}`} style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }} aria-hidden={!bar}>
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute">{bn ? 'মোট' : 'Total'}</p><p className="font-display text-2xl leading-none">{inr(total)}</p></div>
          <button type="submit" form="regform" disabled={sending} className="btn-marigold !px-6 !py-3 text-base disabled:cursor-wait disabled:opacity-70">
            {sending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-kohl-900 border-t-transparent" /> {bn ? 'পাঠানো হচ্ছে…' : 'Sending…'}</> : <><Send size={16} /> Submit</>}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {crop && (
          <CropModal key={crop.slot} src={crop.src} kind={crop.kind} maxOut={crop.max} quality={crop.q}
            onCancel={() => setCrop(null)}
            onDone={(p) => { crop.put(p); setTouched((t) => ({ ...t, [crop.slot]: true })); setCrop(null); }} />
        )}
      </AnimatePresence>
    </section>
  );
}

/* What makes a good photo (shown under the two photo boxes) */
function PhotoTips() {
  const good = ['Clear face, good light, looking at the camera', 'A sharp, recent photo straight from your phone camera', 'Plain background is best for the ID card'];
  const bad = ['No group photo, no sunglasses', 'No photo of a printed photo', 'No small, blurry copy from WhatsApp'];
  return (
    <div className="mt-6 rounded-2xl border border-marigold-400/40 bg-marigold-200/30 p-5 md:p-6">
      <p className="flex items-start gap-2 font-semibold text-ink"><Sparkles size={18} className="mt-0.5 shrink-0 text-marigold-600" /> Your memento photo will be printed. Please give a good photo.</p>
      <p lang="bn" className="mt-1 pl-[26px] text-sm text-brick-600">ভালো, পরিষ্কার ছবি দাও। এই ছবি তোমার মেমেন্টোতে ছাপা হবে।</p>
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-ink-soft md:grid-cols-2">
        <ul className="space-y-1.5">{good.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#2f6b3a]" />{t}</li>)}</ul>
        <ul className="space-y-1.5">{bad.map((t) => <li key={t} className="flex gap-2"><XCircle size={16} className="mt-0.5 shrink-0 text-brick-500" />{t}</li>)}</ul>
      </div>
      <p className="mt-4 flex gap-2 border-t border-marigold-400/30 pt-3 text-sm text-ink-soft"><Crop size={16} className="mt-0.5 shrink-0 text-ink" />After choosing a photo, you can crop it, move it, zoom and turn it.</p>
    </div>
  );
}

function ShotDrop({ pic, busy, onPick, onClear, err }: { pic?: Pic; busy?: boolean; onPick: (f: File) => void; onClear: () => void; err?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} id="shot" type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ''; }} />
      <motion.button type="button" whileTap={{ scale: 0.99 }} onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) onPick(f); }}
        className={`mt-1.5 flex w-full items-center gap-4 rounded-2xl border-2 border-dashed p-4 text-left transition ${pic ? 'border-[#2f6b3a]/50 bg-[#2f6b3a]/5' : err ? 'border-brick-500 bg-white/60' : 'border-ink/20 bg-white/50 hover:border-marigold-500'}`}>
        {pic?.preview ? <img src={pic.preview} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-kohl-900 text-marigold-300">{busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-marigold-300 border-t-transparent" /> : <ImagePlus size={22} />}</span>}
        <span className="min-w-0">
          <span className="block font-semibold text-ink">{pic ? pic.name : 'Attach the screenshot'}</span>
          <span className="block text-xs text-ink-mute">{pic ? 'Added. Tap to change.' : 'Photo or PDF of the payment success page (bank app / net banking)'}</span>
        </span>
      </motion.button>
      {pic && <button type="button" onClick={onClear} className="mt-2 flex items-center gap-1 text-xs font-semibold text-brick-600"><Trash2 size={13} /> Remove</button>}
      <Err msg={err} />
    </>
  );
}

function OldPhotos({ pics, busy, onAdd, onRemove }: { pics: Pic[]; busy?: boolean; onAdd: (f: FileList) => void; onRemove: (i: number) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
      <input ref={ref} id="old" type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) onAdd(e.target.files); e.target.value = ''; }} />
      <AnimatePresence initial={false}>
        {pics.map((p, i) => (
          <motion.div key={p.preview.slice(-24) + i} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-ink/10">
            <img src={p.preview} alt={`Old photo ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" onClick={() => onRemove(i)} aria-label={`Remove old photo ${i + 1}`} className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-kohl-900/80 text-white"><Trash2 size={13} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
      {pics.length < 6 && (
        <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => ref.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-ink/20 bg-white/50 text-xs font-semibold text-ink-mute transition hover:border-marigold-500">
          {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-marigold-500 border-t-transparent" /> : <><ImagePlus size={20} /> Add</>}
        </motion.button>
      )}
    </div>
  );
}

function Slip({ f, total, stepDone, sending, bn }: { f: Form; total: number; stepDone: (s: string) => boolean; sending: boolean; bn: boolean }) {
  const cat = CATEGORIES.find((c) => c.id === f.category);
  return (
    <div className="overflow-hidden rounded-[28px] bg-kohl-900 text-sand-50 shadow-2xl shadow-black/30">
      <div className="p-7">
        <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">Your registration slip</p>
        <ul className="mt-5 space-y-2.5 text-sm">
          <li className="flex justify-between gap-3"><span className="text-sand-200/80">{cat ? cat.short : 'Category not chosen'}</span><span>{cat ? inr(cat.fee) : '—'}</span></li>
          <li className="flex justify-between gap-3"><span className="text-sand-200/80">Guests × {f.guests.length}</span><span>{inr(f.guests.length * GUEST_FEE)}</span></li>
          <li className="flex justify-between gap-3"><span className="text-sand-200/80">Children × {f.children.length}</span><span>Free</span></li>
          <li className="flex justify-between gap-3"><span className="text-sand-200/80">Drivers × {f.drivers.length}</span><span>{inr(f.drivers.length * DRIVER_FEE)}</span></li>
        </ul>
        <div className="my-5 h-px bg-white/15" />
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">Total</span>
          <motion.span key={total} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease }} className="font-display text-4xl text-marigold-300">{inr(total)}</motion.span>
        </div>
        <p className="mt-1 text-xs text-sand-200/55">{1 + f.guests.length + f.children.length} {f.guests.length + f.children.length ? 'people' : 'person'}{f.drivers.length ? ` + ${f.drivers.length} driver${f.drivers.length > 1 ? 's' : ''}` : ''}</p>
        <motion.button type="submit" disabled={sending} {...tap} className="btn-marigold mt-5 w-full !py-3.5 text-base disabled:cursor-wait disabled:opacity-70">
          {sending ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-kohl-900 border-t-transparent" /> {bn ? 'পাঠানো হচ্ছে…' : 'Sending…'}</> : <><Send size={17} /> Submit registration</>}
        </motion.button>
        <p className="mt-2 text-center text-[11px] text-sand-200/55">{bn ? 'ফর্মের নিচের Submit বোতামও একই কাজ করে।' : 'Same as the Submit button at the bottom of the form.'}</p>
      </div>
      <div className="border-t border-white/10 bg-white/[0.03] p-7">
        <p className="text-[11px] font-semibold uppercase tracking-kicker text-sand-200/60">Steps</p>
        <ol className="mt-4 space-y-2.5">
          {STEP_KEYS.map(([s], i) => {
            const ok = s === 's7' ? true : stepDone(s);
            return (
              <li key={s}>
                <a href={'#' + s} className="flex items-center gap-3 text-sm text-sand-200/85 hover:text-marigold-300">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${ok ? 'bg-[#4f9a5d] text-white' : 'bg-white/10 text-sand-200/70'}`}>{ok ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                  {STEP_NAMES[s]}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flex items-center gap-2 border-t border-white/10 px-7 py-4 text-xs text-sand-200/60"><ShieldCheck size={14} className="text-marigold-300" /> Sent safely to the Organizing Committee only</div>
    </div>
  );
}

function ClipNote({ clip, bn }: { clip?: 'ok' | 'fail'; bn: boolean }) {
  if (!clip) return null;
  return clip === 'ok'
    ? <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#2f6b3a]/10 p-3 text-sm text-[#2f6b3a]"><Video size={16} className="mt-0.5 shrink-0" /> {bn ? 'গানের জন্য তোমার ভিডিও আমরা পেয়েছি। ধন্যবাদ!' : 'We got your video for the song. Thank you!'}</p>
    : <p className="mt-3 flex items-start gap-2 rounded-xl bg-marigold-200/60 p-3 text-sm text-ink-soft"><AlertCircle size={16} className="mt-0.5 shrink-0" /> {bn ? <>তোমার ফর্ম জমা হয়েছে, কিন্তু ভিডিওটা যায়নি। ভিডিওটা WhatsApp করো <b className="whitespace-nowrap">{CLIP_WA_SHOW}</b> নম্বরে, সঙ্গে নাম আর ব্যাচ।</> : <>Your form is saved, but the video did not go through. Please WhatsApp it to <b className="whitespace-nowrap">{CLIP_WA_SHOW}</b> with your name and batch.</>}</p>;
}
function Done({ d, preview, bn }: { d: { ref: string; email: string; total: number; name: string; amount: number; updated?: boolean; cashTo?: string; clip?: 'ok' | 'fail' }; preview: boolean; bn: boolean }) {
  const key = 'bvr54-paid-' + d.ref;
  const [paid, setPaid] = useState(() => store.get(key) === '1');
  const [opened, setOpened] = useState(false);
  if (d.amount && !paid) return (
    <section id="form" className="scroll-mt-28 px-5 pb-28 pt-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-[28px] bg-[#2f6b3a] p-6 text-center text-white shadow-xl shadow-[#2f6b3a]/20 md:p-8">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#2f6b3a]"><CheckCircle2 size={36} /></motion.span>
          <p className={`mt-4 font-display text-3xl font-semibold md:text-4xl ${bn ? 'font-bn' : ''}`}>{bn ? 'তোমার ফর্ম জমা হয়েছে' : 'Your form is submitted'}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-white/70">{bn ? 'তোমার ফর্ম নম্বর' : 'Your form number'}</p>
          <p className="mt-1 select-all font-mono text-2xl font-bold tracking-wide md:text-3xl">{d.ref}</p>
          <p className="mt-2 text-sm text-white/75">{bn ? 'এই পাতার একটা স্ক্রিনশট রেখে দাও।' : 'Please take a screenshot of this page.'}</p>
          <p className={`mx-auto mt-5 max-w-md rounded-2xl bg-white/12 px-4 py-3 text-[15px] leading-relaxed text-white ${bn ? 'font-bn' : ''}`}>{bn
            ? <>আইডি কার্ড আর রসিদ <b>এখনই আসবে না</b>। টাকা পাঠানোর পরের দিন ব্যাংকে টাকা মিলিয়ে দেখা হবে, তারপর ই-মেলে আসবে।</>
            : <>Your ID card and receipt <b>do not come right away</b>. After you pay, we check the money in the bank the next day. Then they come by e-mail.</>}</p>
        </div>
        <ClipNote clip={d.clip} bn={bn} />
        <h2 className="mt-8 font-display text-4xl font-semibold tracking-tight md:text-5xl">{bn ? 'শেষ ধাপ: টাকা দাও' : 'Last step: pay now'}</h2>
        {d.updated && <p className="mt-3 rounded-xl bg-marigold-200/50 p-3 text-sm text-ink-soft">{bn ? <>তুমি আগেই ফর্ম পূরণ করেছিলে। আমরা সেই ফর্মটাই বদলে দিয়েছি, নম্বর একই আছে (<b className="font-mono">{d.ref}</b>)। নতুন অঙ্কটা নিচে।</> : <>You had filled the form before. We updated that same form, and your number stays the same (<b className="font-mono">{d.ref}</b>). Your amount is below.</>}</p>}
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{bn ? 'নিচের ব্যাংক অ্যাকাউন্টে ঠিক এই অঙ্কটা IMPS, NEFT বা নেট ব্যাংকিং দিয়ে পাঠাও। তারপর এই পাতায় ফিরে এসো।' : 'Send exactly this amount to the bank account below by IMPS, NEFT or net banking. Then come back to this page.'}</p>
        <div className="mt-6"><PayBox bankOnly amount={d.amount} note={`54th Reunion ${d.ref}`} lang={bn ? 'bn' : 'en'} onOpen={() => setOpened(true)} /></div>
        <motion.button type="button" {...tap} onClick={() => { store.set(key, '1'); setPaid(true); smoothTo(document.getElementById('form')!, -120); }}
          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-6 py-4 text-base font-bold transition ${opened ? 'border-[#2f6b3a] bg-[#2f6b3a] text-white' : 'border-ink/15 bg-white text-ink'}`}>
          <Check size={18} /> {bn ? `আমি ${rupees(d.amount)} দিয়েছি` : `I have paid ${rupees(d.amount)}`}
        </motion.button>
        <UtrBox refNo={d.ref} email={d.email} lang={bn ? 'bn' : 'en'} />
        <p className="mt-4 text-center text-sm text-ink-mute">{bn ? <>পরে দেবে? টাকা দেওয়ার লিংক তোমার ই-মেলেও আছে (<b className="break-all">{d.email}</b>)।</> : <>Pay later? The payment link is also in your e-mail (<b className="break-all">{d.email}</b>).</>}</p>
        {preview && <p className="mt-6 rounded-2xl bg-marigold-200/50 p-3 text-sm text-ink-soft">Preview only: nothing was sent from this page.</p>}
      </motion.div>
    </section>
  );
  return (
    <section id="form" className="scroll-mt-28 px-5 pb-28 pt-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="card mx-auto max-w-3xl overflow-hidden p-0 text-center">
        <div className="bg-kohl-900 px-6 py-12 text-sand-50">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-marigold-400 text-kohl-900"><BadgeCheck size={40} /></motion.span>
          <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight md:text-5xl">Thank you, {d.name}.</h2>
          <div className="mx-auto max-w-lg text-left"><ClipNote clip={d.clip} bn={bn} /></div>
          <p className="mt-3 text-sand-200/80">{d.cashTo ? (bn ? `তোমার ফর্ম আমরা পেয়েছি। তুমি নগদে টাকা দিয়েছ ${d.cashTo}-কে।` : `We have your form. You paid in cash to ${d.cashTo}.`) : bn ? 'তোমার ফর্ম আমরা পেয়েছি। ব্যাংকে টাকা এসেছে দেখার পরেই রেজিস্ট্রেশন সম্পূর্ণ হবে।' : 'We have your form. Your registration is complete only after we see your payment in the bank.'}</p>
        </div>
        <div className="p-8 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-mute">{bn ? 'তোমার ফর্ম নম্বর' : 'Your form number'}</p>
          <p className="mt-2 select-all font-display text-4xl tracking-wide text-brick-600 md:text-5xl">{d.ref}</p>
          <p className="mt-2 text-sm text-ink-mute">Please take a screenshot of this page.</p>
          {d.updated && <p className="mx-auto mt-4 max-w-lg rounded-xl bg-marigold-200/50 p-3 text-sm text-ink-soft">You had filled the form before. We updated that same form, so you have only one registration.</p>}
          <ul className="mx-auto mt-8 max-w-lg space-y-3 text-left text-[15px] text-ink-soft">
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-brick-500" /> An e-mail is on its way to <b className="break-all text-ink">{d.email}</b>. Check the spam folder too.</li>
            {d.cashTo ? <li className="flex gap-3"><Landmark size={18} className="mt-0.5 shrink-0 text-brick-500" /> <span>Your ID card comes by e-mail soon. Your money receipt of <b className="text-ink">{inr(d.total)}</b> comes once {d.cashTo} hands the cash to the Treasurer.</span></li> :
            <li className="flex gap-3"><Landmark size={18} className="mt-0.5 shrink-0 text-brick-500" /> We will check your payment of <b className="text-ink">{d.amount ? rupees(d.amount) : inr(d.total)}</b> in the bank{d.amount ? ' the next day' : ''}. Then your receipt and ID card come by e-mail. <b className="text-ink">That e-mail confirms your registration.</b></li>}
            <li className="flex gap-3"><BadgeCheck size={18} className="mt-0.5 shrink-0 text-brick-500" /> <span>Your ID card (and your guests’ cards) has a QR code. Show it on your phone at the gate, with the screen brightness up, or print it. <b className="text-ink">Both count as your real ID card.</b> A printed card may also be given at the registration desk.</span></li>
          </ul>
          {d.amount > 0 && <div className="mx-auto max-w-lg text-left"><UtrBox refNo={d.ref} email={d.email} lang={bn ? 'bn' : 'en'} /></div>}
          {preview && <p className="mt-8 rounded-2xl bg-marigold-200/50 p-3 text-sm text-ink-soft">Preview only: nothing was sent from this page.</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <motion.a {...tap} href="/" className="btn-marigold">Back to the reunion page</motion.a>
            <motion.a {...tap} href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost text-ink"><MessageCircle size={16} /> WhatsApp us</motion.a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Help() {
  return (
    <section className="px-5 pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 rounded-[28px] border border-ink/10 bg-white/40 p-7 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="kicker">Need help?</p>
          <p className="mt-2 font-display text-2xl">We are happy to help you fill the form.</p>
          <p className="mt-2 text-sm text-ink-soft">Already registered? <a href="/modify" className="font-semibold text-brick-600 hover:underline">Add family or change a guest here</a>. No need to fill the form again.</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm md:items-end">
          <li><a href={`mailto:${site.registrationEmail}`} className="flex items-center gap-2 hover:text-brick-500"><Mail size={15} className="text-brick-500" /> {site.registrationEmail}</a></li>
          <li><a href={`tel:+91${site.contactPhone}`} className="flex items-center gap-2 hover:text-brick-500"><Phone size={15} className="text-brick-500" /> +91 {site.contactPhone} · {site.contactName}, {site.contactRole}</a></li>
          <li><a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brick-500"><MessageCircle size={15} className="text-brick-500" /> WhatsApp</a></li>
        </ul>
      </div>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Shell overHero hideFloating>
        <Hero />
        <Welcome />
        <About />
        <Register />
        <Help />
      </Shell>
    </MotionConfig>
  </React.StrictMode>
);
