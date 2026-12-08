import './index.css';
import './abstracts.css';
import { mountAbstracts } from './abstracts-app';

mountAbstracts(document.getElementById('abs') as HTMLElement);

const boot = () => { import('./abstracts-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
