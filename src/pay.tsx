import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Copy, Check } from 'lucide-react';
import { PayBox, UtrBox, rupees, platform, UPI_VPA, UPI_NAME } from './upi-pay';
import { am } from './upi';
import MerchantTestPage from './pay-merchant-test';
import './index.css';

const ease = [0.16, 1, 0.3, 1] as const;
const params = new URLSearchParams(window.location.search);

/* ───── ₹1 test (only with ?test=1): one small payment per app ───── */
/* Round 1 (10.12): tap-to-pay links blocked (GPay "bank limit", PhonePe "security"). QR scan works.
   Round 2: gallery scan + UPI ID by hand work, but NRS finds saving the QR too hard for people.
   Round 3: tap links again, with a very short note (or none), and the bank's own signed QR link. */
const BANK_QR = 'upi://pay?pa=QR917980829098-0527@unionbankofindia&pn=VETERINARY%20RE%20UNION&cu=INR&tr=FINACLE_QRCODE&mc=0000&mode=02&purpose=00&sign=MEYCIQDuNxiLNuOUdN/OewD/qQs1WPJ8oM23JDzojRKw0wvmCwIhAOW/8fm+arPOhJbCGbqiZbzqoZYs88gCcD0408zCKLrj';
const PKG = { gpay: 'com.google.android.apps.nbu.paisa.user', phonepe: 'com.phonepe.app' } as const;
const short = (amt: number, note?: string) => `pa=${UPI_VPA}&pn=${encodeURIComponent(UPI_NAME)}&am=${am(amt)}&cu=INR${note ? `&tn=${note}` : ''}`;
const intent = (q: string, pkg: string) => `intent://pay?${q}#Intent;scheme=upi;package=${pkg};end`;
type Test = { id: string; label: string; amount: number; how: string; href: string; typed?: boolean };
const TESTS: Test[] = [
  { id: 't10', label: 'Google Pay · short note', amount: 1.10, how: 'Note is only “BVR54RG0110”. Amount filled in.', href: intent(short(1.10, 'BVR54RG0110'), PKG.gpay) },
  { id: 't11', label: 'PhonePe · short note', amount: 1.11, how: 'Note is only “BVR54RG0111”. Amount filled in.', href: intent(short(1.11, 'BVR54RG0111'), PKG.phonepe) },
  { id: 't12', label: 'Any app · no note at all', amount: 1.12, how: 'No note. Phone asks which app. Amount filled in.', href: `upi://pay?${short(1.12)}` },
  { id: 't13', label: 'Any app · bank’s own QR link', amount: 1.13, typed: true, how: 'Opens the bank’s own signed QR. The amount is NOT filled in: type ₹1.13 yourself.', href: BANK_QR },
  { id: 't14', label: 'PhonePe · bank’s own QR link', amount: 1.14, typed: true, how: 'Same as above, but in PhonePe. Type ₹1.14 yourself.', href: intent(BANK_QR.slice('upi://pay?'.length), PKG.phonepe) },
];
type Res = Record<string, 'ok' | 'fail' | undefined>;
const KEY = 'upi-test-results-3';

function TestPage() {
  const os = useMemo(platform, []);
  const [res, setRes] = useState<Res>(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } });
  const [copied, setCopied] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(res)); } catch { /* private mode */ } }, [res]);
  const mark = (id: string, v: 'ok' | 'fail') => setRes((r) => ({ ...r, [id]: r[id] === v ? undefined : v }));
  const summary = 'UPI test round 3 (' + os + '):\n' + TESTS.map((t) => `${t.label} ${rupees(t.amount)}: ${res[t.id] === 'ok' ? 'PAID ✓' : res[t.id] === 'fail' ? 'DID NOT WORK ✗' : 'not tried'}`).join('\n');
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-brick-500">Test page · not public</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">₹1 UPI test</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        Round 3: just tap the button on your phone. Each test pays a tiny different amount (₹1.10 … ₹1.14) to the reunion account,
        so we can find each one in tomorrow’s bank statement. After each try, tap <b>Paid</b> or <b>Did not work</b>.
        If an app shows an error, please take a screenshot of it.
      </p>
      <div className="mt-8 space-y-4">
        {TESTS.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, ease, duration: 0.6 }}
            className={`rounded-3xl border p-5 shadow-sm ${res[t.id] === 'ok' ? 'border-green-600/40 bg-green-50' : res[t.id] === 'fail' ? 'border-brick-500/40 bg-brick-400/5' : 'border-ink/10 bg-white/70'}`}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{i + 1}. {t.label}</p>
              <p className="font-display text-2xl">{rupees(t.amount)}</p>
            </div>
            <p className="mt-1 text-sm text-ink-mute">{t.how}</p>
            <motion.a href={t.href} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-kohl-900 px-5 py-3.5 font-bold text-marigold-300">{t.typed ? 'Open app (type ' + rupees(t.amount) + ')' : 'Pay ' + rupees(t.amount)}</motion.a>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => mark(t.id, 'ok')} className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold ${res[t.id] === 'ok' ? 'border-green-700 bg-green-700 text-white' : 'border-ink/15 bg-white'}`}><CheckCircle2 size={16} /> Paid</button>
              <button type="button" onClick={() => mark(t.id, 'fail')} className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold ${res[t.id] === 'fail' ? 'border-brick-600 bg-brick-600 text-white' : 'border-ink/15 bg-white'}`}><XCircle size={16} /> Did not work</button>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="mt-8 rounded-3xl bg-kohl-900 p-5 text-sand-50">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{summary}</pre>
        <button type="button" onClick={() => navigator.clipboard?.writeText(summary).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-marigold-400 px-4 py-2 text-sm font-bold text-kohl-950">{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy results'}</button>
      </div>
    </main>
  );
}

/* ───── Normal pay page: /pay?a=1500.37&r=BVR54-RG-XXXXXX&n=Name ───── */
function PayPage() {
  const amount = Number(params.get('a') || 0);
  const ref = (params.get('r') || '').replace(/[^A-Za-z0-9/-]/g, '').slice(0, 30);
  /* 17.12.2026 NRS: delegates (BVR54-RG-…, paise .01–.49) pay by bank transfer only; sponsors keep UPI. */
  const paise = Math.round((amount % 1) * 100);
  const delegate = /-RG-/i.test(ref) || (!/-SP|SP-/i.test(ref) && paise >= 1 && paise <= 49);
  const name = (params.get('n') || '').replace(/[^\p{L} .'-]/gu, '').slice(0, 60);
  const lang = params.get('l') === 'bn' ? 'bn' : 'en';
  const ok = amount >= 1 && amount <= 500000 && ref;
  return (
    <main className="mx-auto max-w-xl px-5 py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-brick-500">54th Veterinary Reunion</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{lang === 'bn' ? 'টাকা দিন' : 'Pay now'}</h1>
      {ok ? (
        <>
          <p className="mt-3 text-base text-ink-soft">{name && <>{name} · </>}<span className="font-mono text-sm">{ref}</span></p>
          <div className="mt-6"><PayBox bankOnly={delegate} amount={amount} note={`54th Reunion ${ref}`} lang={lang} /></div>
          <UtrBox refNo={ref} lang={lang} />
        </>
      ) : (
        <p className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-5 text-ink-soft">This payment link is not complete. Please open the link from your e-mail again, or contact the reunion office.</p>
      )}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">{params.get('test') === '2' ? <MerchantTestPage /> : params.get('test') === '1' ? <TestPage /> : <PayPage />}</MotionConfig>
  </React.StrictMode>,
);
