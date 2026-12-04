import ReactDOM from 'react-dom/client';
import { SiteChrome } from './shell';

/* Loaded after the finance figures are on screen: adds the site's header, menu and footer around them.
   The header is fixed and the footer goes into its own slot below the page, so nothing on screen moves. */
export function mountShell() {
  const foot = document.getElementById('foot')!;
  ReactDOM.createRoot(document.getElementById('root')!).render(<SiteChrome footEl={foot} />);
}
