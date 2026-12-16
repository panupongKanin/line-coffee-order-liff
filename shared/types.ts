// ชนิดข้อมูลตรงกับที่ server.js / store.js / data/menu.json ส่งมาจริง

export interface MenuOption {
  id: string;
  label: string;
  add: number;
}

export interface MenuItem {
  id: string;
  category: string;
  name: string;
  emoji: string;
  price: number;
  customizable: boolean;
  imageUrl?: string;
  description?: string;
  available?: boolean;
  sortOrder?: number;
}

export interface MenuCategory {
  id: string;
  name: string;
}

export interface Menu {
  shopName: string;
  categories: MenuCategory[];
  items: MenuItem[];
  options: {
    temp: MenuOption[];
    size: MenuOption[];
    sweet: MenuOption[];
    addons: MenuOption[];
  };
}

export interface ShopConfig {
  shopName: string;
  liffId: string;
  devMode: boolean;
  payments: { counter: boolean; promptpay: boolean; omise: boolean };
}

export type PaymentMethod = 'counter' | 'promptpay' | 'omise';
export type PaymentStatus = 'unpaid' | 'slip_submitted' | 'paid';
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'done' | 'cancelled';

export interface OrderLine {
  itemId: string;
  name: string;
  qty: number;
  unit: number;
  options: string;
  total: number;
}

export interface Order {
  id: string;
  queueNo: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  userId: string;
  customerName: string;
  items: OrderLine[];
  total: number;
  note: string;
  pickup: string; // 'asap' | 'HH:mm'
  paymentMethod: PaymentMethod;
  omiseChargeId?: string;
  slipFile?: string;
}

// ---- ตะกร้าฝั่งหน้าเว็บ (ยังไม่ส่งเข้าเซิร์ฟเวอร์) ----
export interface CartLine {
  key: string; // ใช้รวมรายการที่ตัวเลือกเหมือนกัน
  itemId: string;
  name: string;
  emoji: string;
  temp: string | null;
  size: string | null;
  sweet: string | null;
  addons: string[];
  qty: number;
  unit: number;
  optionText: string;
}
