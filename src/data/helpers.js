import { CATEGORIES } from './mockData.js'

// Prices are whole rupiah. To switch currency, change this one function.
export const money = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID')

export const categoryLabel = (id, categories = CATEGORIES) => categories.find((c) => c.id === id)?.label ?? id

// Price after discount, rounded to the nearest Rp 100.
export const finalPrice = (b) => (b.discount ? Math.round((b.price * (100 - b.discount)) / 100 / 100) * 100 : b.price)

// Short pack label shown under an item in the cart ("1 jar", "1 pc, about 90 g" becomes "1 pc").
const PACKS = { Jar: '1 jar', Bag: '1 bag', 'Whole roll': '1 whole roll', 'Whole cake': '1 whole cake', 'Whole heart-shaped cake': '1 whole cake' }
export const pack = (b) => {
  const first = b.size.split(',')[0].trim()
  return PACKS[first] ?? first
}
