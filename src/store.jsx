import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CATERING_PACKAGES, CATEGORIES, DELIVERY_FEE, INITIAL_CART, MENU_ITEMS, SHOP, categoryLabel as fallbackCategoryLabel, finalPrice } from './data/index.js'
import { fetchCatalog, fetchOrders } from './api.js'

const Ctx = createContext(null)
export const useShop = () => useContext(Ctx)

const CART_STORAGE_KEY = 'loefella_cart_v1'

function loadSavedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return INITIAL_CART
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return INITIAL_CART
    const clean = {}
    for (const [id, qty] of Object.entries(parsed)) {
      const n = Math.floor(Number(qty))
      if (id && Number.isFinite(n) && n >= 1 && n <= 50) clean[id] = n
    }
    return clean
  } catch {
    return INITIAL_CART
  }
}

export function ShopProvider({ children }) {
  const [catalog, setCatalog] = useState({
    shop: SHOP,
    categories: CATEGORIES,
    menuItems: MENU_ITEMS,
    cateringPackages: CATERING_PACKAGES,
    deliveryFee: DELIVERY_FEE,
    source: 'initial',
  })
  const [cart, setCart] = useState(loadSavedCart) // { itemId: quantity }
  const [orders, setOrders] = useState([]) // past orders, newest first
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(0)

  const byId = useMemo(() => Object.fromEntries(catalog.menuItems.map((b) => [b.id, b])), [catalog.menuItems])

  const refreshCatalog = useCallback(() => {
    return fetchCatalog()
      .then((next) => setCatalog(next))
      .catch((err) => {
        console.warn('Could not load live Supabase catalog, keeping local defaults:', err?.message || err)
      })
  }, [])

  const refreshOrders = useCallback(() => {
    return fetchOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
  }, [])

  useEffect(() => {
    refreshCatalog()
    refreshOrders()
  }, [refreshCatalog, refreshOrders])

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [cart])

  const notify = useCallback((text) => {
    setToast({ key: Date.now(), text })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 1800)
  }, [])

  const add = useCallback(
    (id) => {
      const item = byId[id]
      if (!item) return
      setCart((c) => ({ ...c, [id]: Math.min((c[id] || 0) + 1, 50) }))
      notify(`${item.name} added to basket`)
    },
    [byId, notify]
  )

  // "Buy the same again": puts a whole past order back in the basket.
  const addMany = useCallback(
    (items) => {
      setCart((c) => {
        const next = { ...c }
        for (const { id, qty } of items) if (byId[id]) next[id] = Math.min((next[id] || 0) + qty, 50)
        return next
      })
      notify('Order added to basket')
    },
    [byId, notify]
  )

  const setQty = useCallback(
    (id, qty) =>
      setCart((c) => {
        const next = { ...c }
        if (qty <= 0) delete next[id]
        else next[id] = Math.min(qty, 50)
        return next
      }),
    []
  )

  // Called after an order was accepted: empty the basket and reload "Buy again".
  const orderPlaced = useCallback(() => {
    setCart({})
    refreshOrders()
  }, [refreshOrders])

  const getBread = useCallback((id) => byId[id], [byId])
  const categoryLabel = useCallback((id) => fallbackCategoryLabel(id, catalog.categories), [catalog.categories])

  const value = useMemo(() => {
    const lines = Object.entries(cart)
      .filter(([id]) => Boolean(byId[id]))
      .map(([id, qty]) => ({ bread: byId[id], qty }))
    return {
      ...catalog,
      cart,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + finalPrice(l.bread) * l.qty, 0),
      savings: lines.reduce((s, l) => s + (l.bread.price - finalPrice(l.bread)) * l.qty, 0),
      orders,
      toast,
      notify,
      add,
      addMany,
      setQty,
      orderPlaced,
      getBread,
      categoryLabel,
      refreshCatalog,
      refreshOrders,
    }
  }, [catalog, cart, byId, orders, toast, notify, add, addMany, setQty, orderPlaced, getBread, categoryLabel, refreshCatalog, refreshOrders])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
