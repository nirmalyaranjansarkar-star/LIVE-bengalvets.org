import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion';
import { Play, Pause, Download, Share2, Languages, Music2, RotateCcw, ArrowUpRight, Check } from 'lucide-react';
import { Shell, ease, tap, REGISTER } from './shell';
import { useLang, bnDigits } from './i18n';
import { SONGS, type Song } from './songs-data';
import './index.css';

/* /songs: the Reunion's songs. Light by design: the MP3 loads only when someone presses Play (preload="none"). */

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
const item: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

const T = {
  en: {
    kicker: '54th Reunion · Our songs',
    title: 'Our Songs',
    sub: 'আমাদের গান',
    intro: 'Press play and sing along. Learn the words before 10 January, so we can all sing together on the day. Download the MP3 for your WhatsApp groups and programmes.',
    play: 'Play', pause: 'Pause', restart: 'Play from the start',
    download: 'Download MP3', share: 'Share', copied: 'Link copied',
    lyrics: 'Lyrics', lyricsTitle: 'Sing along', withMeaning: 'With meaning', wordsOnly: 'Words only',
    lyricsNote: 'The words as written for the song. The recording may change a few words here and there.',
    spoken: 'spoken', all: 'all together',
    shareText: 'ফিরে আয় বেলগাছিয়া — the theme song of the 54th Veterinary Reunion, 10 January 2027, Belgachia. Listen and sing along:',
    ctaKicker: 'Sunday · 10 January 2027 · Belgachia',
    ctaTitle: 'Come and sing it with us.',
    ctaText: 'Register for the 54th Reunion and bring your batch-mates home to Belgachia.',
    register: 'Register now',
    minutes: 'min',
    nowPlaying: 'Now playing',
  },
  bn: {
    kicker: '৫৪তম পুনর্মিলন · আমাদের গান',
    title: 'আমাদের গান',
    sub: 'Our Songs',
    intro: 'প্লে টিপুন আর সঙ্গে গান। ১০ জানুয়ারির আগে কথাগুলো শিখে নিন, যাতে সেদিন সবাই একসাথে গাইতে পারি। হোয়াটসঅ্যাপ গ্রুপ আর অনুষ্ঠানের জন্য MP3 ডাউনলোড করুন।',
    play: 'চালান', pause: 'থামান', restart: 'শুরু থেকে চালান',
    download: 'MP3 ডাউনলোড', share: 'শেয়ার', copied: 'লিংক কপি হয়েছে',
    lyrics: 'গানের কথা', lyricsTitle: 'সঙ্গে গাই', withMeaning: 'মানে সহ', wordsOnly: 'শুধু কথা',
    lyricsNote: 'গানের জন্য লেখা কথা। রেকর্ডিংয়ে দু-একটা শব্দ আলাদা হতে পারে।',
    spoken: 'কথা', all: 'সবাই মিলে',
    shareText: 'ফিরে আয় বেলগাছিয়া — ৫৪তম ভেটেরিনারি পুনর্মিলনের থিম সং, ১০ জানুয়ারি ২০২৭, বেলগাছিয়া। শুনুন আর সঙ্গে গান:',
    ctaKicker: 'রবিবার · ১০ জানুয়ারি ২০২৭ · বেলগাছিয়া',
    ctaTitle: 'আসুন, সবাই মিলে গাই।',
    ctaText: '৫৪তম পুনর্মিলনে নাম লেখান, ব্যাচের বন্ধুদেরও বেলগাছিয়ায় ফিরিয়ে আনুন।',
    register: 'এখনই রেজিস্টার করুন',
    minutes: 'মিনিট',
    nowPlaying: 'এখন বাজছে',
  },
};

const clock = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};
const mb = (b: number) => (b / 1048576).toFixed(1) + ' MB';

/* one <audio> for the page; state shared by the big player and the mini bar */
function usePlayer(song: Song) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(song.seconds);
  useEffect(() => {
    const a = ref.current; if (!a) return;
    const on = (e: string, f: () => void) => { a.addEventListener(e, f); return () => a.removeEventListener(e, f); };
    const offs = [
      on('play', () => { setPlaying(true); setStarted(true); }),
      on('pause', () => setPlaying(false)),
      on('ended', () => { setPlaying(false); setTime(0); }),
      on('waiting', () => setLoading(true)),
      on('playing', () => setLoading(false)),
      on('canplay', () => setLoading(false)),
      on('timeupdate', () => setTime(a.currentTime)),
      on('loadedmetadata', () => { if (isFinite(a.duration)) setDur(a.duration); }),
    ];
    return () => offs.forEach((f) => f());
  }, []);
  const toggle = () => {
    const a = ref.current; if (!a) return;
    if (a.paused) {
      setLoading(a.readyState < 3);
      a.play().catch(() => setLoading(false));
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${song.title} (${song.roman})`, artist: '54th Veterinary Reunion', album: 'Belgachia · 10 January 2027',
          artwork: [{ src: song.art, sizes: '640x427', type: 'image/webp' }],
        });
      }
    } else a.pause();
  };
  const seek = (s: number) => { const a = ref.current; if (!a) return; a.currentTime = s; setTime(s); };
  const restart = () => { seek(0); if (ref.current?.paused) toggle(); };
  return { ref, playing, started, loading, time, dur, toggle, seek, restart };
}
type P = ReturnType<typeof usePlayer>;

function PlayButton({ p, size = 'lg' }: { p: P; size?: 'lg' | 'sm' }) {
  const { lang } = useLang(); const s = T[lang];
  const big = size === 'lg';
  return (
    <motion.button type="button" onClick={p.toggle} {...tap} aria-label={p.playing ? s.pause : s.play}
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-marigold-400 text-kohl-900 shadow-[0_14px_40px_-12px_rgba(239,171,44,.9)] transition-colors hover:bg-marigold-300 ${big ? 'h-16 w-16 md:h-20 md:w-20' : 'h-11 w-11'}`}>
      {p.playing && big && <span className="song-ring absolute inset-0 rounded-full" aria-hidden="true" />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={p.playing ? 'pause' : 'play'} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.2 }}>
          {p.playing ? <Pause size={big ? 30 : 18} fill="currentColor" /> : <Play size={big ? 30 : 18} fill="currentColor" className="translate-x-[2px]" />}
        </motion.span>
      </AnimatePresence>
      {p.loading && p.playing && <span className="absolute inset-[-4px] animate-spin rounded-full border-2 border-transparent border-t-marigold-200" aria-hidden="true" />}
    </motion.button>
  );
}

function Seek({ p, label }: { p: P; label: string }) {
  const pct = p.dur ? Math.min(100, (p.time / p.dur) * 100) : 0;
  return (
    <input type="range" className="song-seek w-full" min={0} max={Math.round(p.dur)} step={1} value={Math.round(p.time)}
      onChange={(e) => p.seek(+e.target.value)} aria-label={label} aria-valuetext={`${clock(p.time)} / ${clock(p.dur)}`}
      style={{ ['--pct' as string]: `${pct}%` }} />
  );
}

function useShare(song: Song) {
  const { lang } = useLang(); const s = T[lang];
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = 'https://bengalvets.org/songs';
    try {
      if (navigator.share) { await navigator.share({ title: `${song.title} · 54th Reunion`, text: s.shareText, url }); return; }
    } catch { return; /* closed by the user */ }
    try { await navigator.clipboard.writeText(`${s.shareText} ${url}`); setDone(true); setTimeout(() => setDone(false), 2200); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(`${s.shareText} ${url}`)}`, '_blank', 'noopener'); }
  };
  return { share, done };
}

/* ───── hero + big player ───── */
function Hero({ song, p, playerRef }: { song: Song; p: P; playerRef: React.RefObject<HTMLDivElement> }) {
  const { lang } = useLang(); const s = T[lang];
  const { share, done } = useShare(song);
  return (
    <section className="relative overflow-hidden bg-kohl-950 px-5 pb-20 pt-40 text-sand-100 md:pb-28 md:pt-48">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px]" aria-hidden="true"
        style={{ background: 'radial-gradient(60% 55% at 50% 0%, rgba(239,171,44,.24), rgba(239,171,44,0) 70%)' }} />
      <div className="song-dots pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
      <span className="num-outline pointer-events-none absolute -left-6 bottom-0 hidden select-none font-display text-[22vw] font-semibold leading-none opacity-[0.12] lg:block" aria-hidden="true">54</span>

      <motion.div className="relative mx-auto max-w-5xl" initial="hidden" animate="show" variants={container}>
        <motion.div variants={item} className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-marigold-400/15 text-marigold-300 ring-1 ring-marigold-400/40"><Music2 size={24} /></span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-kicker text-marigold-300 md:text-xs">{s.kicker}</p>
          <h1 className="mt-3 font-display text-5xl font-medium leading-[1.05] tracking-tight text-white md:text-7xl">
            {s.title}<span className={`mt-2 block ${lang === 'bn' ? 'font-display italic' : 'font-bn'} text-2xl font-semibold text-marigold-300/90 md:text-3xl`}>{s.sub}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-sand-200/75 md:text-lg">{s.intro}</p>
          <div className="mt-6 hidden items-center justify-center gap-3 text-marigold-400/70 sm:flex" aria-hidden="true">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-marigold-400/60" /><span>✦</span><span className="h-px w-16 bg-gradient-to-l from-transparent to-marigold-400/60" />
          </div>
        </motion.div>

        {/* player card */}
        <motion.div variants={item} ref={playerRef}
          className="mt-10 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] shadow-2xl shadow-black/50 backdrop-blur-md md:mt-14">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <img src={song.art} alt="Bengal Veterinary College, Belgachia, lit up for the 53rd Reunion" width={640} height={427} decoding="async"
                className={`h-48 w-full object-cover transition-transform duration-[2000ms] ease-out sm:h-60 md:h-full ${p.playing ? 'scale-[1.06]' : 'scale-100'}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-kohl-950/85 via-kohl-950/10 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-kohl-950/60" />
              <span className="absolute bottom-4 left-4 rounded-full bg-kohl-950/70 px-3 py-1 text-xs font-semibold text-marigold-200 ring-1 ring-white/10 backdrop-blur-sm">
                {lang === 'bn' ? song.taglineBn : song.tagline}
              </span>
            </div>
            <div className="p-6 md:col-span-7 md:p-9">
              <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300/90">{lang === 'bn' ? song.langsBn : song.langs}</p>
              <h2 className="mt-2 font-bn text-3xl font-semibold leading-tight text-white md:text-4xl">{song.title}</h2>
              <p className="mt-1 font-display text-lg italic text-sand-200/70">{song.roman}</p>

              <div className="mt-7 flex items-center gap-5">
                <PlayButton p={p} />
                <div className="min-w-0 flex-1">
                  <Seek p={p} label={song.roman} />
                  <div className="mt-2 flex justify-between text-xs tabular-nums text-sand-200/60">
                    <span>{bnDigits(clock(p.time), lang)}</span><span>{bnDigits(clock(p.dur), lang)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <motion.a {...tap} href={song.src} download={`${song.roman} - 54th Reunion Theme Song.mp3`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-sand-100 transition-colors hover:border-marigold-400 hover:text-white">
                  <Download size={16} className="text-marigold-300" /> {s.download} <span className="font-normal text-sand-200/55">· {bnDigits(mb(song.bytes), lang)}</span>
                </motion.a>
                <motion.button {...tap} type="button" onClick={share}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-sand-100 transition-colors hover:border-marigold-400 hover:text-white">
                  {done ? <Check size={16} className="text-marigold-300" /> : <Share2 size={16} className="text-marigold-300" />} {done ? s.copied : s.share}
                </motion.button>
                {p.started && (
                  <motion.button {...tap} type="button" onClick={p.restart} aria-label={s.restart} title={s.restart}
                    className="inline-flex items-center justify-center rounded-full border border-white/15 px-3 py-2.5 text-sand-100 transition-colors hover:border-marigold-400">
                    <RotateCcw size={16} />
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
      <audio ref={p.ref} src={song.src} preload="none" />
    </section>
  );
}

/* ───── lyrics ───── */
function Lyrics({ song }: { song: Song }) {
  const { lang } = useLang(); const s = T[lang];
  const [meaning, setMeaning] = useState(false);
  return (
    <section id="lyrics" className="relative px-5 py-24 md:py-32">
      <motion.div className="mx-auto max-w-4xl" variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
        <motion.div variants={item} className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker flex items-center gap-3"><span className="h-px w-10 bg-brick-500/40" aria-hidden="true" />{s.lyrics}</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-[1.04] tracking-tight text-ink md:text-6xl">{s.lyricsTitle}</h2>
          </div>
          <div role="group" aria-label={s.lyrics} className="relative flex self-start rounded-full bg-ink/5 p-1 text-sm font-semibold ring-1 ring-ink/10 md:self-auto">
            {[false, true].map((m) => (
              <button key={String(m)} type="button" onClick={() => setMeaning(m)} aria-pressed={meaning === m}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 transition-colors ${meaning === m ? 'text-kohl-900' : 'text-ink-soft hover:text-ink'}`}>
                {meaning === m && <motion.span layoutId="lyrics-pill" className="absolute inset-0 -z-10 rounded-full bg-marigold-400" transition={{ duration: 0.45, ease }} />}
                {m && <Languages size={15} />}{m ? s.withMeaning : s.wordsOnly}
              </button>
            ))}
          </div>
        </motion.div>
        <motion.p variants={item} className="mt-5 max-w-2xl text-sm text-ink-mute">{s.lyricsNote}</motion.p>

        <div className="mt-12 space-y-5">
          {song.stanzas.map((st, i) => {
            const isChant = st.lines.every((l) => l.chant);
            const isChorus = /chorus/i.test(st.label);
            return (
              <motion.div key={i} variants={item}
                className={`rounded-[24px] border p-6 md:p-8 ${isChant ? 'border-kohl-800 bg-kohl-900 text-sand-50' : isChorus ? 'border-marigold-400/40 bg-marigold-200/30' : 'border-ink/10 bg-sand-50/70'}`}>
                <p className={`text-[11px] font-semibold uppercase tracking-kicker ${isChant ? 'text-marigold-300' : 'text-brick-500'}`}>
                  {lang === 'bn' ? st.bn : st.label}
                </p>
                <div className="mt-3 space-y-1.5">
                  {st.lines.map((l, j) => (
                    <p key={j} className={`font-display leading-relaxed ${isChant ? 'text-xl font-semibold text-marigold-200 md:text-2xl' : 'text-lg text-ink md:text-xl'} ${l.spoken ? 'italic opacity-80' : ''}`}>
                      {l.t}
                      {(l.spoken || l.who) && (
                        <span className={`ml-2 align-middle font-sans text-[10px] font-semibold uppercase tracking-[0.18em] not-italic ${isChant ? 'text-sand-200/60' : 'text-ink-mute'}`}>
                          · {l.who ? s.all : s.spoken}
                        </span>
                      )}
                    </p>
                  ))}
                </div>
                <AnimatePresence initial={false}>
                  {meaning && st.meaning && (
                    <motion.p initial={{ opacity: 0, height: 0, marginTop: 0 }} animate={{ opacity: 1, height: 'auto', marginTop: 16 }} exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.45, ease }}
                      className={`overflow-hidden border-l-2 pl-4 text-sm italic leading-relaxed md:text-base ${isChant ? 'border-marigold-400/60 text-sand-200/75' : 'border-brick-500/40 text-ink-soft'}`}>
                      {st.meaning}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}

/* ───── register call to action ───── */
function Cta() {
  const { lang } = useLang(); const s = T[lang];
  return (
    <section className="px-5 pb-24">
      <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
        className="mx-auto flex max-w-4xl flex-col gap-6 rounded-[28px] bg-brick-600 p-8 text-sand-50 shadow-[0_30px_60px_-30px_rgba(108,34,24,.8)] md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-200">{s.ctaKicker}</p>
          <p className="mt-2 font-display text-3xl font-medium">{s.ctaTitle}</p>
          <p className="mt-2 text-sand-100/80">{s.ctaText}</p>
        </div>
        <motion.a {...tap} href={REGISTER} className="btn-marigold shrink-0">{s.register} <ArrowUpRight size={16} /></motion.a>
      </motion.div>
    </section>
  );
}

/* ───── mini player: shows while the song plays and the big player is off screen ───── */
function MiniBar({ song, p, show }: { song: Song; p: P; show: boolean }) {
  const { lang } = useLang(); const s = T[lang];
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} transition={{ duration: 0.5, ease }}
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-white/10 bg-kohl-900/90 p-3 text-sand-100 shadow-2xl shadow-black/50 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
          <div className="flex items-center gap-3">
            <PlayButton p={p} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm"><span className="text-sand-200/55">{s.nowPlaying} · </span><span className="font-bn font-semibold text-white">{song.title}</span></p>
              <div className="mt-1.5 flex items-center gap-2">
                <Seek p={p} label={song.roman} />
                <span className="shrink-0 text-[11px] tabular-nums text-sand-200/60">{bnDigits(clock(p.time), lang)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Page() {
  const song = SONGS[0];
  const p = usePlayer(song);
  const playerRef = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = playerRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <>
      <Hero song={song} p={p} playerRef={playerRef} />
      <Lyrics song={song} />
      <Cta />
      <MiniBar song={song} p={p} show={p.started && away && (p.playing || p.time > 0)} />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Shell overHero hideFloating>
        <Page />
      </Shell>
    </MotionConfig>
  </React.StrictMode>
);
