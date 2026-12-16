import { useState } from 'react';
import { Banknote, ChevronLeft, Clock, Minus, Plus, QrCode, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CartLine, ShopConfig, PaymentMethod } from '@shared/types';
import { baht } from '@shared/format';
import { cartTotal } from '../lib/cart';
import ItemArt from './ItemArt';

interface Props {
  cart: CartLine[];
  cfg: ShopConfig;
  onBack: () => void;
  onQty: (index: number, delta: number) => void;
  onSubmit: (args: { note: string; pickup: string; paymentMethod: PaymentMethod }) => Promise<void>;
}

const METHODS: Array<{ id: PaymentMethod; label: string; sub: string; Icon: LucideIcon }> = [
  { id: 'counter', label: 'จ่ายที่ร้านตอนรับของ', sub: 'เงินสดหรือสแกนที่เคาน์เตอร์', Icon: Banknote },
  { id: 'promptpay', label: 'PromptPay QR', sub: 'โอนแล้วแนบสลิป ร้านตรวจให้', Icon: QrCode },
  { id: 'omise', label: 'ชำระออนไลน์', sub: 'ยืนยันอัตโนมัติเมื่อเงินเข้า', Icon: Zap },
];

export default function CartView({ cart, cfg, onBack, onQty, onSubmit }: Props) {
  const available = METHODS.filter((m) => cfg.payments[m.id]);
  const [payMethod, setPayMethod] = useState<PaymentMethod>(available[0]?.id || 'counter');
  const [pickupMode, setPickupMode] = useState<'asap' | 'time'>('asap');
  const [pickupTime, setPickupTime] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    setErr('');
    if (pickupMode === 'time' && !pickupTime) return setErr('กรุณาเลือกเวลารับสินค้า');
    setBusy(true);
    try {
      await onSubmit({ note, pickup: pickupMode === 'time' ? pickupTime : 'asap', paymentMethod: payMethod });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
      setBusy(false);
    }
  };

  const choice = (on: boolean) =>
    `flex min-h-[52px] items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-terra peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream ${
      on ? 'border-terra bg-terra-tint' : 'border-crumb bg-cream-card'
    }`;

  return (
    <div>
      <button onClick={onBack} className="back-link">
        <ChevronLeft size={20} aria-hidden="true" />
        กลับไปเลือกเมนู
      </button>
      <h2 className="mb-3 mt-1 font-craft text-[26px] font-bold leading-snug">ใบสั่งของคุณ</h2>

      <div className="ticket mb-4 p-4">
        {cart.map((l, i) => (
          <div key={l.key} className="mb-4 flex items-center gap-3">
            <span className="grid h-[52px] w-[52px] flex-none place-items-center rounded-xl bg-cream-deep">
              <ItemArt itemId={l.itemId} size={40} />
            </span>
            <div className="min-w-0 flex-1">
              <b className="block leading-snug">{l.name}</b>
              {l.optionText && <div className="text-[13px] leading-snug text-espresso-soft">{l.optionText}</div>}
              <div className="text-[13px] text-espresso-soft">฿{baht(l.unit)} ต่อแก้ว</div>
            </div>
            <span className="inline-flex flex-none items-center gap-2">
              <button onClick={() => onQty(i, -1)} aria-label={`ลดจำนวน ${l.name}`} className="stepper-btn">
                <Minus size={16} />
              </button>
              <b className="min-w-[1.5ch] text-center">{l.qty}</b>
              <button onClick={() => onQty(i, 1)} aria-label={`เพิ่มจำนวน ${l.name}`} className="stepper-btn">
                <Plus size={16} />
              </button>
            </span>
          </div>
        ))}
        <div className="ticket-cut" />
        <div className="flex items-baseline justify-between">
          <span className="font-craft font-semibold">ยอดรวม</span>
          <span className="font-craft text-[26px] font-bold text-terra">฿{baht(cartTotal(cart))}</span>
        </div>
      </div>

      <fieldset className="mb-4">
        <legend className="field-label">
          <Clock size={17} aria-hidden="true" />
          เวลารับสินค้า
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="relative block">
            <input type="radio" name="pk" checked={pickupMode === 'asap'} onChange={() => setPickupMode('asap')} className="peer sr-only" />
            <span className={choice(pickupMode === 'asap')}>รับเร็วที่สุด</span>
          </label>
          <label className="relative block">
            <input type="radio" name="pk" checked={pickupMode === 'time'} onChange={() => setPickupMode('time')} className="peer sr-only" />
            <span className={choice(pickupMode === 'time')}>ระบุเวลา</span>
          </label>
        </div>
        {pickupMode === 'time' && (
          <input
            type="time"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            aria-label="เวลารับสินค้า"
            className="mt-2.5 h-12 w-full rounded-2xl border-2 border-crumb bg-cream-card px-4"
          />
        )}
      </fieldset>

      <div className="mb-4">
        <label htmlFor="note" className="field-label">
          หมายเหตุถึงร้าน
        </label>
        <textarea
          id="note"
          rows={2}
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="เช่น ไม่ใส่หลอด"
          className="w-full rounded-2xl border-2 border-crumb bg-cream-card px-4 py-3 placeholder:text-espresso-soft/70"
        />
      </div>

      <fieldset className="mb-5">
        <legend className="field-label">วิธีชำระเงิน</legend>
        <div className="flex flex-col gap-2.5">
          {available.map(({ id, label, sub, Icon }) => (
            <label key={id} className="relative block">
              <input type="radio" name="pm" checked={payMethod === id} onChange={() => setPayMethod(id)} className="peer sr-only" />
              <span className={choice(payMethod === id)}>
                <span className={`grid h-10 w-10 flex-none place-items-center rounded-full ${payMethod === id ? 'bg-terra text-white' : 'bg-cream-deep text-espresso'}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{label}</span>
                  <span className="block text-[13px] leading-snug text-espresso-soft">{sub}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {err && (
        <p role="alert" className="mb-3 rounded-2xl bg-terra-tint px-4 py-2.5 text-sm font-medium text-terra-dark">
          {err}
        </p>
      )}

      <button disabled={busy} onClick={submit} className="btn-primary">
        <span>{busy ? 'กำลังส่งออเดอร์…' : 'ยืนยันสั่งซื้อ'}</span>
        <span className="font-craft text-lg font-bold">฿{baht(cartTotal(cart))}</span>
      </button>
    </div>
  );
}
