import { useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import type { Menu, MenuOption } from '@shared/types';
import { baht } from '@shared/format';
import { sheetUnit, type SheetState } from '../lib/cart';
import ItemArt from './ItemArt';

interface Props {
  menu: Menu;
  item: SheetState['item'];
  onClose: () => void;
  onAdd: (s: SheetState) => void;
}

export default function ItemSheet({ menu, item, onClose, onAdd }: Props) {
  const [s, setS] = useState<SheetState>({ item, temp: 'hot', size: 'M', sweet: '100', addons: [], qty: 1 });
  const o = menu.options;

  const pick = (key: 'temp' | 'size' | 'sweet', id: string) => setS((p) => ({ ...p, [key]: id }));
  const toggleAddon = (id: string) =>
    setS((p) => ({ ...p, addons: p.addons.includes(id) ? p.addons.filter((a) => a !== id) : [...p.addons, id] }));
  const setQty = (d: number) => setS((p) => ({ ...p, qty: Math.max(1, Math.min(20, p.qty + d)) }));

  const group = (title: string, hint: string, list: MenuOption[], selected: (id: string) => boolean, onPick: (id: string) => void, multi = false) => (
    <fieldset className="mb-5">
      <legend className="field-label w-full">
        {title}
        <span className="font-body text-[13px] font-normal text-espresso-soft">{hint}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {list.map((x) => {
          const on = selected(x.id);
          return (
            <button
              key={x.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(x.id)}
              className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-[15px] transition-colors ${
                on
                  ? multi
                    ? 'border-sage bg-sage-tint font-semibold text-sage'
                    : 'border-terra bg-terra font-semibold text-white'
                  : 'border-crumb bg-cream-card text-espresso'
              }`}
            >
              {multi && on && <Check size={16} strokeWidth={3} aria-hidden="true" />}
              {x.label}
              {x.add ? <span className={on && !multi ? 'text-white/85' : 'text-espresso-soft'}>+{x.add}</span> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div
      className="scrim-enter fixed inset-0 z-20 flex items-end bg-espresso/50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`เลือกตัวเลือก ${item.name}`}
    >
      <div className="sheet-enter mx-auto flex max-h-[90vh] w-full max-w-[560px] flex-col rounded-t-[28px] bg-cream">
        <div className="flex items-center gap-3.5 px-4 pb-3 pt-5">
          <span className="grid h-[68px] w-[68px] flex-none place-items-center overflow-hidden rounded-2xl bg-cream-deep">
            {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <ItemArt itemId={item.id} category={item.category} size={52} />}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-craft text-[22px] font-bold leading-snug">{item.name}</h2>
            <p className="text-sm text-espresso-soft">เริ่มต้น ฿{baht(item.price)}</p>
          </div>
          <button onClick={onClose} aria-label="ปิด" className="stepper-btn flex-none">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-4 pt-2">
          {item.description && <p className="mb-4 text-sm leading-relaxed text-espresso-soft">{item.description}</p>}
          {item.customizable && <>
            {group('อุณหภูมิ', 'เลือก 1 อย่าง', o.temp, (id) => s.temp === id, (id) => pick('temp', id))}
            {group('ขนาด', 'เลือก 1 อย่าง', o.size, (id) => s.size === id, (id) => pick('size', id))}
            {group('ความหวาน', 'เลือก 1 อย่าง', o.sweet, (id) => s.sweet === id, (id) => pick('sweet', id))}
            {group('เพิ่มเติม', 'เลือกได้หลายอย่าง', o.addons, (id) => s.addons.includes(id), toggleAddon, true)}
          </>}
        </div>

        <div className="border-t border-crumb bg-cream px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-craft font-semibold">จำนวน</span>
            <span className="inline-flex items-center gap-4">
              <button onClick={() => setQty(-1)} aria-label="ลดจำนวน" className="stepper-btn">
                <Minus size={18} />
              </button>
              <b className="min-w-[1.5ch] text-center text-lg">{s.qty}</b>
              <button onClick={() => setQty(1)} aria-label="เพิ่มจำนวน" className="stepper-btn">
                <Plus size={18} />
              </button>
            </span>
          </div>
          <button onClick={() => onAdd(s)} className="btn-primary">
            <span>เพิ่มลงตะกร้า</span>
            <span className="font-craft text-lg font-bold">฿{baht(sheetUnit(menu, s) * s.qty)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
