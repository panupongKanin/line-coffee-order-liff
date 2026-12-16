import { Plus } from 'lucide-react';
import type { Menu, MenuItem } from '@shared/types';
import { baht } from '@shared/format';
import ItemArt from './ItemArt';

interface Props {
  menu: Menu;
  activeCat: string;
  onSetCat: (id: string) => void;
  onOpenItem: (item: MenuItem) => void;
  countsByItem: Record<string, number>;
}

export default function MenuView({ menu, activeCat, onSetCat, onOpenItem, countsByItem }: Props) {
  const items = menu.items.filter((i) => i.category === activeCat && i.available !== false).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <div>
      <section className="mb-4 pt-1">
        <p className="text-sm font-medium tracking-wide text-terra">สั่งล่วงหน้า · รับที่ร้าน</p>
        <h2 className="mt-0.5 font-craft text-[28px] font-bold leading-snug">วันนี้อยากดื่มอะไรดี</h2>
      </section>

      <div
        role="tablist"
        aria-label="หมวดหมู่เมนู"
        className="no-scrollbar sticky top-14 z-[4] -mx-4 mb-4 flex gap-6 overflow-x-auto border-b border-crumb/80 bg-cream/95 px-4 backdrop-blur"
      >
        {menu.categories.map((c) => {
          const on = c.id === activeCat;
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={on}
              onClick={() => onSetCat(c.id)}
              className={`-mb-px h-11 flex-none border-b-[3px] font-craft text-base font-semibold transition-colors ${
                on ? 'border-terra text-espresso' : 'border-transparent text-espresso-soft'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const count = countsByItem[item.id] || 0;
          return (
            <li key={item.id}>
              <button
                onClick={() => onOpenItem(item)}
                aria-label={`${item.name} ฿${baht(item.price)}${count ? ` มีในตะกร้า ${count} ที่` : ''}`}
                className="relative flex w-full items-center gap-3.5 rounded-[20px] border border-crumb bg-cream-card p-3 text-left shadow-lift transition-transform active:scale-[0.985]"
              >
                <span className="relative grid h-[72px] w-[72px] flex-none place-items-center overflow-hidden rounded-2xl bg-cream-deep">
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <ItemArt itemId={item.id} category={item.category} size={56} />}
                  {count > 0 && (
                    <span className="absolute -left-1.5 -top-1.5 grid h-6 min-w-[24px] place-items-center rounded-full bg-espresso px-1.5 text-xs font-bold text-cream-card">
                      {count}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px] font-semibold leading-snug">{item.name}</span>
                  <span className="block text-[13px] text-espresso-soft">{item.customizable ? 'ปรับร้อน/เย็น ความหวานได้' : 'เพิ่มลงตะกร้าได้เลย'}</span>
                  <span className="mt-0.5 block font-craft text-lg font-bold text-terra">฿{baht(item.price)}</span>
                </span>
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-terra text-white" aria-hidden="true">
                  <Plus size={22} strokeWidth={2.4} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
