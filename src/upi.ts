/* UPI helpers without React (used by the React pay box and the plain sponsor page). */
import { encode } from 'uqr';

export const UPI_VPA = 'QR917980829098-0527@unionbankofindia';
export const UPI_NAME = 'VETERINARY RE UNION';

export type UpiApp = 'any' | 'gpay' | 'phonepe' | 'paytm' | 'bhim';
export const APPS: { id: Exclude<UpiApp, 'any'>; name: string; pkg: string; ios: string }[] = [
  { id: 'gpay', name: 'Google Pay', pkg: 'com.google.android.apps.nbu.paisa.user', ios: 'gpay://upi/pay' },
  { id: 'phonepe', name: 'PhonePe', pkg: 'com.phonepe.app', ios: 'phonepe://pay' },
  { id: 'paytm', name: 'Paytm', pkg: 'net.one97.paytm', ios: 'paytmmp://pay' },
  { id: 'bhim', name: 'BHIM', pkg: 'in.org.npci.upiapp', ios: 'bhim://upi/pay' },
];

/** Amount as UPI wants it: always two decimals, no commas. */
export const am = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
/** ₹1,500.37 style (paise shown only when not .00). */
export const rupees = (n: number) => {
  const p = Math.round(n * 100) % 100;
  return '₹' + Math.floor(n).toLocaleString('en-IN') + (p ? '.' + String(p).padStart(2, '0') : '');
};

const query = (amount: number, note: string) =>
  `pa=${UPI_VPA}&pn=${encodeURIComponent(UPI_NAME)}&am=${am(amount)}&cu=INR&tn=${encodeURIComponent(note.slice(0, 50))}`;

export const platform = (): 'android' | 'ios' | 'desktop' => {
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
};

/** The link that opens a UPI app with everything filled in. */
export function upiLink(amount: number, note: string, app: UpiApp = 'any', os = platform()): string {
  const q = query(amount, note);
  if (app === 'any') return `upi://pay?${q}`;
  const a = APPS.find((x) => x.id === app)!;
  if (os === 'ios') return `${a.ios}?${q}`;
  if (os === 'android') return `intent://pay?${q}#Intent;scheme=upi;package=${a.pkg};end`;
  return `upi://pay?${q}`;
}


/** QR as an SVG string (for pages without React). */
export function qrSvg(text: string, px = 224): string {
  const q = encode(text, { ecc: 'M', border: 2 });
  let d = '';
  q.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg viewBox="0 0 ${q.size} ${q.size}" width="${px}" height="${px}" role="img" aria-label="UPI QR code" shape-rendering="crispEdges"><rect width="${q.size}" height="${q.size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/** QR as a PNG data URL (to save into the phone's gallery, then "scan from gallery" in the UPI app). */
export function qrPng(text: string, px = 720, caption = ''): string {
  const q = encode(text, { ecc: 'M', border: 3 });
  const cell = Math.floor(px / q.size), side = cell * q.size, capH = caption ? Math.round(cell * 5) : 0;
  const c = document.createElement('canvas');
  c.width = side; c.height = side + capH;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000';
  q.data.forEach((row, y) => row.forEach((on, x) => { if (on) g.fillRect(x * cell, y * cell, cell, cell); }));
  if (caption) { g.font = `bold ${Math.round(cell * 2.2)}px sans-serif`; g.textAlign = 'center'; g.fillText(caption, side / 2, side + capH * 0.55); }
  return c.toDataURL('image/png');
}
