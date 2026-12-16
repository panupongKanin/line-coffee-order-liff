import { useEffect, useRef, useState } from 'react';
import { BellRing, Check, ChevronLeft, ClipboardCheck, Coffee, RefreshCw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Order } from '@shared/types';
import { baht, pickupLabel, relativeTime } from '@shared/format';
import type { Client } from '../lib/client';

interface Props {
  client: Client;
  orderId: string;
  onBack: () => void;
  onPay: (id: string) => void;
  onToast: (msg: string) => void;
}

const STEPS: Array<{ name: string; Icon: LucideIcon }> = [
  { name: 'รับออเดอร์แล้ว', Icon: ClipboardCheck },
  { name: 'กำลังทำ', Icon: Coffee },
  { name: 'พร้อมรับ', Icon: BellRing },
];
const HEADLINE: Record<string, string> = {
  new: 'ร้านรับออเดอร์ของคุณแล้ว',
  preparing: 'บาริสต้ากำลังทำให้อยู่',
  ready: 'พร้อมรับแล้ว มารับที่เคาน์เตอร์ได้เลย',
  done: 'รับเรียบร้อย ขอบคุณที่แวะมา',
  cancelled: 'ออเดอร์นี้ถูกยกเลิก',
};
const PAY_LABEL: Record<string, [string, string]> = {
  unpaid: ['ยังไม่ชำระ', 'bg-honey-tint text-honey-ink'],
  slip_submitted: ['รอร้านตรวจสลิป', 'bg-honey-tint text-honey-ink'],
  paid: ['ชำระแล้ว', 'bg-sage-tint text-sage'],
};

export default function OrderStatusView({ client, orderId, onBack, onPay, onToast }: Props) {
  const [order, setOrder] = useState<Order | null>(null);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval>>();
  const loadRef = useRef<() => void>(() => {});

  useEffect(() => {
    let cancelled = false;
    const load = async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const o = await client.getOrder(orderId);
        if (!cancelled) {
          setOrder(o);
          setLastFetched(new Date());
        }
      } catch (e) {
        if (!cancelled) {
          onToast(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
          onBack();
        }
      } finally {
        if (!cancelled && manual) setRefreshing(false);
      }
    };
    loadRef.current = () => load(true);
    load();
    pollRef.current = setInterval(() => load(), 5000);
    return () => {
      cancelled = true;
      clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (!order) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-20 text-center text-espresso-soft">
        <RefreshCw className="animate-spin" size={28} aria-hidden="true" />
        กำลังโหลดสถานะออเดอร์…
      </div>
    );
  }

  const idx = ({ new: 0, preparing: 1, ready: 2, done: 2 } as Record<string, number>)[order.status] ?? 0;
  const cancelled = order.status === 'cancelled';
  const finished = order.status === 'done';
  const [payLabel, payCls] =
    order.paymentMethod === 'counter' && order.paymentStatus === 'unpaid' ? (['จ่ายที่ร้านตอนรับ', 'bg-honey-tint text-honey-ink'] as [string, string]) : PAY_LABEL[order.paymentStatus];
  const needPay = order.paymentMethod !== 'counter' && order.paymentStatus === 'unpaid' && !cancelled;

  return (
    <div>
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="back-link">
          <ChevronLeft size={20} aria-hidden="true" />
          กลับหน้าเมนู
        </button>
        <button onClick={() => loadRef.current()} aria-label="รีเฟรชสถานะออเดอร์" className="flex h-11 items-center gap-1.5 px-1 text-sm text-espresso-soft">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
          {lastFetched ? `อัปเดต ${relativeTime(lastFetched.toISOString())}` : ''}
        </button>
      </div>

      <div className="ticket mb-4 px-5 pb-5 pt-6">
        <div className="text-center text-sm font-medium tracking-wide text-espresso-soft">หมายเลขคิวของคุณ</div>
        <div className={`queue-no text-center text-[64px] leading-[1.1] ${cancelled ? 'text-espresso-soft line-through' : 'text-terra'}`}>
          {order.queueNo}
        </div>
        <p className={`mt-1 text-center font-craft text-lg font-semibold leading-snug ${order.status === 'ready' ? 'text-sage' : ''}`} aria-live="polite">
          {HEADLINE[order.status]}
        </p>

        {!cancelled && (
          <ol className="relative mt-6 grid grid-cols-3" aria-label="ความคืบหน้าออเดอร์">
            <span aria-hidden="true" className="absolute left-[16.66%] right-[16.66%] top-[19px] h-[3px] rounded-full bg-crumb" />
            <span
              aria-hidden="true"
              className="absolute left-[16.66%] top-[19px] h-[3px] rounded-full bg-sage transition-all duration-500"
              style={{ width: `${(idx / 2) * 66.66}%` }}
            />
            {STEPS.map(({ name, Icon }, i) => {
              const readyHere = i === 2 && order.status === 'ready'; // ถึงขั้นสุดท้ายแล้ว: ไฮไลต์สีเขียวพร้อมไอคอนกระดิ่ง
              const done = i < idx || finished || readyHere;
              const now = i === idx && !finished && !readyHere;
              return (
                <li key={name} aria-current={now ? 'step' : undefined} className="relative z-10 flex flex-col items-center text-center">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border-2 ${
                      done ? 'border-sage bg-sage text-white' : now ? 'border-terra bg-terra text-white' : 'border-crumb bg-cream-card text-espresso-soft'
                    }`}
                  >
                    {done && !readyHere ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : <Icon size={19} aria-hidden="true" />}
                  </span>
                  <span className={`mt-2 text-[13px] leading-tight ${done || now ? 'font-semibold text-espresso' : 'text-espresso-soft'}`}>{name}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="ticket mb-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-craft font-semibold">รายการ</h3>
          <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-semibold ${payCls}`}>{payLabel}</span>
        </div>
        {order.items.map((l, i) => (
          <div key={i} className="mb-2.5 flex justify-between gap-3">
            <div className="min-w-0">
              {l.name} <span className="text-espresso-soft">x{l.qty}</span>
              {l.options && <div className="text-[13px] leading-snug text-espresso-soft">{l.options}</div>}
            </div>
            <span className="flex-none">฿{baht(l.total)}</span>
          </div>
        ))}
        <div className="ticket-cut" />
        <div className="flex items-baseline justify-between">
          <span className="font-craft font-semibold">ยอดรวม</span>
          <span className="font-craft text-2xl font-bold text-terra">฿{baht(order.total)}</span>
        </div>
        {order.note && <p className="mt-3 rounded-xl bg-cream-deep px-3 py-2 text-sm">หมายเหตุ: {order.note}</p>}
        <p className="mt-2 text-sm text-espresso-soft">เวลารับ: {pickupLabel(order.pickup)}</p>
      </div>

      {needPay && (
        <button onClick={() => onPay(order.id)} className="btn-primary">
          <span>ไปชำระเงิน</span>
          <span className="font-craft text-lg font-bold">฿{baht(order.total)}</span>
        </button>
      )}
    </div>
  );
}
