import './index.css';
import './district.css';
import { mountDistrict } from './district-app';

const el = document.getElementById("dist") as HTMLElement;
mountDistrict(el);

const boot = () => { import('./district-shell').then((m) => m.mountShell()); };
const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
