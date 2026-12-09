import { motion, type Variants } from 'framer-motion';
import { campusBento, type CampusPhoto } from './campus-data';
import { ease } from './shell';
import { useLang } from './i18n';

/* Fast photo: AVIF first, WebP fallback, right width picked by the browser, lazy below the fold. */
export function Pic({ p, sizes, className = '' }: { p: CampusPhoto; sizes: string; className?: string }) {
  const set = (ext: string) => p.ws.map((w) => `/img/campus/${p.slug}-${w}.${ext} ${w}w`).join(', ');
  const mid = p.ws[Math.min(1, p.ws.length - 1)];
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={`/img/campus/${p.slug}-${mid}.webp`} alt={p.en} width={p.w} height={p.h} loading="lazy" decoding="async" className={className} />
    </picture>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
const item: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

// Bento layout: phone = 2 columns, desktop = 12 columns. Order matches campusBento.
const tiles: { span: string; pos?: string; big?: boolean }[] = [
  { span: 'col-span-2 row-span-2 md:col-span-7 md:row-span-2', big: true },
  { span: 'md:col-span-5' },
  { span: 'md:col-span-5' },
  { span: 'row-span-2 md:col-span-3 md:row-span-2', pos: 'object-[50%_60%]' },
  { span: 'md:col-span-5' },
  { span: 'md:col-span-4' },
  { span: 'md:col-span-5', pos: 'object-[50%_65%]' },
  { span: 'md:col-span-4' },
  { span: 'md:col-span-4' },
  { span: 'md:col-span-4' },
  { span: 'col-span-2 md:col-span-4', pos: 'object-[50%_55%]' },
];

const BIG = '(min-width: 768px) 58vw, 100vw';
const SMALL = '(min-width: 768px) 34vw, 50vw';

export function CampusBand() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <section id="campus" aria-labelledby="campus-title" className="relative px-5 pb-24 md:pb-32">
      <motion.div className="mx-auto max-w-7xl" variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
        <div className="mb-10 grid grid-cols-1 gap-6 md:mb-14 md:grid-cols-12 md:items-end">
          <motion.div variants={item} className="md:col-span-8">
            <p className="kicker flex items-center gap-3">
              <span className="h-px w-10 bg-brick-500/40" aria-hidden="true" />{bn ? 'আমাদের ক্যাম্পাস' : 'Our campus'}
            </p>
            <h2 id="campus-title" className="mt-4 font-display text-4xl font-medium leading-[1.04] tracking-tight text-ink md:text-6xl">
              {bn ? 'ছবিতে আমাদের ক্যাম্পাস' : 'The campus, in pictures'}
            </h2>
          </motion.div>
          <motion.p variants={item} className="text-base leading-relaxed text-ink-soft md:col-span-4 md:text-lg">
            {bn ? 'ছাত্রজীবনের সেই পথ, পুকুর আর ভবন। ১০ জানুয়ারি আবার এসে দেখুন।'
                : 'The paths, ponds and buildings of your student days. Come and see them again on 10 January.'}
          </motion.p>
        </div>

        <div className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[210px] md:grid-cols-12 md:gap-5">
          {campusBento.map((p, i) => {
            const t = tiles[i] ?? { span: 'md:col-span-4' };
            return (
              <motion.figure key={p.slug} variants={item} whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.5, ease }}
                className={`group relative overflow-hidden rounded-[22px] bg-sand-300 shadow-[0_24px_50px_-30px_rgba(60,35,20,.6)] ring-1 ring-black/5 ${t.span}`}>
                <Pic p={p} sizes={t.big ? BIG : SMALL}
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${t.pos ?? 'object-center'}`} />
                <figcaption className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-kohl-950/80 via-kohl-950/25 to-transparent px-4 pb-3 pt-10 text-white ${t.big ? 'md:px-7 md:pb-6' : ''}`}>
                  <span className={`${bn ? 'font-bn' : 'font-display'} ${t.big ? 'text-lg md:text-3xl' : 'text-xs md:text-sm'} leading-snug drop-shadow`}>{bn ? p.bn : p.en}</span>
                </figcaption>
              </motion.figure>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
