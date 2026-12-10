/* One-tap UPI payment to the reunion bank account (Union Bank a/c ending 0527).
   The amount and a note are filled in for the payer. Each payer gets a unique amount
   (a small paise tag, e.g. ₹1,500.37) so the bank statement alone tells us who paid. */
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { encode } from 'uqr';
import { Copy, Check, Smartphone, QrCode, ShieldCheck } from 'lucide-react';

export const UPI_VPA = 'QR917980829098-0527@unionbankofindia';
export const UPI_NAME = 'VETERINARY RE UNION';

export type UpiApp = 'any' | 'gpay' | 'phonepe' | 'paytm' | 'bhim';
export const APPS: { id: Exclude<UpiApp, 'any'>; name: string; pkg: string; ios: string }[] = [
  { id: 'gpay', name: 'Google Pay', pkg: 'com.google.android.apps.nbu.paisa.user', ios: 'gpay://upi/pay' },
  { id: 'phonepe', name: 'PhonePe', pkg: 'com.phonepe.app', ios: 'phonepe://pay' },
  { id: 'paytm', name: 'Paytm', pkg: 'net.one97.paytm', ios: 'paytmmp://pay' },
  { id: 'bhim', name: 'BHIM', pkg: 'in.org.npci.upiapp', ios: 'bhim://upi/pay' },
];

/** Amount as UPI wants it: always two decimals, no commas. */
export const am = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
/** ₹1,500.37 style (paise shown only when not .00). */
export const rupees = (n: number) => {
  const p = Math.round(n * 100) % 100;
  return '₹' + Math.floor(n).toLocaleString('en-IN') + (p ? '.' + String(p).padStart(2, '0') : '');
};

const query = (amount: number, note: string) =>
  `pa=${encodeURIComponent(UPI_VPA)}&pn=${encodeURIComponent(UPI_NAME)}&am=${am(amount)}&cu=INR&tn=${encodeURIComponent(note.slice(0, 50))}`;

export const platform = (): 'android' | 'ios' | 'desktop' => {
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
};

/** The link that opens a UPI app with everything filled in. */
export function upiLink(amount: number, note: string, app: UpiApp = 'any', os = platform()): string {
  const q = query(amount, note);
  if (app === 'any') return `upi://pay?${q}`;
  const a = APPS.find((x) => x.id === app)!;
  if (os === 'ios') return `${a.ios}?${q}`;
  if (os === 'android') return `intent://pay?${q}#Intent;scheme=upi;package=${a.pkg};end`;
  return `upi://pay?${q}`;
}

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
    pay: 'Pay', now: 'now', other: 'Or open a different app', scan: 'Scan with any UPI app',
    showQr: 'Show QR code instead', hideQr: 'Hide QR code',
    exact: 'Please do not change the amount. The small paise part tells us it is you.',
    safe: 'You only enter your UPI PIN in your own app. We never ask for OTP, PIN or card number.',
    to: 'Paying to', copied: 'Copied', copyAmt: 'Copy amount', copyId: 'Copy UPI ID',
  },
  bn: {
    pay: 'পেমেন্ট করো', now: '', other: 'অন্য অ্যাপ দিয়ে খোলো', scan: 'যেকোনো UPI অ্যাপ দিয়ে স্ক্যান করো',
    showQr: 'QR কোড দেখাও', hideQr: 'QR কোড লুকাও',
    exact: 'টাকার অঙ্কটা বদলিও না। শেষের পয়সাটুকু দেখেই আমরা বুঝব টাকাটা তোমার।',
    safe: 'UPI PIN শুধু নিজের অ্যাপে দেবে। আমরা কখনো OTP, PIN বা কার্ড নম্বর চাই না।',
    to: 'টাকা যাবে', copied: 'কপি হয়েছে', copyAmt: 'অঙ্ক কপি করো', copyId: 'UPI ID কপি করো',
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

/** The pay card: big amount, one big button (phone) or a QR (computer), other apps below. */
export function PayBox({ amount, note, lang = 'en', onOpen }: { amount: number; note: string; lang?: 'en' | 'bn'; onOpen?: (app: UpiApp) => void }) {
  const t = T[lang];
  const os = useMemo(platform, []);
  const [qr, setQr] = useState(os === 'desktop');
  const open = (app: UpiApp) => { onOpen?.(app); window.location.href = upiLink(amount, note, app, os); };
  return (
    <div className="rounded-[28px] border border-white/10 bg-gradient-to-b from-kohl-800 to-kohl-950 p-6 text-sand-50 shadow-2xl shadow-black/40 sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-kicker text-marigold-300">{t.to}</p>
      <p className="mt-1 text-sm text-sand-200/80">{UPI_NAME} · Union Bank of India</p>
      <p className="mt-5 font-display text-5xl tracking-tight sm:text-6xl">{rupees(amount)}</p>
      <p className="mt-2 text-xs leading-relaxed text-sand-200/70">{t.exact}</p>

      {os !== 'desktop' && (
        <motion.button type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => open('any')}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-marigold-400 px-6 py-4 text-lg font-bold text-kohl-950 shadow-lg shadow-marigold-500/20">
          <Smartphone size={20} /> {lang === 'bn' ? <>{rupees(amount)} {t.pay}</> : <>{t.pay} {rupees(amount)} {t.now}</>}
        </motion.button>
      )}

      {os !== 'desktop' && (
        <>
          <p className="mt-5 text-xs text-sand-200/60">{t.other}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {APPS.map((a) => (
              <motion.button key={a.id} type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => open(a.id)}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-semibold text-sand-50 hover:bg-white/10">{a.name}</motion.button>
            ))}
          </div>
        </>
      )}

      {qr && (
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-white p-3"><UpiQR text={upiLink(amount, note, 'any', 'desktop')} className="h-56 w-56" /></div>
          <p className="text-sm text-sand-200/80">{t.scan}</p>
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {os !== 'desktop' && (
          <button type="button" onClick={() => setQr((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-sand-100 hover:bg-white/10">
            <QrCode size={13} /> {qr ? t.hideQr : t.showQr}
          </button>
        )}
        <CopyChip label={t.copyAmt} value={am(amount)} done={t.copied} />
        <CopyChip label={t.copyId} value={UPI_VPA} done={t.copied} />
      </div>
      <p className="mt-5 flex gap-2 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-sand-200/80"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-marigold-300" /> {t.safe}</p>
    </div>
  );
}
