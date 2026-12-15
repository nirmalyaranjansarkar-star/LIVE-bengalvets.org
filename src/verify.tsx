/* bengalvets.org/verify — security app for the 54th Reunion: PIN login, back-camera QR scan,
   green / yellow / red result with the same photo as the card, meal packets (once each), offline list,
   and the admin desk (live counts, find / cancel / add cards, print A4 sheets). */
import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { createPortal } from 'react-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ScanLine, LogOut, ShieldCheck, ShieldAlert, ShieldX, Keyboard, RefreshCw, Wifi, WifiOff, Flashlight, X, Loader2,
  DoorOpen, UtensilsCrossed, Package, LayoutDashboard, Search, UserPlus, Printer, ArrowLeft, Camera, Share2, Copy, Ban,
  RotateCcw, Check, Download, Users,
} from 'lucide-react';
import { api, ApiError, GATE_ENDPOINT, sha256hex } from './gate-api';
import { FOODS, IdCard, MEALS, MEALS_BN, TYPES, TYPE_LOOK, parseToken, passUrl, prettyId, type MealKey, type Pass, type PassType, type Food } from './idcard';
import { openCamera, closeCamera, watch, setTorch, hasTorch } from './qr-scan';
import { CropModal, loadSource, type Src } from './photo-crop';
import './index.css';
import './verify.css';
import { logoRow } from './logo-files';

const ease = [0.16, 1, 0.3, 1] as const;
const tap = { whileHover: { scale: 1.02, y: -2 }, whileTap: { scale: 0.98 } };

type Post = 'GATE' | 'COURT' | 'PACKET';
const POSTS: Record<Post, { label: string; bn: string; icon: typeof DoorOpen }> = {
  GATE: { label: 'Main gate', bn: 'মেন গেট', icon: DoorOpen },
  COURT: { label: 'Food court', bn: 'ফুড কোর্ট', icon: UtensilsCrossed },
  PACKET: { label: 'Packet counter', bn: 'প্যাকেট কাউন্টার', icon: Package },
};
type Staff = { name: string; role: 'Admin' | 'Security' };
type Res = 'ok' | 'warn' | 'bad' | 'wait';
type Meals = Partial<Record<MealKey, string>>;
type Result = {
  res: Res; title: string; why?: string; pass?: Pass; photo?: string; meals?: Meals; suggest?: MealKey; only?: MealKey;
  info?: { entries: number; first: string; last: string }; offline?: boolean; manual?: boolean; token?: string;
};
/* [id, hash(token) 20 hex, type, name, line, batch, food, gate, status] */
type RosterRow = [string, string, PassType, string, string, string, Food, 'Yes' | 'No', string];

/* ───── small helpers ───── */
function useLS<T>(key: string, init: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) as T : init; } catch { return init; } });
  const set = useCallback((x: T) => { setV(x); try { localStorage.setItem(key, JSON.stringify(x)); } catch { /* full */ } }, [key]);
  return [v, set];
}
const lsGet = <T,>(k: string, d: T): T => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch { return d; } };
const lsSet = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
const todayKey = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const hm = (d = new Date()) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const cleanId = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
function deviceId() {
  let d = localStorage.getItem('gate.device');
  if (!d) { d = 'P' + Math.random().toString(36).slice(2, 8).toUpperCase(); localStorage.setItem('gate.device', d); }
  return d;
}
const rowToPass = (r: RosterRow): Pass => ({ id: r[0], type: r[2], name: r[3], line: r[4], batch: r[5], food: r[6], gate: r[7], status: r[8] });
const suggestMeal = (): MealKey => { const h = Number(new Date().toLocaleString('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' })); return h < 11.5 ? 'T' : h < 17 ? 'L' : 'D'; };

function beep(kind: Res) {
  try {
    const A = (window as any).AudioContext || (window as any).webkitAudioContext;
    const ctx: AudioContext = (beep as any).ctx || ((beep as any).ctx = new A());
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = kind === 'bad' ? 'square' : 'sine';
    o.frequency.value = kind === 'ok' ? 1320 : kind === 'warn' ? 760 : 220;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (kind === 'bad' ? 0.55 : 0.18));
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.6);
  } catch { /* no sound */ }
  try { navigator.vibrate?.(kind === 'bad' ? [120, 60, 120, 60, 220] : kind === 'warn' ? [90, 60, 90] : 70); } catch { /* none */ }
}

const RES_LOOK: Record<Res, { bg: string; ring: string; icon: typeof ShieldCheck; bn: string }> = {
  ok: { bg: 'bg-emerald-600 text-white', ring: 'ring-emerald-300/40', icon: ShieldCheck, bn: 'ঠিক আছে' },
  warn: { bg: 'bg-amber-400 text-[#1a1208]', ring: 'ring-amber-200/50', icon: ShieldAlert, bn: 'দাঁড়ান, দেখে নিন' },
  bad: { bg: 'bg-red-600 text-white', ring: 'ring-red-300/40', icon: ShieldX, bn: 'অনুমতি নেই' },
  wait: { bg: 'bg-neutral-700 text-white', ring: 'ring-white/10', icon: Loader2, bn: 'দেখা হচ্ছে…' },
};
function bnLine(r: Result, post: Post) {
  if (r.res === 'wait') return 'দেখা হচ্ছে…';
  if (r.res === 'bad') return /already/i.test(r.title) ? 'আগেই নেওয়া হয়েছে। আর দেবেন না।' : 'নকল বা বাতিল কার্ড। ঢুকতে দেবেন না।';
  if (r.res === 'warn') {
    if (/check the face|copy/i.test(r.title + (r.why || ''))) return 'মুখ ভালো করে মিলিয়ে নিন।';
    if (/no entry/i.test(r.title)) return 'ভিতরে ঢোকা নিষেধ। খাবার প্যাকেট কাউন্টারে।';
    if (/food court/i.test(r.title)) return 'ফুড কোর্টে নয়। প্যাকেট কাউন্টারে খাবে।';
    if (/no packets/i.test(r.title)) return 'প্যাকেট নয়। ফুড কোর্টে খাবে।';
    return 'দেখে নিন, দরকারে অ্যাডমিনকে ডাকুন।';
  }
  if (post === 'GATE') return 'আসল কার্ড। মুখ মিলিয়ে ঢুকতে দিন।';
  if (post === 'COURT') return 'ফুড কোর্টে খেতে পারবে।';
  return /given/i.test(r.title) ? 'দেওয়া হলো। আর পাবে না।' : 'খাবার বেছে নিয়ে YES চাপুন।';
}

/* ───── roster (list saved on the phone for offline checks) ───── */
function useRoster(session: string, onLogin: () => void) {
  const [state, setState] = useState<{ at: string; list: RosterRow[] }>(() => lsGet('gate.roster', { at: '', list: [] }));
  const [busy, setBusy] = useState(false);
  const map = useMemo(() => new Map(state.list.map((r) => [r[0], r])), [state]);
  const refresh = useCallback(async () => {
    if (!session) return;
    setBusy(true);
    try {
      const r = await api<{ at: string; list: RosterRow[] }>({ action: 'roster', session }, 30000);
      const s = { at: r.at, list: r.list };
      setState(s); lsSet('gate.roster', s);
    } catch (e) { if (e instanceof ApiError && e.login) onLogin(); }
    finally { setBusy(false); }
  }, [session, onLogin]);
  useEffect(() => { refresh(); const t = setInterval(refresh, 10 * 60 * 1000); return () => clearInterval(t); }, [refresh]);
  return { map, at: state.at, count: state.list.length, refresh, busy };
}

/* ───── offline queue (scans made without internet, sent later) ───── */
type QItem = { token?: string; id?: string; post: Post; at: string; meal?: MealKey; result?: string };
function useQueue(session: string, device: string) {
  const [n, setN] = useState(() => lsGet<QItem[]>('gate.queue', []).length);
  const push = useCallback((it: QItem) => { const q = lsGet<QItem[]>('gate.queue', []); q.push(it); lsSet('gate.queue', q); setN(q.length); }, []);
  const flush = useCallback(async () => {
    const q = lsGet<QItem[]>('gate.queue', []);
    if (!q.length || !session) return;
    const part = q.slice(0, 150);
    try {
      await api({ action: 'sync', session, device, items: part }, 30000);
      const rest = lsGet<QItem[]>('gate.queue', []).slice(part.length);
      lsSet('gate.queue', rest); setN(rest.length);
    } catch { /* try later */ }
  }, [session, device]);
  useEffect(() => { flush(); const t = setInterval(flush, 20000); window.addEventListener('online', flush); return () => { clearInterval(t); window.removeEventListener('online', flush); }; }, [flush]);
  return { pending: n, push, flush };
}

function useOnline() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}

/* keep the screen on while the guard works */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: any = null, gone = false;
    const get = async () => { try { lock = await (navigator as any).wakeLock.request('screen'); } catch { /* not allowed */ } };
    get();
    const vis = () => { if (document.visibilityState === 'visible' && !gone) get(); };
    document.addEventListener('visibilitychange', vis);
    return () => { gone = true; document.removeEventListener('visibilitychange', vis); lock?.release?.(); };
  }, [active]);
}

/* ═════════════════════════════ APP ═════════════════════════════ */

function App() {
  const [session, setSession] = useLS('gate.session', '');
  const [staff, setStaff] = useLS<Staff | null>('gate.staff', null);
  const [view, setView] = useState<'home' | 'admin'>('home');
  const logout = useCallback(() => { setSession(''); setStaff(null); setView('home'); }, [setSession, setStaff]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/verify-sw.js', { scope: '/verify' }).catch(() => {});
  }, []);

  if (!GATE_ENDPOINT) return <Frame><NotReady /></Frame>;
  if (!session || !staff) return <Frame><Login onDone={(s, st) => { setSession(s); setStaff(st); }} /></Frame>;
  return (
    <Frame>
      <AnimatePresence mode="wait">
        {view === 'home'
          ? <motion.div key="home" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease }}>
              <Home session={session} staff={staff} logout={logout} openAdmin={() => setView('admin')} />
            </motion.div>
          : <motion.div key="admin" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease }}>
              <Admin session={session} staff={staff} back={() => setView('home')} logout={logout} />
            </motion.div>}
      </AnimatePresence>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  useEffect(() => { document.body.classList.add('bg-[#0b0908]'); }, []);
  return (
    <div className="gate-app min-h-[100dvh] overflow-x-clip bg-[#0b0908] text-neutral-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(80%_50%_at_50%_0%,rgba(239,171,44,0.10),transparent_70%)]" />
      <div className="relative">{children}</div>
    </div>
  );
}

function Brand({ sub }: { sub?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {logoRow.map((l) => (
          <img key={l.sm} src={l.sm} srcSet={l.srcSet} sizes="32px" alt="" className="h-8 w-8 rounded-full bg-white object-contain p-[2px] ring-2 ring-[#0b0908]" />
        ))}
      </div>
      <div className="leading-tight">
        <div className="font-display text-[17px] font-semibold text-white">54th Reunion</div>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-400">{sub || 'Gate check'}</div>
      </div>
    </div>
  );
}

function NotReady() {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center px-6 py-16">
      <Brand />
      <h1 className="mt-10 font-display text-4xl font-semibold tracking-tight">Not switched on yet</h1>
      <p className="mt-4 text-lg leading-relaxed text-neutral-400">The ID-card scanner is being set up. Please check again soon.</p>
      <p className="mt-2 font-bn text-lg text-neutral-400">স্ক্যানার এখনও চালু হয়নি। একটু পরে আবার দেখুন।</p>
    </div>
  );
}

/* ───── login ───── */
function Login({ onDone }: { onDone: (session: string, st: Staff) => void }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (p: string) => {
    setBusy(true); setErr('');
    try {
      const r = await api<{ session: string; staff: Staff }>({ action: 'login', pin: p });
      onDone(r.session, r.staff);
    } catch (e: any) { setErr(e?.message || 'Could not log in.'); setPin(''); }
    finally { setBusy(false); }
  };
  const press = (k: string) => {
    if (busy) return;
    if (k === 'del') return setPin((p) => p.slice(0, -1));
    const p = (pin + k).slice(0, 6);
    setPin(p);
    if (p.length === 6) go(p);
  };
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-sm flex-col px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
      <Brand sub="Security login" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="mt-12">
        <div className="font-mono text-xs uppercase tracking-widest text-amber-400">Step 1 of 1</div>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-tight">Type your PIN</h1>
        <p className="mt-2 font-bn text-base text-neutral-400">আপনার ৬ সংখ্যার পিন দিন</p>
      </motion.div>
      <div className="mt-8 flex justify-center gap-3" aria-live="polite">
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.span key={i} animate={{ scale: i < pin.length ? 1 : 0.8, opacity: i < pin.length ? 1 : 0.35 }}
            className={`h-4 w-4 rounded-full ${i < pin.length ? 'bg-amber-400' : 'bg-neutral-500'}`} />
        ))}
      </div>
      <div className="mt-3 h-6 text-center text-sm text-red-400">{busy ? <span className="text-neutral-400">Checking…</span> : err}</div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) => k === '' ? <span key={i} /> : (
          <motion.button key={k} {...tap} onClick={() => press(k)} aria-label={k === 'del' ? 'Delete' : k}
            className="h-16 rounded-2xl border border-white/10 bg-white/[0.06] text-2xl font-semibold shadow-lg shadow-black/30 backdrop-blur-md active:bg-white/15">
            {k === 'del' ? '⌫' : k}
          </motion.button>
        ))}
      </div>
      <p className="mt-auto pt-10 text-center text-xs leading-relaxed text-neutral-500">Ask the reunion admin for your PIN. Do not share it.</p>
    </div>
  );
}

/* ═════════════════════════════ HOME (scanner) ═════════════════════════════ */

function Home({ session, staff, logout, openAdmin }: { session: string; staff: Staff; logout: () => void; openAdmin: () => void }) {
  const [post, setPost] = useLS<Post>('gate.post', 'GATE');
  const device = useMemo(deviceId, []);
  const roster = useRoster(session, logout);
  const queue = useQueue(session, device);
  const online = useOnline();
  const [scanning, setScanning] = useState(false);
  const [typing, setTyping] = useState(false);
  const [mine, setMine] = useLS<{ d: string; n: number }>('gate.mine', { d: '', n: 0 });
  const myCount = mine.d === todayKey() ? mine.n : 0;
  const bump = () => setMine({ d: todayKey(), n: myCount + 1 });
  useWakeLock(true);

  const install = useInstall();

  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <Brand />
        <div className="flex items-center gap-2">
          {staff.role === 'Admin' && (
            <motion.button {...tap} onClick={openAdmin} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-semibold">
              <LayoutDashboard className="h-4 w-4" /> Admin
            </motion.button>
          )}
          <motion.button {...tap} onClick={logout} aria-label="Log out" className="rounded-full border border-white/10 bg-white/[0.06] p-2"><LogOut className="h-4 w-4" /></motion.button>
        </div>
      </header>

      <div className="mt-6 text-sm text-neutral-400">On duty: <span className="font-semibold text-white">{staff.name}</span></div>

      {/* post picker */}
      <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-md">
        {(Object.keys(POSTS) as Post[]).map((k) => {
          const P = POSTS[k], on = post === k, Icon = P.icon;
          return (
            <button key={k} onClick={() => setPost(k)} aria-pressed={on} className="relative rounded-xl px-1 py-3 text-center">
              {on && <motion.span layoutId="post-pill" className="absolute inset-0 rounded-xl bg-amber-400" transition={{ duration: 0.45, ease }} />}
              <span className={`relative flex flex-col items-center gap-1 ${on ? 'text-[#1a1208]' : 'text-neutral-300'}`}>
                <Icon className="h-5 w-5" />
                <span className="text-[13px] font-bold leading-tight">{P.label}</span>
                <span className="font-bn text-[11px] leading-none opacity-75">{P.bn}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* big scan button */}
      <div className="mt-10 flex flex-col items-center">
        <motion.button {...tap} onClick={() => setScanning(true)}
          className="group relative flex h-56 w-56 flex-col items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-[#1a1208] shadow-2xl shadow-amber-500/30 ring-8 ring-amber-400/15">
          <span className="absolute inset-0 animate-[ping_2.6s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full ring-2 ring-amber-300/40" />
          <ScanLine className="h-16 w-16" strokeWidth={2.2} />
          <span className="mt-2 text-3xl font-extrabold tracking-wide">SCAN</span>
          <span className="font-bn text-base font-semibold">স্ক্যান করুন</span>
        </motion.button>
        <p className="mt-4 text-center text-sm text-neutral-400">Opens the back camera. Point it at the QR on the card.</p>
        <motion.button {...tap} onClick={() => setTyping(true)} className="mt-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold">
          <Keyboard className="h-4 w-4" /> Camera not working? Type the card number
        </motion.button>
      </div>

      {/* status */}
      <div className="mt-10 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">This phone today</div>
          <div className="mt-1 text-3xl font-bold tabular-nums">{myCount}</div>
          <div className="text-xs text-neutral-400">scans</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            {online ? <Wifi className="h-3.5 w-3.5 text-emerald-400" /> : <WifiOff className="h-3.5 w-3.5 text-red-400" />} {online ? 'Online' : 'Offline'}
          </div>
          <div className="mt-1 text-sm leading-snug text-neutral-300">{roster.count.toLocaleString('en-IN')} cards saved{roster.at ? ` · ${hm(new Date(roster.at))}` : ''}</div>
          {queue.pending > 0 && <div className="mt-1 text-xs text-amber-300">{queue.pending} scans waiting to send</div>}
          <button onClick={() => { roster.refresh(); queue.flush(); }} className="mt-2 flex items-center gap-1 text-xs font-semibold text-amber-300">
            <RefreshCw className={`h-3.5 w-3.5 ${roster.busy ? 'animate-spin' : ''}`} /> Update now
          </button>
        </div>
      </div>
      {install}

      <AnimatePresence>
        {(scanning || typing) && (
          <Scanner key="scanner" session={session} post={post} device={device} roster={roster.map} typed={typing}
            onScanned={bump} queue={queue} onLogin={logout} close={() => { setScanning(false); setTyping(false); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function useInstall() {
  const [evt, setEvt] = useState<any>(null);
  const [standalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone);
  useEffect(() => {
    const h = (e: any) => { e.preventDefault(); setEvt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  if (standalone) return null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-neutral-300">
      <Download className="h-5 w-5 shrink-0 text-amber-300" />
      {evt ? (
        <>
          <span className="flex-1">Put this scanner on the home screen like an app.</span>
          <motion.button {...tap} onClick={() => { evt.prompt(); setEvt(null); }} className="rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-[#1a1208]">Install</motion.button>
        </>
      ) : <span>{ios ? 'iPhone: tap Share, then "Add to Home Screen", to open this like an app.' : 'Tip: in the browser menu, tap "Add to Home screen" to open this like an app.'}</span>}
    </div>
  );
}

/* ───── scanner + result ───── */
function Scanner({ session, post, device, roster, typed, onScanned, queue, onLogin, close }: {
  session: string; post: Post; device: string; roster: Map<string, RosterRow>; typed: boolean;
  onScanned: () => void; queue: ReturnType<typeof useQueue>; onLogin: () => void; close: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const stopWatch = useRef<() => void>(() => {});
  const [camErr, setCamErr] = useState('');
  const [torch, setTorchOn] = useState(false);
  const [canTorch, setCanTorch] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [typing, setTyping] = useState(typed);
  const [busyMeal, setBusyMeal] = useState(false);

  const checkRef = useRef<(raw: string | null, manualId?: string | null) => void>(() => {});
  const listen = useCallback(() => {
    stopWatch.current();
    if (video.current && stream.current) stopWatch.current = watch(video.current, (t) => checkRef.current(t));
  }, []);

  useEffect(() => {
    let dead = false;
    if (!typed) {
      (async () => {
        try {
          const s = await openCamera(video.current!);
          if (dead) { closeCamera(s); return; }
          stream.current = s; setCanTorch(hasTorch(s)); listen();
        } catch (e: any) { setCamErr(e?.message || 'Camera problem.'); }
      })();
    }
    return () => { dead = true; stopWatch.current(); closeCamera(stream.current); stream.current = null; };
  }, [typed, listen]);

  const show = (r: Result) => { setResult(r); if (r.res !== 'wait') beep(r.res); };

  async function offline(raw: string | null, manualId: string | null): Promise<Result> {
    const at = new Date().toISOString();
    const tk = raw ? parseToken(raw) : null;
    if (raw && !tk) { queue.push({ token: raw.slice(0, 120), post, at, result: 'FAKE' }); return { res: 'bad', title: 'Not a reunion card', why: 'This QR code is not from the 54th Reunion.', offline: true }; }
    const id = tk?.id || cleanId(manualId || '');
    const row = roster.get(id);
    if (!row) return { res: 'warn', title: 'Cannot check now', why: 'No internet, and this card is not in the list saved on this phone. Call the admin.', offline: true };
    if (tk && (await sha256hex(tk.token)).slice(0, 20) !== row[1]) {
      queue.push({ token: tk.token, post, at, result: 'FAKE' });
      return { res: 'bad', title: 'FAKE card', why: 'The secret code on this card is wrong. Do not allow.', offline: true };
    }
    const pass = rowToPass(row);
    const base = { pass, offline: true, manual: !!manualId, token: tk?.token };
    if (row[8] !== 'Active') return { ...base, res: 'bad', title: 'Cancelled card', why: 'This card was cancelled. Do not allow.' };
    const q = (extra: Partial<QItem> = {}) => queue.push({ token: tk?.token, id, post, at, ...extra });
    if (post === 'GATE') {
      if (pass.gate !== 'Yes') { q({ result: 'NO ENTRY' }); return { ...base, res: 'warn', title: 'No entry inside', why: 'This card is not for going inside.' }; }
      q();
      return { ...base, res: manualId ? 'warn' : 'ok', title: manualId ? 'Check the face carefully' : 'Valid card. Allow in.', why: 'No internet: checked from the saved list. No photo now, so check the name and face with the card.' };
    }
    if (post === 'COURT') {
      if (pass.food !== 'Food court' && pass.food !== 'All') { q({ result: 'NOT ALLOWED' }); return { ...base, res: 'warn', title: 'Not for the food court', why: pass.food === 'Coupon' ? 'Crew eat with paper coupons, not at the food court.' : 'This card gets food packets at the packet counter.' }; }
      q();
      return { ...base, res: 'ok', title: 'Food court: allowed', why: 'Checked from the saved list (no internet).' };
    }
    const local = lsGet<Record<string, Meals>>('gate.meals', {})[id] || {};
    if (pass.food === 'Food court') return { ...base, res: 'ok', title: 'Dinner packet only', why: 'Lunch and breakfast are at the food court. Give only the dinner packet.', meals: local, suggest: 'D', only: 'D' };
    if (pass.food === 'Coupon') return { ...base, res: 'warn', title: 'Meals by coupon only', why: 'Crew get meals with paper coupons. Take the coupon, not the card.' };
    if (pass.food !== 'Packet' && pass.food !== 'All') return { ...base, res: 'warn', title: 'No packets for this card', why: 'This card has no food.' };
    return { ...base, res: 'ok', title: 'Packet card: valid', why: 'No internet. Meals given on THIS phone are remembered.', meals: local, suggest: suggestMeal() };
  }

  async function check(raw: string | null, manualId: string | null = null) {
    stopWatch.current();
    const tk = raw ? parseToken(raw) : null;
    const id = tk?.id || (manualId ? cleanId(manualId) : '');
    const row = id ? roster.get(id) : undefined;
    setResult({ res: 'wait', title: 'Checking…', pass: row ? rowToPass(row) : undefined });
    onScanned();
    try {
      const r = await api<Result>({ action: 'scan', session, token: raw || undefined, manualId: manualId || undefined, post, device }, 9000);
      show({ ...r, token: tk?.token, manual: !!manualId });
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.login) { onLogin(); return; }
        show({ res: 'bad', title: 'Problem', why: e.message });
        return;
      }
      show(await offline(raw, manualId));
    }
  }

  checkRef.current = check;

  async function giveMeal(meal: MealKey) {
    if (!result?.pass) return;
    setBusyMeal(true);
    const id = result.pass.id;
    try {
      const r = await api<Result>({ action: 'meal', session, id, meal, device }, 9000);
      show({ ...result, ...r, pass: result.pass, photo: result.photo });
    } catch (e) {
      if (e instanceof ApiError) { if (e.login) onLogin(); else show({ ...result, res: 'bad', title: 'Problem', why: e.message }); return; }
      const all = lsGet<Record<string, Meals>>('gate.meals', {});
      const mine = all[id] || {};
      if (mine[meal]) show({ ...result, res: 'bad', title: `${MEALS[meal]} already taken`, why: `Given at ${mine[meal]} on this phone. Do not give again.`, meals: mine });
      else {
        mine[meal] = hm(); all[id] = mine; lsSet('gate.meals', all);
        queue.push({ token: result.token, id, post: 'PACKET', at: new Date().toISOString(), meal });
        show({ ...result, res: 'ok', title: `${MEALS[meal]} given`, why: 'Saved on this phone. It will be sent when the internet is back.', meals: { ...mine } });
      }
    } finally { setBusyMeal(false); }
  }

  const next = () => { setResult(null); if (typing) return; listen(); };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}
      className="fixed inset-0 z-50 bg-black">
      {/* camera */}
      {!typed && <video ref={video} className="absolute inset-0 h-full w-full object-cover" playsInline muted />}
      {!typed && !result && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative h-[68vmin] w-[68vmin] rounded-[28px] shadow-[0_0_0_200vmax_rgba(0,0,0,0.55)]">
            {['left-0 top-0 border-l-4 border-t-4 rounded-tl-[28px]', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-[28px]', 'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-[28px]', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-[28px]'].map((c) => (
              <span key={c} className={`absolute h-12 w-12 border-amber-400 ${c}`} />
            ))}
            <motion.span className="absolute inset-x-6 h-0.5 rounded-full bg-amber-400 shadow-[0_0_18px_4px_rgba(251,191,36,0.55)]"
              animate={{ top: ['12%', '88%', '12%'] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} />
          </div>
        </div>
      )}
      {/* top bar */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="rounded-full bg-black/60 px-3 py-1.5 text-sm font-semibold backdrop-blur-md">{POSTS[post].label}</div>
        <div className="flex gap-2">
          {canTorch && !result && (
            <button onClick={async () => { const ok = await setTorch(stream.current, !torch); if (ok) setTorchOn(!torch); }} aria-label="Torch"
              className={`rounded-full p-3 backdrop-blur-md ${torch ? 'bg-amber-400 text-black' : 'bg-black/60'}`}><Flashlight className="h-5 w-5" /></button>
          )}
          <button onClick={close} aria-label="Close" className="rounded-full bg-black/60 p-3 backdrop-blur-md"><X className="h-5 w-5" /></button>
        </div>
      </div>
      {!typed && !result && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {camErr ? <div className="rounded-2xl bg-red-600/90 p-4 text-center text-sm font-semibold">{camErr}</div>
            : <div className="rounded-full bg-black/60 px-4 py-2 text-sm backdrop-blur-md">Hold the QR inside the box · <span className="font-bn">QR বাক্সের ভিতরে ধরুন</span></div>}
          <button onClick={() => setTyping(true)} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md"><Keyboard className="h-4 w-4" /> Type number</button>
        </div>
      )}

      <AnimatePresence>
        {typing && !result && (
          <TypeNumber key="type" onCancel={() => { if (typed) close(); else { setTyping(false); listen(); } }} onGo={(v) => check(null, v)} />
        )}
        {result && (
          <ResultView key="result" r={result} post={post} busyMeal={busyMeal} giveMeal={giveMeal} next={next} close={close} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TypeNumber({ onCancel, onGo }: { onCancel: () => void; onGo: (v: string) => void }) {
  const [v, setV] = useState('');
  const ok = cleanId(v).length === 8;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.4, ease }}
      className="absolute inset-0 flex items-end bg-black/70 backdrop-blur-sm sm:items-center sm:justify-center">
      <div className="w-full rounded-t-3xl border border-white/10 bg-neutral-900 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-md sm:rounded-3xl">
        <div className="font-mono text-xs uppercase tracking-widest text-amber-400">Card number</div>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Type the number under the QR</h2>
        <p className="mt-1 text-sm text-neutral-400">Example: 7GV4-A3T7. After this, check the face very carefully.</p>
        <input autoFocus value={v} onChange={(e) => setV(e.target.value.toUpperCase())} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false}
          placeholder="XXXX-XXXX" maxLength={10} onKeyDown={(e) => { if (e.key === 'Enter' && ok) onGo(v); }}
          className="mt-4 w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-4 text-center font-mono text-3xl tracking-[0.2em] outline-none focus:border-amber-400" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button onClick={onCancel} className="rounded-2xl border border-white/10 py-4 font-semibold">Cancel</button>
          <motion.button {...tap} disabled={!ok} onClick={() => onGo(v)} className="rounded-2xl bg-amber-400 py-4 font-bold text-[#1a1208] disabled:opacity-40">Check</motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function ResultView({ r, post, busyMeal, giveMeal, next, close }: {
  r: Result; post: Post; busyMeal: boolean; giveMeal: (m: MealKey) => void; next: () => void; close: () => void;
}) {
  const L = RES_LOOK[r.res];
  const Icon = L.icon;
  const p = r.pass;
  const look = p ? TYPE_LOOK[p.type] : null;
  const [meal, setMeal] = useState<MealKey>(r.suggest || suggestMeal());
  useEffect(() => { if (r.suggest) setMeal(r.suggest); }, [r.suggest]);
  const showMeals = post === 'PACKET' && p && r.res !== 'wait' && (p.food === 'Packet' || p.food === 'All' || p.food === 'Food court') && !/cancel/i.test(r.title);
  const taken = r.meals?.[meal];
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.4, ease }}
      className="absolute inset-0 flex flex-col overflow-y-auto bg-[#0b0908]">
      <motion.div layout className={`${L.bg} px-5 pb-6 pt-[max(1.25rem,env(safe-area-inset-top))]`}>
        <div className="flex items-start justify-between">
          <div className={`rounded-2xl bg-white/15 p-3 ring-8 ${L.ring}`}><Icon className={`h-9 w-9 ${r.res === 'wait' ? 'animate-spin' : ''}`} strokeWidth={2.4} /></div>
          <button onClick={close} aria-label="Close" className="rounded-full bg-black/20 p-3"><X className="h-5 w-5" /></button>
        </div>
        <h2 className="mt-4 text-[34px] font-extrabold leading-[1.05] tracking-tight">{r.title}</h2>
        <div className="mt-1 font-bn text-xl font-semibold opacity-95">{bnLine(r, post)}</div>
        {r.why && <p className="mt-2 text-base leading-snug opacity-90">{r.why}</p>}
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider">
          {r.offline && <span className="rounded-full bg-black/25 px-2.5 py-1">Offline check</span>}
          {r.manual && <span className="rounded-full bg-black/25 px-2.5 py-1">Typed number</span>}
        </div>
      </motion.div>

      {p && look && (
        <div className="px-5 pt-5">
          <div className="flex gap-4">
            <div className="h-44 w-36 shrink-0 overflow-hidden rounded-2xl bg-neutral-800 ring-4" style={{ ['--tw-ring-color' as any]: look.bg }}>
              {r.photo ? <img src={r.photo} alt={p.name} className="h-full w-full object-cover" />
                : <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs text-neutral-400">{r.res === 'wait' ? <Loader2 className="h-6 w-6 animate-spin" /> : 'No photo. Check the name and ask for ID if needed.'}</div>}
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-md px-2 py-1 text-xs font-extrabold uppercase tracking-[0.18em]" style={{ background: look.bg, color: look.ink }}>{look.label}</span>
              <div className="mt-2 font-display text-2xl font-semibold leading-tight">{p.name}</div>
              {p.line && <div className="mt-1 text-sm font-semibold text-amber-200">{p.line}</div>}
              {(p.batch || p.district) && <div className="mt-0.5 text-sm text-neutral-400">{[p.batch, p.district].filter(Boolean).join(' · ')}</div>}
              <div className="mt-2 font-mono text-sm tracking-widest text-neutral-400">{prettyId(p.id)}</div>
            </div>
          </div>
          {r.info && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"><div className="text-xs text-neutral-400">Entry today</div><div className="text-2xl font-bold">No. {r.info.entries}</div></div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"><div className="text-xs text-neutral-400">First came</div><div className="text-2xl font-bold">{r.info.first || '—'}</div></div>
            </div>
          )}
        </div>
      )}

      {showMeals && (
        <div className="px-5 pt-5">
          <div className="font-mono text-xs uppercase tracking-widest text-neutral-400">Which meal? · <span className="font-bn normal-case tracking-normal">কোন খাবার?</span></div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {((r.only ? [r.only] : ['T', 'L', 'D']) as MealKey[]).map((k) => {
              const on = meal === k, done = r.meals?.[k];
              return (
                <button key={k} onClick={() => setMeal(k)} aria-pressed={on}
                  className={`relative rounded-2xl border p-3 text-left transition ${on ? 'border-amber-400 bg-amber-400/15' : 'border-white/10 bg-white/[0.04]'}`}>
                  <div className="text-sm font-bold leading-tight">{MEALS[k]}</div>
                  <div className="font-bn text-xs text-neutral-400">{MEALS_BN[k]}</div>
                  <div className={`mt-2 text-xs font-semibold ${done ? 'text-red-300' : 'text-emerald-300'}`}>{done ? `Taken ${done}` : 'Not taken'}</div>
                </button>
              );
            })}
          </div>
          {taken ? (
            <div className="mt-4 rounded-2xl bg-red-600/20 p-4 text-center font-semibold text-red-200 ring-1 ring-red-500/40">{MEALS[meal]} already taken at {taken}. Do not give again.</div>
          ) : (
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
              <motion.button {...tap} disabled={busyMeal} onClick={() => giveMeal(meal)}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-5 text-xl font-extrabold text-white shadow-xl shadow-emerald-900/40 disabled:opacity-50">
                {busyMeal ? <Loader2 className="h-6 w-6 animate-spin" /> : <Check className="h-6 w-6" />} YES, give {MEALS[meal]}
              </motion.button>
              <motion.button {...tap} onClick={next} className="rounded-2xl border border-white/15 px-6 text-lg font-bold">NO</motion.button>
            </div>
          )}
        </div>
      )}

      <div className="mt-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
        <motion.button {...tap} onClick={next} disabled={r.res === 'wait'}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 py-5 text-xl font-extrabold text-[#1a1208] shadow-xl shadow-amber-900/30 disabled:opacity-40">
          <ScanLine className="h-6 w-6" /> SCAN NEXT
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ═════════════════════════════ ADMIN ═════════════════════════════ */

type Stats = {
  today: string; by: Record<string, { cards: number; arrived: number; entries: number; packet: number }>;
  meals: Record<MealKey, number>; mealsToday: Record<MealKey, number>; packetCards: number; courtToday: number;
  printed: number; cancelled: number; withPhoto: number; total: number; fakes: number; scansToday: number;
  hours: Record<string, number>; last: { t: string; name: string; type: string; post: string; action: string; result: string; staff: string }[];
};
type Row = Pass & { token: string; status: string; ref?: string; mobile?: string; printed?: string; hasPhoto?: boolean; note?: string };
type Tab = 'live' | 'cards' | 'add' | 'print';

function Admin({ session, staff, back, logout }: { session: string; staff: Staff; back: () => void; logout: () => void }) {
  const [tab, setTab] = useState<Tab>('live');
  const [printList, setPrintList] = useState<Row[] | null>(null);
  const call = useCallback(async <T,>(body: Record<string, unknown>, ms?: number) => {
    try { return await api<T>({ ...body, session }, ms); }
    catch (e) { if (e instanceof ApiError && e.login) logout(); throw e; }
  }, [session, logout]);
  const TABS: { k: Tab; label: string; icon: typeof Search }[] = [
    { k: 'live', label: 'Live counts', icon: LayoutDashboard }, { k: 'cards', label: 'Find a card', icon: Search },
    { k: 'add', label: 'Add a card', icon: UserPlus }, { k: 'print', label: 'Print', icon: Printer },
  ];
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.button {...tap} onClick={back} aria-label="Back to scanner" className="rounded-full border border-white/10 bg-white/[0.06] p-2.5"><ArrowLeft className="h-4 w-4" /></motion.button>
          <Brand sub={`Admin · ${staff.name}`} />
        </div>
        <motion.button {...tap} onClick={logout} aria-label="Log out" className="rounded-full border border-white/10 bg-white/[0.06] p-2.5"><LogOut className="h-4 w-4" /></motion.button>
      </header>
      <nav className="mt-6 flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-md">
        {TABS.map((t) => {
          const on = tab === t.k, I = t.icon;
          return (
            <button key={t.k} onClick={() => setTab(t.k)} className="relative flex-1 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold">
              {on && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-xl bg-amber-400" transition={{ duration: 0.45, ease }} />}
              <span className={`relative flex items-center justify-center gap-1.5 ${on ? 'text-[#1a1208]' : 'text-neutral-300'}`}><I className="h-4 w-4" />{t.label}</span>
            </button>
          );
        })}
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease }} className="mt-6">
          {tab === 'live' && <Live call={call} />}
          {tab === 'cards' && <Cards call={call} printOne={(r) => { setPrintList([r]); setTab('print'); }} />}
          {tab === 'add' && <AddCard call={call} printOne={(r) => { setPrintList([r]); setTab('print'); }} />}
          {tab === 'print' && <PrintDesk call={call} preset={printList} clearPreset={() => setPrintList(null)} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

type Call = <T>(body: Record<string, unknown>, ms?: number) => Promise<T>;

const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <motion.div variants={{ h: { opacity: 0, y: 16 }, v: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
    className={`rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-5 shadow-2xl shadow-black/40 backdrop-blur-md ${className}`}>{children}</motion.div>
);
const Kicker = ({ children }: { children: ReactNode }) => <div className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">{children}</div>;

function Live({ call }: { call: Call }) {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => { try { setS(await call<Stats>({ action: 'stats' }, 30000)); setErr(''); } catch (e: any) { setErr(e?.message || 'Could not load.'); } }, [call]);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  if (!s) return <div className="flex items-center gap-2 text-neutral-400">{err || <><Loader2 className="h-4 w-4 animate-spin" /> Loading counts…</>}</div>;
  const arrived = Object.values(s.by).reduce((a, b) => a + b.arrived, 0);
  const entries = Object.values(s.by).reduce((a, b) => a + b.entries, 0);
  const hours = Array.from({ length: 16 }, (_, i) => String(i + 7).padStart(2, '0'));
  const maxH = Math.max(1, ...hours.map((h) => s.hours[h] || 0));
  return (
    <motion.div initial="h" animate="v" variants={{ v: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }} className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <Panel className="md:col-span-5">
        <Kicker>Today · {s.today}</Kicker>
        <div className="mt-3 flex items-end gap-6">
          <div><div className="text-6xl font-bold tracking-tight tabular-nums">{arrived}</div><div className="text-sm text-neutral-400">people arrived</div></div>
          <div><div className="text-3xl font-bold tabular-nums text-neutral-300">{entries}</div><div className="text-sm text-neutral-400">gate entries</div></div>
        </div>
        <div className="mt-5 flex h-20 items-end gap-1">
          {hours.map((h) => (
            <div key={h} className="flex flex-1 flex-col items-center gap-1">
              <motion.div initial={{ height: 0 }} animate={{ height: `${((s.hours[h] || 0) / maxH) * 100}%` }} transition={{ duration: 0.8, ease }}
                className="w-full min-h-[2px] rounded-t bg-amber-400/80" title={`${h}:00 · ${s.hours[h] || 0}`} />
              <span className="text-[9px] text-neutral-500">{Number(h) % 12 || 12}</span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="md:col-span-7">
        <Kicker>Arrived today, by card</Kicker>
        <div className="mt-3 space-y-3">
          {TYPES.map((t) => {
            const b = s.by[t] || { cards: 0, arrived: 0 }, L = TYPE_LOOK[t];
            return (
              <div key={t}>
                <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: L.bg }} />{L.label}</span><span className="tabular-nums text-neutral-300">{b.arrived} / {b.cards}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10"><motion.div initial={{ width: 0 }} animate={{ width: `${b.cards ? (b.arrived / b.cards) * 100 : 0}%` }} transition={{ duration: 0.8, ease }} className="h-full rounded-full" style={{ background: L.bg }} /></div>
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel className="md:col-span-7">
        <Kicker>Packets given today (packet cards: {s.packetCards})</Kicker>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {(['T', 'L', 'D'] as MealKey[]).map((k) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm text-neutral-400">{MEALS[k]}</div>
              <div className="mt-1 text-3xl font-bold tabular-nums">{s.mealsToday[k]}<span className="text-base text-neutral-500"> / {s.packetCards}</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${s.packetCards ? (s.mealsToday[k] / s.packetCards) * 100 : 0}%` }} /></div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="md:col-span-5">
        <div className="grid grid-cols-2 gap-4">
          <div><Kicker>Food court visits</Kicker><div className="mt-1 text-4xl font-bold tabular-nums">{s.courtToday}</div></div>
          <div><Kicker>Fake / unknown</Kicker><div className={`mt-1 text-4xl font-bold tabular-nums ${s.fakes ? 'text-red-400' : ''}`}>{s.fakes}</div></div>
          <div><Kicker>Cards made</Kicker><div className="mt-1 text-2xl font-bold tabular-nums">{s.total - s.cancelled}</div></div>
          <div><Kicker>Printed</Kicker><div className="mt-1 text-2xl font-bold tabular-nums">{s.printed}</div></div>
        </div>
      </Panel>
      <Panel className="md:col-span-12">
        <Kicker>Last scans</Kicker>
        <div className="mt-3 divide-y divide-white/5 text-sm">
          {s.last.length === 0 && <div className="py-2 text-neutral-500">No scans yet today.</div>}
          {s.last.map((x, i) => (
            <div key={i} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 py-2">
              <span className="tabular-nums text-neutral-400">{x.t}</span>
              <span className="truncate"><b className="font-semibold">{x.name || '—'}</b> <span className="text-neutral-500">· {x.post} · {x.action} · {x.staff}</span></span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${/OK|GIVEN/.test(x.result) ? 'bg-emerald-500/20 text-emerald-300' : /FAKE|CANCEL|ALREADY/.test(x.result) ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'}`}>{x.result}</span>
            </div>
          ))}
        </div>
      </Panel>
    </motion.div>
  );
}

function TypeChips({ value, onChange, all }: { value: string; onChange: (v: string) => void; all?: boolean }) {
  const opts = [...(all ? [''] : []), ...TYPES];
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((t) => {
        const on = value === t, L = t ? TYPE_LOOK[t as PassType] : null;
        return (
          <motion.button key={t || 'all'} {...tap} onClick={() => onChange(t)} aria-pressed={on}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'border-amber-400 bg-amber-400 text-[#1a1208]' : 'border-white/10 bg-white/[0.05] text-neutral-200'}`}>
            {L && <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white/40" style={{ background: L.bg }} />}{L ? L.label : 'All'}
          </motion.button>
        );
      })}
    </div>
  );
}

const inputCls = 'w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none placeholder:text-neutral-500 focus:border-amber-400';

function Cards({ call, printOne }: { call: Call; printOne: (r: Row) => void }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [list, setList] = useState<Row[] | null>(null);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState<Row | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    try { const r = await call<{ list: Row[]; count: number }>({ action: 'list', q, type, limit: 120, withCancelled: true }, 30000); setList(r.list); setCount(r.count); setErr(''); }
    catch (e: any) { setErr(e?.message || 'Could not load.'); }
  }, [call, q, type]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);
  return (
    <div>
      <div className="relative"><Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, card number, company, mobile, ref…" className={inputCls + ' pl-12'} /></div>
      <div className="mt-3"><TypeChips value={type} onChange={setType} all /></div>
      <div className="mt-4 text-sm text-neutral-400">{err || (list ? `${count} card${count === 1 ? '' : 's'}${count > list.length ? ` (showing ${list.length})` : ''}` : 'Loading…')}</div>
      <motion.ul initial="h" animate="v" variants={{ v: { transition: { staggerChildren: 0.03 } } }} className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
        {(list || []).map((r) => {
          const L = TYPE_LOOK[r.type];
          return (
            <motion.li key={r.id} variants={{ h: { opacity: 0, y: 10 }, v: { opacity: 1, y: 0 } }}>
              <motion.button {...tap} onClick={() => setOpen(r)} className={`flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left ${r.status !== 'Active' ? 'opacity-50' : ''}`}>
                <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: L.bg }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{r.name}</span>
                  <span className="block truncate text-sm text-neutral-400">{L.label} · {r.line || '—'}</span>
                </span>
                <span className="text-right text-xs">
                  <span className="block font-mono tracking-wider text-neutral-400">{prettyId(r.id)}</span>
                  <span className={`block ${r.status !== 'Active' ? 'text-red-400' : r.printed ? 'text-emerald-400' : 'text-neutral-500'}`}>{r.status !== 'Active' ? 'Cancelled' : r.printed ? 'Printed' : 'Not printed'}</span>
                </span>
              </motion.button>
            </motion.li>
          );
        })}
      </motion.ul>
      <AnimatePresence>{open && <CardDetail key={open.id} row={open} call={call} close={() => setOpen(null)} changed={(r) => { setOpen(r); load(); }} printOne={printOne} />}</AnimatePresence>
    </div>
  );
}

function shareText(r: Row) {
  return `Your ID card for the 54th Reunion (Sunday 10 Jan 2027, Belgachia): ${passUrl(r.token)}\nShow the QR at the gate. · ৫৪তম পুনর্মিলন উৎসবের আইডি কার্ড। গেটে QR দেখান।`;
}

function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [close]);
  return createPortal(
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="gate-app fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center" onClick={close}>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.45, ease }} onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-neutral-900 p-5 text-neutral-100 shadow-2xl md:max-w-3xl md:rounded-3xl md:p-7">
        {children}
      </motion.div>
    </motion.div>, document.body);
}

function CardDetail({ row, call, close, changed, printOne }: { row: Row; call: Call; close: () => void; changed: (r: Row) => void; printOne: (r: Row) => void }) {
  const [photo, setPhoto] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [crop, setCrop] = useState<Src | null>(null);
  useEffect(() => { call<{ photo: string }>({ action: 'photo', id: row.id }, 30000).then((r) => setPhoto(r.photo)).catch(() => {}); }, [call, row.id]);
  const update = async (fields: Record<string, unknown>, label: string) => {
    setBusy(label); setMsg('');
    try { const r = await call<{ card: Row }>({ action: 'update', id: row.id, fields }, 30000); changed({ ...row, ...r.card }); if (r.card.photo) setPhoto(r.card.photo); setMsg('Saved.'); }
    catch (e: any) { setMsg(e?.message || 'Could not save.'); }
    finally { setBusy(''); }
  };
  const mobile = (row.mobile || '').replace(/\D/g, '');
  return (
    <Modal close={close}>
      <div className="flex items-start justify-between gap-3">
        <div><Kicker>Card {prettyId(row.id)}{row.ref ? ` · ${row.ref}` : ''}</Kicker><h3 className="mt-1 font-display text-2xl font-semibold">{row.name}</h3></div>
        <button onClick={close} aria-label="Close" className="rounded-full bg-white/10 p-2"><X className="h-5 w-5" /></button>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[260px_1fr]">
        <div className="mx-auto w-[240px] overflow-hidden rounded-xl shadow-2xl shadow-black/50 ring-1 ring-white/10"><IdCard p={row} photo={photo} /></div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <motion.button {...tap} onClick={() => printOne(row)} className="flex items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3 font-bold text-[#1a1208]"><Printer className="h-4 w-4" /> Print</motion.button>
            {mobile.length >= 10
              ? <motion.a {...tap} href={`https://wa.me/${mobile.length === 10 ? '91' + mobile : mobile}?text=${encodeURIComponent(shareText(row))}`} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] py-3 font-semibold"><Share2 className="h-4 w-4" /> WhatsApp</motion.a>
              : <motion.button {...tap} onClick={() => navigator.clipboard?.writeText(shareText(row)).then(() => setMsg('Link copied.'))} className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] py-3 font-semibold"><Copy className="h-4 w-4" /> Copy link</motion.button>}
          </div>
          <div>
            <Kicker>Food</Kicker>
            <div className="mt-2 flex flex-wrap gap-2">
              {FOODS.map((f) => (
                <button key={f} disabled={!!busy} onClick={() => update({ food: f }, 'food')} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${row.food === f ? 'border-amber-400 bg-amber-400 text-[#1a1208]' : 'border-white/10 bg-white/[0.05]'}`}>{f}</button>
              ))}
            </div>
          </div>
          <div>
            <Kicker>Can go inside the gate?</Kicker>
            <div className="mt-2 flex gap-2">
              {(['Yes', 'No'] as const).map((g) => (
                <button key={g} disabled={!!busy} onClick={() => update({ gate: g }, 'gate')} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${row.gate === g ? 'border-amber-400 bg-amber-400 text-[#1a1208]' : 'border-white/10 bg-white/[0.05]'}`}>{g}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold">
              <Camera className="h-4 w-4" /> New photo
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { try { setCrop(await loadSource(f, 200)); } catch (x: any) { setMsg(x?.message); } } }} />
            </label>
            {row.status === 'Active'
              ? <button disabled={!!busy} onClick={() => { const why = window.prompt('Why cancel? (lost, wrong name, …)'); if (why !== null) update({ status: 'Cancelled', reason: why }, 'status'); }}
                  className="flex items-center gap-2 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300"><Ban className="h-4 w-4" /> Cancel card</button>
              : <button disabled={!!busy} onClick={() => update({ status: 'Active' }, 'status')} className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300"><RotateCcw className="h-4 w-4" /> Make active again</button>}
          </div>
          <p className="text-xs leading-relaxed text-neutral-500">Lost card: cancel it, then add a new card for the same person and print it. The old QR will show RED.</p>
          {(busy || msg) && <div className="text-sm text-amber-300">{busy ? 'Saving…' : msg}</div>}
        </div>
      </div>
      {crop && <CropModal src={crop} kind="guest" maxOut={480} quality={0.86} onCancel={() => setCrop(null)}
        onDone={(p) => { setCrop(null); update({ photo: 'data:image/jpeg;base64,' + p.data }, 'photo'); }} />}
    </Modal>
  );
}

const LINE_HINT: Record<PassType, { label: string; ph: string }> = {
  DELEGATE: { label: 'Designation / post', ph: 'e.g. BLDO, Chinsurah' },
  GUEST: { label: 'Guest of', ph: 'e.g. Guest of Dr. A. Roy' },
  SPONSOR: { label: 'Company', ph: 'e.g. ABC Pharma Ltd.' },
  CREW: { label: 'Job and team', ph: 'e.g. Sound · Das Decorators' },
  OCGUEST: { label: 'Line on the card', ph: 'Guest of the Organizing Committee' },
};
const FOOD_DEFAULT: Record<PassType, Food> = { DELEGATE: 'Food court', GUEST: 'Food court', SPONSOR: 'Food court', CREW: 'Coupon', OCGUEST: 'All' };

function AddCard({ call, printOne }: { call: Call; printOne: (r: Row) => void }) {
  const [type, setType] = useState<PassType>('CREW');
  const [f, setF] = useState({ name: '', line: '', mobile: '', batch: '', district: '', note: '' });
  const [food, setFood] = useState<Food>('Coupon');
  const [gate, setGate] = useState<'Yes' | 'No'>('Yes');
  const [photo, setPhoto] = useState('');
  const [crop, setCrop] = useState<Src | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [made, setMade] = useState<Row | null>(null);
  useEffect(() => { setFood(FOOD_DEFAULT[type]); setGate('Yes'); }, [type]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    if (f.name.trim().length < 3) return setErr('Write the full name.');
    setBusy(true); setErr('');
    try {
      const r = await call<{ card: Row }>({ action: 'add', type, ...f, food, gate, photo: photo || undefined }, 45000);
      setMade(r.card);
    } catch (e: any) { setErr(e?.message || 'Could not add.'); }
    finally { setBusy(false); }
  };
  if (made) {
    return (
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[280px_1fr]">
        <motion.div initial={{ opacity: 0, y: 16, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.7, ease }} className="mx-auto w-[260px] overflow-hidden rounded-xl shadow-2xl shadow-black/60"><IdCard p={made} /></motion.div>
        <div>
          <Kicker>Done</Kicker>
          <h3 className="mt-1 font-display text-3xl font-semibold tracking-tight">Card made for {made.name}</h3>
          <p className="mt-2 text-neutral-400">Card number <span className="font-mono text-white">{prettyId(made.id)}</span>. Print it now, or send the link.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <motion.button {...tap} onClick={() => printOne(made)} className="flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-bold text-[#1a1208]"><Printer className="h-4 w-4" /> Print this card</motion.button>
            <motion.button {...tap} onClick={() => navigator.clipboard?.writeText(shareText(made))} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 font-semibold"><Copy className="h-4 w-4" /> Copy link</motion.button>
            <motion.button {...tap} onClick={() => { setMade(null); setF({ ...f, name: '', mobile: '', note: '' }); setPhoto(''); }} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 font-semibold"><UserPlus className="h-4 w-4" /> Add another</motion.button>
          </div>
        </div>
      </div>
    );
  }
  const preview: Pass = { id: 'XXXXXXXX', type, name: f.name || 'Full name', line: f.line, batch: f.batch, district: f.district, food, gate };
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
      <div className="space-y-5 md:col-span-7">
        <div><Kicker>Card type</Kicker><div className="mt-2"><TypeChips value={type} onChange={(v) => setType(v as PassType)} /></div></div>
        <label className="block"><Kicker>Full name *</Kicker><input value={f.name} onChange={set('name')} placeholder="e.g. Rahim Sheikh" className={inputCls + ' mt-2'} /></label>
        <label className="block"><Kicker>{LINE_HINT[type].label}</Kicker><input value={f.line} onChange={set('line')} placeholder={LINE_HINT[type].ph} className={inputCls + ' mt-2'} /></label>
        {type === 'DELEGATE' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><Kicker>Batch</Kicker><input value={f.batch} onChange={set('batch')} placeholder="Batch 1995" className={inputCls + ' mt-2'} /></label>
            <label className="block"><Kicker>District</Kicker><input value={f.district} onChange={set('district')} placeholder="Hooghly" className={inputCls + ' mt-2'} /></label>
          </div>
        )}
        <label className="block"><Kicker>Mobile (for WhatsApp link)</Kicker><input value={f.mobile} onChange={set('mobile')} inputMode="tel" placeholder="10 digits" className={inputCls + ' mt-2'} /></label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><Kicker>Food</Kicker><div className="mt-2 flex flex-wrap gap-2">{FOODS.map((x) => (
            <button key={x} onClick={() => setFood(x)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${food === x ? 'border-amber-400 bg-amber-400 text-[#1a1208]' : 'border-white/10 bg-white/[0.05]'}`}>{x}</button>))}</div></div>
          <div><Kicker>Can go inside?</Kicker><div className="mt-2 flex gap-2">{(['Yes', 'No'] as const).map((x) => (
            <button key={x} onClick={() => setGate(x)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${gate === x ? 'border-amber-400 bg-amber-400 text-[#1a1208]' : 'border-white/10 bg-white/[0.05]'}`}>{x}</button>))}</div></div>
        </div>
        <div>
          <Kicker>Photo</Kicker>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold">
              <Camera className="h-4 w-4" /> Take photo
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ''; if (fl) { try { setCrop(await loadSource(fl, 200)); } catch (x: any) { setErr(x?.message); } } }} />
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold">
              <Users className="h-4 w-4" /> Choose photo
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ''; if (fl) { try { setCrop(await loadSource(fl, 200)); } catch (x: any) { setErr(x?.message); } } }} />
            </label>
            {photo && <button onClick={() => setPhoto('')} className="rounded-2xl px-3 text-sm text-neutral-400 underline">Remove photo</button>}
          </div>
        </div>
        <label className="block"><Kicker>Note (only in the sheet)</Kicker><input value={f.note} onChange={set('note')} placeholder="optional" className={inputCls + ' mt-2'} /></label>
        {err && <div className="text-sm text-red-400">{err}</div>}
        <motion.button {...tap} disabled={busy} onClick={submit} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 py-4 text-lg font-extrabold text-[#1a1208] shadow-xl shadow-amber-900/30 disabled:opacity-50">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5" />} Make the card
        </motion.button>
      </div>
      <div className="md:col-span-5">
        <Kicker>Preview</Kicker>
        <div className="mx-auto mt-3 w-[260px] overflow-hidden rounded-xl shadow-2xl shadow-black/60 md:sticky md:top-6"><IdCard p={preview} photo={photo} /></div>
      </div>
      {crop && <CropModal src={crop} kind="guest" maxOut={480} quality={0.86} onCancel={() => setCrop(null)} onDone={(p) => { setCrop(null); setPhoto('data:image/jpeg;base64,' + p.data); }} />}
    </div>
  );
}

/* ───── print desk: A4, 9 cards (54 x 86 mm) per sheet, cut lines ───── */
function PrintDesk({ call, preset, clearPreset }: { call: Call; preset: Row[] | null; clearPreset: () => void }) {
  const [type, setType] = useState('');
  const [onlyNew, setOnlyNew] = useState(true);
  const [q, setQ] = useState('');
  const [list, setList] = useState<Row[] | null>(preset);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(0);
  const [msg, setMsg] = useState('');
  const find = async () => {
    clearPreset(); setMsg(''); setLoading(true);
    try { const r = await call<{ list: Row[] }>({ action: 'list', type, notPrinted: onlyNew, q, limit: 400 }, 45000); setList(r.list); setPhotos({}); setDone(0); }
    catch (e: any) { setMsg(e?.message || 'Could not load.'); }
    finally { setLoading(false); }
  };
  /* fetch photos, 4 at a time */
  useEffect(() => {
    if (!list?.length) return;
    let stop = false;
    const todo = list.filter((r) => !(r.id in photos));
    let i = 0;
    const worker = async () => {
      while (!stop && i < todo.length) {
        const r = todo[i++];
        try { const x = await call<{ photo: string }>({ action: 'photo', id: r.id }, 45000); if (!stop) setPhotos((p) => ({ ...p, [r.id]: x.photo || '' })); }
        catch { if (!stop) setPhotos((p) => ({ ...p, [r.id]: '' })); }
        if (!stop) setDone((d) => d + 1);
      }
    };
    Promise.all([worker(), worker(), worker(), worker()]);
    return () => { stop = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list]);
  const ready = !!list && list.every((r) => r.id in photos);
  const sheets = useMemo(() => { const s: Row[][] = []; (list || []).forEach((r, i) => { if (i % 9 === 0) s.push([]); s[s.length - 1].push(r); }); return s; }, [list]);
  const markPrinted = async () => {
    if (!list) return;
    try { await call({ action: 'printed', ids: list.map((r) => r.id) }, 45000); setMsg(`${list.length} cards marked as printed.`); }
    catch (e: any) { setMsg(e?.message || 'Could not save.'); }
  };
  return (
    <div>
      {!preset && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-7"><Kicker>Which cards?</Kicker><div className="mt-2"><TypeChips value={type} onChange={setType} all /></div></div>
          <div className="md:col-span-5"><Kicker>Search (optional)</Kicker><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, ref, company…" className={inputCls + ' mt-2'} /></div>
          <label className="flex items-center gap-3 text-sm md:col-span-7">
            <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="h-5 w-5 accent-amber-400" /> Only cards not printed yet
          </label>
          <div className="md:col-span-5">
            <motion.button {...tap} onClick={find} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 font-semibold">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Find cards</motion.button>
          </div>
        </div>
      )}
      {list && (
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">{list.length} card{list.length === 1 ? '' : 's'} · {sheets.length} A4 sheet{sheets.length === 1 ? '' : 's'}</div>
              <div className="text-sm text-neutral-400">{ready ? 'Photos ready.' : `Loading photos… ${done} / ${list.length}`} Print on A4, 100% size (no "fit to page"). Cut on the dotted lines.</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {preset && <button onClick={() => { clearPreset(); setList(null); }} className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold">Back</button>}
              <motion.button {...tap} disabled={!ready || !list.length} onClick={() => window.print()} className="flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-bold text-[#1a1208] disabled:opacity-40"><Printer className="h-4 w-4" /> Print</motion.button>
              <motion.button {...tap} disabled={!list.length} onClick={markPrinted} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-semibold"><Check className="h-4 w-4" /> Mark as printed</motion.button>
            </div>
          </div>
          {msg && <div className="mt-3 text-sm text-amber-300">{msg}</div>}
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
            {list.map((r) => <div key={r.id} className="overflow-hidden rounded-md ring-1 ring-white/10"><IdCard p={r} photo={photos[r.id] || ''} /></div>)}
          </div>
        </div>
      )}
      {list && createPortal(
        <div className="print-sheets">
          {sheets.map((s, i) => (
            <section key={i} className="print-sheet">
              {s.map((r) => <div key={r.id} className="print-cell"><IdCard p={r} photo={photos[r.id] || ''} /></div>)}
            </section>
          ))}
        </div>, document.body)}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user"><App /></MotionConfig>
  </React.StrictMode>,
);
