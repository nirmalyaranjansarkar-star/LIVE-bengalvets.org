import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Copy, Check } from 'lucide-react';
import { PayBox, UpiQR, upiLink, rupees, platform, UPI_VPA, UPI_NAME } from './upi-pay';
import { qrPng, am } from './upi';
import './index.css';

const ease = [0.16, 1, 0.3, 1] as const;
const params = new URLSearchParams(window.location.search);

/* ───── ₹1 test (only with ?test=1): one small payment per app ───── */
/* Round 1 (10.12): tap-to-pay links were blocked by GPay/PhonePe/Amazon Pay; scanning the QR from a 2nd device worked.
   Round 2: the same phone. Save the QR (or screenshot), then scan it from the gallery inside the app. */
type Test = { id: string; app: string; label: string; amount: number; how: string; kind: 'gallery' | 'hand' };
const TESTS: Test[] = [
  { id: 't6', app: 'Google Pay', label: 'Google Pay · scan from gallery', amount: 1.06, kind: 'gallery', how: 'Tap Save QR (or take a screenshot). Open Google Pay → Scan any QR code → gallery icon → pick the QR.' },
  { id: 't7', app: 'PhonePe', label: 'PhonePe · scan from gallery', amount: 1.07, kind: 'gallery', how: 'Tap Save QR (or take a screenshot). Open PhonePe → Scan & Pay → gallery icon → pick the QR.' },
  { id: 't8', app: 'Paytm', label: 'Paytm or bank app · scan from gallery', amount: 1.08, kind: 'gallery', how: 'Tap Save QR (or take a screenshot). Open Paytm (or BHIM / your bank app) → Scan → gallery → pick the QR.' },
  { id: 't9', app: 'any', label: 'Pay by hand to the UPI ID', amount: 1.09, kind: 'hand', how: 'Copy the UPI ID, open any UPI app → Pay to UPI ID → paste → type the amount ₹1.09.' },
];
type Res = Record<string, 'ok' | 'fail' | undefined>;
const KEY = 'upi-test-results-2';

function TestPage() {
  const os = useMemo(platform, []);
  const [res, setRes] = useState<Res>(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } });
  const [copied, setCopied] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(res)); } catch { /* private mode */ } }, [res]);
  const mark = (id: string, v: 'ok' | 'fail') => setRes((r) => ({ ...r, [id]: r[id] === v ? undefined : v }));
  const summary = 'UPI test round 2 (' + os + '):\n' + TESTS.map((t) => `${t.label} ${rupees(t.amount)}: ${res[t.id] === 'ok' ? 'PAID ✓' : res[t.id] === 'fail' ? 'DID NOT WORK ✗' : 'not tried'}`).join('\n');
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-brick-500">Test page · not public</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">₹1 UPI test</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        Round 2, on <b>one phone only</b>. Each test pays a tiny different amount (₹1.06 … ₹1.09) to the reunion account,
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
            {t.kind === 'gallery' ? (
              <div className="mt-4 flex flex-col items-center gap-3">
                <div className="rounded-2xl border border-ink/10 bg-white p-2"><UpiQR text={upiLink(t.amount, `54th Reunion UPI test ${t.id.toUpperCase()}`, 'any', 'desktop')} className="h-48 w-48" /></div>
                <motion.button type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { const l = document.createElement('a'); l.href = qrPng(upiLink(t.amount, `54th Reunion UPI test ${t.id.toUpperCase()}`, 'any', 'desktop'), 720, `${UPI_NAME} · ${rupees(t.amount)}`); l.download = `Reunion-test-${am(t.amount)}.png`; document.body.appendChild(l); l.click(); l.remove(); }}
                  className="flex w-full items-center justify-center rounded-2xl bg-kohl-900 px-5 py-3.5 font-bold text-marigold-300">Save QR ({rupees(t.amount)})</motion.button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => navigator.clipboard?.writeText(UPI_VPA)} className="rounded-2xl bg-kohl-900 px-3 py-3 text-sm font-bold text-marigold-300">Copy UPI ID</button>
                <button type="button" onClick={() => navigator.clipboard?.writeText(am(t.amount))} className="rounded-2xl bg-kohl-900 px-3 py-3 text-sm font-bold text-marigold-300">Copy {rupees(t.amount)}</button>
              </div>
            )}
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
          <div className="mt-6"><PayBox amount={amount} note={`54th Reunion ${ref}`} lang={lang} /></div>
        </>
      ) : (
        <p className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-5 text-ink-soft">This payment link is not complete. Please open the link from your e-mail again, or contact the reunion office.</p>
      )}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">{params.get('test') === '1' ? <TestPage /> : <PayPage />}</MotionConfig>
  </React.StrictMode>,
);
