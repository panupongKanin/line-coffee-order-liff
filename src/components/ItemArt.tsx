import { useId } from 'react';

// ภาพวาดเครื่องดื่ม/ขนมแบบเส้น สไตล์ป้ายร้านคราฟต์ ใช้แทนอีโมจิในหน้าลูกค้า
// ไม่ต้องใช้ไฟล์รูป จึงโหลดเร็วและสีเข้ากับธีมเสมอ

const INK = '#2A1A10';
const CERAMIC = '#FFFBF4';
const SW = 2.2;

type Kind =
  | { t: 'mug'; liquid: string; ware?: string; foam?: string; extra?: 'whip' | 'marsh' }
  | { t: 'glass'; layers: string[]; ice?: boolean }
  | { t: 'espresso' }
  | { t: 'croissant' }
  | { t: 'brownie' };

const BY_ITEM: Record<string, Kind> = {
  americano: { t: 'mug', liquid: '#3B2415' },
  latte: { t: 'glass', layers: ['#7A4A2B', '#D9B48A', '#F4E7D0'] },
  cappuccino: { t: 'mug', liquid: '#B98353', foam: '#F6EBD8', ware: '#F2CBA5' },
  mocha: { t: 'mug', liquid: '#5A3320', extra: 'whip', ware: '#C5D6BC' },
  espresso: { t: 'espresso' },
  'green-tea': { t: 'glass', layers: ['#8FAE6A', '#C3D9A6', '#F1F5E6'], ice: true },
  cocoa: { t: 'mug', liquid: '#4A2A1C', extra: 'marsh', ware: '#F1BFAA' },
  'thai-tea': { t: 'glass', layers: ['#D96A1F', '#EE9F4B', '#F8DDB2'], ice: true },
  croissant: { t: 'croissant' },
  brownie: { t: 'brownie' },
};

const BY_CATEGORY: Record<string, Kind> = {
  coffee: { t: 'mug', liquid: '#3B2415' },
  'non-coffee': { t: 'glass', layers: ['#C3D9A6', '#E9F0D8', '#F6F8EE'] },
  bakery: { t: 'croissant' },
};

interface Props {
  itemId: string;
  category?: string;
  size?: number;
  className?: string;
}

export default function ItemArt({ itemId, category, size = 56, className }: Props) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  const kind = BY_ITEM[itemId] ?? (category ? BY_CATEGORY[category] : undefined) ?? BY_CATEGORY.coffee;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke={INK}
      strokeWidth={SW}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {kind.t === 'mug' && <Mug kind={kind} />}
      {kind.t === 'glass' && <Glass kind={kind} clipId={`g${raw}`} />}
      {kind.t === 'espresso' && <Espresso />}
      {kind.t === 'croissant' && <Croissant />}
      {kind.t === 'brownie' && <Brownie />}
    </svg>
  );
}

function Steam() {
  return (
    <g strokeWidth={1.8} opacity={0.55}>
      <path d="M24 12c-3 3 3 5 0 8" />
      <path d="M32 9c-3 3 3 5 0 8" />
      <path d="M40 12c-3 3 3 5 0 8" />
    </g>
  );
}

function Mug({ kind }: { kind: Extract<Kind, { t: 'mug' }> }) {
  return (
    <>
      <Steam />
      {/* หู */}
      <path d="M45 28h3.5a5.5 5.5 0 0 1 0 11H44" fill="none" />
      {/* ตัวแก้ว */}
      <path d="M13 24h33v13a14 14 0 0 1-14 14h-5a14 14 0 0 1-14-14z" fill={kind.ware ?? CERAMIC} />
      {/* ผิวเครื่องดื่ม */}
      <ellipse cx="29.5" cy="24" rx="16.5" ry="3.6" fill={kind.liquid} />
      {kind.foam && <ellipse cx="29.5" cy="23.6" rx="13" ry="2.4" fill={kind.foam} stroke="none" />}
      {kind.extra === 'whip' && (
        <g fill="#FFFDF8">
          <path d="M20 22c0-4 4-6 9.5-6S39 18 39 22c0 1.6-4 2.6-9.5 2.6S20 23.600 20 22z" />
          <path d="M25 16c1-3 8-3 9 0" />
        </g>
      )}
      {kind.extra === 'marsh' && (
        <g fill="#FFFDF8">
          <rect x="21" y="18" width="8" height="7" rx="2.5" />
          <rect x="30" y="19" width="8" height="7" rx="2.5" />
        </g>
      )}
      {/* ลายตกแต่งแก้ว */}
      <path d="M19 38c3 2 6 2 9 0s6-2 9 0" strokeWidth={1.6} opacity={0.5} />
    </>
  );
}

function Glass({ kind, clipId }: { kind: Extract<Kind, { t: 'glass' }>; clipId: string }) {
  const n = kind.layers.length;
  const top = 16;
  const bottom = 54;
  const h = (bottom - top) / n;
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <path d="M19 12h26l-3.4 41.2a3 3 0 0 1-3 2.8H25.400a3 3 0 0 1-3-2.800z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} stroke="none">
        <rect x="14" y="10" width="36" height="48" fill={CERAMIC} />
        {kind.layers.map((c, i) => (
          <rect key={i} x="14" y={top + i * h} width="36" height={h + 0.5} fill={c} />
        ))}
        {kind.ice && (
          <g fill="#FFFFFF" opacity={0.55}>
            <rect x="23" y="20" width="9" height="9" rx="2" transform="rotate(-10 27 24)" />
            <rect x="33" y="30" width="9" height="9" rx="2" transform="rotate(12 37 34)" />
          </g>
        )}
      </g>
      <path d="M19 12h26l-3.4 41.2a3 3 0 0 1-3 2.8H25.400a3 3 0 0 1-3-2.800z" />
      {/* หลอด */}
      <path d="M36 4l4 22" stroke="#A8452B" strokeWidth={3} />
    </>
  );
}

function Espresso() {
  return (
    <>
      <g strokeWidth={1.8} opacity={0.55}>
        <path d="M28 14c-3 3 3 5 0 8" />
        <path d="M36 12c-3 3 3 5 0 8" />
      </g>
      <path d="M44 31h2.5a4.500 4.500 0 0 1 0 9H43" fill="none" />
      <path d="M16 28h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z" fill={CERAMIC} />
      <ellipse cx="30" cy="28" rx="14" ry="3" fill="#3B2415" />
      <ellipse cx="30" cy="27.600" rx="9" ry="1.600" fill="#B98353" stroke="none" />
      {/* จานรอง */}
      <path d="M10 52c0-3 9-5 20-5s20 2 20 5-9 4-20 4-20-1-20-4z" fill="#F0E2C8" />
    </>
  );
}

function Croissant() {
  return (
    <>
      <path
        d="M8 40c-1-8 5-17 14-21 3-1.500 6-2 10-2s7 .5 10 2c9 4 15 13 14 21-1 3-4 4-6 2-2-1.500-3-4-3-7-3 1-5 1-8 0-3 2.500-9 2.500-12 0-3 1-5 1-8 0 0 3-1 5.500-3 7-2 2-5 1-6-2z"
        fill="#E2A24B"
      />
      <path d="M22 20c1 5 1 11-1 17M32 17.500c.5 6 .5 12 0 18.500M42 20c-1 5-1 11 1 17" strokeWidth={1.8} />
      <path d="M14 33c1-3 3-6 5.500-8" strokeWidth={1.600} opacity={0.5} />
    </>
  );
}

function Brownie() {
  return (
    <>
      <path d="M10 28l22-10 22 10v18l-22 10-22-10z" fill="#5A3320" />
      <path d="M10 28l22 10 22-10" />
      <path d="M32 38v18" />
      <path d="M10 28l22-10 22 10-22 10z" fill="#7A4A2B" />
      <g fill="#F1DDBA" stroke="none">
        <circle cx="26" cy="27" r="2" />
        <circle cx="36" cy="25" r="2" />
        <circle cx="32" cy="31" r="1.800" />
        <circle cx="42" cy="29" r="1.600" />
      </g>
    </>
  );
}
