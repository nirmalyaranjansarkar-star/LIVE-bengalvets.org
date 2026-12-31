import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { PURCHASE_CALLS, isOpen, type Notice } from './notices-data';
import { useLang, bnDigits, type Lang } from './i18n';

/* "Saturday, 2 January 2027, 9 AM" in either language, always in Indian time */
export function lastDate(iso: string, lang: Lang) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const h = Number(f({ hour: '2-digit', hourCycle: 'h23' }));
  const h12 = h % 12 || 12;
  if (lang === 'en') return `${f({ weekday: 'long' })}, ${f({ day: 'numeric' })} ${f({ month: 'long' })} ${f({ year: 'numeric' })}, ${h12}\u00a0${h < 12 ? 'AM' : 'PM'}`;
  const bn = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('bn-IN', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const part = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 19 ? 'সন্ধ্যা' : 'রাত';
  return `${bn({ weekday: 'long' })}, ${bnDigits(f({ day: 'numeric' }), 'bn')} ${bn({ month: 'long' })} ${bnDigits(f({ year: 'numeric' }), 'bn')}, ${part}\u00a0${bnDigits(h12, 'bn')}টা`;
}

function Slip({ n, lang, hidden }: { n: Notice; lang: Lang; hidden?: boolean }) {
  const bn = lang === 'bn';
  const open = isOpen(n);
  return (
    <li aria-hidden={hidden || undefined} className="pb-4">
      <a href={n.file} target="_blank" rel="noopener" tabIndex={hidden ? -1 : undefined}
        className="notice-slip relative block bg-white px-5 pb-4 pt-6 text-ink transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0">
        <span className="notice-pin" aria-hidden="true" />
        <span className="flex items-baseline justify-between gap-3 text-xs font-semibold">
          <span className="text-brick-500">{bn ? `কোটেশন আহ্বান ${bnDigits(n.no, lang)}` : `Purchase call ${n.no}`}</span>
          <span className={open ? 'text-green-800' : 'text-ink-mute'}>{open ? (bn ? 'খোলা' : 'Open') : (bn ? 'বন্ধ' : 'Closed')}</span>
        </span>
        <span className="mt-1 block font-display text-xl font-semibold leading-snug">{n.title[lang]}</span>
        <span className="mt-1.5 block text-sm text-ink-soft">{bn ? 'শেষ সময়: ' : 'Last date: '}{lastDate(n.closes, lang)}</span>
      </a>
    </li>
  );
}

const PX_PER_SEC = 26;

/* Notice board on the home page. The papers move slowly from bottom to top.
   They stop under the mouse, while a link has focus, or with the Pause button. */
export function NoticeBoard() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const track = useRef<HTMLDivElement>(null);
  const [secs, setSecs] = useState(40);
  const [stop, setStop] = useState(false);
  useEffect(() => {
    const el = track.current; if (!el) return;
    const measure = () => { const half = el.scrollHeight / 2; if (half > 0) setSecs(Math.round(half / PX_PER_SEC)); };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!PURCHASE_CALLS.length) return null;
  const openCount = PURCHASE_CALLS.filter((n) => isOpen(n)).length;
  return (
    <section id="notices" className="px-5 py-16 md:py-24" aria-label={bn ? 'নোটিস বোর্ড' : 'Notice board'}>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-5">
          <h2 className="font-display text-4xl font-medium leading-tight tracking-tight text-ink md:text-6xl">{bn ? 'নোটিস বোর্ড' : 'Notice board'}</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft [text-wrap:pretty]">
            {openCount
              ? (bn ? `পুনর্মিলনের কাজের জন্য ${bnDigits(openCount, lang)}টি কোটেশন আহ্বান এখন খোলা আছে। কাগজ খুলে পড়ুন, দাম লিখুন, প্রতি পাতায় সই করে পাঠান।`
                : `${openCount} purchase calls for the Reunion are open now. Read the paper, write your prices, sign every page and send it.`)
              : (bn ? 'এখনকার সব কোটেশন আহ্বানের শেষ সময় পেরিয়ে গেছে।' : 'The last date of all the present purchase calls is over.')}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="/notices" className="inline-flex items-center gap-2 rounded-full bg-brick-600 px-6 py-3 font-semibold text-sand-50 transition-colors hover:bg-brick-700 active:bg-brick-700">{bn ? 'সব নোটিস দেখুন' : 'See all notices'} <ArrowRight size={17} aria-hidden="true" /></a>
            <button type="button" onClick={() => setStop(!stop)} aria-pressed={stop} className="notice-pause inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 font-semibold text-ink transition-colors hover:border-ink/60 hover:bg-ink/5">
              {stop ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}{stop ? (bn ? 'চালান' : 'Move') : (bn ? 'থামান' : 'Pause')}
            </button>
          </div>
        </div>
        <div className="notice-frame lg:col-span-7">
          <div className="notice-baize">
            <div ref={track} className="notice-track" style={{ animationDuration: `${secs}s`, animationPlayState: stop ? 'paused' : undefined }}>
              <ul>{PURCHASE_CALLS.map((n) => <Slip key={n.no} n={n} lang={lang} />)}</ul>
              <ul className="notice-copy" aria-hidden="true">{PURCHASE_CALLS.map((n) => <Slip key={n.no} n={n} lang={lang} hidden />)}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
