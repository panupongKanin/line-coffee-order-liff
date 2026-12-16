import { useEffect, useState } from 'react';
import liff from '@line/liff';
import { api } from '@shared/api';
import type { ShopConfig, Menu } from '@shared/types';

type AuthState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'unavailable' } // ไม่มี LIFF_ID และไม่ได้เปิด DEV_MODE
  | { status: 'ready'; token: string; cfg: ShopConfig; menu: Menu };

const DEV_NAME_KEY = 'devName';

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cfg, menu] = await Promise.all([api<ShopConfig>('/api/config'), api<Menu>('/api/menu')]);
        document.title = cfg.shopName;

        let token: string;
        if (cfg.liffId) {
          await liff.init({ liffId: cfg.liffId });
          if (!liff.isLoggedIn()) {
            liff.login();
            return; // กำลัง redirect ออกไปหน้า LINE login
          }
          token = liff.getAccessToken() || '';
        } else if (cfg.devMode) {
          let name = localStorage.getItem(DEV_NAME_KEY);
          if (!name) {
            name = window.prompt('โหมดทดลอง: ใส่ชื่อของคุณ', 'ลูกค้าทดลอง') || 'ลูกค้าทดลอง';
            localStorage.setItem(DEV_NAME_KEY, name);
          }
          token = 'dev-' + encodeURIComponent(name);
        } else {
          if (!cancelled) setState({ status: 'unavailable' });
          return;
        }
        if (!cancelled) setState({ status: 'ready', token, cfg, menu });
      } catch (e) {
        if (!cancelled) setState({ status: 'error', message: e instanceof Error ? e.message : 'โหลดไม่สำเร็จ' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
