/* Short phone video for the reunion song video ("ফিরে আয় বেলগাছিয়া").
   16.12.2026 NRS: no person's name on the page; people upload the video here or WhatsApp it to his number. */
/* Registration web app (Google Apps Script). Test copies (*.pages.dev) never send, unless opened with ?live=1. */
export const REG_ENDPOINT = (location.hostname.endsWith('bengalvets.org') || new URLSearchParams(location.search).has('live'))
  ? 'https://script.google.com/macros/s/AKfycbye9HE6xS2yv1r6W1syzQ-YrnPlb94Nux8hb9-W3s2zwf-U0xwm37whxUINH4AS077ang/exec' : '';

export const CLIP_WA = '919007764826';
export const CLIP_WA_SHOW = '+91 90077 64826';
/* The web app takes about 50 MB per request and the file grows by a third when sent, so 30 MB is the safe top. */
export const CLIP_MAX = 30 * 1024 * 1024;

export const clipWa = (name: string, batch: string) =>
  `https://wa.me/${CLIP_WA}?text=${encodeURIComponent(`My video invite for the reunion song.\nName: ${name.trim()}\nBatch: ${batch || ''}\n(The video is attached.)`)}`;

export const mb = (n: number) => n < 1024 * 1024 ? 'under 1 MB' : (n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0) + ' MB';

/* Checks a picked file. Returns an error line, or '' when it is fine. */
export function clipProblem(file: File): string {
  const isVideo = /^video\//.test(file.type) || /\.(mp4|mov|m4v|3gp|webm|mkv)$/i.test(file.name);
  if (!isVideo) return 'This is not a video. Please pick the video file.';
  if (file.size > CLIP_MAX) return `This video is ${mb(file.size)}. The top size here is 30 MB. Please send it on WhatsApp to ${CLIP_WA_SHOW}.`;
  return '';
}

export type ClipMeta = { ref?: string; name: string; batch: string; mobile: string; email?: string };

/* Sends the video to the registration backend (Drive folder "Reunion song clips" + tab "Song clips").
   endpoint '' = test copy of the site: nothing is sent. */
export async function sendClip(endpoint: string, file: File, meta: ClipMeta): Promise<void> {
  const url: string = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });
  const type = file.type || (/\.mov$/i.test(file.name) ? 'video/quicktime' : 'video/mp4');
  const body = JSON.stringify({ action: 'clip', ...meta, page: location.href, video: { name: file.name, type, size: file.size, data: url.split(',')[1] } });
  if (!endpoint) { await new Promise((ok) => setTimeout(ok, 1200)); return; }
  const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'Server error');
}
