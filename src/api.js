import { CATERING_PACKAGES, CATEGORIES, DELIVERY_FEE, MENU_ITEMS, MOCK_ORDERS, SHOP } from './data/index.js'
import { ensureSession, isSupabaseConfigured, supabase } from './lib/supabase.js'

// ─────────────────────────────────────────────────────────────────────────────
// Data access layer. Every server read/write goes through this file.
// When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured, all catalog
// reads, "Buy again" order history, checkout orders, and catering bookings run
// against Supabase with RLS + server-verified RPCs. Without env vars, it falls
// back cleanly to local mock data for offline UI previews.
// ─────────────────────────────────────────────────────────────────────────────

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

const MESSAGES = {
  price_changed: 'Our prices were just updated. Please reload the page and check your basket.',
  unavailable_item: 'One of these items is no longer available. Please reload the page.',
  too_soon: 'We need 48 hours’ notice for catering. Please choose a later date.',
  bad_address: 'Enter a delivery address, or choose in-store pickup.',
  bad_phone: 'Enter a phone number with 9 to 14 digits.',
  bad_name: 'Enter the name for this order.',
  bad_items: 'Something is wrong with the basket. Please reload the page.',
  rate_limited: 'You have placed several demo orders in a row. Please wait a few minutes and try again.',
  auth_disabled: 'Checkout is unavailable right now because Anonymous Sign-Ins are disabled in Supabase Auth settings.',
  auth_required: 'Could not start your demo session. Please refresh the page and try again.',
  not_configured: 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
}

const KNOWN_CODES = Object.keys(MESSAGES)

function mapError(err) {
  const raw = String(err?.message || '')
  const matched = KNOWN_CODES.find((code) => raw === code || raw.includes(code))
  if (matched) return new Error(matched)
  return err instanceof Error ? err : new Error(raw || 'unknown_error')
}

export const explain = (err) => MESSAGES[err?.message] ?? 'Something went wrong. Please check your connection and try again.'

let orderSeq = 10500
let cateringSeq = 20500

export async function fetchCatalog() {
  if (!isSupabaseConfigured) {
    return {
      shop: SHOP,
      categories: CATEGORIES,
      menuItems: MENU_ITEMS,
      cateringPackages: CATERING_PACKAGES,
      deliveryFee: DELIVERY_FEE,
      source: 'mock',
    }
  }

  const [shopRes, catRes, itemRes, pkgRes] = await Promise.all([
    supabase
      .from('shop_settings')
      .select('name, tagline, address, instagram, facebook, tiktok, email, phone, hours, delivery_fee')
      .eq('id', 'default')
      .maybeSingle(),
    supabase.from('categories').select('id, label, blurb, sort_order').order('sort_order', { ascending: true }),
    supabase
      .from('menu_items')
      .select('id, category_id, name, price, discount, size, blurb, ingredients, allergens, tip')
      .eq('is_available', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('catering_packages')
      .select('id, name, price, pieces, serves, items')
      .eq('is_available', true)
      .order('sort_order', { ascending: true }),
  ])

  const firstErr = shopRes.error || catRes.error || itemRes.error || pkgRes.error
  if (firstErr) throw mapError(firstErr)

  const shopRow = shopRes.data
  const shop = shopRow
    ? {
        name: shopRow.name,
        tagline: shopRow.tagline,
        address: shopRow.address,
        instagram: shopRow.instagram,
        facebook: shopRow.facebook,
        tiktok: shopRow.tiktok,
        email: shopRow.email,
        phone: shopRow.phone,
        hours: Array.isArray(shopRow.hours) ? shopRow.hours : SHOP.hours,
      }
    : SHOP

  const categories = (catRes.data || []).map((c) => ({
    id: c.id,
    label: c.label,
    blurb: c.blurb,
  }))

  const menuItems = (itemRes.data || []).map((m) => ({
    id: m.id,
    category: m.category_id,
    name: m.name,
    price: m.price,
    discount: m.discount ?? 0,
    size: m.size,
    blurb: m.blurb,
    ingredients: Array.isArray(m.ingredients) ? m.ingredients : [],
    allergens: Array.isArray(m.allergens) ? m.allergens : [],
    tip: m.tip ?? '',
  }))

  const cateringPackages = (pkgRes.data || []).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    pieces: p.pieces,
    serves: p.serves,
    items: Array.isArray(p.items) ? p.items : [],
  }))

  return {
    shop,
    categories: categories.length ? categories : CATEGORIES,
    menuItems: menuItems.length ? menuItems : MENU_ITEMS,
    cateringPackages: cateringPackages.length ? cateringPackages : CATERING_PACKAGES,
    deliveryFee: shopRow?.delivery_fee ?? DELIVERY_FEE,
    source: 'supabase',
  }
}

// Past orders for the current visitor session, newest first: [{ id: 'LF-10500', items: [{ id, qty }] }]
export async function fetchOrders() {
  if (!isSupabaseConfigured) return MOCK_ORDERS

  await ensureSession()

  const { data, error } = await supabase
    .from('orders')
    .select('order_code, created_at, order_items(menu_item_id, qty)')
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) throw mapError(error)

  return (data || []).map((row) => ({
    id: row.order_code,
    items: (row.order_items || []).map((line) => ({
      id: line.menu_item_id,
      qty: line.qty,
    })),
  }))
}

// items: [{ id, qty }], expectedTotal: rupiah shown on screen, method: 'pickup' | 'transfer'.
// Returns { id, code, total }. Server recomputes prices and throws 'price_changed' on mismatch.
export async function placeOrder(items, expectedTotal, method) {
  if (!isSupabaseConfigured) {
    await wait()
    return { id: orderSeq, code: `LF-${orderSeq++}`, total: expectedTotal }
  }

  try {
    await ensureSession()
    const { data, error } = await supabase.rpc('create_order', {
      p_items: items,
      p_expected_total: Math.round(expectedTotal),
      p_method: method,
    })
    if (error) throw mapError(error)
    return { id: data.id, code: data.code, total: data.total }
  } catch (err) {
    throw mapError(err)
  }
}

// details: { packageId, name, phone, date: 'YYYY-MM-DD', pickup: boolean, address, total }, method as above.
// Returns { id, code, total }.
export async function bookCatering({ packageId, name, phone, date, pickup, address, total }, method) {
  if (!isSupabaseConfigured) {
    await wait()
    return { id: cateringSeq, code: `CT-${cateringSeq++}`, total }
  }

  try {
    await ensureSession()
    const { data, error } = await supabase.rpc('create_catering_booking', {
      p_package_id: packageId,
      p_name: name,
      p_phone: phone,
      p_event_date: date,
      p_pickup: Boolean(pickup),
      p_address: pickup ? '' : address,
      p_expected_total: Math.round(total),
      p_method: method,
    })
    if (error) throw mapError(error)
    return { id: data.id, code: data.code, total: data.total }
  } catch (err) {
    throw mapError(err)
  }
}
