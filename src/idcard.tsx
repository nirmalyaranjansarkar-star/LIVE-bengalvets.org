/* 54th Reunion ID card: types, colours, QR, and the card itself (same look on phone and on paper). */
import { useMemo } from 'react';
import { encode } from 'uqr';
import './idcard.css';

export type PassType = 'DELEGATE' | 'GUEST' | 'SPONSOR' | 'CREW' | 'OCGUEST';
export type Food = 'Food court' | 'Packet' | 'Coupon' | 'All' | 'None';
export const FOODS: Food[] = ['Food court', 'Packet', 'Coupon', 'All', 'None'];

export type Pass = {
  id: string; type: PassType; name: string; line?: string; batch?: string; district?: string;
  food: Food; gate: 'Yes' | 'No'; token?: string; status?: string; photo?: string;
};

export const SITE = 'https://bengalvets.org';
export const passUrl = (token: string) => `${SITE}/pass#${token}`;

/* one look per card type: strong colour + big word, so colour-blind people can read it too */
export const TYPE_LOOK: Record<PassType, { label: string; bn: string; bg: string; ink: string; soft: string; note: string }> = {
  DELEGATE: { label: 'Delegate', bn: 'ডেলিগেট', bg: '#8c3022', ink: '#ffffff', soft: '#f6e3dc', note: 'Veterinarian' },
  GUEST: { label: 'Guest', bn: 'অতিথি', bg: '#efab2c', ink: '#2b2019', soft: '#fdf1d4', note: 'Family / guest' },
  SPONSOR: { label: 'Sponsor', bn: 'স্পনসর', bg: '#1d4ed8', ink: '#ffffff', soft: '#dfe7fb', note: 'Sponsor / stall' },
  CREW: { label: 'Crew', bn: 'ক্রু', bg: '#15803d', ink: '#ffffff', soft: '#dcefe2', note: 'Work crew' },
  OCGUEST: { label: 'Guest', bn: 'অতিথি', bg: '#5b21b6', ink: '#ffffff', soft: '#ede4fb', note: 'Organizing Committee pass' },
};
export const TYPES = Object.keys(TYPE_LOOK) as PassType[];

export const MEALS = { T: 'Water & tiffin', L: 'Lunch', D: 'Dinner' } as const;
export const MEALS_BN = { T: 'জল ও টিফিন', L: 'লাঞ্চ', D: 'ডিনার' } as const;
export type MealKey = keyof typeof MEALS;

export const prettyId = (id: string) => (id && id.length === 8 ? `${id.slice(0, 4)}-${id.slice(4)}` : id);

/** Finds "ID.SIGNATURE" in a scanned text or link. */
export function parseToken(raw: string): { id: string; token: string } | null {
  const m = String(raw || '').match(/([2-9A-HJKMNP-Z]{8})\.([A-Za-z0-9_-]{16})/);
  return m ? { id: m[1], token: `${m[1]}.${m[2]}` } : null;
}

/* ───── QR as crisp SVG (no canvas, prints sharp) ───── */
export function QR({ text, className, label }: { text: string; className?: string; label?: string }) {
  const { size, path } = useMemo(() => {
    const q = encode(text, { ecc: 'M', border: 2 });
    let d = '';
    q.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return { size: q.size, path: d };
  }, [text]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label={label || 'QR code'} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

const LOGOS = ['/logos/wbuafs-sm.webp', '/logos/bvc-sm.webp', '/logos/bckv-sm.webp'];

function FoodSign({ p }: { p: Pass }) {
  if (p.food === 'Coupon' || p.food === 'All') {
    const all = p.food === 'All';
    return (
      <div className="flex h-full flex-col justify-center gap-[1.6cqw] text-center">
        <div className="rounded-[1.4cqw] px-[2cqw] py-[1.4cqw] text-white" style={{ background: all ? '#5b21b6' : '#000' }}>
          <div className="text-[3.6cqw] font-extrabold uppercase leading-none tracking-[0.12em]">{all ? 'All access' : 'Meal by coupon'}</div>
        </div>
        <div className="text-[2.8cqw] leading-tight opacity-80">{all ? <>Breakfast &amp; lunch buffet<br />Dinner packet</> : <>Tiffin · Lunch · Dinner<br />3 paper coupons</>}</div>
        <div className="text-[2.8cqw] font-bold uppercase leading-tight tracking-[0.06em] text-black/80">{all ? 'In & out any time' : 'No food court'}</div>
      </div>
    );
  }
  if (p.food === 'Packet') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="rounded-[1.4cqw] bg-black px-[2cqw] py-[1.4cqw] text-center text-white">
          <div className="text-[3.6cqw] font-extrabold uppercase leading-none tracking-[0.12em]">Packet meal</div>
          <div className="mt-[0.8cqw] text-[2.7cqw] leading-none opacity-80">at the packet counter</div>
        </div>
        <div className="grid grid-cols-3 gap-[1.2cqw] text-center">
          {(['T', 'L', 'D'] as const).map((k) => (
            <div key={k} className="rounded-[1cqw] border-[0.35cqw] border-black/70 py-[1cqw]">
              <div className="mx-auto mb-[0.6cqw] h-[3.2cqw] w-[3.2cqw] rounded-[0.6cqw] border-[0.35cqw] border-black/70" />
              <div className="text-[2.5cqw] font-semibold leading-none">{k === 'T' ? 'Tiffin' : MEALS[k]}</div>
            </div>
          ))}
        </div>
        <div className="text-center text-[2.7cqw] font-bold uppercase leading-tight tracking-[0.06em] text-black/80">
          {p.gate === 'No' ? 'No entry inside' : 'No food court'}
        </div>
      </div>
    );
  }
  if (p.food === 'Food court') {
    return (
      <div className="flex h-full flex-col justify-center gap-[1.5cqw] text-center">
        <svg viewBox="0 0 24 24" className="mx-auto h-[9cqw] w-[9cqw]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
        <div className="text-[3.6cqw] font-extrabold uppercase leading-none tracking-[0.12em]">Food court</div>
        <div className="text-[2.7cqw] leading-tight opacity-75">Breakfast &amp; lunch buffet<br />Dinner packet</div>
      </div>
    );
  }
  return <div className="flex h-full items-center justify-center text-center text-[3cqw] font-bold uppercase">No food</div>;
}

/** The card. Width comes from the parent; everything inside scales with it (cqw units). 54 x 86 mm on paper. */
export function IdCard({ p, photo, className = '' }: { p: Pass; photo?: string; className?: string }) {
  const look = TYPE_LOOK[p.type] || TYPE_LOOK.DELEGATE;
  const pic = photo ?? p.photo;
  const cancelled = p.status && p.status !== 'Active';
  return (
    <div className={`idcard relative overflow-hidden bg-white text-[#1a1410] ${className}`} style={{ containerType: 'inline-size', aspectRatio: '54 / 86' }}>
      <div className="absolute inset-0 flex flex-col">
        {/* top band */}
        <div className="relative shrink-0 px-[5cqw] pb-[15cqw] pt-[4.2cqw]" style={{ background: look.bg, color: look.ink }}>
          <div className="flex items-center gap-[2.4cqw]">
            <div className="flex -space-x-[1.6cqw]">
              {LOGOS.map((l) => (
                <img key={l} src={l} alt="" className="h-[8.6cqw] w-[8.6cqw] rounded-full bg-white object-contain p-[0.4cqw] ring-[0.45cqw] ring-white/80" />
              ))}
            </div>
            <div className="min-w-0 leading-none">
              <div className="font-display text-[5.6cqw] font-semibold leading-none">54th Reunion</div>
              <div className="mt-[1cqw] text-[2.75cqw] font-medium opacity-85">Belgachia · Sun 10 Jan 2027</div>
            </div>
          </div>
          <div className="mt-[3.2cqw] text-center text-[8.4cqw] font-extrabold uppercase leading-none tracking-[0.2em]">{look.label}</div>
        </div>

        {/* photo */}
        <div className="relative -mt-[12cqw] flex justify-center">
          <div className={`h-[46cqw] w-[37cqw] overflow-hidden rounded-[2.6cqw] shadow-[0_1.2cqw_3cqw_rgba(0,0,0,0.25)] ring-[1.1cqw] ring-white ${p.type === 'OCGUEST' ? 'bg-white' : 'bg-[#efe9df]'}`}>
            {p.type === 'OCGUEST' ? <img src="/logos/reunion54.png" alt="54th Reunion" className="h-full w-full object-contain p-[2cqw]" />
              : pic ? <img src={pic} alt={p.name} className="h-full w-full object-cover" />
              : <div className="flex h-full w-full items-center justify-center text-[3cqw] text-black/40">No photo</div>}
          </div>
        </div>

        {/* name + details */}
        <div className="px-[5cqw] pt-[2.6cqw] text-center">
          <div className="line-clamp-2 font-display text-[6.4cqw] font-semibold leading-[1.08]">{p.name}</div>
          {p.line && <div className="mt-[1cqw] line-clamp-2 text-[3.5cqw] font-semibold leading-tight" style={{ color: look.bg === '#efab2c' ? '#8a5a06' : look.bg }}>{p.line}</div>}
          {(p.batch || p.district) && <div className={`mt-[0.6cqw] truncate leading-tight ${p.type === 'SPONSOR' ? 'text-[3.8cqw] font-bold' : 'text-[3.1cqw] text-black/65'}`} style={p.type === 'SPONSOR' ? { color: look.bg } : undefined}>{[p.batch, p.district].filter(Boolean).join(' · ')}</div>}
        </div>

        {/* QR + food rule */}
        <div className="mt-auto grid grid-cols-[38cqw_1fr] items-stretch gap-[3cqw] px-[5cqw] pb-[2.4cqw]">
          <div>
            {p.token ? <QR text={passUrl(p.token)} className="block h-[38cqw] w-[38cqw]" label={`QR code for card ${prettyId(p.id)}`} />
              : <div className="h-[38cqw] w-[38cqw] bg-black/5" />}
            <div className="mt-[0.6cqw] text-center font-mono text-[3.3cqw] font-bold tracking-[0.12em]">{prettyId(p.id)}</div>
          </div>
          <FoodSign p={p} />
        </div>

        {/* bottom strip */}
        <div className="shrink-0 px-[4cqw] py-[1.7cqw] text-center text-[2.6cqw] font-semibold uppercase tracking-[0.14em]" style={{ background: look.bg, color: look.ink }}>
          {p.gate === 'No' ? 'No entry inside' : p.type === 'OCGUEST' ? 'Organizing committee pass' : 'Show this card at the gate'} · bengalvets.org
        </div>
      </div>
      {cancelled && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70">
          <div className="-rotate-12 rounded-[2cqw] border-[1.2cqw] border-red-600 px-[4cqw] py-[2cqw] text-[9cqw] font-extrabold uppercase text-red-600">Cancelled</div>
        </div>
      )}
    </div>
  );
}
