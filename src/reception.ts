import './index.css';
import './reception.css';
import { mountReception } from './reception-app';

const el = document.getElementById('rec') as HTMLElement;
mountReception(el);

const boot = () => { import('./reception-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
