import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import type { Order } from '@shared/types';
import { baht } from '@shared/format';
import type { Client } from '../lib/client';

interface Props {
  client: Client;
  orderId: string;
  onDone: () => void; // ไปหน้าสถานะออเดอร์
  onToast: (msg: string) => void;
}

export default function PayView({ client, orderId, onDone, onToast }: Props) {
  const [order, setOrder] = useState<Order | null>(null);
  const [omiseQr, setOmiseQr] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const o = await client.getOrder(orderId);
        if (cancelled) return;
        if (o.paymentStatus === 'paid') return onDone();
        setOrder(o);
        if (o.paymentMethod === 'omise') {
          const { qrUrl } = await client.payOnline(orderId);
          if (cancelled) return;
          setOmiseQr(qrUrl);
          pollRef.current = setInterval(async () => {
            try {
              const cur = await client.getOrder(orderId);
              if (cur.paymentStatus === 'paid') {
                clearInterval(pollRef.current);
                onToast('ชำระเงินสำเร็จ ✅');
                onDone();
              }
            } catch {
              /* ไม่ต้องทำอะไร ลองใหม่รอบถัดไป */
            }
          }, 3000);
        }
      } catch (e) {
        if (!cancelled) {
          onToast(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
          onDone();
        }
      }
    })();
    return () => {
      cancelled = true;
      clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const [promptpayQr, setPromptpayQr] = useState<string | null>(null);
  useEffect(() => {
    if (order && order.paymentMethod === 'promptpay') {
      client
        .getPromptpayQr(orderId)
        .then((r) => setPromptpayQr(r.dataUrl))
        .catch((e) => setError(e instanceof Error ? e.message : 'สร้าง QR ไม่สำเร็จ'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  const uploadSlip = async () => {
    if (!file) return onToast('กรุณาเลือกรูปสลิป');
    setUploading(true);
    try {
      await client.uploadSlip(orderId, file);
      onToast('ส่งสลิปแล้ว รอร้านตรวจสอบสักครู่');
      onDone();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
      setUploading(false);
    }
  };

  if (!order) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-20 text-espresso-soft">
        <Loader2 className="animate-spin" size={28} aria-hidden="true" />
        {error || 'กำลังสร้าง QR…'}
      </div>
    );
  }

  const qrCard = (src: string | null, alt: string, hint: React.ReactNode) => (
    <div className="ticket mb-4 px-5 pb-5 pt-5 text-center">
      <div className="text-sm text-espresso-soft">คิว {order.queueNo}</div>
      <div className="font-craft text-[34px] font-bold leading-tight text-terra">฿{baht(order.total)}</div>
      <div className="ticket-cut" />
      {src ? (
        <img src={src} alt={alt} className="mx-auto w-[min(72vw,260px)] rounded-2xl border border-crumb bg-white p-3" />
      ) : (
        <div className="mx-auto grid aspect-square w-[min(72vw,260px)] place-items-center rounded-2xl border border-crumb bg-white text-espresso-soft">
          <span className="flex flex-col items-center gap-2 px-4 text-sm">
            <Loader2 className="animate-spin" size={24} aria-hidden="true" />
            {error || 'กำลังสร้าง QR…'}
          </span>
        </div>
      )}
      <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{hint}</p>
    </div>
  );

  if (order.paymentMethod === 'omise') {
    return (
      <div>
        <h2 className="mb-3 mt-1 text-center font-craft text-[26px] font-bold leading-snug">สแกนเพื่อชำระเงิน</h2>
        {qrCard(
          omiseQr,
          'QR ชำระเงิน',
          <>
            เปิดแอปธนาคาร แล้วสแกน QR (กดค้างที่ภาพเพื่อบันทึกไว้สแกนจากแกลเลอรีได้)
            <br />
            ระบบจะยืนยันให้อัตโนมัติภายในไม่กี่วินาที
          </>,
        )}
        <button onClick={onDone} className="btn-ghost">
          ดูสถานะออเดอร์
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-3 mt-1 text-center font-craft text-[26px] font-bold leading-snug">โอนเงินผ่าน PromptPay</h2>
      {qrCard(
        promptpayQr,
        'PromptPay QR',
        <>
          สแกนด้วยแอปธนาคาร ยอดจะถูกกรอกให้อัตโนมัติ
          <br />
          (กดค้างที่ภาพเพื่อบันทึกไว้สแกนจากแกลเลอรีได้)
        </>,
      )}

      <div className="ticket mb-4 p-4">
        <h3 className="field-label">แนบสลิปหลังโอนเงิน</h3>
        <label className="relative block">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="peer sr-only"
          />
          <span className="flex min-h-[64px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-terra bg-terra-tint px-4 py-3 text-center font-medium text-terra-dark peer-focus-visible:ring-2 peer-focus-visible:ring-terra peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream">
            <ImagePlus size={22} aria-hidden="true" />
            <span className="min-w-0 break-all">{file ? file.name : 'แตะเพื่อเลือกรูปสลิป'}</span>
          </span>
        </label>
        <button disabled={uploading} onClick={uploadSlip} className="btn-primary mt-3">
          <span>{uploading ? 'กำลังส่งสลิป…' : 'ส่งสลิป'}</span>
        </button>
      </div>

      <button onClick={onDone} className="btn-ghost">
        ข้ามไปก่อน ดูสถานะออเดอร์
      </button>
    </div>
  );
}
