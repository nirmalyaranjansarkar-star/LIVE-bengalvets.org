import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { Download, FileText, FileType } from 'lucide-react';
import { Shell } from './shell';
import { site } from './content';
import { PURCHASE_CALLS, QUOTE_WA, isOpen, type Notice } from './notices-data';
import { lastDate } from './notice-board';
import { useLang, bnDigits, type Lang } from './i18n';
import './index.css';

function Row({ n, lang }: { n: Notice; lang: Lang }) {
  const bn = lang === 'bn';
  const open = isOpen(n);
  return (
    <li className="grid grid-cols-[2.75rem_1fr] gap-x-3 border-t border-ink/20 py-7 md:grid-cols-[4rem_1fr_auto] md:gap-x-5">
      <span className="font-display text-2xl font-semibold tabular-nums text-brick-500 md:text-3xl">{bnDigits(n.no, lang)}</span>
      <div>
        <h3 className="font-display text-2xl font-semibold leading-snug text-ink md:text-[1.7rem]">{n.title[lang]}</h3>
        <p className="mt-2 max-w-xl leading-relaxed text-ink-soft">{n.need[lang]}</p>
        <p className="mt-3 text-sm text-ink">
          <span className={`mr-2 font-bold ${open ? 'text-green-800' : 'text-brick-600'}`}>{open ? (bn ? 'খোলা আছে' : 'Open') : (bn ? 'সময় শেষ' : 'Closed')}</span>
          {bn ? 'শেষ সময়: ' : 'Last date: '}{lastDate(n.closes, lang)}
        </p>
        <p className="mt-1 text-sm text-ink-soft">Ref. No.: {n.ref}</p>
      </div>
      <div className="col-start-2 mt-4 flex flex-wrap items-start gap-2 md:col-start-3 md:mt-1 md:flex-col md:items-stretch">
        <a href={n.file} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-brick-600 px-4 py-2.5 text-sm font-semibold text-sand-50 transition-colors hover:bg-brick-700 active:bg-brick-700">
          <FileText size={16} aria-hidden="true" />{bn ? 'কাগজ খুলুন' : 'Open paper'}<span className="hidden sm:inline">{bn ? `(${bnDigits(n.pages, lang)} পাতা)` : `(${n.pages} pages)`}</span>
        </a>
        <a href={n.file} download className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-ink/25 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/60 hover:bg-ink/5 active:bg-ink/10" aria-label={`${bn ? 'PDF ডাউনলোড' : 'Download PDF'}: ${n.title[lang]}`}>
          <Download size={16} aria-hidden="true" />{bn ? 'PDF ডাউনলোড' : 'Download PDF'}
        </a>
        <a href={n.file.replace('.pdf', '.docx')} download className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-ink/25 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/60 hover:bg-ink/5 active:bg-ink/10" aria-label={`${bn ? 'DOCX ডাউনলোড' : 'Download DOCX'}: ${n.title[lang]}`}>
          <FileType size={16} aria-hidden="true" />{bn ? 'DOCX ডাউনলোড' : 'Download DOCX'}
        </a>
      </div>
    </li>
  );
}

function Page() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const link = 'font-semibold text-brick-600 underline underline-offset-4 hover:text-brick-700';
  const wa = <a href={QUOTE_WA.link} target="_blank" rel="noopener noreferrer" className={`${link} whitespace-nowrap`}>{QUOTE_WA.show}</a>;
  const mail = <a href={`mailto:${site.email}`} className={link}>{site.email}</a>;
  return (
    <div className="px-5 pb-24 pt-36 md:pt-44">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-display text-5xl font-medium tracking-tight text-ink md:text-7xl">{bn ? 'নোটিস' : 'Notices'}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{bn ? '৫৪তম ভেটেরিনারি পুনর্মিলনের আয়োজক কমিটির নোটিস এখানে থাকবে।' : 'Notices of the Organizing Committee, 54th Veterinary Reunion.'}</p>
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <section className="lg:col-span-8" aria-labelledby="calls">
            <h2 id="calls" className="mb-5 font-display text-3xl font-semibold text-ink">{bn ? 'কোটেশন আহ্বান' : 'Purchase calls'}</h2>
            <ol className="border-b border-ink/20">{PURCHASE_CALLS.map((n) => <Row key={n.no} n={n} lang={lang} />)}</ol>
          </section>
          <aside className="lg:col-span-4">
            <div className="bg-kohl-900 p-7 text-sand-100 lg:sticky lg:top-40">
              <h2 className="font-display text-2xl font-semibold text-sand-50">{bn ? 'কীভাবে পাঠাবেন' : 'How to send your quotation'}</h2>
              <ol className="mt-5 list-decimal space-y-3 pl-5 leading-relaxed marker:font-semibold marker:text-marigold-300 [&_a]:text-marigold-300 [&_a:hover]:text-marigold-200">
                {bn ? <>
                  <li>কাগজটা খুলে পুরোটা পড়ুন। সব শর্ত ওতেই লেখা আছে।</li>
                  <li>ছেপে হাতে দাম লিখুন, বা Word (DOCX) ফাইলে দাম টাইপ করে ছাপুন। শর্ত বদলাবেন না। প্রতি পাতায় সই ও সিল দিন।</li>
                  <li>সব পাতার ছবি বা স্ক্যান WhatsApp করুন {wa} নম্বরে, বা মেল করুন {mail} ঠিকানায়।</li>
                  <li>মাঠ দেখতে চাইলে আগে ওই নম্বরে ফোন করুন।</li>
                </> : <>
                  <li>Open the paper and read all of it. Every term is written there.</li>
                  <li>Print it and write your prices, or type them in the Word (DOCX) file and print that. Do not change the terms. Sign and seal every page.</li>
                  <li>Send a photo or scan of all pages on WhatsApp to {wa}, or mail it to {mail}.</li>
                  <li>To see the ground, call the same number first.</li>
                </>}
              </ol>
              <p className="mt-6 border-t border-white/20 pt-5 text-sm leading-relaxed text-sand-200">{bn ? 'সই করা কাগজ পাঠালে ধরা হবে আপনি সব শর্ত মেনে নিয়েছেন। একটা কাজের জন্য আলাদা করে, বা একসঙ্গে কয়েকটা কাজের জন্যও কোটেশন দিতে পারেন।' : 'A signed paper means you accept all its terms. You may quote for one work or for more than one.'}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><MotionConfig reducedMotion="user"><Shell hideFloating><Page /></Shell></MotionConfig></React.StrictMode>
);
