import './index.css';
import './project.css';
import { mountProject } from './project-app';

const el = document.getElementById('proj') as HTMLElement;
const snap = new URLSearchParams(location.search).has('snap');
mountProject(el, snap);

if (!snap) {
  const boot = () => { import('./project-shell').then((m) => m.mountShell()); };
  const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(boot, { timeout: 1500 });
  else window.addEventListener('load', () => idle(boot, { timeout: 1500 }), { once: true });
}
