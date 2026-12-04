import './index.css';
import './finance.css';
import { mountFinance } from './finance-app';

const fin = document.getElementById('fin') as HTMLElement;
mountFinance(fin);

const boot = () => { import('./finance-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
