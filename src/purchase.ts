import './index.css';
import './purchase.css';
import { mountPurchase } from './purchase-app';

const el = document.getElementById('pur') as HTMLElement;
const pr = new URLSearchParams(location.search).get('print');

if (pr) {
  import('./purchase-print').then((m) => m.renderPrint(el, pr));
} else {
  mountPurchase(el);
  const boot = () => { import('./purchase-shell').then((m) => m.mountShell()); };
  const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
  else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
}
