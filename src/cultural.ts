import './index.css';
import './abstracts.css';
import './cultural.css';
import { mountCultural } from './cultural-app';

mountCultural(document.getElementById('cul') as HTMLElement);

const boot = () => { import('./cultural-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
