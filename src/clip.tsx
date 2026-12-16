import React, { useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig, motion } from 'framer-motion';
import { Video, Check, Trash2, MessageCircle, Send, AlertCircle, BadgeCheck } from 'lucide-react';
import { Shell, ease, tap } from './shell';
import { CLIP_WA_SHOW, clipWa, clipProblem, mb, sendClip, REG_ENDPOINT } from './clip-send';
import './index.css';

/* /clip: send the short video for the reunion song, for people who have already filled the registration form. */

const field = 'mt-1.5 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-marigold-500 focus:ring-4 focus:ring-marigold-300/40';

function Page() {
  const pick = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [batch, setBatch] = useState('');
  const [mobile, setMobile] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const take = (fl?: File | null) => { if (!fl) return; const p = clipProblem(fl); setErr(p); if (!p) setFile(fl); };
  const tidy = (v: string) => v.replace(/\s+/g, ' ').trim();
  const mob = mobile.replace(/\D/g, '').slice(-10);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tidy(name).length < 3) return setErr('Please write your name.');
    if (!/^(19|20)\d\d$/.test(batch.trim())) return setErr('Please write your batch as a year, for example 1998.');
    if (!/^[6-9]\d{9}$/.test(mob)) return setErr('Please write your 10-digit mobile number.');
    if (!file) return setErr('Please choose your video.');
    setErr(''); setSending(true);
    try {
      const nm = tidy(name.replace(/^dr\.?\s*/i, ''));
      await sendClip(REG_ENDPOINT, file, { name: 'Dr. ' + nm, batch: batch.trim(), mobile: '+91' + mob });
      setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (x: any) {
      setErr(`The video could not be sent (${x?.message || 'error'}). Please try again, or WhatsApp it to ${CLIP_WA_SHOW}.`);
    } finally { setSending(false); }
  };

  return (
    <main className="px-5 pb-24 pt-28 md:pt-36">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="mx-auto max-w-xl">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-brick-500"><Video size={14} /> Be in the reunion song</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">Send your 5-second video</h1>
        <p className="mt-4 text-base leading-relaxed text-ink-soft">We are making the music video of “ফিরে আয় বেলগাছিয়া” with short phone videos from every batch. Hold the phone sideways, face the light and say:</p>
        <p className="mt-3 rounded-2xl bg-kohl-900 p-4 font-bn text-[17px] leading-relaxed text-sand-50">“আমি ডাঃ ______, ______ ব্যাচ। ১০ই জানুয়ারি আমি আসছি। তোরা আসছিস তো?”</p>

        {done ? (
          <div className="mt-8 rounded-3xl bg-[#2f6b3a] p-6 text-white">
            <BadgeCheck size={32} />
            <h2 className="mt-3 font-display text-3xl font-semibold">We got your video. Thank you!</h2>
            <p className="mt-2 text-white/85">See you at Belgachia on Sunday, 10 January 2027.</p>
            <button type="button" onClick={() => { setDone(false); setFile(null); }} className="mt-5 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/25">Send another video</button>
          </div>
        ) : (
          <form onSubmit={send} noValidate className="mt-8 space-y-5 rounded-3xl border border-ink/10 bg-white/70 p-5 shadow-sm md:p-7">
            <label className="block text-sm font-semibold text-ink">Your name
              <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. Amit Kumar Das" autoComplete="name" maxLength={70} />
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-ink">Batch (passing year)
                <input className={field} value={batch} onChange={(e) => setBatch(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="1998" inputMode="numeric" />
              </label>
              <label className="block text-sm font-semibold text-ink">Mobile
                <input className={field} value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="98300 12345" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} />
              </label>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Your video</p>
              <input ref={pick} type="file" accept="video/*" className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
              {file ? (
                <div className="mt-1.5 flex items-center gap-3 rounded-2xl border border-marigold-500 bg-marigold-200/30 p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marigold-400 text-kohl-900"><Check size={18} strokeWidth={3} /></span>
                  <span className="min-w-0 flex-1 text-sm"><b className="block truncate">{file.name}</b><span className="text-ink-mute">{mb(file.size)}</span></span>
                  <button type="button" onClick={() => setFile(null)} aria-label="Remove the video" className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/5 transition hover:bg-ink/10"><Trash2 size={14} /></button>
                </div>
              ) : (
                <motion.button type="button" {...tap} onClick={() => pick.current?.click()} className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-white/60 px-4 py-6 font-semibold text-ink-soft transition hover:border-marigold-500"><Video size={18} /> Choose my video</motion.button>
              )}
              <p className="mt-1.5 text-xs text-ink-mute">Up to 30 MB. A 5-second phone video is much less.</p>
            </div>
            {err && <p role="alert" className="flex items-start gap-2 rounded-xl bg-brick-400/10 p-3 text-sm text-brick-600"><AlertCircle size={16} className="mt-0.5 shrink-0" /> {err}</p>}
            <motion.button type="submit" disabled={sending} {...tap} className="btn-marigold w-full justify-center !py-4 text-base disabled:cursor-wait disabled:opacity-70">
              {sending ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-kohl-900 border-t-transparent" /> Sending your video… please wait</> : <><Send size={17} /> Send my video</>}
            </motion.button>
            {!REG_ENDPOINT && <p className="rounded-xl bg-marigold-200/50 p-3 text-sm text-ink-soft">Test copy: nothing is sent from this page.</p>}
          </form>
        )}

        <div className="mt-6 flex flex-col items-start gap-3 rounded-3xl bg-kohl-900 p-5 text-sand-50 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px]">Easier on WhatsApp? Send it to <b className="whitespace-nowrap text-marigold-300">{CLIP_WA_SHOW}</b> with your name and batch.</p>
          <motion.a {...tap} href={clipWa(name, batch)} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:border-marigold-300 hover:text-marigold-200"><MessageCircle size={16} /> WhatsApp</motion.a>
        </div>
        <p className="mt-6 text-sm text-ink-mute">Not registered yet? <a href="/register?f=1" className="font-semibold text-brick-500 underline-offset-4 hover:underline">Fill the form</a>. You can add your video there too.</p>
      </motion.div>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Shell hideFloating>
        <Page />
      </Shell>
    </MotionConfig>
  </React.StrictMode>
);
