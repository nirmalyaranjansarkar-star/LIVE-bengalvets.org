/* Back-camera QR reading. Uses the phone's own fast reader (BarcodeDetector) when it has one,
   and jsQR (loaded only when needed) on iPhones and older phones. */

type Reader = (v: HTMLVideoElement) => Promise<string | null>;

export async function openCamera(video: HTMLVideoElement): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot open the camera. Please use Chrome (Android) or Safari (iPhone).');
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
  } catch (e: any) {
    if (e?.name === 'NotAllowedError') throw new Error('Camera permission is off. Tap the lock icon near the web address, allow Camera, then try again.');
    if (e?.name === 'NotFoundError') throw new Error('No camera found on this device.');
    throw new Error('Could not open the camera: ' + (e?.message || e));
  }
  video.srcObject = stream;
  video.setAttribute('playsinline', 'true');
  video.muted = true;
  await video.play().catch(() => {});
  return stream;
}

export function closeCamera(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}

export async function setTorch(stream: MediaStream | null, on: boolean): Promise<boolean> {
  const track = stream?.getVideoTracks()[0];
  const caps: any = track?.getCapabilities?.() || {};
  if (!track || !caps.torch) return false;
  try { await track.applyConstraints({ advanced: [{ torch: on } as any] }); return true; } catch { return false; }
}
export function hasTorch(stream: MediaStream | null) {
  const caps: any = stream?.getVideoTracks()[0]?.getCapabilities?.() || {};
  return !!caps.torch;
}

let reader: Reader | null = null;

export async function getReader(): Promise<Reader> {
  if (reader) return reader;
  const BD = (window as any).BarcodeDetector;
  if (BD) {
    try {
      const formats: string[] = await BD.getSupportedFormats();
      if (formats.includes('qr_code')) {
        const det = new BD({ formats: ['qr_code'] });
        reader = async (v) => {
          if (v.readyState < 2) return null;
          const out = await det.detect(v);
          return out[0]?.rawValue || null;
        };
        return reader;
      }
    } catch { /* fall back to jsQR */ }
  }
  const jsQR = (await import('jsqr')).default;
  const c = document.createElement('canvas');
  const x = c.getContext('2d', { willReadFrequently: true })!;
  reader = async (v) => {
    const w = v.videoWidth, h = v.videoHeight;
    if (!w || !h) return null;
    /* the middle square, at most 720 px: fast and enough for a card held in front of the camera */
    const side = Math.min(w, h), k = Math.min(1, 720 / side);
    c.width = c.height = Math.round(side * k);
    x.drawImage(v, (w - side) / 2, (h - side) / 2, side, side, 0, 0, c.width, c.height);
    const img = x.getImageData(0, 0, c.width, c.height);
    const r = jsQR(img.data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
    return r?.data || null;
  };
  return reader;
}

/** Reads frames until a QR is found or stop() is called. */
export function watch(video: HTMLVideoElement, onText: (t: string) => void) {
  let alive = true;
  (async () => {
    const read = await getReader();
    while (alive) {
      try {
        const t = await read(video);
        if (t && alive) { alive = false; onText(t); return; }
      } catch { /* ignore one bad frame */ }
      await new Promise((r) => setTimeout(r, 90));
    }
  })();
  return () => { alive = false; };
}
