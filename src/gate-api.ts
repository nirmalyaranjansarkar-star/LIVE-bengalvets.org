/* Talks to the "54th Reunion – ID cards & gate" Google Apps Script web app. */

/** Web app URL of the ID-card backend. Empty = not set up yet. */
/** Apps Script web app of the sheet "54th Reunion – ID cards & gate" (deployment "Gate scanner v1"). */
const LIVE_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxqjZ_yVwFrQ4iWOEBjx8q82nRu4Wed40mWRXa_WUIqPZCz9KL1uDmHwX4TCaMj6fjFjw/exec';
export const GATE_ENDPOINT: string = (import.meta.env.VITE_GATE_ENDPOINT as string) || LIVE_ENDPOINT;

export class ApiError extends Error {
  login: boolean;
  constructor(msg: string) { super(msg.replace(/^LOGIN:\s*/, '')); this.login = /^LOGIN:/.test(msg); }
}

export async function api<T = any>(body: Record<string, unknown>, timeoutMs = 15000): Promise<T> {
  if (!GATE_ENDPOINT) throw new ApiError('The scanner is not connected yet.');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(GATE_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal,
    });
    const j = await r.json();
    if (!j.ok) throw new ApiError(j.error || 'Something went wrong.');
    return j as T;
  } finally { clearTimeout(timer); }
}

export async function sha256hex(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}
