/* bengalvets.org/pass#ID.SIGNATURE — the digital ID card on the phone (with the family's cards for a delegate). */
import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BadgeCheck, Loader2, ShieldX, Sun, WifiOff } from 'lucide-react';
import { api, GATE_ENDPOINT } from './gate-api';
import { IdCard, TYPE_LOOK, parseToken, prettyId, type Pass } from './idcard';
import './index.css';
import { logoRow } from './logo-files';

const ease = [0.16, 1, 0.3, 1] as const;
type Card = Pass & { token: string; status: string; photo?: string };
type State = { kind: 'loading' } | { kind: 'bad'; msg: string } | { kind: 'ok'; cards: Card[]; offline?: boolean };

function App() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [i, setI] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raw = decodeURIComponent(location.hash.slice(1));
    const tk = parseToken(raw);
    if (!tk) { setState({ kind: 'bad', msg: 'This link has no ID card in it. Please open the full link from your e-mail or WhatsApp.' }); return; }
    const key = 'pass.' + tk.id;
    let cached: Card[] | null = null;
    try { cached = JSON.parse(localStorage.getItem(key) || 'null'); } catch { /* none */ }
    if (cached?.length) setState({ kind: 'ok', cards: cached });
    if (!GATE_ENDPOINT) { if (!cached) setState({ kind: 'bad', msg: 'ID cards are not switched on yet. Please check again soon.' }); return; }
    api<{ cards: Card[] }>({ action: 'card', token: tk.token }, 20000)
      .then((r) => {
        setState({ kind: 'ok', cards: r.cards });
        try { localStorage.setItem(key, JSON.stringify(r.cards)); } catch { /* full: keep without photo */ try { localStorage.setItem(key, JSON.stringify(r.cards.map((c) => ({ ...c, photo: '' })))); } catch { /* ignore */ } }
      })
      .catch((e) => {
        if (cached?.length) setState({ kind: 'ok', cards: cached, offline: true });
        else setState({ kind: 'bad', msg: e?.message && !/fetch|abort|network/i.test(e.message) ? e.message : 'No internet. Please try again when you are online.' });
      });
  }, []);

  const onScroll = () => {
    const el = strip.current; if (!el) return;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="min-h-[100dvh] bg-[#f4efe6] text-[#2b2019]">
      <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <header className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {logoRow.map((l) => <img key={l.sm} src={l.sm} srcSet={l.srcSet} sizes="32px" alt="" className="h-8 w-8 rounded-full bg-white object-contain p-[2px] ring-2 ring-[#f4efe6]" />)}
          </div>
          <div className="leading-tight">
            <div className="font-display text-[17px] font-semibold">54th Reunion · ID card</div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#76645a]">Sunday 10 January 2027 · Belgachia</div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {state.kind === 'loading' && (
            <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col items-center justify-center gap-3 text-[#76645a]">
              <Loader2 className="h-8 w-8 animate-spin" /> Opening your card…
            </motion.div>
          )}
          {state.kind === 'bad' && (
            <motion.div key="b" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="flex flex-1 flex-col justify-center">
              <ShieldX className="h-12 w-12 text-red-600" />
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">Card cannot be shown</h1>
              <p className="mt-2 text-lg leading-relaxed text-[#54443a]">{state.msg}</p>
              <p className="mt-6 text-sm text-[#76645a]">Help: Dr. Sourav Chandra, Office Secretary, <a className="underline" href="tel:+919433330888">+91 94333 30888</a></p>
            </motion.div>
          )}
          {state.kind === 'ok' && (
            <motion.div key="o" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="mt-6 flex flex-1 flex-col">
              <div className="flex items-center justify-between text-sm">
                {state.offline
                  ? <span className="flex items-center gap-1.5 font-semibold text-[#8a5a06]"><WifiOff className="h-4 w-4" /> Saved copy (offline)</span>
                  : <span className="flex items-center gap-1.5 font-semibold text-emerald-700"><BadgeCheck className="h-4 w-4" /> Real reunion card</span>}
                {state.cards.length > 1 && <span className="text-[#76645a]">{i + 1} of {state.cards.length} · swipe</span>}
              </div>
              <div ref={strip} onScroll={onScroll} className="-mx-5 mt-3 flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none]">
                {state.cards.map((c, k) => (
                  <div key={c.id} className="w-full shrink-0 snap-center px-5">
                    <motion.div initial={{ opacity: 0, y: 20, rotate: k ? 0 : -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 + k * 0.08 }}
                      className="mx-auto w-full max-w-[330px] overflow-hidden rounded-2xl shadow-2xl shadow-black/25 ring-1 ring-black/5">
                      <IdCard p={c} photo={c.photo} />
                    </motion.div>
                  </div>
                ))}
              </div>
              {state.cards.length > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                  {state.cards.map((c, k) => (
                    <button key={c.id} aria-label={`Card ${k + 1}`} onClick={() => strip.current?.scrollTo({ left: k * strip.current.clientWidth, behavior: 'smooth' })}
                      className="h-2.5 rounded-full transition-all" style={{ width: k === i ? 24 : 10, background: k === i ? TYPE_LOOK[c.type].bg : '#cbbfae' }} />
                  ))}
                </div>
              )}
              <div className="mt-6 space-y-2 rounded-2xl border border-black/5 bg-white/70 p-4 text-[15px] leading-relaxed text-[#54443a] shadow-sm">
                <p className="flex gap-2"><Sun className="mt-0.5 h-5 w-5 shrink-0 text-[#b8760f]" /> At the gate, turn the screen brightness up and show the QR. The guard will scan it.</p>
                <p>Keep this page saved: take a screenshot, or add it to your home screen. Card no. <span className="font-mono font-semibold">{prettyId(state.cards[i]?.id || '')}</span>.</p>
                <p className="font-bn">গেটে স্ক্রিনের আলো বাড়িয়ে QR কোডটি দেখান। ড্রাইভাররা ভিতরে ঢুকবেন না; তাঁদের খাবার গাড়ির কাছে প্যাকেট কাউন্টারে।</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user"><App /></MotionConfig>
  </React.StrictMode>,
);
