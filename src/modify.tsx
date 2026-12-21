import React, { useRef, useState, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, Camera, Car, Check, CheckCircle2, Download, Heart, IdCard, Mail, Minus, Plus, Receipt, Repeat2, Search, Send, Users } from 'lucide-react';
import { CropModal, loadSource, type Pic, type Src } from './photo-crop';
import { Shell, ease, tap, wa } from './shell';
import { useLang } from './i18n';
import { PayBox, UtrBox, REG_ENDPOINT, rupees } from './upi-pay';
import { GUEST_FEE, DRIVER_FEE, MAX_GUESTS, MAX_CHILDREN, MAX_DRIVERS, RELATIONS, FOOD } from './register-data';
import { site } from './content';
import './index.css';

/* 17.12.2026 NRS (16.12 meeting): after registering, a delegate can add family / guests here,
   and until 25 Dec put a friend in place of a guest. Backend: same registration Apps Script,
   actions "find", "addon", "swap" (Modify.gs). Empty endpoint = preview copy, nothing is sent.
   21.12.2026 NRS: drivers can be added too (Rs 300, meal coupon, no card), and the ID cards and
   receipts can be downloaded here (actions "docs", "doc"). Nobody can be removed on this page. */
const ENDPOINT = REG_ENDPOINT;

type Person = { row: number; ref: string; type: 'Guest' | 'Child' | 'Driver'; name: string; rel: string; food: string; paid: boolean };
type Found = {
  ref: string; name: string; category: string; email: string; status: string; paid: boolean; people: Person[];
  addons: { ref: string; status: string; total: number; amount: number; paid: boolean }[];
  swapOpen: boolean; swapLast: string; guestFee: number; maxGuests: number; maxKids: number;
};
type G = { name: string; relation: string; food: string; phone: string; email: string; photo?: Pic };
type C = { name: string; age: string; food: string };
type D = { name: string; phone: string };
type DocRow = { ref: string; main: boolean; status: string; paid: boolean; receiptNo: string; receipt: boolean; cards: { name: string; type: string; url: string }[]; cardPdf: boolean; guests: number; children: number; drivers: number; amount: number };
type Done = { kind: 'addon'; ref: string; mainRef: string; total: number; amount: number; cash: boolean; already?: boolean } | { kind: 'swap'; name: string; card: boolean };

const inr = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');
const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;
const digits = (v: string) => v.replace(/\D/g, '');
const mob10 = (v: string) => { let d = digits(v); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
const tidy = (v: string) => {
  const t = v.replace(/\s+/g, ' ').trim();
  return t && (t === t.toLowerCase() || t === t.toUpperCase()) ? t.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (_, a, b) => a + b.toUpperCase()) : t;
};
const AGES = ['Below 1', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const GUEST_OPTS = { max: 1000, q: 0.88 };
const newG = (): G => ({ name: '', relation: '', food: FOOD[0], phone: '', email: '' });
const newC = (): C => ({ name: '', age: '', food: FOOD[0] });
const newD = (): D => ({ name: '', phone: '' });
const saveB64 = (b64: string, name: string, type: string) => {
  const bin = atob(b64); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u], { type: type || 'application/pdf' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};
const picOut = (p?: Pic) => (p ? { name: p.name, type: p.type, data: p.data } : null);

async function call(body: Record<string, unknown>) {
  if (!ENDPOINT) { await new Promise((ok) => setTimeout(ok, 700)); return { ok: false, error: 'This is a test copy of the page. Open bengalvets.org/modify to make changes.' }; }
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  return r.json();
}

const T = {
  en: {
    kicker: '54th Reunion · 10 January 2027', h1: 'Your registration: add people, get your ID card',
    lead: 'Already registered? Find your registration with your e-mail and mobile number. Then you can add family, guests or your driver, and download your ID card and money receipt. No password needed. Until 25 December you can also put another person in place of a guest.',
    findH: 'Find your registration', key: 'Registration no. or e-mail', keyPh: 'BVR54-RG-XXXXXX or your e-mail', mob: 'Mobile number you gave in the form', find: 'Find my registration', finding: 'Looking…',
    keyErr: 'Write your registration number (from the e-mail) or the e-mail you registered with.', mobErr: 'Write your 10-digit mobile number.',
    yours: 'Your registration', paid: 'Payment confirmed', pending: 'Payment not seen yet', with: 'People with you now', none: 'No guests or children yet.',
    guest: 'Guest', child: 'Child', change: 'Change this guest', other: 'Not you?', addH: 'Add family members or guests',
    addLead: `Each guest (10 years and above) gets an own ID card that says whose guest they are, so a photo is needed. Children below 10 are free.`,
    guests: 'Family members / guests', guestsSub: '10 years and above', kids: 'Children', kidsSub: 'below 10 years', free: 'Free', each: 'each',
    gName: 'Full name', rel: 'Relation', relPick: 'Choose…', gPhone: "Guest's mobile", gMail: "Guest's e-mail", food: 'Food', photo: 'Photo', photoHint: 'needed for the ID card',
    cName: "Child's name", age: 'Age', opt: 'optional', total: 'To pay now', payBank: 'I will pay by bank transfer (IMPS, NEFT or net banking)', payCash: 'I have paid in cash to a collector',
    cashName: 'Name of the person who took the cash', cashMob: 'Their mobile', cashMail: 'Their e-mail', send: 'Add them to my registration', sending: 'Sending…',
    errName: 'Write the name in English letters (A–Z).', errRel: 'Choose the relation.', errPhoto: 'Add a photo for the ID card.', errAge: 'Choose the age.', errMob: 'Write a 10-digit mobile number.', errMail: 'Check the e-mail.', errNone: 'Add at least one person.',
    errCash: 'Write the name, mobile and e-mail of the person who took the cash.', fail: 'Could not send. Check your internet and try again.',
    swapH: 'Put another person in place of', swapLead: (d: string) => `The ID card will show the new name and photo. This is open till ${d}.`, swapSend: 'Save the change', cancel: 'Cancel',
    swapClosed: (d: string) => `Changing a guest closed on ${d}. Please contact the reunion office.`,
    doneAdd: 'Added to your registration', doneAddLead: 'We have sent you an e-mail with the details.', payNow: (n: string) => `Please pay ${n} to this account`,
    payNote: 'The few paise help us find your payment. The guests’ ID cards and your receipt come by e-mail after we see the money in the bank.',
    cashDone: 'The guests’ ID cards come by e-mail soon. Your money receipt comes after the cash reaches the Treasurer.', kidsDone: 'Children below 10 do not need an ID card.',
    already: 'We had already got this addition a few minutes ago, so nothing new was added.', addNo: 'Number for this addition', doneSwap: 'Guest changed',
    swapCard: 'The ID card keeps the same QR code and now shows the new name and photo.', swapNoCard: 'The ID card will show the new name and photo when it is made.',
    again: 'Back to my registration', help: 'Need help?',
    drivers: 'Driver', driversSub: 'meal coupon, no ID card', driver: 'Driver', dName: "Driver's name", dNameHint: 'leave empty if you do not know yet',
    dPhone: "Driver's mobile", vehicle: 'Car number', addLeadD: 'A driver costs ₹300 and gets a meal coupon in your kit. Drivers do not get an ID card.',
    noDelete: 'Nobody can be removed on this page. To remove a person, write to contact@bengalvets.org with your registration number.',
    docsH: 'Your ID cards and receipts', docsLead: 'Tap a button to save the file on your phone or computer.', docsLoading: 'Looking for your files…',
    mainReg: 'Main registration', addReg: 'Addition', openCard: 'Open ID card', cardPdf: 'Download ID card (PDF)', receipt: 'Download receipt (PDF)',
    notYet: 'The ID card and receipt come after we see your payment in the bank.', cardWait: 'ID card is being made. Look again after some time.',
    noCardNeeded: 'Children and drivers do not need an ID card.', saving: 'Saving…', docsFail: 'Could not get your files now. Try again in a little while.',
  },
  bn: {
    kicker: '৫৪তম রিইউনিয়ন · ১০ জানুয়ারি ২০২৭', h1: 'তোমার রেজিস্ট্রেশন: লোক যোগ করো, আইডি কার্ড নাও',
    lead: 'রেজিস্ট্রেশন হয়ে গেছে? ই-মেল আর মোবাইল নম্বর দিয়ে তোমার রেজিস্ট্রেশন খুঁজে নাও। তারপর পরিবারের লোক, অতিথি বা ড্রাইভার যোগ করতে পারবে, আর আইডি কার্ড ও টাকার রসিদ ডাউনলোড করতে পারবে। কোনো পাসওয়ার্ড লাগবে না। ২৫ ডিসেম্বর পর্যন্ত কোনো অতিথির জায়গায় অন্য কাউকেও আনতে পারো।',
    findH: 'তোমার রেজিস্ট্রেশন খোঁজো', key: 'রেজিস্ট্রেশন নম্বর বা ই-মেল', keyPh: 'BVR54-RG-XXXXXX বা তোমার ই-মেল', mob: 'ফর্মে যে মোবাইল নম্বর দিয়েছিলে', find: 'আমার রেজিস্ট্রেশন খোঁজো', finding: 'খোঁজা হচ্ছে…',
    keyErr: 'রেজিস্ট্রেশন নম্বর (ই-মেলে আছে) বা যে ই-মেল দিয়ে রেজিস্ট্রেশন করেছিলে, সেটা লেখো।', mobErr: '১০ সংখ্যার মোবাইল নম্বর লেখো।',
    yours: 'তোমার রেজিস্ট্রেশন', paid: 'টাকা পাওয়া গেছে', pending: 'টাকা এখনও দেখা যায়নি', with: 'এখন তোমার সঙ্গে যাঁরা আসছেন', none: 'এখনও কোনো অতিথি বা শিশু নেই।',
    guest: 'অতিথি', child: 'শিশু', change: 'এই অতিথিকে বদলাও', other: 'তুমি নও?', addH: 'পরিবারের লোক বা অতিথি যোগ করো',
    addLead: 'প্রত্যেক অতিথির (১০ বছর ও তার বেশি) নিজের আইডি কার্ড হবে, তাতে লেখা থাকবে কার অতিথি। তাই ছবি লাগবে। ১০ বছরের কম শিশুদের টাকা লাগে না।',
    guests: 'পরিবারের লোক / অতিথি', guestsSub: '১০ বছর ও তার বেশি', kids: 'শিশু', kidsSub: '১০ বছরের কম', free: 'ফ্রি', each: 'প্রতি জন',
    gName: 'পুরো নাম', rel: 'সম্পর্ক', relPick: 'বেছে নাও…', gPhone: 'অতিথির মোবাইল', gMail: 'অতিথির ই-মেল', food: 'খাবার', photo: 'ছবি', photoHint: 'আইডি কার্ডের জন্য লাগবে',
    cName: 'শিশুর নাম', age: 'বয়স', opt: 'না দিলেও চলবে', total: 'এখন দিতে হবে', payBank: 'ব্যাংক ট্রান্সফারে দেব (IMPS, NEFT বা নেট ব্যাংকিং)', payCash: 'কালেক্টরের হাতে নগদ দিয়েছি',
    cashName: 'যিনি নগদ নিয়েছেন তাঁর নাম', cashMob: 'তাঁর মোবাইল', cashMail: 'তাঁর ই-মেল', send: 'আমার রেজিস্ট্রেশনে যোগ করো', sending: 'পাঠানো হচ্ছে…',
    errName: 'নাম ইংরেজি অক্ষরে লেখো (A–Z)।', errRel: 'সম্পর্ক বেছে নাও।', errPhoto: 'আইডি কার্ডের জন্য ছবি দাও।', errAge: 'বয়স বেছে নাও।', errMob: '১০ সংখ্যার মোবাইল নম্বর লেখো।', errMail: 'ই-মেলটা দেখে নাও।', errNone: 'অন্তত একজনকে যোগ করো।',
    errCash: 'যিনি নগদ নিয়েছেন তাঁর নাম, মোবাইল আর ই-মেল লেখো।', fail: 'পাঠানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করো।',
    swapH: 'এঁর জায়গায় অন্য কাউকে আনো:', swapLead: (d: string) => `আইডি কার্ডে নতুন নাম আর ছবি থাকবে। ${d} পর্যন্ত বদলানো যাবে।`, swapSend: 'বদল সেভ করো', cancel: 'থাক',
    swapClosed: (d: string) => `অতিথি বদলানো ${d} বন্ধ হয়ে গেছে। রিইউনিয়ন অফিসে যোগাযোগ করো।`,
    doneAdd: 'তোমার রেজিস্ট্রেশনে যোগ হয়েছে', doneAddLead: 'বিস্তারিত ই-মেলে পাঠানো হয়েছে।', payNow: (n: string) => `এই অ্যাকাউন্টে ${n} পাঠাও`,
    payNote: 'কয়েক পয়সা বাড়তি থাকায় তোমার টাকা খুঁজে পেতে সুবিধা হয়। ব্যাংকে টাকা দেখার পরে অতিথিদের আইডি কার্ড আর রসিদ ই-মেলে আসবে।',
    cashDone: 'অতিথিদের আইডি কার্ড শিগগির ই-মেলে আসবে। নগদ ট্রেজারারের কাছে পৌঁছলে রসিদ আসবে।', kidsDone: '১০ বছরের কম শিশুদের আইডি কার্ড লাগে না।',
    already: 'কয়েক মিনিট আগেই এটা পেয়েছি, তাই নতুন করে কিছু যোগ হয়নি।', addNo: 'এই যোগের নম্বর', doneSwap: 'অতিথি বদলানো হয়েছে',
    swapCard: 'আইডি কার্ডের QR কোড একই থাকবে, তাতে এখন নতুন নাম আর ছবি।', swapNoCard: 'আইডি কার্ড তৈরি হলে তাতে নতুন নাম আর ছবি থাকবে।',
    again: 'আমার রেজিস্ট্রেশনে ফিরে যাও', help: 'সাহায্য লাগবে?',
    drivers: 'ড্রাইভার', driversSub: 'খাবারের কুপন, আইডি কার্ড নেই', driver: 'ড্রাইভার', dName: 'ড্রাইভারের নাম', dNameHint: 'এখনও না জানলে ফাঁকা রাখো',
    dPhone: 'ড্রাইভারের মোবাইল', vehicle: 'গাড়ির নম্বর', addLeadD: 'ড্রাইভারের জন্য ৩০০ টাকা, তোমার কিটে তাঁর খাবারের কুপন থাকবে। ড্রাইভারের আইডি কার্ড হয় না।',
    noDelete: 'এই পাতা থেকে কাউকে বাদ দেওয়া যায় না। কাউকে বাদ দিতে চাইলে রেজিস্ট্রেশন নম্বর লিখে contact@bengalvets.org-এ মেল করো।',
    docsH: 'তোমার আইডি কার্ড আর রসিদ', docsLead: 'বোতামে চাপ দিলে ফাইলটা তোমার ফোনে বা কম্পিউটারে সেভ হবে।', docsLoading: 'তোমার ফাইল খোঁজা হচ্ছে…',
    mainReg: 'মূল রেজিস্ট্রেশন', addReg: 'পরে যোগ', openCard: 'আইডি কার্ড খোলো', cardPdf: 'আইডি কার্ড ডাউনলোড (PDF)', receipt: 'রসিদ ডাউনলোড (PDF)',
    notYet: 'ব্যাংকে টাকা দেখার পরে আইডি কার্ড আর রসিদ পাওয়া যাবে।', cardWait: 'আইডি কার্ড তৈরি হচ্ছে। কিছুক্ষণ পরে আবার দেখো।',
    noCardNeeded: 'শিশু আর ড্রাইভারের আইডি কার্ড লাগে না।', saving: 'সেভ হচ্ছে…', docsFail: 'এখন ফাইল আনা গেল না। একটু পরে আবার চেষ্টা করো।',
  },
};
type Tx = (typeof T)['en'];

/* ───── small UI parts (same look as the registration form) ───── */
const inputCls = (bad?: boolean) =>
  `mt-1.5 w-full rounded-2xl border bg-white/80 px-4 py-3 text-[16px] text-ink shadow-[inset_0_1px_2px_rgba(43,32,25,.06)] outline-none transition placeholder:text-ink-mute/60 focus:border-marigold-500 focus:bg-white focus:ring-4 focus:ring-marigold-300/40 ${bad ? 'border-brick-500 ring-2 ring-brick-500/15' : 'border-ink/15 hover:border-ink/30'}`;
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
function Field({ id, label, hint, children, err }: { id: string; label: string; hint?: string; children: ReactNode; err?: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-ink">{label}{hint && <span className="text-xs font-normal text-ink-mute">({hint})</span>}</span>
      {children}
      <Err msg={err} />
    </label>
  );
}
function Input({ id, value, onChange, onBlur, err, ...rest }: { id: string; value: string; onChange: (v: string) => void; onBlur?: () => void; err?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  return <input id={id} value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className={inputCls(!!err)} aria-invalid={!!err} {...rest} />;
}
const selBg = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2354443a' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" };
function Select({ id, value, onChange, options, ph, err }: { id: string; value: string; onChange: (v: string) => void; options: readonly string[]; ph: string; err?: string }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} style={selBg} aria-invalid={!!err}
      className={inputCls(!!err) + ' appearance-none bg-[length:14px] bg-[right_1rem_center] bg-no-repeat pr-10'}>
      <option value="">{ph}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
function Chips({ options, value, onChange, label }: { options: readonly string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => (
        <motion.button key={o} type="button" whileTap={{ scale: 0.96 }} role="radio" aria-checked={value === o} onClick={() => onChange(o)}
          className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${value === o ? 'border-kohl-900 bg-kohl-900 text-sand-50' : 'border-ink/15 bg-white/70 text-ink-soft hover:border-ink/40'}`}>
          {value === o && <Check size={13} className="-ml-1 mr-1 inline" strokeWidth={3} />}{o}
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
        <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => onChange(Math.max(0, value - 1))} disabled={!value} aria-label={`- ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-sand-100 disabled:opacity-30"><Minus size={16} /></motion.button>
        <span className="w-7 text-center font-display text-xl tabular-nums" aria-live="polite">{value}</span>
        <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`+ ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-marigold-400 text-kohl-900 transition hover:bg-marigold-300 disabled:opacity-30"><Plus size={16} /></motion.button>
      </div>
    </div>
  );
}
function PhotoBox({ id, pic, busy, hint, err, onPick }: { id: string; pic?: Pic; busy?: boolean; hint: string; err?: string; onPick: (f: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <input ref={ref} id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ''; }} />
      <button type="button" onClick={() => ref.current?.click()} aria-label={hint}
        className={`group relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition ${pic ? 'border-transparent' : err ? 'border-brick-500 bg-white/60' : 'border-ink/20 bg-white/50 hover:border-marigold-500 hover:bg-white/80'}`}>
        {pic ? <img src={pic.preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
          : busy ? <span className="h-6 w-6 animate-spin rounded-full border-2 border-marigold-500 border-t-transparent" />
          : <span className="flex flex-col items-center gap-1.5 px-2"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-kohl-900 text-marigold-300 transition group-hover:scale-105"><Camera size={16} /></span><span className="text-[11px] leading-tight text-ink-mute">{hint}</span></span>}
      </button>
      <Err msg={err} />
    </div>
  );
}
function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className={`card p-6 md:p-8 ${className}`}>
      {children}
    </motion.section>
  );
}

/* the guest fields, used for adding and for changing a guest */
function GuestFields({ g, i, x, errs, busy, set, pick }: {
  g: G; i: string; x: Tx; errs: Record<string, string>; busy?: boolean; set: (k: keyof G, v: string) => void; pick: (f: File) => void;
}) {
  return (
    <div className="grid grid-cols-[76px_1fr] gap-4 sm:grid-cols-[92px_1fr]">
      <PhotoBox id={`p${i}`} pic={g.photo} busy={busy} hint={x.photoHint} err={errs[`p${i}`]} onPick={pick} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field id={`n${i}`} label={x.gName} err={errs[`n${i}`]}>
          <Input id={`n${i}`} value={g.name} maxLength={60} autoComplete="off" onChange={(v) => set('name', v)} onBlur={() => set('name', tidy(g.name))} err={errs[`n${i}`]} />
        </Field>
        <Field id={`r${i}`} label={x.rel} err={errs[`r${i}`]}>
          <Select id={`r${i}`} value={g.relation} onChange={(v) => set('relation', v)} options={RELATIONS} ph={x.relPick} err={errs[`r${i}`]} />
        </Field>
        <Field id={`m${i}`} label={x.gPhone} hint={x.opt} err={errs[`m${i}`]}>
          <Input id={`m${i}`} type="tel" inputMode="numeric" maxLength={14} value={g.phone} onChange={(v) => set('phone', v.replace(/[^\d +]/g, ''))} err={errs[`m${i}`]} />
        </Field>
        <Field id={`e${i}`} label={x.gMail} hint={x.opt} err={errs[`e${i}`]}>
          <Input id={`e${i}`} type="email" inputMode="email" maxLength={80} value={g.email} onChange={(v) => set('email', v.trim())} err={errs[`e${i}`]} />
        </Field>
        <div className="sm:col-span-2"><span className="text-sm font-semibold">{x.food}</span><Chips label={x.food} options={FOOD} value={g.food} onChange={(v) => set('food', v)} /></div>
      </div>
    </div>
  );
}
const guestErrs = (g: G, i: string, x: Tx, e: Record<string, string>) => {
  if (!g.name.trim() || !NAME_RE.test(g.name.trim())) e[`n${i}`] = x.errName;
  if (!g.relation) e[`r${i}`] = x.errRel;
  if (!g.photo) e[`p${i}`] = x.errPhoto;
  if (g.phone && mob10(g.phone).length !== 10) e[`m${i}`] = x.errMob;
  if (g.email && !EMAIL_RE.test(g.email)) e[`e${i}`] = x.errMail;
};
const guestOut = (g: G) => ({ name: tidy(g.name), relation: g.relation, food: g.food, phone: g.phone ? mob10(g.phone) : '', email: g.email.trim().toLowerCase(), photo: picOut(g.photo) });

function Modify() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const x: Tx = T[bn ? 'bn' : 'en'];
  const q = new URLSearchParams(location.search);

  const [key, setKey] = useState(q.get('r') || '');
  const [mob, setMob] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState('');
  const [guests, setGuests] = useState<G[]>([]);
  const [kids, setKids] = useState<C[]>([]);
  const [drivers, setDrivers] = useState<D[]>([]);
  const [vehicle, setVehicle] = useState('');
  const [docs, setDocs] = useState<DocRow[] | null>(null);
  const [docsErr, setDocsErr] = useState('');
  const [dl, setDl] = useState('');
  const [cash, setCash] = useState(false);
  const [cashF, setCashF] = useState({ name: '', mobile: '', email: '' });
  const [swap, setSwap] = useState<{ p: Person; g: G } | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [crop, setCrop] = useState<null | { src: Src; put: (p: Pic) => void }>(null);
  const top = useRef<HTMLDivElement>(null);

  const scrollTop = () => setTimeout(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  const pickPhoto = async (slot: string, file: File, put: (p: Pic) => void) => {
    setBusy((b) => ({ ...b, [slot]: true })); setErrs((e) => ({ ...e, [slot]: '' }));
    try { setCrop({ src: await loadSource(file), put }); }
    catch (m: any) { setErrs((e) => ({ ...e, [slot]: m?.message || 'Could not read this photo.' })); }
    finally { setBusy((b) => ({ ...b, [slot]: false })); }
  };

  const loadDocs = async (ref: string) => {
    setDocs(null); setDocsErr('');
    try {
      const j = await call({ action: 'docs', key: ref, mobile: mob10(mob) });
      if (!j.ok) { setDocsErr(j.error || x.docsFail); return; }
      setDocs(j.docs || []);
    } catch { setDocsErr(x.docsFail); }
  };
  const getDoc = async (ref: string, kind: 'receipt' | 'card') => {
    if (!found || dl) return;
    setDl(ref + kind); setDocsErr('');
    try {
      const j = await call({ action: 'doc', key: found.ref, mobile: mob10(mob), ref, kind });
      if (!j.ok) { setDocsErr(j.error || x.docsFail); return; }
      saveB64(j.data, j.name || `${ref}-${kind}.pdf`, j.type);
    } catch { setDocsErr(x.docsFail); }
    finally { setDl(''); }
  };

  const doFind = async (silent = false) => {
    const e: Record<string, string> = {};
    const k = key.trim();
    if (!/^BVR54-RG-[A-Z0-9]{5,8}$/i.test(k) && !EMAIL_RE.test(k)) e.key = x.keyErr;
    if (mob10(mob).length !== 10) e.mob = x.mobErr;
    setErrs(e); setSendErr('');
    if (Object.keys(e).length) return;
    setSending(true);
    try {
      const j = await call({ action: 'find', key: k, mobile: mob10(mob) });
      if (!j.ok) { setSendErr(j.error || x.fail); return; }
      setFound(j as Found); if (!silent) { setGuests([]); setKids([]); setDrivers([]); setVehicle(''); setCash(false); }
      setSwap(null); setDone(null); scrollTop();
      loadDocs(String(j.ref || k));
    } catch { setSendErr(x.fail); }
    finally { setSending(false); }
  };

  const haveG = found ? found.people.filter((p) => p.type === 'Guest').length : 0;
  const haveK = found ? found.people.filter((p) => p.type === 'Child').length : 0;
  const haveD = found ? found.people.filter((p) => p.type === 'Driver').length : 0;
  const total = guests.length * GUEST_FEE + drivers.length * DRIVER_FEE;
  const setDrvCount = (n: number) => setDrivers((s) => (n > s.length ? [...s, ...Array.from({ length: n - s.length }, newD)] : s.slice(0, n)));
  const setCount = (n: number) => setGuests((s) => (n > s.length ? [...s, ...Array.from({ length: n - s.length }, newG)] : s.slice(0, n)));
  const setKidCount = (n: number) => setKids((s) => (n > s.length ? [...s, ...Array.from({ length: n - s.length }, newC)] : s.slice(0, n)));

  const sendAddon = async () => {
    if (!found) return;
    const e: Record<string, string> = {};
    if (!guests.length && !kids.length && !drivers.length) e.none = x.errNone;
    drivers.forEach((d, i) => { if (d.name.trim() && !NAME_RE.test(d.name.trim())) e[`dn${i}`] = x.errName; if (d.phone && mob10(d.phone).length !== 10) e[`dm${i}`] = x.errMob; });
    guests.forEach((g, i) => guestErrs(g, `g${i}`, x, e));
    kids.forEach((c, i) => { if (!c.name.trim() || !NAME_RE.test(c.name.trim())) e[`ck${i}`] = x.errName; if (!c.age) e[`ca${i}`] = x.errAge; });
    if (cash && total > 0 && (!cashF.name.trim() || mob10(cashF.mobile).length !== 10 || !EMAIL_RE.test(cashF.email.trim()))) e.cash = x.errCash;
    setErrs(e); setSendErr('');
    if (Object.keys(e).length) {
      setTimeout(() => document.querySelector('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      return;
    }
    setSending(true);
    try {
      const cn = cashF.name.trim().replace(/^dr\.?\s*/i, '');
      const j = await call({
        action: 'addon', key: found.ref, mobile: mob10(mob), guests: guests.map(guestOut),
        children: kids.map((c) => ({ name: tidy(c.name), age: c.age, food: c.food })),
        drivers: drivers.map((d) => ({ name: d.name.trim() ? tidy(d.name) : `Driver of ${found.name}`, phone: d.phone ? mob10(d.phone) : '' })),
        vehicle: vehicle.trim().toUpperCase(),
        payFlow: cash && total > 0 ? 'cash' : 'upi',
        cash: cash && total > 0 ? { name: 'Dr. ' + tidy(cn), mobile: '+91 ' + mob10(cashF.mobile), email: cashF.email.trim().toLowerCase(), district: '' } : null,
      });
      if (!j.ok) { setSendErr(j.error || x.fail); return; }
      setDone({ kind: 'addon', ref: j.ref, mainRef: j.mainRef || found.ref, total: j.total, amount: j.amount, cash: !!j.cash, already: !!j.already });
      scrollTop();
    } catch { setSendErr(x.fail); }
    finally { setSending(false); }
  };

  const sendSwap = async () => {
    if (!found || !swap) return;
    const e: Record<string, string> = {};
    guestErrs(swap.g, 's', x, e);
    setErrs(e); setSendErr('');
    if (Object.keys(e).length) return;
    setSending(true);
    try {
      const j = await call({ action: 'swap', key: found.ref, mobile: mob10(mob), row: swap.p.row, oldName: swap.p.name, ...guestOut(swap.g) });
      if (!j.ok) { setSendErr(j.error || x.fail); return; }
      setDone({ kind: 'swap', name: j.name, card: !!j.card }); setSwap(null); scrollTop();
    } catch { setSendErr(x.fail); }
    finally { setSending(false); }
  };

  const reset = () => { setFound(null); setDone(null); setSwap(null); setGuests([]); setKids([]); setDrivers([]); setVehicle(''); setDocs(null); setDocsErr(''); setErrs({}); setSendErr(''); scrollTop(); };
  const back = () => { setDone(null); doFind(true); };
  const btn = 'inline-flex items-center justify-center gap-2 rounded-full bg-brick-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-brick-500/25 transition hover:bg-brick-600 disabled:opacity-60';
  const fnt = bn ? 'font-bn' : '';

  return (
    <section className="relative px-5 pb-24 pt-36 md:pt-40">
      <div ref={top} className="mx-auto max-w-3xl scroll-mt-28">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brick-500">{x.kicker}</p>
        <h1 className={`mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl ${fnt}`}>{x.h1}</h1>
        <p className={`mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft ${fnt}`}>{x.lead}</p>

        <div className={`mt-10 space-y-6 ${fnt}`}>
          {!found && (
            <Card>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><Search size={20} className="text-brick-500" /> {x.findH}</h2>
              <form className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={(ev) => { ev.preventDefault(); doFind(); }}>
                <Field id="key" label={x.key} err={errs.key}>
                  <Input id="key" value={key} onChange={setKey} placeholder={x.keyPh} maxLength={80} autoComplete="email" autoCapitalize="off" err={errs.key} />
                </Field>
                <Field id="mob" label={x.mob} err={errs.mob}>
                  <Input id="mob" type="tel" inputMode="numeric" maxLength={14} value={mob} onChange={(v) => setMob(v.replace(/[^\d +]/g, ''))} placeholder="98XXXXXXXX" autoComplete="tel" err={errs.mob} />
                </Field>
                <div className="sm:col-span-2">
                  <motion.button {...tap} type="submit" disabled={sending} className={btn}><Search size={17} /> {sending ? x.finding : x.find}</motion.button>
                </div>
              </form>
            </Card>
          )}

          {sendErr && <p className="rounded-2xl bg-brick-500/10 p-4 text-sm font-medium text-brick-700" role="alert">{sendErr}</p>}

          {found && done && (
            <Card>
              <p className="flex items-center gap-2 text-lg font-semibold text-[#2f6b3a]"><CheckCircle2 size={22} /> {done.kind === 'addon' ? x.doneAdd : x.doneSwap}</p>
              {done.kind === 'addon' ? (
                <>
                  <p className="mt-2 text-ink-soft">{done.already ? x.already : x.doneAddLead}</p>
                  {done.ref !== done.mainRef && <p className="mt-3 text-sm text-ink-soft">{x.addNo}: <b className="font-mono text-ink">{done.ref}</b></p>}
                  {done.total > 0 && !done.cash && done.amount > 0 && (
                    <>
                      <p className="mt-5 font-display text-2xl font-semibold">{x.payNow(rupees(done.amount))}</p>
                      <div className="mt-4"><PayBox bankOnly amount={done.amount} note={`54th Reunion ${done.ref}`} lang={bn ? 'bn' : 'en'} /></div>
                      <p className="mt-3 text-sm text-ink-soft">{x.payNote}</p>
                      <UtrBox refNo={done.ref} lang={bn ? 'bn' : 'en'} />
                    </>
                  )}
                  {done.cash && <p className="mt-4 text-ink-soft">{x.cashDone}</p>}
                  {done.total === 0 && <p className="mt-4 text-ink-soft">{x.kidsDone}</p>}
                </>
              ) : (
                <p className="mt-2 text-ink-soft"><b className="text-ink">{done.name}</b> · {done.card ? x.swapCard : x.swapNoCard}</p>
              )}
              <motion.button {...tap} type="button" onClick={back} disabled={sending} className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/50">
                <ArrowLeft size={16} /> {x.again}
              </motion.button>
            </Card>
          )}

          {found && !done && (
            <>
              <Card>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mute">{x.yours}</p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="font-display text-2xl font-semibold">{found.name}</h2>
                  <button type="button" onClick={reset} className="text-sm font-semibold text-brick-600 hover:underline">{x.other}</button>
                </div>
                <p className="mt-1 text-sm text-ink-soft"><span className="font-mono">{found.ref}</span>{found.email && <> · {found.email}</>} · <span className={found.paid ? 'text-[#2f6b3a]' : 'text-brick-600'}>{found.paid ? x.paid : x.pending}</span></p>
                <h3 className="mt-6 text-sm font-semibold text-ink">{x.with}</h3>
                {found.people.length ? (
                  <ul className="mt-2 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white/60">
                    {found.people.map((p) => (
                      <li key={p.row} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${p.type === 'Guest' ? 'bg-marigold-200/60 text-kohl-900' : p.type === 'Driver' ? 'bg-kohl-900 text-sand-50' : 'bg-sand-100 text-ink-soft'}`}>{p.type === 'Guest' ? x.guest : p.type === 'Driver' ? x.driver : x.child}</span>
                        <span className="min-w-0 flex-1"><b className="text-ink">{p.name}</b> <span className="text-sm text-ink-mute">{p.rel}</span></span>
                        {p.type === 'Guest' && found.swapOpen && (
                          <button type="button" onClick={() => { setSwap({ p, g: newG() }); setErrs({}); setSendErr(''); setTimeout(() => document.getElementById('swap')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brick-500 hover:text-brick-600">
                            <Repeat2 size={13} /> {x.change}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-2 text-sm text-ink-mute">{x.none}</p>}
                {!found.swapOpen && haveG > 0 && <p className="mt-3 text-xs text-ink-mute">{x.swapClosed(found.swapLast)}</p>}
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-sand-100/70 px-3.5 py-2.5 text-[13px] leading-relaxed text-ink-soft"><Mail size={15} className="mt-0.5 shrink-0 text-ink-mute" />{x.noDelete}</p>
              </Card>

              <Card>
                <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><IdCard size={21} className="text-brick-500" /> {x.docsH}</h2>
                <p className="mt-2 text-[15px] text-ink-soft">{x.docsLead}</p>
                {!docs && !docsErr && <p className="mt-4 animate-pulse text-sm text-ink-mute">{x.docsLoading}</p>}
                {docs && (
                  <ul className="mt-5 space-y-3">
                    {docs.map((d) => {
                      const anyPeople = d.cards.length > 0 || d.cardPdf;
                      return (
                        <li key={d.ref} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
                          <p className="flex flex-wrap items-baseline gap-x-2 text-sm"><b className="text-ink">{d.main ? x.mainReg : x.addReg}</b> <span className="font-mono text-ink-mute">{d.ref}</span>{d.receiptNo && <span className="text-ink-mute">· {d.receiptNo}</span>}</p>
                          {d.paid ? (
                            <>
                              {d.cards.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {d.cards.map((c) => (
                                    <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brick-500 hover:text-brick-600">
                                      <IdCard size={13} /> {c.name} <span className="font-normal text-ink-mute">({c.type})</span>
                                    </a>
                                  ))}
                                </div>
                              )}
                              <div className="mt-3 flex flex-wrap gap-2">
                                {d.cardPdf && (
                                  <motion.button {...tap} type="button" disabled={!!dl} onClick={() => getDoc(d.ref, 'card')} className="inline-flex items-center gap-2 rounded-full bg-kohl-900 px-4 py-2.5 text-sm font-semibold text-sand-50 transition hover:bg-kohl-950 disabled:opacity-60">
                                    <Download size={15} /> {dl === d.ref + 'card' ? x.saving : x.cardPdf}
                                  </motion.button>
                                )}
                                {d.receipt && (
                                  <motion.button {...tap} type="button" disabled={!!dl} onClick={() => getDoc(d.ref, 'receipt')} className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink/50 disabled:opacity-60">
                                    <Receipt size={15} /> {dl === d.ref + 'receipt' ? x.saving : x.receipt}
                                  </motion.button>
                                )}
                              </div>
                              {!anyPeople && (d.guests > 0 || (d.main && !d.cards.length)) && <p className="mt-2 text-xs text-ink-mute">{x.cardWait}</p>}
                              {!anyPeople && !d.main && d.guests === 0 && <p className="mt-2 text-xs text-ink-mute">{x.noCardNeeded}</p>}
                            </>
                          ) : <p className="mt-2 text-sm text-brick-600">{x.notYet}</p>}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {docsErr && <p className="mt-4 rounded-xl bg-brick-500/10 p-3 text-sm font-medium text-brick-700" role="alert">{docsErr}</p>}
              </Card>

              <AnimatePresence>
                {swap && (
                  <motion.section id="swap" key="swap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.4, ease }} className="card scroll-mt-28 p-6 md:p-8">
                    <h2 className="font-display text-2xl font-semibold">{x.swapH} <span className="text-brick-600">{swap.p.name}</span></h2>
                    <p className="mt-2 text-sm text-ink-soft">{x.swapLead(found.swapLast)}</p>
                    <div className="mt-6">
                      <GuestFields g={swap.g} i="s" x={x} errs={errs} busy={busy.ps}
                        set={(k, v) => setSwap((s) => (s ? { ...s, g: { ...s.g, [k]: v } } : s))}
                        pick={(f) => pickPhoto('ps', f, (p) => setSwap((s) => (s ? { ...s, g: { ...s.g, photo: p } } : s)))} />
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <motion.button {...tap} type="button" onClick={sendSwap} disabled={sending} className={btn}><Send size={16} /> {sending ? x.sending : x.swapSend}</motion.button>
                      <button type="button" onClick={() => { setSwap(null); setErrs({}); }} className="px-3 py-2 text-sm font-semibold text-ink-soft hover:text-ink">{x.cancel}</button>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>

              {!swap && (
                <Card>
                  <h2 className="font-display text-2xl font-semibold">{x.addH}</h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{x.addLead}</p>
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    <Counter label={x.guests} sub={x.guestsSub} price={`${inr(GUEST_FEE)} ${x.each}`} value={guests.length} max={Math.max(0, MAX_GUESTS - haveG)} onChange={setCount} icon={<Users size={18} />} />
                    <Counter label={x.kids} sub={x.kidsSub} price={x.free} value={kids.length} max={Math.max(0, MAX_CHILDREN - haveK)} onChange={setKidCount} icon={<Heart size={18} />} />
                    <Counter label={x.drivers} sub={x.driversSub} price={`${inr(DRIVER_FEE)} ${x.each}`} value={drivers.length} max={Math.max(0, MAX_DRIVERS - haveD)} onChange={setDrvCount} icon={<Car size={18} />} />
                  </div>
                  <p className="mt-3 text-[13px] text-ink-mute">{x.addLeadD}</p>
                  <Err msg={errs.none} />
                  <AnimatePresence initial={false}>
                    {guests.map((g, i) => (
                      <motion.div key={'g' + i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
                        <div className="mt-4 rounded-2xl border border-ink/10 bg-white/50 p-4">
                          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brick-500">{x.guest} {haveG + i + 1} · {inr(GUEST_FEE)}</p>
                          <GuestFields g={g} i={`g${i}`} x={x} errs={errs} busy={busy[`pg${i}`]}
                            set={(k, v) => setGuests((s) => s.map((r, j) => (j === i ? { ...r, [k]: v } : r)))}
                            pick={(f) => pickPhoto(`pg${i}`, f, (p) => setGuests((s) => s.map((r, j) => (j === i ? { ...r, photo: p } : r))))} />
                        </div>
                      </motion.div>
                    ))}
                    {kids.map((c, i) => (
                      <motion.div key={'c' + i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
                        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white/50 p-4 sm:grid-cols-2">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brick-500 sm:col-span-2">{x.child} {haveK + i + 1} · {x.free}</p>
                          <Field id={`ck${i}`} label={x.cName} err={errs[`ck${i}`]}>
                            <Input id={`ck${i}`} value={c.name} maxLength={60} autoComplete="off" err={errs[`ck${i}`]}
                              onChange={(v) => setKids((s) => s.map((r, j) => (j === i ? { ...r, name: v } : r)))} onBlur={() => setKids((s) => s.map((r, j) => (j === i ? { ...r, name: tidy(r.name) } : r)))} />
                          </Field>
                          <Field id={`ca${i}`} label={x.age} err={errs[`ca${i}`]}>
                            <Select id={`ca${i}`} value={c.age} options={AGES} ph={x.relPick} err={errs[`ca${i}`]} onChange={(v) => setKids((s) => s.map((r, j) => (j === i ? { ...r, age: v } : r)))} />
                          </Field>
                          <div className="sm:col-span-2"><span className="text-sm font-semibold">{x.food}</span><Chips label={x.food} options={FOOD} value={c.food} onChange={(v) => setKids((s) => s.map((r, j) => (j === i ? { ...r, food: v } : r)))} /></div>
                        </div>
                      </motion.div>
                    ))}
                    {drivers.map((d, i) => (
                      <motion.div key={'d' + i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
                        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white/50 p-4 sm:grid-cols-2">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brick-500 sm:col-span-2">{x.driver} {haveD + i + 1} · {inr(DRIVER_FEE)}</p>
                          <Field id={`dn${i}`} label={x.dName} hint={x.dNameHint} err={errs[`dn${i}`]}>
                            <Input id={`dn${i}`} value={d.name} maxLength={60} autoComplete="off" err={errs[`dn${i}`]}
                              onChange={(v) => setDrivers((s) => s.map((r, j) => (j === i ? { ...r, name: v } : r)))} onBlur={() => setDrivers((s) => s.map((r, j) => (j === i ? { ...r, name: tidy(r.name) } : r)))} />
                          </Field>
                          <Field id={`dm${i}`} label={x.dPhone} hint={x.opt} err={errs[`dm${i}`]}>
                            <Input id={`dm${i}`} type="tel" inputMode="numeric" maxLength={14} value={d.phone} err={errs[`dm${i}`]} onChange={(v) => setDrivers((s) => s.map((r, j) => (j === i ? { ...r, phone: v.replace(/[^\d +]/g, '') } : r)))} />
                          </Field>
                          {i === 0 && (
                            <Field id="veh" label={x.vehicle} hint={x.opt}>
                              <Input id="veh" value={vehicle} maxLength={20} autoComplete="off" placeholder="WB 00 X 0000" onChange={setVehicle} />
                            </Field>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {total > 0 && (
                    <div className="mt-6 rounded-2xl bg-kohl-950 p-5 text-sand-50">
                      <p className="flex items-baseline justify-between gap-3"><span className="text-sm text-sand-200/80">{x.total}</span><span className="font-display text-3xl font-semibold">{inr(total)}</span></p>
                      <div className="mt-4 grid gap-2" role="radiogroup">
                        {[{ v: false, l: x.payBank }, { v: true, l: x.payCash }].map((o) => (
                          <button key={String(o.v)} type="button" role="radio" aria-checked={cash === o.v} onClick={() => setCash(o.v)}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cash === o.v ? 'border-marigold-400 bg-white/10' : 'border-white/15 hover:border-white/35'}`}>
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${cash === o.v ? 'border-marigold-400 bg-marigold-400 text-kohl-900' : 'border-sand-200/50'}`}>{cash === o.v && <Check size={12} strokeWidth={3} />}</span>
                            {o.l}
                          </button>
                        ))}
                      </div>
                      {cash && (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 [&_span]:text-sand-100">
                          <Field id="cn" label={x.cashName}><Input id="cn" value={cashF.name} maxLength={60} placeholder="Dr. …" onChange={(v) => setCashF((s) => ({ ...s, name: v }))} /></Field>
                          <Field id="cm" label={x.cashMob}><Input id="cm" type="tel" inputMode="numeric" maxLength={14} value={cashF.mobile} onChange={(v) => setCashF((s) => ({ ...s, mobile: v.replace(/[^\d +]/g, '') }))} /></Field>
                          <Field id="ce" label={x.cashMail}><Input id="ce" type="email" inputMode="email" maxLength={80} value={cashF.email} onChange={(v) => setCashF((s) => ({ ...s, email: v.trim() }))} /></Field>
                        </div>
                      )}
                      {errs.cash && <p role="alert" className="mt-3 text-sm font-medium text-marigold-200">{errs.cash}</p>}
                    </div>
                  )}

                  <motion.button {...tap} type="button" onClick={sendAddon} disabled={sending || (!guests.length && !kids.length && !drivers.length)} className={btn + ' mt-6'}>
                    <Send size={16} /> {sending ? x.sending : x.send}
                  </motion.button>
                </Card>
              )}
            </>
          )}

          <p className="text-sm text-ink-mute">
            {x.help} <a href={`tel:+91${site.contactPhone}`} className="font-semibold text-ink hover:text-brick-600">+91 {site.contactPhone}</a> ({site.contactName}) · <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink hover:text-brick-600">WhatsApp</a>
          </p>
        </div>
      </div>

      {crop && (
        <CropModal src={crop.src} kind="guest" maxOut={GUEST_OPTS.max} quality={GUEST_OPTS.q}
          onCancel={() => setCrop(null)} onDone={(p) => { crop.put(p); setCrop(null); }} />
      )}
    </section>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Shell hideFloating>
        <Modify />
      </Shell>
    </MotionConfig>
  </React.StrictMode>,
);
