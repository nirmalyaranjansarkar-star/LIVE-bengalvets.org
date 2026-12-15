// Sharp logo files (made from the memento masters). Each is a square WebP with
// a clear background, sized to sit inside a round white badge.
const set = (n: 'wbuafs' | 'bvc' | 'bckv') => ({
  sm: `/logos/hd/${n}-128.webp`,
  md: `/logos/hd/${n}-256.webp`,
  lg: `/logos/hd/${n}-512.webp`,
  srcSet: `/logos/hd/${n}-128.webp 128w, /logos/hd/${n}-256.webp 256w, /logos/hd/${n}-512.webp 512w`,
});

export const logoFiles = { wbuafs: set('wbuafs'), bvc: set('bvc'), bckv: set('bckv') };
export const logoRow = [logoFiles.wbuafs, logoFiles.bvc, logoFiles.bckv];
