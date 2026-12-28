import './index.css';
import './finance.css';

/* 28.12.2026 NRS: the finance figures and sponsor amounts are not public for now.
   The full page (finance-app.ts + finance-data.ts) stays in the repo; to bring it back,
   restore the old version of this file (git log -- src/finance.ts) and the menu entry in shell.tsx. */
const fin = document.getElementById('fin') as HTMLElement;
fin.innerHTML = `<section style="max-width:640px;margin:12vh auto;padding:32px 24px;text-align:center">
  <p style="font:600 13px/1.4 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.6">54th Veterinary Reunion</p>
  <h1 lang="bn" style="font-size:clamp(26px,5vw,38px);line-height:1.2;margin:14px 0 8px">এই পাতাটি এখন সবার জন্য খোলা নেই</h1>
  <p style="font-size:18px;opacity:.8;margin:0 0 22px">This page is not public at the moment.</p>
  <p><a href="/" style="text-decoration:underline">bengalvets.org</a> · <a href="/sponsor" style="text-decoration:underline">Become a sponsor</a></p>
</section>`;

const boot = () => { import('./finance-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
