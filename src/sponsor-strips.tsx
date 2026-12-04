import { useLang } from './i18n';
import { THANKS, S53, S54, type SponsorTile } from './sponsors-data';

/* Sponsor name/logo tiles. A logo shows when public/sponsors/<id>.webp exists; until then a neat name tile. */
function Tile({ t, dark }: { t: SponsorTile; dark?: boolean }) {
  if (t.logo) return <img src={t.logo} alt={t.n} loading="lazy" decoding="async" className="h-10 w-auto shrink-0 rounded-md bg-white/90 p-1" />;
  const ini = t.n.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 ${dark ? 'border-white/15 bg-white/5' : 'border-ink/10 bg-sand-50 shadow-[0_8px_20px_-16px_rgba(43,32,25,.6)]'}`}>
      <span className={`grid h-6 w-6 place-items-center rounded-full font-display text-[11px] font-semibold ${dark ? 'bg-marigold-400 text-kohl-900' : 'bg-brick-600 text-sand-50'}`} aria-hidden="true">{ini}</span>
      <span className="whitespace-nowrap">{t.n}</span>
    </span>
  );
}

/* Repeat the list so the moving band is always full, however few names there are. */
function fill(list: SponsorTile[], min = 8) {
  const out: SponsorTile[] = [];
  while (out.length < min) out.push(...list);
  return out;
}

/* Thin band under the top bar on the home page: moves slowly from left to right. */
export function ThanksTicker() {
  const { lang } = useLang();
  if (!THANKS.length) return null;
  const row = fill(THANKS);
  const label = lang === 'bn' ? 'আমাদের স্পনসরদের প্রতি আমরা কৃতজ্ঞ' : 'We are thankful to our sponsors';
  const short = lang === 'bn' ? 'স্পনসরদের ধন্যবাদ' : 'Thank you, sponsors';
  return (
    <a href="/finance#paid" className="group flex items-center overflow-hidden border-b border-white/10 bg-kohl-900 text-xs text-sand-100" aria-label={`${label}: ${THANKS.map((t) => t.n).join(', ')}`}>
      <span className="relative z-10 shrink-0 bg-kohl-900 py-1.5 pl-4 pr-3 font-semibold uppercase tracking-[0.14em] text-marigold-300 shadow-[12px_0_14px_-6px_#1c1511]">🙏 <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span></span>
      <span className="min-w-0 flex-1 overflow-hidden py-1" aria-hidden="true">
        <span className="marquee-r flex w-max gap-4 group-hover:[animation-play-state:paused]">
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
        <ul className={`${reverse ? 'marquee-r' : 'marquee-slow'} flex w-max gap-4 text-sm group-hover:[animation-play-state:paused]`}>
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
