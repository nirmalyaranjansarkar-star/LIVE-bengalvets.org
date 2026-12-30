import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { createPortal } from 'react-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play, ArrowRight, Camera, Images, Film, Route } from 'lucide-react';
import { Shell, ease, tap, wa, REGISTER } from './shell';
import { useLang, bnDigits } from './i18n';
import { batchPhotos, batchSrc, teasers, type Teaser } from './memories-data';
import { chapters, laneSrc, type LanePhoto } from './lane-data';
import './index.css';

/* /memories: batch photos people send, and every invite teaser made so far.
   Light by design: posters are ~20 KB and load lazily; a teaser (under 1 MB) loads only when tapped. */

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } };
const item: Variants = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };
const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-60px' }, variants: container } as const;

const T = {
  en: {
    kicker: '54th Reunion · Memories',
    title: 'Old photos, new invites',
    intro: 'Walk down Memory Lane from 1972 to the 54th Reunion, see batch photos sent in by our alumni, and watch every invite teaser. More are added as they come in.',
    jumpLane: 'Memory Lane', jumpPhotos: 'Batch photos', jumpTeasers: 'Invite teasers',
    laneKicker: 'From the oldest to the newest', laneTitle: 'Memory Lane',
    laneNote: 'Keep scrolling and the years roll past. Tap any photo to see it large.',
    laneNoteStill: 'Swipe sideways and the years roll past. Tap any photo to see it large.',
    laneFrom: 'Photos shared by alumni in the Veterinary Reunion WhatsApp group.',
    photos: (n: number) => (n === 1 ? '1 photo' : `${n} photos`),
    endKicker: 'Next stop', endTitle: '10 January 2027, Belgachia', endText: 'The next photo on this lane is yours. Come, and bring your batch.',
    jumpTo: (m: string) => `Go to ${m}`,
    photosKicker: 'From the batches', photosTitle: 'Batch photos',
    photosNote: 'Tap a photo to see it large.',
    send: 'Send your batch photo on WhatsApp',
    sendText: 'Batch photo for the 54th Reunion website. Batch year: ',
    teasersKicker: 'Watch and share', teasersTitle: 'Invite teasers',
    teasersNote: (n: number) => `${n} short videos. Each is under 1 MB and loads only when you tap it.`,
    batch: (y: string) => `${y} batch`,
    play: 'Play', close: 'Close', prev: 'Previous', next: 'Next',
    sec: 's',
    ctaTitle: 'See you at Belgachia on 10 January.',
    register: 'Register now',
  },
  bn: {
    kicker: '৫৪তম পুনর্মিলন · স্মৃতি',
    title: 'পুরনো ছবি, নতুন ডাক',
    intro: '১৯৭২ থেকে ৫৪তম পুনর্মিলন পর্যন্ত স্মৃতির সরণি ধরে হাঁটুন, প্রাক্তনীদের পাঠানো ব্যাচের ছবি দেখুন, আর দেখুন সব আমন্ত্রণ টিজার। নতুন যা আসবে, এখানে যোগ হতে থাকবে।',
    jumpLane: 'স্মৃতির সরণি', jumpPhotos: 'ব্যাচের ছবি', jumpTeasers: 'আমন্ত্রণ টিজার',
    laneKicker: 'পুরনো থেকে নতুন', laneTitle: 'স্মৃতির সরণি',
    laneNote: 'নিচে স্ক্রল করুন, বছরগুলো একে একে সরে যাবে। বড় করে দেখতে ছবিতে টিপুন।',
    laneNoteStill: 'পাশে সরান, বছরগুলো একে একে সরে যাবে। বড় করে দেখতে ছবিতে টিপুন।',
    laneFrom: 'ছবিগুলি ভেটেরিনারি রিইউনিয়ন হোয়াটসঅ্যাপ গ্রুপে প্রাক্তনীদের দেওয়া।',
    photos: (n: number) => `${bnDigits(n, 'bn')}টি ছবি`,
    endKicker: 'পরের স্টপ', endTitle: '১০ জানুয়ারি ২০২৭, বেলগাছিয়া', endText: 'এই সরণির পরের ছবিটা আপনার। আসুন, ব্যাচের সবাইকে নিয়ে আসুন।',
    jumpTo: (m: string) => `${m}-এ যান`,
    photosKicker: 'ব্যাচ থেকে', photosTitle: 'ব্যাচের ছবি',
    photosNote: 'বড় করে দেখতে ছবিতে টিপুন।',
    send: 'আপনার ব্যাচের ছবি হোয়াটসঅ্যাপে পাঠান',
    sendText: '৫৪তম পুনর্মিলনের ওয়েবসাইটের জন্য ব্যাচের ছবি। ব্যাচ: ',
    teasersKicker: 'দেখুন, শেয়ার করুন', teasersTitle: 'আমন্ত্রণ টিজার',
    teasersNote: (n: number) => `${bnDigits(n, 'bn')}টি ছোট ভিডিও। প্রতিটি ১ MB-র কম, টিপলে তবেই চলে।`,
    batch: (y: string) => `${bnDigits(y, 'bn')} ব্যাচ`,
    play: 'চালান', close: 'বন্ধ', prev: 'আগের', next: 'পরের',
    sec: ' সে.',
    ctaTitle: '১০ জানুয়ারি বেলগাছিয়ায় দেখা হচ্ছে।',
    register: 'এখনই রেজিস্টার করুন',
  },
};

/* swipe + arrow keys + Esc for both viewers */
function useViewer(count: number) {
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + count) % count)), [count]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const lenis = (window as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop(); document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; lenis?.start(); };
  }, [open, go]);
  const touch = useRef(0);
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { touch.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); },
  };
  return { open, setOpen, go, swipe };
}

function ViewerFrame({ label, onClose, onPrev, onNext, swipe, children }: {
  label: string; onClose: () => void; onPrev: () => void; onNext: () => void;
  swipe: ReturnType<typeof useViewer>['swipe']; children: React.ReactNode;
}) {
  const { lang } = useLang(); const s = T[lang];
  const btn = 'absolute rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-marigold-300';
  return createPortal(
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-kohl-950/95 p-3 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={label} {...swipe}>
      {children}
      <button type="button" className={`${btn} right-3 top-3`} aria-label={s.close} onClick={onClose}><X /></button>
      <button type="button" className={`${btn} left-2 top-1/2 -translate-y-1/2 sm:left-4`} aria-label={s.prev} onClick={(e) => { e.stopPropagation(); onPrev(); }}><ChevronLeft /></button>
      <button type="button" className={`${btn} right-2 top-1/2 -translate-y-1/2 sm:right-4`} aria-label={s.next} onClick={(e) => { e.stopPropagation(); onNext(); }}><ChevronRight /></button>
    </motion.div>,
    document.body,
  );
}

/* ───── hero ───── */
function Hero() {
  const { lang } = useLang(); const s = T[lang];
  const cover = batchPhotos[0];
  return (
    <section className="relative overflow-hidden bg-kohl-950 px-5 pb-16 pt-36 text-sand-100 md:pb-20 md:pt-44">
      <img src={batchSrc(cover, 1200)} alt="" aria-hidden="true" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-kohl-950/80 via-kohl-950/60 to-kohl-950" aria-hidden="true" />
      <motion.div className="relative mx-auto max-w-5xl" initial="hidden" animate="show" variants={container}>
        <motion.p variants={item} className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300 md:text-xs">{s.kicker}</motion.p>
        <motion.h1 variants={item} className={`mt-3 max-w-3xl text-4xl font-medium leading-[1.08] tracking-tight text-white md:text-6xl ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{s.title}</motion.h1>
        <motion.p variants={item} className="mt-5 max-w-2xl text-base leading-relaxed text-sand-200/80 md:text-lg">{s.intro}</motion.p>
        <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
          <motion.a {...tap} href="#lane" className="inline-flex items-center gap-2 rounded-full bg-marigold-400 px-5 py-2.5 text-sm font-semibold text-kohl-900 transition-colors hover:bg-marigold-300">
            <Route size={16} /> {s.jumpLane} <span className="opacity-70">· {bnDigits(lanePhotos.length, lang)}</span>
          </motion.a>
          <motion.a {...tap} href="#photos" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-marigold-400">
            <Images size={16} className="text-marigold-300" /> {s.jumpPhotos} <span className="text-sand-200/60">· {bnDigits(batchPhotos.length, lang)}</span>
          </motion.a>
          <motion.a {...tap} href="#teasers" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-marigold-400">
            <Film size={16} className="text-marigold-300" /> {s.jumpTeasers} <span className="text-sand-200/60">· {bnDigits(teasers.length, lang)}</span>
          </motion.a>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ───── memory lane: one long strip of prints, oldest on the left. Vertical scroll pans it sideways. ───── */
const lanePhotos: { p: LanePhoto; chapter: number }[] = chapters.flatMap((c, ci) => c.photos.map((p) => ({ p, chapter: ci })));
const tilt = [-1.6, 1.1, -0.6, 1.8, -1.2, 0.7];

function Print({ p, k, onOpen }: { p: LanePhoto; k: number; onOpen: () => void }) {
  const { lang } = useLang();
  const text = lang === 'bn' ? p.bn : p.en;
  const credit = lang === 'bn' ? p.creditBn : p.creditEn;
  const tall = p.h > p.w;
  return (
    <figure className="shrink-0" style={{ transform: `translateY(${k % 2 ? 4 : -4}vh) rotate(${tilt[k % tilt.length]}deg)` }}>
      <button type="button" onClick={onOpen} aria-label={text}
        className="group block bg-white p-2 pb-2.5 shadow-[0_1px_2px_rgba(40,25,10,0.18),0_12px_28px_-14px_rgba(40,25,10,0.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(40,25,10,0.2),0_20px_36px_-14px_rgba(40,25,10,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brick-500">
        <img src={laneSrc(p, 640)} srcSet={`${laneSrc(p, 640)} 640w, ${laneSrc(p, 1200)} ${p.w}w`} sizes={tall ? '30vh' : '60vh'}
          width={p.w} height={p.h} alt={text} loading="lazy" decoding="async"
          className={`block w-auto bg-sand-300 ${tall ? 'h-[clamp(220px,36vh,300px)] md:h-[clamp(240px,48vh,500px)]' : 'h-[clamp(150px,24vh,220px)] md:h-[clamp(170px,34vh,380px)]'}`} />
      </button>
      <figcaption className="mt-3 max-w-[18rem] px-1 text-[13px] leading-snug text-ink-soft">
        {text}{credit && <span className="mt-0.5 block text-xs text-ink-mute">{credit}</span>}
      </figcaption>
    </figure>
  );
}

function Lane() {
  const { lang } = useLang(); const s = T[lang];
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const [dist, setDist] = useState(0);
  const [marks, setMarks] = useState<number[]>([]);
  const v = useViewer(lanePhotos.length);
  const cur = v.open === null ? null : lanePhotos[v.open];

  useLayoutEffect(() => {
    const el = track.current; if (!el) return;
    const measure = () => {
      const left = el.getBoundingClientRect().left;
      const last = el.lastElementChild as HTMLElement | null;
      const end = last ? last.getBoundingClientRect().right - left + parseFloat(getComputedStyle(el).paddingRight) : el.scrollWidth;
      const d = Math.max(0, end - window.innerWidth);
      setDist(d);
      setMarks(heads.current.map((h) => (h && d ? Math.min(1, Math.max(0, (h.getBoundingClientRect().left - left - window.innerWidth * 0.08) / d)) : 0)));
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el); Array.from(el.children).forEach((c) => ro.observe(c));
    window.addEventListener('resize', measure); window.addEventListener('load', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); window.removeEventListener('load', measure); };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (p) => -p * dist);
  const pan = !reduce;

  const goTo = (f: number) => {
    const el = wrap.current; if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + f * dist;
    const lenis = (window as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(top, { duration: 1.2 }); else window.scrollTo({ top, behavior: 'smooth' });
  };

  let k = -1;
  const strip = (
    <div ref={track} className="flex w-max shrink-0 items-center gap-10 pb-20 pt-[3vh] md:pb-[6vh] md:pt-[6vh] pl-[8vw] pr-[12vw] md:gap-14">
      {chapters.map((c, ci) => (
        <React.Fragment key={c.id}>
          <div ref={(el) => { heads.current[ci] = el; }} className="flex shrink-0 flex-col self-stretch justify-center border-l border-dashed border-brick-500/40 pl-6 md:pl-8">
            <span className={`text-[clamp(3.5rem,11vh,7.5rem)] font-medium leading-none tracking-tight text-brick-600 ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{lang === 'bn' ? c.markBn : c.mark}</span>
            <span className={`mt-3 max-w-[13rem] text-xl leading-tight text-ink md:text-2xl ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{lang === 'bn' ? c.bn : c.en}</span>
            <span className="mt-2 text-xs font-semibold uppercase tracking-kicker text-ink-mute">{s.photos(c.photos.length)}</span>
          </div>
          {c.photos.map((p) => { k += 1; const i = k; return <Print key={p.slug} p={p} k={i} onOpen={() => v.setOpen(i)} />; })}
        </React.Fragment>
      ))}
      <div className="flex w-[min(80vw,26rem)] shrink-0 flex-col justify-center self-stretch rounded-[24px] bg-kohl-950 p-8 text-sand-100 md:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{s.endKicker}</p>
        <p className={`mt-3 text-3xl leading-tight text-white md:text-4xl ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{s.endTitle}</p>
        <p className="mt-4 text-sand-200/80">{s.endText}</p>
        <motion.a {...tap} href={REGISTER} className="btn-marigold mt-7 inline-flex self-start">{s.register} <ArrowRight size={18} /></motion.a>
      </div>
    </div>
  );

  return (
    <section id="lane" ref={wrap} className="relative scroll-mt-0 bg-sand-100" style={pan ? { height: `calc(100svh + ${dist}px)` } : undefined}>
      <div className={pan ? 'sticky top-0 flex h-[100svh] flex-col overflow-hidden' : 'flex flex-col py-20'}>
        <div className="mx-auto w-full max-w-7xl px-5 pt-[9.5rem] md:pt-[10rem]">
          <p className="text-[11px] font-semibold uppercase tracking-kicker text-brick-500">{s.laneKicker}</p>
          <div className="mt-1 flex flex-col gap-1 md:flex-row md:items-end md:justify-between md:gap-8">
            <h2 className={`text-4xl font-medium tracking-tight text-ink md:text-5xl ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{s.laneTitle}</h2>
            <p className="max-w-md text-sm text-ink-mute md:text-right">{pan ? s.laneNote : s.laneNoteStill}<span className="block text-xs">{s.laneFrom}</span></p>
          </div>
          {pan && (
            <div className="mt-4">
              <div className="relative h-8">
                <div className="absolute inset-x-0 top-1/2 h-px bg-ink/15" />
                <motion.div className="absolute left-0 right-0 top-1/2 h-[2px] origin-left bg-brick-500" style={{ scaleX: scrollYProgress }} />
                {chapters.map((c, ci) => {
                  const pos = marks[ci] ?? 0;
                  const prev = chapters.slice(0, ci).reduce((last, _c, k) => ((marks[k] ?? 0) - last >= 0.05 || k === 0 ? (marks[k] ?? 0) : last), -1);
                  const roomy = ci === 0 || pos - prev >= 0.05;
                  return (
                  <button key={c.id} type="button" onClick={() => goTo(marks[ci] ?? 0)} aria-label={s.jumpTo(lang === 'bn' ? c.markBn : c.mark)}
                    className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5" style={{ left: `${(marks[ci] ?? 0) * 100}%` }}>
                    <span className="block h-2.5 w-2.5 rounded-full border-2 border-brick-500 bg-sand-100 transition-transform duration-200 group-hover:scale-150" />
                    <span className={`pointer-events-none absolute left-1/2 top-full hidden -translate-x-1/2 whitespace-nowrap pt-0.5 text-[10px] font-semibold tabular-nums text-ink-mute ${roomy ? 'sm:block' : 'rounded bg-sand-100 px-1 group-hover:sm:block group-focus-visible:sm:block'}`}>{lang === 'bn' ? c.markBn : c.mark}</span>
                  </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        {pan
          ? <motion.div style={{ x }} className="flex flex-1 items-center will-change-transform">{strip}</motion.div>
          : <div className="overflow-x-auto">{strip}</div>}
      </div>
      <AnimatePresence>
        {cur && v.open !== null && (
          <ViewerFrame label={lang === 'bn' ? cur.p.bn : cur.p.en} onClose={() => v.setOpen(null)} onPrev={() => v.go(-1)} onNext={() => v.go(1)} swipe={v.swipe}>
            <motion.figure key={cur.p.slug} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease }} className="max-w-6xl" onClick={(e) => e.stopPropagation()}>
              <img src={laneSrc(cur.p, 1200)} alt={lang === 'bn' ? cur.p.bn : cur.p.en} width={cur.p.w} height={cur.p.h} className="max-h-[76vh] w-auto rounded-xl object-contain" />
              <figcaption className="mx-auto mt-3 max-w-2xl px-10 text-center text-sm text-sand-200">
                <span className="mr-2 font-semibold text-marigold-300">{lang === 'bn' ? chapters[cur.chapter].markBn : chapters[cur.chapter].mark}</span>
                {lang === 'bn' ? cur.p.bn : cur.p.en}
                {(lang === 'bn' ? cur.p.creditBn : cur.p.creditEn) && <> · {lang === 'bn' ? cur.p.creditBn : cur.p.creditEn}</>}
                <span className="ml-2 text-sand-200/50">{bnDigits(v.open + 1, lang)}/{bnDigits(lanePhotos.length, lang)}</span>
              </figcaption>
            </motion.figure>
          </ViewerFrame>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ───── batch photos ───── */
function Photos() {
  const { lang } = useLang(); const s = T[lang];
  const v = useViewer(batchPhotos.length);
  const cur = v.open === null ? null : batchPhotos[v.open];
  const caption = (i: number) => {
    const p = batchPhotos[i];
    const credit = lang === 'bn' ? p.creditBn : p.creditEn;
    return { text: lang === 'bn' ? p.bn : p.en, credit };
  };
  return (
    <section id="photos" className="scroll-mt-28 bg-sand-100 px-5 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div {...inView} className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <motion.p variants={item} className="text-[11px] font-semibold uppercase tracking-kicker text-brick-500">{s.photosKicker}</motion.p>
            <motion.h2 variants={item} className="mt-2 font-display text-4xl font-medium tracking-tight text-ink md:text-5xl">{s.photosTitle}</motion.h2>
            <motion.p variants={item} className="mt-2 text-ink-mute">{s.photosNote}</motion.p>
          </div>
          <motion.a variants={item} {...tap} href={`${wa}?text=${encodeURIComponent(s.sendText)}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full border border-ink/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brick-500 hover:text-brick-600 md:self-auto">
            <Camera size={16} className="text-brick-500" /> {s.send}
          </motion.a>
        </motion.div>
        <motion.div {...inView} className="masonry">
          {batchPhotos.map((p, i) => {
            const c = caption(i);
            return (
              <motion.figure key={p.slug} variants={item}>
                <button type="button" onClick={() => v.setOpen(i)} aria-label={c.text}
                  className="group block w-full overflow-hidden rounded-[18px] bg-sand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick-500">
                  <img src={batchSrc(p, 480)} srcSet={`${batchSrc(p, 480)} 480w, ${batchSrc(p, 1200)} ${p.w}w`} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    width={p.w} height={p.h} alt={c.text} loading="lazy" decoding="async" className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                </button>
                <figcaption className="mt-2.5 px-1 text-sm leading-snug text-ink-soft">
                  {p.batch && <span className="mr-2 inline-block rounded-full bg-brick-500/10 px-2 py-0.5 text-xs font-semibold text-brick-600">{s.batch(p.batch)}</span>}
                  {c.text}{c.credit && <span className="block text-xs text-ink-mute">{c.credit}</span>}
                </figcaption>
              </motion.figure>
            );
          })}
        </motion.div>
      </div>
      <AnimatePresence>
        {cur && v.open !== null && (
          <ViewerFrame label={caption(v.open).text} onClose={() => v.setOpen(null)} onPrev={() => v.go(-1)} onNext={() => v.go(1)} swipe={v.swipe}>
            <motion.figure key={cur.slug} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease }} className="max-w-6xl" onClick={(e) => e.stopPropagation()}>
              <img src={batchSrc(cur, 1200)} alt={caption(v.open).text} width={cur.w} height={cur.h} className="max-h-[78vh] w-auto rounded-xl object-contain" />
              <figcaption className="mx-auto mt-3 max-w-2xl px-10 text-center text-sm text-sand-200">
                {caption(v.open).text}{caption(v.open).credit && <> · {caption(v.open).credit}</>}
                <span className="ml-2 text-sand-200/50">{bnDigits(v.open + 1, lang)}/{bnDigits(batchPhotos.length, lang)}</span>
              </figcaption>
            </motion.figure>
          </ViewerFrame>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ───── teasers ───── */
const num = (t: Teaser) => (t.id.startsWith('t') ? String(parseInt(t.id.slice(1), 10)) : '');

function TeaserCard({ t, onOpen }: { t: Teaser; onOpen: () => void }) {
  const { lang } = useLang(); const s = T[lang];
  const n = num(t);
  return (
    <motion.li variants={item}>
      <button type="button" onClick={onOpen} aria-label={`${s.play}: ${t.title}`}
        className="group block w-full text-left focus-visible:outline-none">
        <span className="relative block aspect-[9/16] overflow-hidden rounded-2xl bg-kohl-800 ring-1 ring-white/10 transition-[box-shadow] duration-300 group-hover:ring-marigold-400/70 group-focus-visible:ring-2 group-focus-visible:ring-marigold-300">
          <img src={`/teasers/${t.id}.webp`} alt="" loading="lazy" decoding="async" width={360} height={t.tall ? 640 : 450}
            className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${t.tall ? 'object-cover' : 'object-contain'}`} />
          <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-kohl-950/85 to-transparent" aria-hidden="true" />
          <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-kohl-950/75 py-1 pl-1 pr-2.5 text-[11px] font-semibold tabular-nums text-sand-100">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-marigold-400 text-kohl-900 transition-transform duration-300 group-hover:scale-110"><Play size={12} fill="currentColor" className="ml-px" /></span>
            {bnDigits(t.sec, lang)}{s.sec}
          </span>
          {n && <span className="absolute bottom-3 right-2.5 rounded-md bg-kohl-950/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-sand-200">#{bnDigits(n, lang)}</span>}
        </span>
        <span className="mt-2.5 line-clamp-2 font-bn text-sm leading-snug text-sand-200/85 transition-colors group-hover:text-white">{t.title}</span>
      </button>
    </motion.li>
  );
}

function Teasers() {
  const { lang } = useLang(); const s = T[lang];
  const v = useViewer(teasers.length);
  const cur = v.open === null ? null : teasers[v.open];
  return (
    <section id="teasers" className="scroll-mt-28 bg-kohl-950 px-5 py-20 text-sand-100 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div {...inView} className="mb-10">
          <motion.p variants={item} className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{s.teasersKicker}</motion.p>
          <motion.h2 variants={item} className="mt-2 font-display text-4xl font-medium tracking-tight text-white md:text-5xl">{s.teasersTitle}</motion.h2>
          <motion.p variants={item} className="mt-2 text-sand-200/65">{s.teasersNote(teasers.length)}</motion.p>
        </motion.div>
        <motion.ul {...inView} className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {teasers.map((t, i) => <TeaserCard key={t.id} t={t} onOpen={() => v.setOpen(i)} />)}
        </motion.ul>
      </div>
      <AnimatePresence>
        {cur && v.open !== null && (
          <ViewerFrame label={cur.title} onClose={() => v.setOpen(null)} onPrev={() => v.go(-1)} onNext={() => v.go(1)} swipe={v.swipe}>
            <motion.figure key={cur.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
              className="flex max-h-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <video key={cur.id} src={`/teasers/${cur.id}.mp4`} poster={`/teasers/${cur.id}.webp`} controls autoPlay playsInline preload="auto"
                className={`rounded-xl bg-black ${cur.tall ? 'aspect-[9/16]' : 'aspect-[4/5]'}`}
                style={{ width: `min(84vw, calc(78vh * ${cur.tall ? 0.5625 : 0.8}))` }} />
              <figcaption className="mt-3 max-w-md px-10 text-center font-bn text-sm leading-snug text-sand-200">
                {cur.title}{cur.note && <span className="block text-sand-200/60">{cur.note}</span>}
              </figcaption>
            </motion.figure>
          </ViewerFrame>
        )}
      </AnimatePresence>
    </section>
  );
}

function Cta() {
  const { lang } = useLang(); const s = T[lang];
  return (
    <section className="bg-kohl-950 px-5 pb-24 pt-4 text-center">
      <div className="mx-auto max-w-3xl border-t border-white/10 pt-14">
        <p className={`text-2xl text-white md:text-3xl ${lang === 'bn' ? 'font-bn' : 'font-display'}`}>{s.ctaTitle}</p>
        <motion.a {...tap} href={REGISTER} className="btn-marigold mt-7 inline-flex">{s.register} <ArrowRight size={18} /></motion.a>
      </div>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <Shell overHero>
        <Hero />
        <Lane />
        <Photos />
        <Teasers />
        <Cta />
      </Shell>
    </MotionConfig>
  </React.StrictMode>
);
