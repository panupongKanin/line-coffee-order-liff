export const baht = (n: number): string => Number(n).toLocaleString('th-TH');

export const formatTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });

export const pickupLabel = (pickup: string): string => (pickup === 'asap' ? 'เร็วที่สุด' : `${pickup} น.`);

/** เวลาที่ผ่านมาแบบอ่านง่าย เช่น "เมื่อสักครู่" / "5 นาทีที่แล้ว" / "2 ชม.ที่แล้ว" — ใช้บอกว่าออเดอร์ค้างมานานแค่ไหน */
export function relativeTime(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'เมื่อสักครู่';
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} ชม.ที่แล้ว`;
}

export const isToday = (iso: string): boolean => {
  const thNow = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const thThen = new Date(new Date(iso).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  return thNow === thThen;
};
