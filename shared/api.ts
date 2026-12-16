// ตัวช่วยเรียก API กลาง ใช้ร่วมกันทั้งหน้าลูกค้าและหน้าแอดมิน
// (หน้าแอดมินส่ง x-admin-password เอง ผ่าน extraHeaders แทนการใช้ Bearer token)

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown; // object -> ส่งเป็น JSON, FormData -> ส่งตรง
  headers?: Record<string, string>;
}

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { ...opts.headers };
  let body: BodyInit | undefined;
  if (opts.body instanceof FormData) {
    body = opts.body;
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }
  const res = await fetch(apiUrl(path), { method: opts.method || 'GET', headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || 'เกิดข้อผิดพลาด', res.status);
  return data as T;
}

// สำหรับ endpoint ที่ตอบกลับเป็นไฟล์ไบนารี (เช่น ดูรูปสลิป) ไม่ใช่ JSON
export async function apiRaw(path: string, headers: Record<string, string> = {}): Promise<Response> {
  const res = await fetch(apiUrl(path), { headers });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError((data as { error?: string }).error || 'เกิดข้อผิดพลาด', res.status);
  }
  return res;
}
