import { useMemo, useState } from "react"
import { AlertTriangle, Coffee } from "lucide-react"
import { useAuth } from "./hooks/useAuth"
import { useToast } from "./hooks/useToast"
import { makeClient } from "./lib/client"
import {
  cartCount,
  cartTotal,
  lineFromSheet,
  mergeIntoCart,
  type SheetState,
} from "./lib/cart"
import type { CartLine, MenuItem, PaymentMethod } from "@shared/types"
import Header from "./components/Header"
import Toast from "./components/Toast"
import MenuView from "./components/MenuView"
import MenuSkeleton from "./components/MenuSkeleton"
import CartBar from "./components/CartBar"
import ItemSheet from "./components/ItemSheet"
import CartView from "./components/CartView"
import PayView from "./components/PayView"
import OrderStatusView from "./components/OrderStatusView"
import OrdersListView from "./components/OrdersListView"

type View =
  | { name: "menu" }
  | { name: "cart" }
  | { name: "pay"; orderId: string }
  | { name: "order"; orderId: string }
  | { name: "orders" }

export default function App() {
  const auth = useAuth()
  const { message, toast } = useToast()

  if (auth.status === "loading") {
    return (
      <Shell shopName="สั่งกาแฟ" toastMsg={message}>
        <MenuSkeleton />
      </Shell>
    )
  }
  if (auth.status === "error") {
    return (
      <Shell shopName="สั่งกาแฟ" toastMsg={message}>
        <StatusCard
          icon={<AlertTriangle className="text-terra" size={32} />}
          title="โหลดไม่สำเร็จ"
          detail={auth.message}
        >
          <button
            onClick={() => location.reload()}
            className="mt-1 h-12 rounded-full bg-terra px-7 font-semibold text-white"
          >
            ลองใหม่อีกครั้ง
          </button>
        </StatusCard>
      </Shell>
    )
  }
  if (auth.status === "unavailable") {
    return (
      <Shell shopName="สั่งกาแฟ" toastMsg={message}>
        <StatusCard
          icon={<Coffee className="text-espresso-soft" size={32} />}
          title="ระบบยังไม่พร้อมใช้งาน"
          detail="กรุณาติดต่อร้านโดยตรง"
        />
      </Shell>
    )
  }

  return (
    <Ready
      cfg={auth.cfg}
      menu={auth.menu}
      token={auth.token}
      toastMsg={message}
      toast={toast}
    />
  )
}

function StatusCard({
  icon,
  title,
  detail,
  children,
}: {
  icon: React.ReactNode
  title: string
  detail?: string
  children?: React.ReactNode
}) {
  return (
    <div className="view-enter ticket mt-10 flex flex-col items-center gap-3 p-8 text-center">
      {icon}
      <h2 className="font-craft text-xl font-bold">{title}</h2>
      {detail && <p className="text-sm text-espresso-soft">{detail}</p>}
      {children}
    </div>
  )
}

function Ready({
  cfg,
  menu,
  token,
  toastMsg,
  toast,
}: {
  cfg: import("@shared/types").ShopConfig
  menu: import("@shared/types").Menu
  token: string
  toastMsg: string | null
  toast: (m: string) => void
}) {
  const client = makeClient(token)
  const [view, setView] = useState<View>({ name: "menu" })
  const currentParams = new URLSearchParams(window.location.search)
  const liffState = currentParams.get("liff.state")
  const stateUrl = liffState ? new URL(liffState, window.location.origin) : null
  const initialProductId =
    currentParams.get("productId") ||
    stateUrl?.searchParams.get("productId") ||
    null
  const initialProduct =
    menu.items.find(
      (item) => item.id === initialProductId && item.available !== false
    ) || null
  const [activeCat, setActiveCat] = useState(
    initialProduct?.category ?? menu.categories[0]?.id ?? ""
  )
  const [cart, setCart] = useState<CartLine[]>([])
  const [sheetItem, setSheetItem] = useState<MenuItem | null>(initialProduct)

  // จำนวนในตะกร้าต่อเมนู (รวมทุกตัวเลือกของเมนูเดียวกัน) ใช้แสดงป้ายเลขบนการ์ดเมนู
  const countsByItem = useMemo(() => {
    const m: Record<string, number> = {}
    for (const l of cart) m[l.itemId] = (m[l.itemId] || 0) + l.qty
    return m
  }, [cart])

  const addLine = (s: SheetState) => {
    setCart((c) => mergeIntoCart(c, lineFromSheet(menu, s)))
  }
  const openItem = (item: MenuItem) => {
    setSheetItem(item)
  }
  const qtyChange = (index: number, delta: number) => {
    setCart((c) => {
      const next = [...c]
      next[index] = { ...next[index], qty: next[index].qty + delta }
      const filtered = next.filter((l) => l.qty > 0)
      if (filtered.length === 0) setView({ name: "menu" })
      return filtered
    })
  }

  const submitOrder = async (args: {
    note: string
    pickup: string
    paymentMethod: PaymentMethod
  }) => {
    const order = await client.createOrder({
      items: cart.map((l) => ({
        itemId: l.itemId,
        temp: l.temp,
        size: l.size,
        sweet: l.sweet,
        addons: l.addons,
        qty: l.qty,
      })),
      ...args,
    })
    setCart([])
    setView(
      order.paymentMethod === "counter"
        ? { name: "order", orderId: order.id }
        : { name: "pay", orderId: order.id }
    )
  }

  return (
    <Shell
      shopName={cfg.shopName}
      toastMsg={toastMsg}
      onShowOrders={() => setView({ name: "orders" })}
    >
      <div key={view.name} className="view-enter">
        {view.name === "menu" && (
          <MenuView
            menu={menu}
            activeCat={activeCat}
            onSetCat={setActiveCat}
            onOpenItem={openItem}
            countsByItem={countsByItem}
          />
        )}
        {view.name === "cart" && (
          <CartView
            cart={cart}
            cfg={cfg}
            onBack={() => setView({ name: "menu" })}
            onQty={qtyChange}
            onSubmit={submitOrder}
          />
        )}
        {view.name === "pay" && (
          <PayView
            client={client}
            orderId={view.orderId}
            onDone={() => setView({ name: "order", orderId: view.orderId })}
            onToast={toast}
          />
        )}
        {view.name === "order" && (
          <OrderStatusView
            client={client}
            orderId={view.orderId}
            onBack={() => setView({ name: "menu" })}
            onPay={(id) => setView({ name: "pay", orderId: id })}
            onToast={toast}
          />
        )}
        {view.name === "orders" && (
          <OrdersListView
            client={client}
            onBack={() => setView({ name: "menu" })}
            onOpenOrder={(id) => setView({ name: "order", orderId: id })}
            onToast={toast}
          />
        )}
      </div>

      {view.name === "menu" && (
        <CartBar
          count={cartCount(cart)}
          total={cartTotal(cart)}
          onOpen={() => setView({ name: "cart" })}
        />
      )}
      {sheetItem && (
        <ItemSheet
          menu={menu}
          item={sheetItem}
          onClose={() => setSheetItem(null)}
          onAdd={(s) => {
            addLine(s)
            setSheetItem(null)
            toast("เพิ่มลงตะกร้าแล้ว")
          }}
        />
      )}
    </Shell>
  )
}

function Shell({
  shopName,
  children,
  toastMsg,
  onShowOrders,
}: {
  shopName: string
  children: React.ReactNode
  toastMsg: string | null
  onShowOrders?: () => void
}) {
  return (
    <>
      <Header shopName={shopName} onShowOrders={onShowOrders || (() => {})} />
      <main className="mx-auto max-w-[560px] px-4 pb-[120px] pt-4">
        {children}
      </main>
      <Toast message={toastMsg} />
    </>
  )
}
