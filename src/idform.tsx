/* bengalvets.org/crew   — crew / staff enrolment for an ID card (+ "check my card")
   bengalvets.org/guests — a delegate adds the photo, mobile and e-mail of each guest for their ID cards
   Both talk to the "54th Reunion – ID cards & gate" Apps Script (public actions, no PIN). */
import React, { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BadgeCheck, Camera, Check, ChevronRight, IdCard, Languages, Loader2, Phone, Search, ShieldCheck, UserPlus } from 'lucide-react';
import { api } from './gate-api';
import { CropModal, loadSource, type Pic, type Src } from './photo-crop';
import './index.css';
import { logoRow } from './logo-files';

const ease = [0.16, 1, 0.3, 1] as const;
const tap = { whileHover: { scale: 1.02, y: -2 }, whileTap: { scale: 0.98 } };
const MODE: 'crew' | 'guests' = /\/guests/.test(location.pathname) ? 'guests' : 'crew';
const HELP = 'Dr. Sourav Chandra, Office Secretary, +91 94333 30888';
const HELP_BN = 'ডা. সৌরভ চন্দ্র, অফিস সেক্রেটারি, +91 94333 30888';

/* Language: the crew page opens in Bengali (NRS 05.12.2026), with an English button at the top. The guest page stays English. */
type Lang = 'bn' | 'en';
const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });
const useT = () => { const { lang } = useContext(LangCtx); return (en: ReactNode, bn: ReactNode) => (lang === 'bn' ? bn : en); };
const useTs = () => { const { lang } = useContext(LangCtx); return (en: string, bn: string) => (lang === 'bn' ? bn : en); };
function LangProvider({ children, start }: { children: ReactNode; start: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => { if (start === 'en') return 'en'; try { const v = localStorage.getItem('crew.lang'); return v === 'en' || v === 'bn' ? v : start; } catch { return start; } });
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem('crew.lang', l); } catch {} };
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}
function LangToggle() {
  const { lang, setLang } = useContext(LangCtx);
  return (
    <div role="group" aria-label="Language" className="relative flex items-center rounded-full border border-ink/10 bg-white/70 p-1 text-[13px] font-bold shadow-sm backdrop-blur-md">
      <Languages size={15} className="mx-1.5 text-ink-mute" aria-hidden />
      {([['bn', 'বাংলা'], ['en', 'English']] as const).map(([k, t]) => (
        <motion.button key={k} type="button" whileTap={{ scale: 0.96 }} onClick={() => setLang(k)} aria-pressed={lang === k}
          className={`relative z-10 rounded-full px-3 py-1.5 transition ${lang === k ? 'text-sand-50' : 'text-ink-soft'}`}>
          {lang === k && <motion.span layoutId="langpill" transition={{ duration: 0.4, ease }} className="absolute inset-0 -z-10 rounded-full bg-brick-600" />}
          {t}
        </motion.button>
      ))}
    </div>
  );
}
/* Same team names as the live tracker on /reception (src/reception-data.ts CREW). */
const ROLES = ['Security team', 'Registration team', 'Children’s arena', 'Stall management', 'Cleaning staff', 'Cooking staff',
  'Serving staff', 'Decoration staff', 'Light', 'Sound', 'Stage management', 'Medical / first aid', 'Volunteer', 'Other'];
const ROLES_BN: Record<string, string> = {
  'Security team': 'নিরাপত্তা দল (গার্ড / বাউন্সার)', 'Registration team': 'রেজিস্ট্রেশন দল', 'Children’s arena': 'শিশুদের খেলার জায়গা',
  'Stall management': 'স্টল ব্যবস্থাপনা', 'Cleaning staff': 'পরিষ্কারের কর্মী', 'Cooking staff': 'রান্নার কর্মী', 'Serving staff': 'খাবার পরিবেশন',
  'Decoration staff': 'সাজসজ্জার কর্মী', Light: 'লাইট', Sound: 'সাউন্ড', 'Stage management': 'মঞ্চ ব্যবস্থাপনা',
  'Medical / first aid': 'চিকিৎসা / ফার্স্ট এইড', Volunteer: 'স্বেচ্ছাসেবক', Other: 'অন্য কাজ',
};
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;
const mob10 = (v: string) => { let d = v.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
const mobOk = (v: string) => /^[6-9]\d{9}$/.test(mob10(v));
const errText = (e: any) => (e?.message && !/fetch|abort|network|json/i.test(e.message) ? String(e.message).replace(/\.\.+$/, '.') : 'Could not connect. Please check the internet and try again.');
const PHOTO = { max: 900, q: 0.88 };
const dataUrl = (p: Pic) => `data:${p.type};base64,${p.data}`;

/* ───────────── small UI kit ───────────── */
const inputCls = (bad: boolean) =>
  `mt-1.5 w-full rounded-xl border bg-white/90 px-4 py-3 text-[16px] text-ink shadow-sm outline-none transition placeholder:text-ink-mute/60 focus:border-marigold-500 focus:ring-4 focus:ring-marigold-300/40 ${bad ? 'border-brick-500' : 'border-ink/15'}`;
function Field({ id, label, hint, req, value, onChange, err, type = 'text', inputMode, placeholder, max = 80, autoComplete }: {
  id: string; label: string; hint?: string; req?: boolean; value: string; onChange: (v: string) => void; err?: string; type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; placeholder?: string; max?: number; autoComplete?: string;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-semibold text-ink">{label}{req && <span className="text-brick-500"> *</span>}{hint && <span className="ml-1.5 font-normal text-ink-mute">({hint})</span>}</span>
      <input id={id} type={type} value={value} maxLength={max} inputMode={inputMode} placeholder={placeholder} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} className={inputCls(!!err)} aria-invalid={!!err} />
      <AnimatePresence>{err && <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1 block text-[13px] font-medium text-brick-600">{err}</motion.span>}</AnimatePresence>
    </label>
  );
}
function Btn({ children, busy, onClick, type = 'button', ghost }: { children: ReactNode; busy?: boolean; onClick?: () => void; type?: 'button' | 'submit'; ghost?: boolean }) {
  return (
    <motion.button type={type} {...tap} disabled={busy} onClick={onClick}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-bold shadow-lg transition disabled:opacity-60 sm:w-auto ${ghost ? 'border border-ink/15 bg-white/70 text-ink shadow-black/5' : 'bg-brick-600 text-sand-50 shadow-brick-700/25 hover:bg-brick-500'}`}>
      {busy && <Loader2 size={18} className="animate-spin" />}{children}
    </motion.button>
  );
}
function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}
    className={`rounded-[28px] border border-white/70 bg-white/65 p-5 shadow-2xl shadow-ink/10 backdrop-blur-md sm:p-7 ${className}`}>{children}</motion.section>;
}
function Banner({ kind, children }: { kind: 'err' | 'ok' | 'info'; children: ReactNode }) {
  const c = kind === 'err' ? 'border-brick-500/30 bg-brick-500/10 text-brick-700' : kind === 'ok' ? 'border-emerald-600/25 bg-emerald-50 text-emerald-900' : 'border-marigold-500/40 bg-marigold-200/40 text-ink';
  return <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl border px-4 py-3 text-[14.5px] leading-relaxed ${c}`}>{children}</motion.div>;
}

/* photo picker with the same cropper as the registration page */
function usePhoto() {
  const [crop, setCrop] = useState<null | { src: Src; put: (p: Pic) => void }>(null);
  const [busy, setBusy] = useState('');
  const pick = async (slot: string, file: File, put: (p: Pic) => void, setErr: (m: string) => void) => {
    setBusy(slot); setErr('');
    try { const src = await loadSource(file, 200); setCrop({ src, put }); }
    catch (x: any) { setErr(x?.message || 'Could not read this photo.'); }
    finally { setBusy(''); }
  };
  const modal = crop && <CropModal src={crop.src} kind="guest" maxOut={PHOTO.max} quality={PHOTO.q}
    onDone={(p) => { crop.put(p); setCrop(null); }} onCancel={() => setCrop(null)} />;
  return { pick, busy, modal };
}
function PhotoBox({ id, pic, have, busy, err, onFile, label = 'Photo' }: { id: string; pic?: Pic; have?: boolean; busy?: boolean; err?: string; onFile: (f: File) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const t = useTs();
  return (
    <div>
      <input ref={ref} id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
      <motion.button type="button" {...tap} onClick={() => ref.current?.click()} aria-label={label}
        className={`relative flex aspect-[4/5] w-28 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition sm:w-32 ${pic ? 'border-transparent' : err ? 'border-brick-500 bg-white/70' : 'border-ink/20 bg-white/60 hover:border-marigold-500'}`}>
        {pic ? <img src={pic.preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
          : busy ? <Loader2 className="animate-spin text-ink-mute" />
          : <><Camera size={22} className="text-brick-500" /><span className="mt-1.5 px-2 text-[12px] font-semibold leading-tight text-ink-soft">{have ? t('Photo received. Tap to change', 'ছবি পেয়েছি। বদলাতে টিপুন') : t('Add photo', 'ছবি দিন')}</span></>}
        {pic && <span className="absolute bottom-1.5 right-1.5 rounded-full bg-kohl-900/80 px-2 py-0.5 text-[11px] font-semibold text-sand-50">{t('Change', 'বদলান')}</span>}
        {have && !pic && <BadgeCheck size={18} className="absolute right-1.5 top-1.5 text-emerald-600" />}
      </motion.button>
      {err && <span className="mt-1 block max-w-[8rem] text-[12.5px] font-medium text-brick-600">{err}</span>}
    </div>
  );
}

/* ───────────── page frame ───────────── */
function Frame({ kicker, title, lead, children, toggle }: { kicker: ReactNode; title: ReactNode; lead: ReactNode; children: ReactNode; toggle?: boolean }) {
  const t = useT();
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-sand-50 text-ink">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(239,171,44,0.28),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -right-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(168,64,46,0.16),transparent)]" />
      <main className="relative mx-auto max-w-2xl px-5 pb-20 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pt-10">
        <div className="flex items-center justify-between gap-3">
        <a href="/" className="inline-flex min-w-0 items-center gap-3">
          <span className="flex shrink-0 -space-x-2">
            {logoRow.map((l) => <img key={l.sm} src={l.sm} srcSet={l.srcSet} sizes="36px" alt="" className="h-9 w-9 rounded-full bg-white object-contain p-[2px] ring-2 ring-sand-50" />)}
          </span>
          <span className={`min-w-0 text-[13px] font-semibold leading-tight text-ink-soft ${toggle ? 'hidden sm:inline' : ''}`}>{t('54th Reunion', '৫৪তম রিইউনিয়ন')}<br /><span className="font-normal text-ink-mute">{t('Sun 10 Jan 2027 · Belgachia', 'রবি, ১০ জানুয়ারি ২০২৭ · বেলগাছিয়া')}</span></span>
        </a>
        {toggle && <LangToggle />}
        </div>
        <motion.div initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }} className="mt-9">
          <motion.p variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }} className="font-mono text-xs uppercase tracking-widest text-brick-500">{kicker}</motion.p>
          <motion.h1 variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }} className="mt-3 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">{title}</motion.h1>
          <motion.div variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }} className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">{lead}</motion.div>
        </motion.div>
        <div className="mt-8 space-y-5">{children}</div>
        <p className="mt-10 flex items-center gap-2 text-[13px] text-ink-mute"><Phone size={14} /> {t(<>Help: {HELP}</>, <>সাহায্য: {HELP_BN}</>)}</p>
      </main>
    </div>
  );
}

/* ───────────── CREW ───────────── */
type Done = { no: string; name: string; already?: boolean };
function Crew() {
  const [tab, setTab] = useState<'enrol' | 'check'>(location.hash === '#check' ? 'check' : 'enrol');
  const t = useT(), ts = useTs();
  return (
    <Frame toggle kicker={t('Crew & staff · ID card', 'ক্রু ও কর্মী · আইডি কার্ড')} title={t('Crew enrolment', 'ক্রু এনরোলমেন্ট')}
      lead={t(<>Everyone who works at the reunion needs an ID card: kids’ play area, cleaning, security, bouncers, food service, kitchen, outside management and more. Fill this once. After the organisers check it, your card with QR code will be ready. The card lets you go in and out. Your meals come with 3 paper coupons (tiffin, lunch, dinner). The food court is not for crew.</>,
        <>রিইউনিয়নে যাঁরা কাজ করবেন, সবার আইডি কার্ড লাগবে: বাচ্চাদের খেলার জায়গা, পরিষ্কার-পরিচ্ছন্নতা, সিকিউরিটি, বাউন্সার, খাবার পরিবেশন, রান্নাঘর, বাইরের ব্যবস্থাপনা ইত্যাদি। এই ফর্মটি একবার ভরুন। আয়োজকরা দেখে নেওয়ার পর কিউআর কোড-সহ আপনার কার্ড তৈরি হবে। কার্ড দেখিয়ে ভিতরে ঢোকা ও বেরোনো যাবে। খাবার পাবেন ৩টি কাগজের কুপনে (টিফিন, লাঞ্চ, ডিনার)। ফুড কোর্ট ক্রুদের জন্য নয়।</>)}>
      <div className="relative flex rounded-full border border-ink/10 bg-white/60 p-1 backdrop-blur-md">
        {([['enrol', ts('Enrol for a card', 'কার্ডের জন্য নাম দিন'), UserPlus], ['check', ts('Check my card', 'আমার কার্ড দেখুন'), Search]] as const).map(([k, label, Icon]) => (
          <button key={k} type="button" onClick={() => { setTab(k); history.replaceState(null, '', k === 'check' ? '#check' : location.pathname); }}
            className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${tab === k ? 'text-sand-50' : 'text-ink-soft'}`}>
            {tab === k && <motion.span layoutId="crewtab" transition={{ duration: 0.45, ease }} className="absolute inset-0 -z-10 rounded-full bg-kohl-900" />}
            <Icon size={16} />{label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
          {tab === 'enrol' ? <CrewEnrol /> : <CrewCheck />}
        </motion.div>
      </AnimatePresence>
    </Frame>
  );
}

function CrewEnrol() {
  const blank = { name: '', mobile: '', email: '', role: '', roleOther: '', team: '', refBy: '', ok: false };
  const [f, setF] = useState(blank);
  const [pic, setPic] = useState<Pic>();
  const [photoErr, setPhotoErr] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState<Done | null>(null);
  const ph = usePhoto();
  const set = (k: keyof typeof blank) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const t = useT(), ts = useTs();
  const { lang } = useContext(LangCtx);
  const e: Record<string, string> = {};
  if (f.name.trim().length < 3) e.name = ts('Write the full name.', 'পুরো নাম লিখুন।');
  if (!mobOk(f.mobile)) e.mobile = ts('Write a 10-digit mobile number.', '১০ সংখ্যার মোবাইল নম্বর লিখুন।');
  if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) e.email = ts('Check the e-mail.', 'ই-মেলটি ঠিক আছে কি না দেখুন।');
  if (!f.role) e.role = ts('Choose the work.', 'কাজটি বেছে নিন।');
  if (f.role === 'Other' && f.roleOther.trim().length < 3) e.roleOther = ts('Write the work.', 'কাজটি লিখুন।');
  if (!pic) e.photo = ts('A photo is needed.', 'ছবি দিতে হবে।');
  if (!f.ok) e.ok = ts('Please tick this.', 'এখানে টিক দিন।');
  const show = (k: string) => (tried ? e[k] : undefined);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setTried(true); setMsg('');
    if (Object.keys(e).length) { setMsg(ts('Please fill the boxes marked in red.', 'লাল দাগ দেওয়া ঘরগুলো ভরুন।')); return; }
    setBusy(true);
    try {
      const r = await api<{ nos: Done[] }>({ action: 'enrol', kind: 'crew', team: f.team, refBy: f.refBy,
        people: [{ name: f.name, mobile: mob10(f.mobile), email: f.email.trim(), role: f.role, roleOther: f.roleOther, photo: dataUrl(pic!) }] }, 45000);
      setDone(r.nos[0]); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (x) { setMsg(errText(x)); } finally { setBusy(false); }
  };

  if (done) return (
    <Card className="text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-700/30"><Check size={30} strokeWidth={3} /></motion.div>
      <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight">{done.already ? t('You are already enrolled', 'আপনার নাম আগেই দেওয়া আছে') : t('Thank you. We have your details.', 'ধন্যবাদ। আপনার তথ্য পেয়েছি।')}</h2>
      <p className="mt-3 text-ink-soft">{t('Your enrolment number', 'আপনার এনরোলমেন্ট নম্বর')}</p>
      <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-brick-600">{done.no}</p>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">{t(<>Please save this number. The organisers will check your details. Then open <b>bengalvets.org/crew</b>, tap <b>Check my card</b>, and see your ID card. You can also collect a printed card on the day.</>,
        <>নম্বরটি রেখে দিন। আয়োজকরা আপনার তথ্য দেখে নেবেন। তারপর <b>bengalvets.org/crew</b> খুলে <b>আমার কার্ড দেখুন</b> টিপলে আপনার আইডি কার্ড দেখতে পাবেন। অনুষ্ঠানের দিন ছাপানো কার্ডও নিতে পারবেন।</>)}</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Btn onClick={() => { setF(blank); setPic(undefined); setTried(false); setDone(null); }}><UserPlus size={17} /> {t('Enrol another person', 'আরেকজনের নাম দিন')}</Btn>
      </div>
    </Card>
  );

  return (
    <form onSubmit={submit} noValidate>
      {ph.modal}
      <Card>
        <div className="flex gap-5">
          <PhotoBox id="cphoto" pic={pic} busy={ph.busy === 'c'} err={show('photo') || photoErr} onFile={(file) => ph.pick('c', file, setPic, setPhotoErr)} />
          <div className="min-w-0 flex-1 text-[14px] leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">{t('Photo for the ID card', 'আইডি কার্ডের ছবি')}</p>
            <p className="mt-1">{t('Face clearly seen, looking straight. A phone selfie in good light is fine.', 'মুখ পরিষ্কার দেখা যাবে, সোজা তাকিয়ে। ভালো আলোয় তোলা মোবাইলের সেলফি চলবে।')}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="cname" label={ts('Full name', 'পুরো নাম')} req value={f.name} onChange={set('name')} err={show('name')} autoComplete="name" max={60} />
          <Field id="cmob" label={ts('Mobile number', 'মোবাইল নম্বর')} req type="tel" inputMode="numeric" value={f.mobile} onChange={(v) => set('mobile')(v.replace(/[^\d +]/g, ''))} err={show('mobile')} max={14} autoComplete="tel" />
          <Field id="cmail" label={ts('E-mail', 'ই-মেল')} hint={ts('optional', 'না দিলেও চলবে')} type="email" inputMode="email" value={f.email} onChange={set('email')} err={show('email')} autoComplete="email" />
          <Field id="cteam" label={ts('Agency / company / team', 'এজেন্সি / কোম্পানি / দল')} hint={ts('optional', 'না দিলেও চলবে')} value={f.team} onChange={set('team')} max={70} />
        </div>
        <div className="mt-5">
          <span className="text-sm font-semibold text-ink">{t('Your work at the reunion', 'রিইউনিয়নে আপনার কাজ')}<span className="text-brick-500"> *</span></span>
          <div role="radiogroup" aria-label="Work" className="mt-2 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <motion.button key={r} type="button" whileTap={{ scale: 0.96 }} role="radio" aria-checked={f.role === r} onClick={() => set('role')(r)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${f.role === r ? 'border-kohl-900 bg-kohl-900 text-sand-50' : show('role') ? 'border-brick-500/60 bg-white/70 text-ink-soft' : 'border-ink/15 bg-white/70 text-ink-soft hover:border-ink/40'}`}>
                {f.role === r && <Check size={13} className="-ml-1 mr-1 inline" strokeWidth={3} />}{lang === 'bn' ? ROLES_BN[r] || r : r}
              </motion.button>
            ))}
          </div>
          {show('role') && <span className="mt-1 block text-[13px] font-medium text-brick-600">{show('role')}</span>}
          <AnimatePresence>{f.role === 'Other' && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-3">
            <Field id="crole" label={ts('What work?', 'কী কাজ?')} req value={f.roleOther} onChange={set('roleOther')} err={show('roleOther')} max={40} />
          </motion.div>}</AnimatePresence>
        </div>
        <div className="mt-4"><Field id="cref" label={ts('Which organiser asked you to come?', 'কোন আয়োজক আপনাকে আসতে বলেছেন?')} hint={ts('optional', 'না দিলেও চলবে')} value={f.refBy} onChange={set('refBy')} max={70} placeholder={ts('Name of the organiser or sub-committee', 'আয়োজক বা সাব-কমিটির নাম')} /></div>
        <label className={`mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${f.ok ? 'border-marigold-500 bg-marigold-200/30' : show('ok') ? 'border-brick-500 bg-white/60' : 'border-ink/10 bg-white/60'}`}>
          <input type="checkbox" checked={f.ok} onChange={(x) => set('ok')(x.target.checked)} className="peer sr-only" />
          <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${f.ok ? 'border-brick-500 bg-brick-500 text-white' : 'border-ink/25 bg-white'}`}>{f.ok && <Check size={16} strokeWidth={3} />}</span>
          <span className="text-[14.5px] leading-relaxed text-ink-soft">{t('My photo and details are true. They will be used only for my reunion ID card and entry on the day.', 'আমার ছবি ও তথ্য সত্যি। এগুলো শুধু আমার রিইউনিয়ন আইডি কার্ড আর অনুষ্ঠানের দিন ঢোকার জন্য ব্যবহার হবে।')}</span>
        </label>
        {msg && <div className="mt-4"><Banner kind="err">{msg}</Banner></div>}
        <div className="mt-6"><Btn type="submit" busy={busy}><ShieldCheck size={18} /> {t('Send for my ID card', 'আইডি কার্ডের জন্য পাঠান')}</Btn></div>
      </Card>
    </form>
  );
}

function CrewCheck() {
  const [no, setNo] = useState(''); const [mob, setMob] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const [res, setRes] = useState<null | { no: string; name: string; status: string; link?: string }>(null);
  const t = useT(), ts = useTs();
  const go = async (ev: React.FormEvent) => {
    ev.preventDefault(); setMsg(''); setRes(null);
    if (!mobOk(mob)) { setMsg(ts('Write the 10-digit mobile number you gave.', 'যে ১০ সংখ্যার মোবাইল নম্বর দিয়েছিলেন, সেটি লিখুন।')); return; }
    setBusy(true);
    try { setRes(await api({ action: 'enrolStatus', no: no.trim(), mobile: mob10(mob) }, 25000)); }
    catch (x) { setMsg(errText(x)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={go} noValidate>
      <Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="kmob" label={ts('Mobile number', 'মোবাইল নম্বর')} req type="tel" inputMode="numeric" value={mob} onChange={(v) => setMob(v.replace(/[^\d +]/g, ''))} max={14} />
          <Field id="kno" label={ts('Enrolment no.', 'এনরোলমেন্ট নম্বর')} hint={ts('if you have it', 'থাকলে')} value={no} onChange={(v) => setNo(v.toUpperCase())} placeholder="CR-XXXXX" max={10} />
        </div>
        {msg && <div className="mt-4"><Banner kind="err">{msg}</Banner></div>}
        {res && <div className="mt-4">
          {res.link ? <Banner kind="ok"><b>{res.name}</b>{t(', your ID card is ready.', ', আপনার আইডি কার্ড তৈরি।')}
            <a href={res.link} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 font-bold text-white sm:w-auto"><IdCard size={18} /> {t('Open my ID card', 'আমার আইডি কার্ড খুলুন')} <ChevronRight size={16} /></a></Banner>
            : <Banner kind={res.status === 'Rejected' ? 'err' : 'info'}><b>{res.name}</b> ({res.no}): {res.status === 'Pending' ? ts('the organisers have not checked it yet. Please look again later.', 'আয়োজকরা এখনও দেখেননি। পরে আবার দেখুন।') : res.status === 'Rejected' ? ts('this enrolment was not accepted. Please talk to the organiser who asked you to come.', 'এই এনরোলমেন্ট গ্রহণ করা হয়নি। যে আয়োজক আপনাকে আসতে বলেছেন, তাঁর সঙ্গে কথা বলুন।') : ts('approved. Your card is being made. Please look again in 15 minutes.', 'অনুমোদিত। কার্ড তৈরি হচ্ছে। ১৫ মিনিট পরে আবার দেখুন।')}</Banner>}
        </div>}
        <div className="mt-6"><Btn type="submit" busy={busy}><Search size={17} /> {t('Check', 'দেখুন')}</Btn></div>
      </Card>
    </form>
  );
}

/* ───────────── GUESTS ───────────── */
type G = { n: number; name: string; relation: string; hasPhoto: boolean; phone: string; email: string; pic?: Pic; err?: Record<string, string> };
function Guests() {
  const q = new URLSearchParams(location.search);
  const [ref, setRef] = useState((q.get('ref') || '').toUpperCase());
  const [mob, setMob] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const [data, setData] = useState<null | { delegate: string; ref: string; guests: G[] }>(null);
  const [saved, setSaved] = useState(false);
  const [photoErr, setPhotoErr] = useState<Record<number, string>>({});
  const ph = usePhoto();

  const find = async (ev: React.FormEvent) => {
    ev.preventDefault(); setMsg('');
    if (!/^BVR54-RG-[A-Z0-9]{4,10}$/.test(ref.trim())) { setMsg('Write the registration no. as on your e-mail, like BVR54-RG-AB12CD.'); return; }
    if (!mobOk(mob)) { setMsg('Write the 10-digit mobile number you gave in the registration form.'); return; }
    setBusy(true);
    try { const r = await api<{ delegate: string; ref: string; guests: G[] }>({ action: 'guestFind', ref: ref.trim(), mobile: mob10(mob) }, 30000); setData(r); }
    catch (x) { setMsg(errText(x)); } finally { setBusy(false); }
  };
  const upd = (n: number, patch: Partial<G>) => setData((d) => d && { ...d, guests: d.guests.map((g) => (g.n === n ? { ...g, ...patch } : g)) });
  const save = async () => {
    if (!data) return; setMsg('');
    let bad = false;
    const checked = data.guests.map((g) => {
      const err: Record<string, string> = {};
      if (g.name.trim().length < 3) err.name = 'Write the full name.';
      if (!g.pic && !g.hasPhoto) err.photo = 'Photo needed.';
      if (g.phone.trim() && !mobOk(g.phone)) err.phone = '10-digit mobile.';
      if (g.email.trim() && !EMAIL_RE.test(g.email.trim())) err.email = 'Check the e-mail.';
      if (Object.keys(err).length) bad = true;
      return { ...g, err };
    });
    setData({ ...data, guests: checked });
    if (bad) { setMsg('Please fill the boxes marked in red.'); return; }
    setBusy(true);
    try {
      await api({ action: 'guestSave', ref: data.ref || ref.trim(), mobile: mob10(mob), guests: data.guests.map((g) => ({ n: g.n, name: g.name.trim(), phone: mob10(g.phone), email: g.email.trim(), photo: g.pic ? dataUrl(g.pic) : '' })) }, 60000);
      setSaved(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (x) { setMsg(errText(x)); } finally { setBusy(false); }
  };

  return (
    <Frame kicker="Guests · ID cards" title="Your guests’ details"
      lead={<>Every guest aged 10 and above gets an own ID card with photo. Please add a <b>photo</b> of each guest. Mobile and e-mail are optional. These details are used only for the ID cards.</>}>
      {ph.modal}
      {saved ? (
        <Card className="text-center">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-700/30"><Check size={30} strokeWidth={3} /></motion.div>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight">Thank you. Saved.</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">Your guests’ ID cards will carry these photos. The cards come with your receipt e-mail after the payment is checked. If the receipt has already come, the card links in it now show the new photos.</p>
        </Card>
      ) : !data ? (
        <form onSubmit={find} noValidate>
          <Card>
            <p className="text-[15px] leading-relaxed text-ink-soft">Open your registration with the <b>registration no.</b> (it is in your e-mail, like BVR54-RG-AB12CD) and your <b>mobile number</b>.</p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="gref" label="Registration no." req value={ref} onChange={(v) => setRef(v.toUpperCase().replace(/\s/g, ''))} placeholder="BVR54-RG-XXXXXX" max={20} />
              <Field id="gmob" label="Your mobile number" req type="tel" inputMode="numeric" value={mob} onChange={(v) => setMob(v.replace(/[^\d +]/g, ''))} max={14} autoComplete="tel" />
            </div>
            {msg && <div className="mt-4"><Banner kind="err">{msg}</Banner></div>}
            <div className="mt-6"><Btn type="submit" busy={busy}><Search size={17} /> Open my registration</Btn></div>
          </Card>
        </form>
      ) : (
        <>
          <Card>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-mute">{data.ref}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{data.delegate}</p>
            {!data.guests.length && <div className="mt-4"><Banner kind="info">No guest (10 years or above) is in this registration. To add a guest (₹500 each), please contact {HELP}.</Banner></div>}
          </Card>
          <motion.div initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08 } } }} className="space-y-4">
            {data.guests.map((g) => (
              <motion.div key={g.n} variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } }}
                className="rounded-[24px] border border-white/70 bg-white/65 p-5 shadow-xl shadow-ink/10 backdrop-blur-md">
                <p className="font-mono text-xs uppercase tracking-widest text-marigold-600">Guest {g.n}{g.relation ? ' · ' + g.relation : ''}</p>
                <div className="mt-3 flex gap-4">
                  <PhotoBox id={`gp${g.n}`} pic={g.pic} have={g.hasPhoto} busy={ph.busy === 'g' + g.n} err={g.err?.photo || photoErr[g.n]}
                    onFile={(file) => ph.pick('g' + g.n, file, (p) => upd(g.n, { pic: p, err: { ...g.err, photo: '' } }), (m) => setPhotoErr((s) => ({ ...s, [g.n]: m })))} />
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-3">
                    <Field id={`gn${g.n}`} label="Full name" req value={g.name} onChange={(v) => upd(g.n, { name: v })} err={g.err?.name} max={60} />
                    <Field id={`gm${g.n}`} label="Mobile" hint="optional" type="tel" inputMode="numeric" value={g.phone} onChange={(v) => upd(g.n, { phone: v.replace(/[^\d +]/g, '') })} err={g.err?.phone} max={14} />
                    <Field id={`ge${g.n}`} label="E-mail" hint="optional" type="email" inputMode="email" value={g.email} onChange={(v) => upd(g.n, { email: v })} err={g.err?.email} />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          {msg && <Banner kind="err">{msg}</Banner>}
          {!!data.guests.length && <div className="flex flex-col gap-3 sm:flex-row"><Btn busy={busy} onClick={save}><Check size={18} /> Save guest details</Btn><Btn ghost onClick={() => { setData(null); setMsg(''); }}>Back</Btn></div>}
          <p className="text-[13.5px] leading-relaxed text-ink-mute">Children below 10 do not need a card. To add a new guest (₹500 each), please contact {HELP}.</p>
        </>
      )}
    </Frame>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><MotionConfig reducedMotion="user"><LangProvider start={MODE === 'guests' ? 'en' : 'bn'}>{MODE === 'guests' ? <Guests /> : <Crew />}</LangProvider></MotionConfig></React.StrictMode>
);
