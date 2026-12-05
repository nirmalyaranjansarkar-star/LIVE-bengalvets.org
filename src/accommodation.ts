import './index.css';
import './accommodation.css';
import { mountAccommodation } from './accommodation-app';

const el = document.getElementById('acc') as HTMLElement;
mountAccommodation(el);

const boot = () => { import('./accommodation-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
