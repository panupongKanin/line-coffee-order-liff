import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Receipt } from 'lucide-react';
import type { Order, OrderStatus } from '@shared/types';
import { baht, formatDateTime } from '@shared/format';
import type { Client } from '../lib/client';

interface Props {
  client: Client;
  onBack: () => void;
  onOpenOrder: (id: string) => void;
  onToast: (msg: string) => void;
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'รอร้านรับ',
  preparing: 'กำลังทำ',
  ready: 'พร้อมรับ',
  done: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

const badgeClass = (status: OrderStatus) =>
  status === 'ready'
    ? 'bg-sage-tint text-sage'
    : status === 'cancelled'
      ? 'bg-terra-tint text-terra-dark'
      : status === 'done'
        ? 'bg-cream-deep text-espresso-soft'
        : 'bg-honey-tint text-honey-ink';

export default function OrdersListView({ client, onBack, onOpenOrder, onToast }: Props) {
  const [list, setList] = useState<Order[] | null>(null);

  useEffect(() => {
    client
      .myOrders()
      .then(setList)
      .catch((e) => onToast(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <button onClick={onBack} className="back-link">
        <ChevronLeft size={20} aria-hidden="true" />
        กลับหน้าเมนู
      </button>
      <h2 className="mb-3 mt-1 font-craft text-[26px] font-bold leading-snug">ออเดอร์ของฉัน</h2>

      {list === null ? (
        <div aria-hidden="true" className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-[84px] rounded-[20px]" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="ticket flex flex-col items-center gap-2 px-6 py-10 text-center">
          <Receipt size={30} className="text-espresso-soft" aria-hidden="true" />
          <p className="font-craft text-lg font-semibold">ยังไม่มีออเดอร์</p>
          <p className="text-sm text-espresso-soft">สั่งแก้วแรกได้ที่หน้าเมนูเลย</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((o) => (
            <li key={o.id}>
              <button
                onClick={() => onOpenOrder(o.id)}
                className="flex w-full items-center gap-3.5 rounded-[20px] border border-crumb bg-cream-card p-3.5 text-left shadow-lift transition-transform active:scale-[0.985]"
              >
                <span className="grid h-14 w-[72px] flex-none place-items-center rounded-2xl bg-cream-deep queue-no text-xl text-terra">{o.queueNo}</span>
                <span className="min-w-0 flex-1">
                  <span className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${badgeClass(o.status)}`}>{STATUS_LABEL[o.status]}</span>
                  <span className="mt-1 block text-[13px] text-espresso-soft">{formatDateTime(o.createdAt)}</span>
                </span>
                <span className="flex-none text-right font-craft text-lg font-bold">฿{baht(o.total)}</span>
                <ChevronRight size={18} className="flex-none text-espresso-soft" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
