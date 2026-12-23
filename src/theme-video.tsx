import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import { REGISTER, tap } from './shell';
import { useLang } from './i18n';
import { themeVideo } from './content';

// The YouTube player is added only after a click, so the page itself loads nothing from YouTube.
const text = {
  en: {
    title: 'Come home to Belgachia',
    note: 'Our own seniors, batchmates and juniors call you home, one by one, inside the theme song of the 54th Reunion.',
    play: 'Play the video', register: 'Register for 10 January',
  },
  bn: {
    title: 'বেলগাছিয়া ডাকছে, আয়',
    note: 'আমাদেরই দাদা, দিদি, বন্ধু আর জুনিয়ররা একে একে ডাকছেন। সঙ্গে ৫৪তম পুনর্মিলনের গান।',
    play: 'ভিডিওটি চালান', register: '১০ জানুয়ারির রেজিস্ট্রেশন',
  },
};

const set = (ext: string) => [640, 1080, 1600].map((w) => `/img/theme-video-${w}.${ext} ${w}w`).join(', ');
const sizes = '(min-width: 1320px) 1280px, calc(100vw - 40px)';

export function ThemeVideo() {
  const { lang } = useLang();
  const c = text[lang];
  const [play, setPlay] = useState(false);
  return (
    <section id="watch" className="bg-kohl-950 px-5 pb-16 pt-6 text-white md:pb-24 md:pt-10">
      <div className="mx-auto max-w-7xl">
        <div className="group relative aspect-video overflow-hidden rounded-[18px] bg-kohl-900 ring-1 ring-marigold-400/40 md:rounded-[28px]">
          {play ? (
            <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${themeVideo.id}?autoplay=1&rel=0&playsinline=1`}
              title={themeVideo.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          ) : (
            <button type="button" onClick={() => setPlay(true)} aria-label={`${c.play}: ${themeVideo.title}`}
              className="absolute inset-0 h-full w-full focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-marigold-300">
              <picture>
                <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
                <img src="/img/theme-video-1080.webp" srcSet={set('webp')} sizes={sizes} alt="" loading="lazy" decoding="async" width={1600} height={900} className="h-full w-full object-cover" />
              </picture>
              <span className="absolute left-[10.5%] top-[50.5%] flex h-[14%] w-[7.875%] min-h-[46px] min-w-[46px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-marigold-400 text-kohl-900 shadow-xl transition-[transform,background-color] duration-200 group-hover:scale-110 group-hover:bg-marigold-300 group-active:scale-95">
                <Play className="ml-[6%] h-[42%] w-[42%]" fill="currentColor" aria-hidden="true" />
              </span>
              <span className="absolute left-[89.5%] top-[50.5%] -translate-x-1/2 -translate-y-1/2 text-xs font-semibold tabular-nums text-marigold-200 md:text-xl">{themeVideo.length}</span>
            </button>
          )}
        </div>
        <div className="mt-7 flex flex-col gap-6 md:mt-9 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-medium leading-tight tracking-tight md:text-5xl">{c.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-white/75 md:text-lg">{c.note}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            {!play && <motion.button {...tap} type="button" onClick={() => setPlay(true)} className="btn-marigold"><Play size={18} fill="currentColor" aria-hidden="true" /> {c.play}</motion.button>}
            <motion.a {...tap} href={REGISTER} className="btn-ghost text-white/90 hover:bg-white/10">{c.register} <ArrowRight size={18} /></motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
