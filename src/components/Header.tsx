import { Receipt } from 'lucide-react';

interface Props {
  shopName: string;
  onShowOrders: () => void;
}

function Logo() {
  return (
    <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-terra text-cream-card" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 11h12v3a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-3z" />
        <path d="M17 12h1.500a2.200 2.200 0 0 1 0 4.400H17" />
        <path d="M9 4c0 1.300 1.200 1.300 1.200 2.600M13 4c0 1.300 1.200 1.300 1.200 2.600" />
      </svg>
    </span>
  );
}

export default function Header({ shopName, onShowOrders }: Props) {
  return (
    <header className="sticky top-0 z-[5] border-b border-crumb/80 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[560px] items-center justify-between gap-2 px-4">
        <h1 className="flex min-w-0 items-center gap-2.5 font-craft text-[19px] font-bold leading-none text-espresso">
          <Logo />
          <span className="truncate">{shopName}</span>
        </h1>
        <button onClick={onShowOrders} className="flex h-11 flex-none items-center gap-1.5 rounded-full px-3 text-[15px] font-medium text-terra">
          <Receipt size={18} aria-hidden="true" />
          ออเดอร์ของฉัน
        </button>
      </div>
    </header>
  );
}
