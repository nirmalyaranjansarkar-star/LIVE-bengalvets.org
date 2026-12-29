/* Round 4 UPI test (29.12.2026): the new Union Bank MERCHANT QR (P2M) for the reunion account.
   Only on /pay?test=2. Nothing on /register, /sponsor or the normal /pay page uses it yet.
   Decoded from the bank's QR: VPA 91792901@ubin, name VETERINARY RE UNION, MCC 8641, Kolkata 700037.
   Earlier rounds used the old P2P QR, where every tap link failed. A merchant VPA should let a
   tap link open the UPI app with the amount filled in. Each test has its own amount so it can be
   told apart in the bank's transaction list. */
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Copy, Check } from 'lucide-react';
import { UpiQR } from './upi-pay';
import { am, rupees, platform, qrPng } from './upi';

export const M_VPA = '91792901@ubin';
export const M_NAME = 'VETERINARY RE UNION';
export const M_MCC = '8641';

const ease = [0.16, 1, 0.3, 1] as const;

/* Full merchant link: payee, name, merchant code, own reference, note, amount. */
const full = (amt: number, ref: string) =>
  `pa=${M_VPA}&pn=${encodeURIComponent(M_NAME)}&mc=${M_MCC}&tr=${ref}&tn=${ref}&am=${am(amt)}&cu=INR`;
/* Plain link: only payee, name, amount. */
const plain = (amt: number) => `pa=${M_VPA}&pn=${encodeURIComponent(M_NAME)}&am=${am(amt)}&cu=INR`;

const APP = {
  gpay: { name: 'Google Pay', pkg: 'com.google.android.apps.nbu.paisa.user', ios: 'gpay://upi/pay' },
  phonepe: { name: 'PhonePe', pkg: 'com.phonepe.app', ios: 'phonepe://pay' },
  paytm: { name: 'Paytm', pkg: 'net.one97.paytm', ios: 'paytmmp://pay' },
} as const;
type AppId = keyof typeof APP;

function link(q: string, app: AppId | 'any', os: string) {
  if (app === 'any') return `upi://pay?${q}`;
  const a = APP[app];
  if (os === 'ios') return `${a.ios}?${q}`;
  if (os === 'android') return `intent://pay?${q}#Intent;scheme=upi;package=${a.pkg};end`;
  return `upi://pay?${q}`;
}

/* The bank's own printed merchant QR, exactly as decoded from its PDF (static, no amount). */
const BANK_EMV = '0002010102110216427919091792901504165577940917929019061661006909179290140826UBIN057748177480201001052726390010A000000524011391792901@ubin02041.005204864153033565802IN5919VETERINARY RE UNION6007KOLKATA610670003762260010A0000005240708917929016304e763';
/* Tap link that says "this came from a QR scan" (mode 01) instead of a link. */
const qrMode = (amt: number, ref: string) => `${full(amt, ref)}&mode=01&purpose=00`;

type Test = { id: string; label: string; amount: number; how: string; q: string; app: AppId | 'any'; scan?: boolean; raw?: string; typed?: boolean; round?: 2 };
const TESTS: Test[] = [
  { id: 't27', round: 2, label: 'Scan the bank’s own QR', amount: 1.27, app: 'any', scan: true, raw: BANK_EMV, q: '', how: 'This is the exact QR the bank gave. Scan it from a second phone or computer. The amount is NOT filled in: type ₹1.27 yourself. If this fails too, the bank has not switched the QR on yet.' },
  { id: 't28', round: 2, label: 'Type the UPI ID by hand', amount: 1.28, app: 'any', typed: true, q: '', how: 'In your UPI app choose “Pay UPI ID”, type 91792901@ubin and pay ₹1.28.' },
  { id: 't29', round: 2, label: 'Tap, sent as a QR payment', amount: 1.29, app: 'any', q: qrMode(1.29, 'BVR54T29'), how: 'Same as the first tap test, but the link tells the app it came from a QR. Try PhonePe or Google Pay.' },
  { id: 't30', round: 2, label: 'PhonePe, sent as a QR payment', amount: 1.30, app: 'phonepe', q: qrMode(1.30, 'BVR54T30'), how: 'Opens PhonePe straight away, link marked as a QR payment.' },
  { id: 't21', label: 'Any UPI app', amount: 1.21, app: 'any', q: full(1.21, 'BVR54T21'), how: 'Tap. The phone asks which app. The amount is filled in.' },
  { id: 't22', label: 'Google Pay', amount: 1.22, app: 'gpay', q: full(1.22, 'BVR54T22'), how: 'Opens Google Pay straight away.' },
  { id: 't23', label: 'PhonePe', amount: 1.23, app: 'phonepe', q: full(1.23, 'BVR54T23'), how: 'Opens PhonePe straight away.' },
  { id: 't24', label: 'Paytm', amount: 1.24, app: 'paytm', q: full(1.24, 'BVR54T24'), how: 'Opens Paytm straight away. Skip it if you have no Paytm.' },
  { id: 't25', label: 'Any UPI app, plain link', amount: 1.25, app: 'any', q: plain(1.25), how: 'Same as test 1, but the link has no note and no reference. Try it only if test 1 failed.' },
  { id: 't26', label: 'Scan this QR', amount: 1.26, app: 'any', scan: true, q: full(1.26, 'BVR54T26'), how: 'Open this page on a computer or a second phone, then scan the QR with your UPI app. The amount is filled in.' },
];

type Res = Record<string, 'ok' | 'fail' | undefined>;
const KEY = 'upi-test-results-5';

export default function MerchantTestPage() {
  const os = useMemo(platform, []);
  const [res, setRes] = useState<Res>(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } });
  const [copied, setCopied] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(res)); } catch { /* private mode */ } }, [res]);
  const mark = (id: string, v: 'ok' | 'fail') => setRes((r) => ({ ...r, [id]: r[id] === v ? undefined : v }));
  const summary = `Merchant QR test (${os}):\n` + TESTS.map((t, i) =>
    `${i + 1}. ${t.label} ${rupees(t.amount)}: ${res[t.id] === 'ok' ? 'PAID ✓' : res[t.id] === 'fail' ? 'DID NOT WORK ✗' : 'not tried'}`).join('\n');

  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-brick-500">Test page · not public</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Tap-to-pay test</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">
        New merchant QR of the reunion account (<span className="font-mono text-sm">{M_VPA}</span>).
        Open this page on your phone and tap a button. Each test pays a tiny different amount
        (₹1.21 to ₹1.30), so we can tell them apart. After each try, tap <b>Paid</b> or <b>Did not work</b>.
        If an app shows an error, please take a screenshot of it.
      </p>
      <p className="mt-3 rounded-2xl border border-marigold-500/40 bg-marigold-300/15 px-4 py-3 text-sm leading-relaxed">
        Check that the app shows the name <b>VETERINARY RE UNION</b> before you enter your PIN.
        After paying, note whether an SMS came to the account’s mobile for each payment.
      </p>

      <div className="mt-8 space-y-4">
        {TESTS.map((t, i) => {
          const head = i === 0 ? 'Round 2 · do these first' : TESTS[i - 1].round === 2 && !t.round ? 'Round 1 · already tried (failed on 29.12)' : '';
          const href = link(t.q, t.app, os);
          const tone = res[t.id] === 'ok' ? 'border-green-600/40 bg-green-50' : res[t.id] === 'fail' ? 'border-brick-500/40 bg-brick-400/5' : 'border-ink/10 bg-white/70';
          return (
            <React.Fragment key={t.id}>
            {head && <p className="pt-4 font-mono text-xs uppercase tracking-widest text-brick-500">{head}</p>}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06, ease, duration: 0.6 }}
              className={`rounded-3xl border p-5 shadow-sm transition-colors ${tone}`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">{i + 1}. {t.label}</p>
                <p className="font-display text-2xl">{rupees(t.amount)}</p>
              </div>
              <p className="mt-1 text-sm text-ink-mute">{t.how}</p>
              {t.typed ? (
                <button type="button" onClick={() => navigator.clipboard?.writeText(M_VPA)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-ink/15 bg-white px-5 py-3 font-mono text-base font-semibold hover:border-ink/40">
                  <Copy size={16} /> {M_VPA}
                </button>
              ) : t.scan ? (
                <div className="mt-4 flex flex-col items-center gap-3">
                  <UpiQR text={t.raw || `upi://pay?${t.q}`} className="h-56 w-56 rounded-xl border border-ink/10" />
                  <a href={qrPng(t.raw || `upi://pay?${t.q}`, 720, `${M_NAME} · ${rupees(t.amount)}`)} download="reunion-test-qr.png"
                    className="text-sm font-semibold text-brick-600 underline underline-offset-4 hover:text-brick-500">Save QR to gallery</a>
                </div>
              ) : (
                <motion.a href={href} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                  className="mt-4 flex w-full items-center justify-center rounded-2xl bg-kohl-900 px-5 py-3.5 font-bold text-marigold-300 hover:bg-kohl-800">
                  Pay {rupees(t.amount)}
                </motion.a>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => mark(t.id, 'ok')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${res[t.id] === 'ok' ? 'border-green-700 bg-green-700 text-white' : 'border-ink/15 bg-white hover:border-green-700/50'}`}>
                  <CheckCircle2 size={16} /> Paid
                </button>
                <button type="button" onClick={() => mark(t.id, 'fail')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${res[t.id] === 'fail' ? 'border-brick-600 bg-brick-600 text-white' : 'border-ink/15 bg-white hover:border-brick-600/50'}`}>
                  <XCircle size={16} /> Did not work
                </button>
              </div>
            </motion.div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="mt-8 rounded-3xl bg-kohl-900 p-5 text-sand-50">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{summary}</pre>
        <button type="button" onClick={() => navigator.clipboard?.writeText(summary).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-marigold-400 px-4 py-2 text-sm font-bold text-kohl-950 hover:bg-marigold-300">
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy results'}
        </button>
      </div>
    </main>
  );
}
