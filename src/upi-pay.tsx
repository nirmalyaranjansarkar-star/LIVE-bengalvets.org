/* One-tap UPI payment to the reunion bank account (Union Bank a/c ending 0527).
   The amount and a note are filled in for the payer. Each payer gets a unique amount
   (a small paise tag, e.g. ₹1,500.37) so the bank statement alone tells us who paid. */
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { encode } from 'uqr';
import { Copy, Check, Download, ShieldCheck } from 'lucide-react';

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
    to: 'Paying to', exact: 'Please do not change the amount. The small paise part tells us it is you.',
    phoneTitle: 'Pay from this phone', pcTitle: 'Scan with your phone',
    steps: ['Take a screenshot of this QR code (or tap “Save QR”).', 'Open Google Pay, PhonePe, Paytm or your bank app. Tap “Scan QR”.', 'Tap the photo / gallery icon and choose the screenshot.', 'The amount is filled in. Enter your UPI PIN. Done!'],
    pcSteps: ['Open Google Pay, PhonePe, Paytm or your bank app on your phone.', 'Tap “Scan QR” and scan this code.', 'The amount is filled in. Enter your UPI PIN. Done!'],
    save: 'Save QR', saved: 'Saved. Now open your UPI app.', other: 'Or pay to the UPI ID by hand', copied: 'Copied', copyAmt: 'Copy amount', copyId: 'Copy UPI ID',
    safe: 'You only enter your UPI PIN in your own app. We never ask for OTP, PIN or card number.',
  },
  bn: {
    to: 'টাকা যাবে', exact: 'টাকার অঙ্কটা বদলিও না। শেষের পয়সাটুকু দেখেই আমরা বুঝব টাকাটা তোমার।',
    phoneTitle: 'এই ফোন থেকেই টাকা দাও', pcTitle: 'ফোন দিয়ে স্ক্যান করো',
    steps: ['এই QR কোডের একটা স্ক্রিনশট নাও (বা “QR সেভ করো” চাপো)।', 'Google Pay, PhonePe, Paytm বা ব্যাংকের অ্যাপ খোলো। “Scan QR” চাপো।', 'ছবি / গ্যালারির চিহ্নে চাপো, স্ক্রিনশটটা বেছে নাও।', 'অঙ্ক নিজেই বসে যাবে। UPI PIN দাও। ব্যস!'],
    pcSteps: ['ফোনে Google Pay, PhonePe, Paytm বা ব্যাংকের অ্যাপ খোলো।', '“Scan QR” চেপে এই কোডটা স্ক্যান করো।', 'অঙ্ক নিজেই বসে যাবে। UPI PIN দাও। ব্যস!'],
    save: 'QR সেভ করো', saved: 'সেভ হয়েছে। এবার UPI অ্যাপ খোলো।', other: 'অথবা UPI ID-তে নিজে টাকা পাঠাও', copied: 'কপি হয়েছে', copyAmt: 'অঙ্ক কপি করো', copyId: 'UPI ID কপি করো',
    safe: 'UPI PIN শুধু নিজের অ্যাপে দেবে। আমরা কখনো OTP, PIN বা কার্ড নম্বর চাই না।',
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
export function PayBox({ amount, note, lang = 'en', onOpen }: { amount: number; note: string; lang?: 'en' | 'bn'; onOpen?: (app: UpiApp) => void }) {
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
      </div>
      <p className="mt-5 flex gap-2 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-sand-200/80"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-marigold-300" /> {t.safe}</p>
    </div>
  );
}
