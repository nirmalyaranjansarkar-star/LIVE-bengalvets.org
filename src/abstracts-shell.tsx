import ReactDOM from 'react-dom/client';
import { SiteChrome } from './shell';

/* Loaded after the page is on screen: adds the site's header, menu and footer around it. */
export function mountShell() {
  const foot = document.getElementById('foot')!;
  ReactDOM.createRoot(document.getElementById('root')!).render(<SiteChrome footEl={foot} storageKey="lang-abs" fallback="en" />);
}
