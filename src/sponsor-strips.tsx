import { useEffect, useRef, useState } from 'react';
import { useLang } from './i18n';
import { THANKS, S53, S54, type SponsorTile } from './sponsors-data';

/* Sponsor tiles: the company logo (public/sponsors/<id>.webp) beside the name.
   No logo file yet, or it fails to load: a neat initials badge instead. */
function Tile({ t, dark }: { t: SponsorTile; dark?: boolean }) {
  const [broken, setBroken] = useState(false);
  const ini = t.n.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const logo = t.logo && !broken;
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 rounded-full border py-1 pl-1 pr-3.5 ${dark ? 'border-white/15 bg-white/5' : 'border-ink/10 bg-sand-50 shadow-[0_8px_20px_-16px_rgba(43,32,25,.6)]'}`}>
      {logo ? (
        <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${dark ? 'h-7 min-w-[2.75rem] px-1.5' : 'h-11 min-w-[3.75rem] px-2.5'}`}>
          <img src={t.logo} alt="" width={96} height={36} loading="lazy" decoding="async" onError={() => setBroken(true)} className={`w-auto object-contain ${dark ? 'h-6 max-w-[5.5rem]' : 'h-9 max-w-[7.5rem]'}`} />
        </span>
      ) : (
        <span className={`grid shrink-0 place-items-center rounded-full font-display font-semibold ${dark ? 'h-6 w-6 bg-marigold-400 text-[11px] text-kohl-900' : 'h-11 w-11 bg-brick-600 text-sm text-sand-50'}`} aria-hidden="true">{ini}</span>
      )}
      <span className="whitespace-nowrap">{t.n}</span>
    </span>
  );
}

/* Seconds each name takes to cross. Set per name, not per band, so the speed
   stays the same as more sponsors are added (NRS 23.12.2026: half the old speed). */
const SECS_54 = 1.22; /* top band and 54th carousel: 74 names took 45 s, now 90 s */
const SECS_53 = 5.2; /* 53rd carousel: 27 names took 70 s, now 140 s */
const dur = (n: number, secs: number) => ({ animationDuration: `${Math.round(n * secs)}s` });

/* Top band: speed set in pixels per second from the band's real width, so long and short
   names move at the same easy reading pace on phone and desktop (NRS 28.12.2026: still too fast). */
const TOP_PX_PER_SEC = 32;
function usePxDuration(pxPerSec: number, fallbackSecs: number) {
  const ref = useRef<HTMLSpanElement>(null);
  const [secs, setSecs] = useState(fallbackSecs);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => { const half = el.scrollWidth / 2; if (half > 0) setSecs(Math.round(half / pxPerSec)); };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [pxPerSec]);
  return { ref, style: { animationDuration: `${secs}s` } };
}

/* Repeat the list so the moving band is always full, however few names there are. */
function fill(list: SponsorTile[], min = 8) {
  const out: SponsorTile[] = [];
  while (out.length < min) out.push(...list);
  return out;
}

/* Thin band under the top bar on the home page: moves slowly from left to right. */
export function ThanksTicker() {
  return THANKS.length ? <ThanksBand /> : null;
}

function ThanksBand() {
  const { lang } = useLang();
  const row = fill(THANKS);
  const band = usePxDuration(TOP_PX_PER_SEC, row.length * 6);
  const label = lang === 'bn' ? 'আমাদের স্পনসরদের প্রতি আমরা কৃতজ্ঞ' : 'We are thankful to our sponsors';
  const short = lang === 'bn' ? 'স্পনসরদের ধন্যবাদ' : 'Thank you, sponsors';
  return (
    <a href="/finance#paid" className="group flex items-center overflow-hidden border-b border-white/10 bg-kohl-900 text-xs text-sand-100" aria-label={`${label}: ${THANKS.map((t) => t.n).join(', ')}`}>
      <span className="relative z-10 shrink-0 bg-kohl-900 py-1.5 pl-4 pr-3 font-semibold uppercase tracking-[0.14em] text-marigold-300 shadow-[12px_0_14px_-6px_#1c1511]">🙏 <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span></span>
      <span className="min-w-0 flex-1 overflow-hidden py-1" aria-hidden="true">
        <span ref={band.ref} className="marquee-r flex w-max gap-4 group-hover:[animation-play-state:paused]" style={band.style}>
          {[...row, ...row].map((t, i) => <Tile key={i} t={t} dark />)}
        </span>
      </span>
    </a>
  );
}

function Strip({ title, list, reverse }: { title: string; list: SponsorTile[]; reverse?: boolean }) {
  if (!list.length) return null;
  const row = fill(list);
  return (
    <div className="mt-10">
      <p className="text-[11px] font-semibold uppercase tracking-kicker text-ink-soft">{title}</p>
      <div className="group mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-sand-50/60 py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <ul className={`${reverse ? 'marquee-r' : 'marquee-slow'} flex w-max gap-4 text-sm group-hover:[animation-play-state:paused]`} style={dur(row.length, reverse ? SECS_54 : SECS_53)}>
          {[...row, ...row].map((t, i) => <li key={i} aria-hidden={i >= list.length ? 'true' : undefined}><Tile t={t} /></li>)}
        </ul>
      </div>
    </div>
  );
}

/* "54th Reunion sponsored by" and "53rd Reunion sponsored by" slow carousels near the bottom of the home page. */
export function SponsorStrips() {
  const { lang } = useLang();
  return (
    <div className="mb-12">
      <Strip title={lang === 'bn' ? '৫৪তম পুনর্মিলনের স্পনসর' : '54th Reunion sponsored by'} list={S54} reverse />
      <Strip title={lang === 'bn' ? '৫৩তম পুনর্মিলনের স্পনসর' : '53rd Reunion sponsored by'} list={S53} />
    </div>
  );
}
