import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Check, RotateCcw, RotateCw, X, ZoomIn, ZoomOut, Move } from 'lucide-react';

export type Pic = { name: string; type: string; data: string; preview: string; w: number; h: number; size: number };
export type CropKind = 'id' | 'memento' | 'guest';
/* A decoded photo, kept so the person can adjust it again without picking it again. */
export type Src = { img: CanvasImageSource; w: number; h: number; name: string };

const ease = [0.16, 1, 0.3, 1] as const;
const ASPECT = 4 / 5; // width / height of the finished photo (portrait)
const MAX_ZOOM = 4;

const IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

const readUrl = (file: File) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });
const loadImg = (url: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image(); i.decoding = 'async';
  i.onload = () => (i.decode ? i.decode().catch(() => undefined) : Promise.resolve()).then(() => ok(i));
  i.onerror = () => no(new Error('decode')); i.src = url;
});

/* Decode a photo (CSP-safe: no blob: URLs; EXIF rotation applied). */
export async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (!IOS) { try { return await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions); } catch { /* fall back */ } }
  return await loadImg(await readUrl(file));
}

/* A canvas kept in normal memory (not the graphics chip). Phones with 50-200 MP cameras
   ran out of graphics memory and drew only the top strip of the photo. */
function cpuCanvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d', { willReadFrequently: true } as CanvasRenderingContext2DSettings)!;
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  return { c, x };
}

/* True when a drawn photo is empty or only partly drawn (a JPEG photo has no see-through parts). */
function isBad(c: HTMLCanvasElement, solid: boolean) {
  const { x } = cpuCanvas(32, 32); x.imageSmoothingEnabled = false;
  x.drawImage(c, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data;
  let empty = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) empty++;
  return solid ? empty > 0 : empty === 32 * 32;
}

/* Shrink in halves (each step is a small, safe draw), ending no bigger than keepSide. */
function toCanvas(bmp: CanvasImageSource, w0: number, h0: number, keepSide: number) {
  if (!w0 || !h0) return null;
  const k = Math.min(1, keepSide / Math.max(w0, h0));
  const W = Math.round(w0 * k), H = Math.round(h0 * k);
  let cur: CanvasImageSource = bmp, cw = w0, ch = h0;
  while (cw / 2 >= W * 1.15 && ch / 2 >= H * 1.15) {
    const n = cpuCanvas(cw / 2, ch / 2); n.x.drawImage(cur, 0, 0, n.c.width, n.c.height);
    cur = n.c; cw = n.c.width; ch = n.c.height;
  }
  const out = cpuCanvas(W, H); out.x.drawImage(cur, 0, 0, W, H);
  return out.c;
}

/* Read a photo for the cropper. Very big photos are scaled down first so moving it stays smooth on phones.
   Tries more than one way of decoding and checks the result is complete. */
export async function loadSource(file: File, minSide = 0, keepSide = 2600): Promise<Src> {
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) throw new Error('Please choose a photo (JPG or PNG).');
  if (file.size > 25 * 1024 * 1024) throw new Error('This file is too big (over 25 MB).');
  const side = IOS ? Math.min(keepSide, 2200) : keepSide;
  const solid = /jpe?g|heic|heif/i.test(file.type) || /\.(jpe?g|heic|heif)$/i.test(file.name);
  /* 1: the browser decodes and shrinks the photo itself (best for very big phone photos) */
  const viaResize = async () => {
    const probe = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const w0 = probe.width, h0 = probe.height; probe.close();
    const k = Math.min(1, side / Math.max(w0, h0));
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image', resizeWidth: Math.round(w0 * k), resizeHeight: Math.round(h0 * k), resizeQuality: 'high' } as ImageBitmapOptions);
    const c = toCanvas(bmp, bmp.width, bmp.height, side); bmp.close();
    return c && { c, w0, h0 };
  };
  /* 2: plain decode, then shrink in halves */
  const viaBitmap = async () => {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const c = toCanvas(bmp, bmp.width, bmp.height, side); const r = c && { c, w0: bmp.width, h0: bmp.height }; bmp.close(); return r;
  };
  /* 3: an <img> element, then shrink in halves */
  const viaImg = async () => {
    const i = await loadImg(await readUrl(file));
    const c = toCanvas(i, i.naturalWidth, i.naturalHeight, side); return c && { c, w0: i.naturalWidth, h0: i.naturalHeight };
  };
  const tries = IOS ? [viaImg, viaResize, viaBitmap] : [viaResize, viaBitmap, viaImg];
  let out: { c: HTMLCanvasElement; w0: number; h0: number } | null = null;
  for (const t of tries) {
    try { const r = await t(); if (r && !isBad(r.c, solid)) { out = r; break; } } catch { /* try the next way */ }
  }
  if (!out) throw new Error('This photo could not be opened on this phone. Please try another photo, or take a screenshot of it and upload the screenshot.');
  if (minSide && Math.min(out.w0, out.h0) < minSide) throw new Error(`This photo is too small (${out.w0}×${out.h0}). Please use a clearer, bigger photo, at least ${minSide} pixels wide.`);
  const name = (file.name.replace(/\.[^.]+$/, '') || 'photo') + '.jpg';
  return { img: out.c, w: out.c.width, h: out.c.height, name };
}

/* Turn a finished canvas into the upload format (JPEG base64 + small preview). */
export function canvasToPic(c: HTMLCanvasElement, name: string, quality: number): Pic {
  const full = c.toDataURL('image/jpeg', quality);
  const tk = Math.min(1, 360 / Math.max(c.width, c.height));
  const t = document.createElement('canvas'); t.width = Math.round(c.width * tk); t.height = Math.round(c.height * tk);
  const tx = t.getContext('2d')!; tx.imageSmoothingQuality = 'high'; tx.drawImage(c, 0, 0, t.width, t.height);
  const data = full.split(',')[1];
  return { name, type: 'image/jpeg', data, preview: t.toDataURL('image/jpeg', 0.8), w: c.width, h: c.height, size: Math.round(data.length * 0.75) };
}

const COPY: Record<CropKind, { title: string; tip: string; bn?: string; sharp: number }> = {
  id: { title: 'Adjust your ID card photo', tip: 'Keep your face inside the oval, looking straight.', sharp: 450 },
  memento: {
    title: 'Adjust your memento photo',
    tip: 'This photo will be printed on your memento. Use a clear, sharp photo with good light.',
    bn: 'ভালো, পরিষ্কার ছবি দাও। এই ছবি তোমার মেমেন্টোতে ছাপা হবে।',
    sharp: 900,
  },
  guest: { title: 'Adjust the guest photo', tip: 'Keep the face inside the oval, looking straight.', sharp: 350 },
};

type View = { rot: number; zoom: number; x: number; y: number };

/* Page lock that stays right even when one cropper closes while the next one opens. */
let locks = 0;
function lockPage(d: 1 | -1) {
  locks = Math.max(0, locks + d);
  const lenis = (window as any).__lenis;
  if (locks) { document.body.style.overflow = 'hidden'; lenis?.stop(); }
  else { document.body.style.overflow = ''; lenis?.start(); }
}

export function CropModal({ src, kind, maxOut, quality, onDone, onCancel }: {
  src: Src; kind: CropKind; maxOut: number; quality: number; onDone: (p: Pic) => void; onCancel: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ w: 280, h: 350 });
  const [v, setV] = useState<View>({ rot: 0, zoom: 1, x: 0, y: 0 });
  const live = useRef({ v, box }); live.current = { v, box };
  const [saving, setSaving] = useState(false);
  const copy = COPY[kind];

  /* geometry helpers (all in screen pixels of the frame) */
  const dims = (rot: number) => (rot % 2 ? { sw: src.h, sh: src.w } : { sw: src.w, sh: src.h });
  const scaleOf = (s: View, b = live.current.box) => { const { sw, sh } = dims(s.rot); return Math.max(b.w / sw, b.h / sh) * s.zoom; };
  const clamp = (s: View, b = live.current.box): View => {
    const { sw, sh } = dims(s.rot); const sc = scaleOf(s, b);
    const mx = Math.max(0, (sw * sc - b.w) / 2), my = Math.max(0, (sh * sc - b.h) / 2);
    return { ...s, x: Math.min(mx, Math.max(-mx, s.x)), y: Math.min(my, Math.max(-my, s.y)) };
  };
  const zoomTo = (z: number) => setV((s) => {
    const zoom = Math.min(MAX_ZOOM, Math.max(1, z)); const r = zoom / s.zoom;
    return clamp({ ...s, zoom, x: s.x * r, y: s.y * r });
  });

  /* frame size: fits the screen width and leaves room for the buttons */
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const fit = () => {
      const maxH = Math.max(230, Math.min(520, window.innerHeight - (window.innerWidth < 640 ? 400 : 330)));
      const w = Math.min(el.clientWidth, Math.round(maxH * ASPECT));
      const b = { w, h: Math.round(w / ASPECT) };
      setBox(b); setV((s) => clamp(s, b));
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* draw */
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(box.w * dpr); c.height = Math.round(box.h * dpr);
    const x = c.getContext('2d')!;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = '#efe6d6'; x.fillRect(0, 0, box.w, box.h);
    x.imageSmoothingQuality = 'high';
    x.translate(box.w / 2 + v.x, box.h / 2 + v.y); x.rotate((v.rot * Math.PI) / 2);
    const sc = scaleOf(v, box); x.scale(sc, sc);
    x.drawImage(src.img, -src.w / 2, -src.h / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, v, src]);

  /* stop the page from scrolling behind; Esc closes */
  useEffect(() => {
    lockPage(1);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
      const step = 12;
      if (e.key === 'ArrowLeft') setV((s) => clamp({ ...s, x: s.x + step }));
      if (e.key === 'ArrowRight') setV((s) => clamp({ ...s, x: s.x - step }));
      if (e.key === 'ArrowUp') setV((s) => clamp({ ...s, y: s.y + step }));
      if (e.key === 'ArrowDown') setV((s) => clamp({ ...s, y: s.y - step }));
      if (e.key === '+' || e.key === '=') zoomTo(live.current.v.zoom + 0.15);
      if (e.key === '-') zoomTo(live.current.v.zoom - 0.15);
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); lockPage(-1); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* mouse wheel / trackpad zoom (needs a non-passive listener) */
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomTo(live.current.v.zoom * Math.exp(-e.deltaY * 0.0022)); };
    c.addEventListener('wheel', wheel, { passive: false });
    return () => c.removeEventListener('wheel', wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* drag with one finger / mouse, pinch with two fingers */
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<null | { d: number; zoom: number }>(null);
  const down = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 2) { const [a, b] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: live.current.v.zoom }; }
  };
  const move = (e: React.PointerEvent) => {
    const p = pts.current.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size >= 2 && pinch.current) {
      const [a, b] = [...pts.current.values()];
      zoomTo(pinch.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d));
    } else setV((s) => clamp({ ...s, x: s.x + dx, y: s.y + dy }));
  };
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); if (pts.current.size < 2) pinch.current = null; };

  const turn = (d: 1 | -1) => setV((s) => clamp({ ...s, rot: (s.rot + d + 4) % 4, x: 0, y: 0 }));

  /* finished size in real pixels, and a warning when it would print blurry */
  const sc = scaleOf(v, box);
  const outH = Math.round(Math.min(maxOut, box.h / sc));
  const blurry = outH < copy.sharp;

  const done = () => {
    setSaving(true);
    requestAnimationFrame(() => {
      const OH = outH, OW = Math.round(OH * ASPECT), k = OW / box.w;
      const c = document.createElement('canvas'); c.width = OW; c.height = OH;
      const x = c.getContext('2d')!;
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, OW, OH); x.imageSmoothingQuality = 'high';
      x.translate(OW / 2 + v.x * k, OH / 2 + v.y * k); x.rotate((v.rot * Math.PI) / 2); x.scale(sc * k, sc * k);
      x.drawImage(src.img, -src.w / 2, -src.h / 2);
      onDone(canvasToPic(c, src.name, quality));
    });
  };

  const btn = 'flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink ring-1 ring-ink/10 transition hover:bg-sand-100 active:scale-95';
  /* rendered on <body> so no moving section or the fixed header can sit on top of it */
  return createPortal(
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-kohl-950/80 backdrop-blur-sm sm:items-center sm:p-4" data-lenis-prevent
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="crop-title"
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.45, ease }}
        className="max-h-[100dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-sand-50 p-5 shadow-2xl shadow-black/50 sm:rounded-[28px] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="crop-title" className="font-display text-xl font-semibold text-ink">{copy.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{copy.tip}</p>
            {copy.bn && <p lang="bn" className="mt-1 text-sm text-brick-600">{copy.bn}</p>}
          </div>
          <button type="button" onClick={onCancel} aria-label="Close without changing" className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-mute hover:bg-sand-100"><X size={18} /></button>
        </div>

        <div ref={stage} className="mt-4 flex justify-center">
          <div className="relative overflow-hidden rounded-2xl ring-2 ring-marigold-400" style={{ width: box.w, height: box.h }}>
            <canvas ref={cv} aria-label="Your photo. Drag to move it, pinch or scroll to zoom." role="img"
              className="block h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
            {/* guides */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
              {kind === 'memento' ? (
                <g stroke="#fff" strokeOpacity="0.55" strokeWidth="0.35">
                  <line x1="33.3" y1="0" x2="33.3" y2="125" /><line x1="66.6" y1="0" x2="66.6" y2="125" />
                  <line x1="0" y1="41.6" x2="100" y2="41.6" /><line x1="0" y1="83.3" x2="100" y2="83.3" />
                </g>
              ) : (
                <ellipse cx="50" cy="52" rx="29" ry="38" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.6" strokeDasharray="2 1.6" />
              )}
            </svg>
            <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 rounded-full bg-kohl-950/60 px-2.5 py-1 text-[11px] font-semibold text-white"><Move size={12} /> Drag to move</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" className={btn} onClick={() => zoomTo(v.zoom - 0.2)} aria-label="Zoom out"><ZoomOut size={18} /></button>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={v.zoom} onChange={(e) => zoomTo(Number(e.target.value))}
            aria-label="Zoom" className="h-2 flex-1 cursor-pointer accent-[#e1951a]" />
          <button type="button" className={btn} onClick={() => zoomTo(v.zoom + 0.2)} aria-label="Zoom in"><ZoomIn size={18} /></button>
        </div>
        <div className="mt-3 flex items-center justify-center gap-3">
          <button type="button" className={btn} onClick={() => turn(-1)} aria-label="Turn left"><RotateCcw size={18} /></button>
          <button type="button" onClick={() => setV(clamp({ rot: 0, zoom: 1, x: 0, y: 0 }))} className="rounded-full px-4 py-2 text-sm font-semibold text-ink-soft ring-1 ring-ink/10 hover:bg-sand-100">Start again</button>
          <button type="button" className={btn} onClick={() => turn(1)} aria-label="Turn right"><RotateCw size={18} /></button>
        </div>

        {blurry && (
          <p className="mt-3 rounded-xl bg-marigold-200/60 px-3 py-2 text-xs leading-relaxed text-ink" role="status">
            {kind === 'memento' ? 'This is zoomed in a lot, so the print may look blurry. Zoom out a little, or choose a bigger, sharper photo.' : 'Zoomed in a lot. The photo may look blurry. Zoom out a little if you can.'}
          </p>
        )}

        <div className="sticky bottom-0 -mx-5 mt-4 grid grid-cols-2 gap-3 bg-sand-50/95 px-5 pb-[max(4px,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:mt-5 sm:bg-transparent sm:p-0">
          <button type="button" onClick={onCancel} className="rounded-full py-3 font-semibold text-ink ring-1 ring-ink/15 transition hover:bg-sand-100 active:scale-[0.98]">Cancel</button>
          <motion.button type="button" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={done} disabled={saving}
            className="flex items-center justify-center gap-2 rounded-full bg-marigold-400 py-3 font-semibold text-kohl-900 shadow-lg shadow-marigold-500/30 disabled:opacity-60">
            <Check size={18} strokeWidth={3} /> Use this photo
          </motion.button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
