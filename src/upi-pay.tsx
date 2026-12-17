/* One-tap UPI payment to the reunion bank account (Union Bank a/c ending 0527).
   The amount and a note are filled in for the payer. Each payer gets a unique amount
   (a small paise tag, e.g. ₹1,500.37) so the bank statement alone tells us who paid. */
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { encode } from 'uqr';
import { Copy, Check, Download, ShieldCheck, Send } from 'lucide-react';

import { UPI_VPA, UPI_NAME, APPS, am, rupees, platform, upiLink, qrPng, type UpiApp } from './upi';
export { UPI_VPA, UPI_NAME, APPS, am, rupees, platform, upiLink, type UpiApp };

/* QR as crisp SVG (CSP-safe, no canvas). */
export function UpiQR({ text, className }: { text: string; className?: string }) {
  const { size, path } = useMemo(() => {
    const q = encode(text, { ecc: 'M', border: 2 });
    let d = '';
    q.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return { size: q.size, path: d };
  }, [text]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label="UPI QR code" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

const T = {
  en: {
    to: 'Paying to', exact: 'Please pay this exact amount. The few extra paise (less than ₹1) are not a fee: they make your amount different from everyone else’s, so we find your payment in the bank without a transaction ID or screenshot. Pay only once. Already paid a round ₹1,500 (without the paise)? That is fine. Please do not pay again.',
    phoneTitle: 'Pay from this phone', pcTitle: 'Scan with your phone',
    steps: ['Take a screenshot of this QR code (or tap “Save QR”).', 'Open Google Pay, PhonePe, Paytm or your bank app. Tap “Scan QR”.', 'Tap the photo / gallery icon and choose the screenshot.', 'The amount is filled in. Enter your UPI PIN. Done!'],
    pcSteps: ['Open Google Pay, PhonePe, Paytm or your bank app on your phone.', 'Tap “Scan QR” and scan this code.', 'The amount is filled in. Enter your UPI PIN. Done!'],
    save: 'Save QR', saved: 'Saved. Now open your UPI app.', other: 'Or pay to the UPI ID by hand', copied: 'Copied', copyAmt: 'Copy amount', copyId: 'Copy UPI ID',
    safe: 'You only enter your UPI PIN in your own app. We never ask for OTP, PIN or card number.',
    idHow: 'In your UPI app tap “Pay UPI ID” (or “To UPI ID / number”), paste the ID, and type exactly this amount.',
    neft: 'Or pay by NEFT / IMPS (bank transfer)', neftExact: 'Please send exactly', neftUtr: 'After a bank transfer, type the UTR (transaction no.) in the box below, or reply to our e-mail with it.',
    limit: 'Surest way: IMPS bank transfer. So far it has always worked. UPI also works, but our bank stops UPI after about 25 payments a day. Then UPI says “daily limit” or “declined”. Your form is saved, so just pay by IMPS. See the easy steps below.',
    failTitle: 'Surest way: IMPS bank transfer (also if UPI fails)',
    failSteps: ['Open your bank app (or net banking).', 'Tap “Send money” or “Fund transfer”. Pick IMPS (or NEFT). Add this account:', 'Send this exact amount:', 'Done! If you like, type the UTR (payment number) in the box below.', 'We check the bank. Then we e-mail your receipt and ID card. That means you are registered.'],
    copyAc: 'Copy A/c no.', copyIfsc: 'Copy IFSC',
    bTitle: 'Pay by bank transfer: IMPS, NEFT or net banking', bNote: 'UPI is not used now, because our bank stops UPI payments after a few a day. IMPS, NEFT and net banking always work.',
    bSafe: 'This is the only reunion account. We never ask for OTP, PIN, password or card number.',
    diff: 'Paid a round ₹1,500, or another amount? That is fine. Please do not pay again. Just type the UTR in the box below, or reply to our e-mail with it. We will find it.',
    bank: [['Account name', 'VETERINARY RE UNION'], ['Account no.', '774802010010527'], ['IFSC', 'UBIN0577481'], ['Bank', 'Union Bank of India, Belgachia']],
  },
  bn: {
    to: 'টাকা যাবে', exact: 'ঠিক এই অঙ্কটাই পাঠাও। শেষের কয়েক পয়সা (₹১-এর কম) কোনো চার্জ নয়: এতে তোমার অঙ্কটা সবার থেকে আলাদা হয়, তাই ট্রানজ্যাকশন আইডি বা স্ক্রিনশট ছাড়াই ব্যাংকে তোমার টাকাটা খুঁজে পাই। টাকা একবারই দেবে। পয়সা ছাড়া গোটা ₹১,৫০০ আগেই দিয়ে দিয়েছ? তাতেই চলবে। আর টাকা দিও না।',
    phoneTitle: 'এই ফোন থেকেই টাকা দাও', pcTitle: 'ফোন দিয়ে স্ক্যান করো',
    steps: ['এই QR কোডের একটা স্ক্রিনশট নাও (বা “QR সেভ করো” চাপো)।', 'Google Pay, PhonePe, Paytm বা ব্যাংকের অ্যাপ খোলো। “Scan QR” চাপো।', 'ছবি / গ্যালারির চিহ্নে চাপো, স্ক্রিনশটটা বেছে নাও।', 'অঙ্ক নিজেই বসে যাবে। UPI PIN দাও। ব্যস!'],
    pcSteps: ['ফোনে Google Pay, PhonePe, Paytm বা ব্যাংকের অ্যাপ খোলো।', '“Scan QR” চেপে এই কোডটা স্ক্যান করো।', 'অঙ্ক নিজেই বসে যাবে। UPI PIN দাও। ব্যস!'],
    save: 'QR সেভ করো', saved: 'সেভ হয়েছে। এবার UPI অ্যাপ খোলো।', other: 'অথবা UPI ID-তে নিজে টাকা পাঠাও', copied: 'কপি হয়েছে', copyAmt: 'অঙ্ক কপি করো', copyId: 'UPI ID কপি করো',
    safe: 'UPI PIN শুধু নিজের অ্যাপে দেবে। আমরা কখনো OTP, PIN বা কার্ড নম্বর চাই না।',
    idHow: 'UPI অ্যাপে “Pay UPI ID” (বা “To UPI ID / number”) চাপো, ID-টা পেস্ট করো, ঠিক এই অঙ্কটাই লেখো।',
    neft: 'অথবা NEFT / IMPS (ব্যাংক ট্রান্সফার)', neftExact: 'ঠিক এই অঙ্কটাই পাঠাও', neftUtr: 'ব্যাংক ট্রান্সফারের পরে নিচের বাক্সে UTR (ট্রানজাকশন নম্বর) লেখো, বা আমাদের ই-মেলের উত্তরে লিখে দাও।',
    limit: 'সবচেয়ে নিশ্চিত উপায়: IMPS ব্যাংক ট্রান্সফার। এখনো পর্যন্ত এটা সবসময় কাজ করেছে। UPI-ও চলে, কিন্তু আমাদের ব্যাংক দিনে প্রায় ২৫টা UPI পেমেন্টের পরে UPI বন্ধ করে দেয়। তখন UPI বলে “daily limit” বা “declined”। তোমার ফর্ম জমা হয়ে গেছে, তাই IMPS দিয়ে টাকা দাও। নিচে সহজ ধাপগুলো দেখো।',
    failTitle: 'সবচেয়ে নিশ্চিত: IMPS ব্যাংক ট্রান্সফার (UPI না চললেও)',
    failSteps: ['ব্যাংকের অ্যাপ (বা নেট ব্যাংকিং) খোলো।', '“Send money” বা “Fund transfer” চাপো। IMPS (বা NEFT) বেছে নাও। এই অ্যাকাউন্টটা যোগ করো:', 'ঠিক এই অঙ্কটাই পাঠাও:', 'ব্যস! চাইলে নিচের বাক্সে UTR (পেমেন্ট নম্বর) লিখে দাও।', 'আমরা ব্যাংকে দেখে নিই। তারপর রসিদ আর আইডি কার্ড ই-মেলে পাঠাই। তখনই রেজিস্ট্রেশন সম্পূর্ণ।'],
    copyAc: 'অ্যাকাউন্ট নং কপি করো', copyIfsc: 'IFSC কপি করো',
    bTitle: 'ব্যাংক ট্রান্সফারে টাকা দাও: IMPS, NEFT বা নেট ব্যাংকিং', bNote: 'এখন UPI নেওয়া হচ্ছে না, কারণ আমাদের ব্যাংক দিনে কয়েকটার পরেই UPI পেমেন্ট আটকে দেয়। IMPS, NEFT আর নেট ব্যাংকিং সবসময় কাজ করে।',
    bSafe: 'এটাই রি-ইউনিয়নের একমাত্র অ্যাকাউন্ট। আমরা কখনো OTP, PIN, পাসওয়ার্ড বা কার্ড নম্বর চাই না।',
    diff: 'গোটা ₹১,৫০০ বা অন্য অঙ্ক পাঠিয়েছ? তাতেই চলবে। আর টাকা দিও না। নিচের বাক্সে UTR লেখো, বা আমাদের ই-মেলের উত্তরে লিখে দাও। আমরা খুঁজে নেব।',
    bank: [['অ্যাকাউন্টের নাম', 'VETERINARY RE UNION'], ['অ্যাকাউন্ট নং', '774802010010527'], ['IFSC', 'UBIN0577481'], ['ব্যাংক', 'Union Bank of India, Belgachia']],
  },
};

function CopyChip({ label, value, done }: { label: string; value: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={() => { navigator.clipboard?.writeText(value).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); }).catch(() => {}); }}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-sand-100 transition hover:bg-white/10">
      {ok ? <Check size={13} className="text-marigold-300" /> : <Copy size={13} />} {ok ? done : label}
    </button>
  );
}

/** The pay card. Test of 10.12.2026: UPI apps block "tap to pay" links for this (non-merchant) account,
    but scanning a QR works. So: a QR with the exact amount; on a phone, screenshot it and "scan from gallery". */
export function PayBox({ amount, note, lang = 'en', onOpen, bankOnly = false }: { amount: number; note: string; lang?: 'en' | 'bn'; onOpen?: (app: UpiApp) => void; bankOnly?: boolean }) {
  const t = T[lang];
  const os = useMemo(platform, []);
  const phone = os !== 'desktop';
  const link = upiLink(amount, note, 'any', 'desktop');
  const [saved, setSaved] = useState(false);
  const save = () => {
    const a = document.createElement('a');
    a.href = qrPng(link, 720, `${UPI_NAME} · ${rupees(amount)}`);
    a.download = `Reunion-pay-${am(amount)}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setSaved(true); onOpen?.('any');
  };
  const steps = phone ? t.steps : t.pcSteps;
  return (
    <div className="rounded-[28px] border border-white/10 bg-gradient-to-b from-kohl-800 to-kohl-950 p-6 text-sand-50 shadow-2xl shadow-black/40 sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{t.to}</p>
      <p className="mt-1 text-sm text-sand-200/80">{UPI_NAME} · Union Bank of India</p>
      <p className="mt-4 font-display text-5xl tracking-tight sm:text-6xl">{rupees(amount)}</p>
      <p className="mt-2 text-xs leading-relaxed text-sand-200/70">{t.exact}</p>
      {bankOnly
        ? <p className={`mt-3 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm font-semibold leading-relaxed text-emerald-100 ${lang === 'bn' ? 'font-bn' : ''}`}>{t.bNote}</p>
        : <p className={`mt-3 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm font-semibold leading-relaxed text-emerald-100 ${lang === 'bn' ? 'font-bn' : ''}`}>{t.limit} <a href="#upi-fails" className="underline underline-offset-2">↓</a></p>}

      {!bankOnly && <>
      <div className="mt-6 flex flex-col items-center">
        <div className="rounded-2xl bg-white p-3 shadow-xl shadow-black/30"><UpiQR text={link} className="h-60 w-60 sm:h-64 sm:w-64" /></div>
        <p className="mt-2 text-xs text-sand-200/60">{UPI_NAME} · {rupees(amount)}</p>
        {phone && (
          <motion.button type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={save}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-marigold-400 px-6 py-4 text-lg font-bold text-kohl-950 shadow-lg shadow-marigold-500/20">
            {saved ? <><Check size={20} /> {t.saved}</> : <><Download size={20} /> {t.save}</>}
          </motion.button>
        )}
      </div>

      <p className="mt-6 text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{phone ? t.phoneTitle : t.pcTitle}</p>
      <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-sand-100/90">
        {steps.map((x, i) => (
          <li key={i} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-marigold-300">{i + 1}</span><span className={lang === 'bn' ? 'font-bn' : ''}>{x}</span></li>
        ))}
      </ol>

      <div className="mt-6 border-t border-white/10 pt-4">
        <p className="text-xs text-sand-200/60">{t.other}: <span className="select-all font-mono text-sand-100">{UPI_VPA}</span></p>
        <div className="mt-2 flex flex-wrap gap-2">
          <CopyChip label={t.copyId} value={UPI_VPA} done={t.copied} />
          <CopyChip label={`${t.copyAmt} (${am(amount)})`} value={am(amount)} done={t.copied} />
        </div>
        <p className={`mt-2 text-xs leading-relaxed text-sand-200/70 ${lang === 'bn' ? 'font-bn' : ''}`}>{t.idHow}</p>
      </div>
      </>}
      <div id="upi-fails" className="mt-6 scroll-mt-24 rounded-2xl border border-marigold-400/40 bg-marigold-400/[0.07] p-4 sm:p-5">
        <p className={`text-sm font-bold text-marigold-200 ${lang === 'bn' ? 'font-bn' : ''}`}>{bankOnly ? t.bTitle : t.failTitle}</p>
        <ol className="mt-3 space-y-3 text-sm leading-relaxed text-sand-100/90">
          {t.failSteps.map((x, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marigold-400/20 text-xs font-bold text-marigold-200">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <span className={lang === 'bn' ? 'font-bn' : ''}>{x}</span>
                {i === 1 && (
                  <>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-black/20 p-3 text-xs">
                      {t.bank.map(([k, v]) => (<React.Fragment key={k}><dt className="text-sand-200/60">{k}</dt><dd className="select-all break-words font-mono text-sand-50">{v}</dd></React.Fragment>))}
                    </dl>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <CopyChip label={t.copyAc} value="774802010010527" done={t.copied} />
                      <CopyChip label={t.copyIfsc} value="UBIN0577481" done={t.copied} />
                    </div>
                  </>
                )}
                {i === 2 && (
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <b className="font-mono text-lg text-sand-50">{rupees(amount)}</b>
                    <CopyChip label={`${t.copyAmt} (${am(amount)})`} value={am(amount)} done={t.copied} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className={`mt-4 text-xs leading-relaxed text-sand-200/70 ${lang === 'bn' ? 'font-bn' : ''}`}>{t.diff}</p>
      <p className="mt-5 flex gap-2 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-sand-200/80"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-marigold-300" /> {bankOnly ? t.bSafe : t.safe}</p>
    </div>
  );
}

/* 12.12.2026: people who paid (often a round amount) filled the whole form again just to give the UTR.
   This box adds the UTR to the SAME registration instead (registration script, action "utr"). */
export const REG_ENDPOINT = (typeof location !== 'undefined' && (location.hostname.endsWith('bengalvets.org') || new URLSearchParams(location.search).has('live')))
  ? 'https://script.google.com/macros/s/AKfycbye9HE6xS2yv1r6W1syzQ-YrnPlb94Nux8hb9-W3s2zwf-U0xwm37whxUINH4AS077ang/exec' : '';
const U = {
  en: { title: 'Already paid? Tell us the UTR (optional)', hint: 'Paid a round amount (like ₹1,500), a different amount, or by NEFT? Type the UTR / transaction no. from your payment app. You do NOT need to pay again or fill the form again.',
    ph: 'UTR, e.g. 512345678901', send: 'Send', sending: 'Sending…', ok: 'Thank you. We added it to your registration. Please do not pay again. Your receipt and ID card come by e-mail after the bank check', bad: 'Please type the UTR (letters and numbers, 8 to 30 long).', fail: 'Could not send. Please try again, or reply to our e-mail with the UTR.' },
  bn: { title: 'টাকা দিয়ে দিয়েছ? UTR জানাও (না দিলেও চলবে)', hint: 'গোটা অঙ্ক (যেমন ₹১,৫০০), অন্য অঙ্ক বা NEFT দিয়ে দিয়েছ? পেমেন্ট অ্যাপ থেকে UTR / ট্রানজাকশন নম্বর লেখো। আর টাকা দিতে বা ফর্ম আবার পূরণ করতে হবে না।',
    ph: 'UTR, যেমন 512345678901', send: 'পাঠাও', sending: 'পাঠানো হচ্ছে…', ok: 'ধন্যবাদ। তোমার রেজিস্ট্রেশনে যোগ হয়েছে। আর টাকা দিও না। ব্যাংকে দেখার পরে রসিদ আর আইডি কার্ড ই-মেলে আসবে', bad: 'UTR লেখো (অক্ষর ও সংখ্যা, ৮ থেকে ৩০টি)।', fail: 'পাঠানো গেল না। আবার চেষ্টা করো, বা আমাদের ই-মেলের উত্তরে UTR লিখে দাও।' },
};
export function UtrBox({ refNo, email, lang = 'en', dark = false }: { refNo: string; email?: string; lang?: 'en' | 'bn'; dark?: boolean }) {
  const t = U[lang];
  const [utr, setUtr] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'bad' | 'fail'>('idle');
  const [msg, setMsg] = useState('');
  if (!/^BVR54-RG-/i.test(refNo)) return null;
  const send = async () => {
    const v = utr.replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{8,30}$/.test(v)) { setState('bad'); return; }
    setState('sending');
    try {
      if (REG_ENDPOINT) {
        const r = await fetch(REG_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'utr', ref: refNo, utr: v, email: email || '' }) });
        const j = await r.json();
        if (!j.ok) { setMsg(j.error || ''); setState('fail'); return; }
      } else await new Promise((ok) => setTimeout(ok, 700));
      setState('ok');
    } catch { setMsg(''); setState('fail'); }
  };
  const box = dark ? 'border-white/10 bg-white/5 text-sand-50' : 'border-ink/10 bg-white/70 text-ink';
  const sub = dark ? 'text-sand-200/70' : 'text-ink-soft';
  return (
    <div className={`mt-5 rounded-2xl border p-4 ${box}`}>
      <p className={`text-sm font-semibold ${lang === 'bn' ? 'font-bn' : ''}`}>{t.title}</p>
      <p className={`mt-1 text-xs leading-relaxed ${sub} ${lang === 'bn' ? 'font-bn' : ''}`}>{t.hint}</p>
      {state === 'ok' ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#2f6b3a]"><Check size={16} /> {t.ok} ({refNo}).</p>
      ) : (
        <>
          <div className="mt-3 flex gap-2">
            <input value={utr} onChange={(e) => { setUtr(e.target.value); if (state !== 'sending') setState('idle'); }} inputMode="text" autoComplete="off" placeholder={t.ph} maxLength={40}
              className="min-w-0 flex-1 rounded-xl border border-ink/15 bg-white px-3 py-2.5 font-mono text-sm uppercase text-ink outline-none focus:border-marigold-500" />
            <motion.button type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={send} disabled={state === 'sending'}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-marigold-400 px-4 py-2.5 text-sm font-bold text-kohl-950 disabled:opacity-60">
              <Send size={15} /> {state === 'sending' ? t.sending : t.send}
            </motion.button>
          </div>
          {state === 'bad' && <p className="mt-2 text-xs font-medium text-brick-600">{t.bad}</p>}
          {state === 'fail' && <p className="mt-2 text-xs font-medium text-brick-600">{msg || t.fail}</p>}
        </>
      )}
    </div>
  );
}
