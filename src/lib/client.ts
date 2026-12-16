import { api, type ApiOptions } from '@shared/api';
import type { Order } from '@shared/types';

// ทุกคำขอของลูกค้าแนบ Bearer token ของ LINE (หรือ dev-xxxx ใน DEV_MODE)
export function makeClient(token: string) {
  const call = <T,>(path: string, opts: ApiOptions = {}) =>
    api<T>(path, { ...opts, headers: { Authorization: 'Bearer ' + token, ...opts.headers } });

  return {
    createOrder: (body: unknown) => call<Order>('/api/orders', { method: 'POST', body }),
    myOrders: () => call<Order[]>('/api/orders'),
    getOrder: (id: string) => call<Order>(`/api/orders/${id}`),
    getPromptpayQr: (id: string) => call<{ dataUrl: string; amount: number }>(`/api/orders/${id}/qr`),
    payOnline: (id: string) => call<{ qrUrl: string; chargeId: string }>(`/api/orders/${id}/pay-online`, { method: 'POST' }),
    uploadSlip: (id: string, file: File) => {
      const fd = new FormData();
      fd.append('slip', file);
      return call<Order>(`/api/orders/${id}/slip`, { method: 'POST', body: fd });
    },
  };
}

export type Client = ReturnType<typeof makeClient>;
