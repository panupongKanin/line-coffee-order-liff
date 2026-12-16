import { ShoppingBag } from 'lucide-react';
import { baht } from '@shared/format';

interface Props {
  count: number;
  total: number;
  onOpen: () => void;
}

export default function CartBar({ count, total, onOpen }: Props) {
  if (!count) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[6] bg-gradient-to-t from-cream via-cream/90 to-transparent px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-8">
      <button
        onClick={onOpen}
        className="pointer-events-auto mx-auto flex h-14 w-full max-w-[528px] items-center justify-between rounded-full bg-espresso pl-2 pr-6 text-cream-card shadow-lift"
      >
        <span className="flex items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-terra">
            <ShoppingBag size={20} aria-hidden="true" />
            <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-honey px-1 text-[11px] font-bold text-espresso">
              {count}
            </span>
          </span>
          <span className="font-semibold">ดูตะกร้า</span>
        </span>
        <span className="font-craft text-lg font-bold">฿{baht(total)}</span>
      </button>
    </div>
  );
}
