import { useMemo } from 'react'
import ProductCard from './ProductCard.jsx'
import { useShop } from '../store.jsx'

// "Buy again": the items this customer orders most, plus one button that puts the whole last order back in the basket.
export default function BuyAgain({ onBasket }) {
  const { orders, addMany, getBread } = useShop()
  const top = useMemo(() => {
    const stats = {}
    for (const order of orders)
      for (const { id, qty } of order.items) {
        if (!getBread(id)) continue
        const s = stats[id] ?? (stats[id] = { id, orders: 0, qty: 0 })
        s.orders += 1
        s.qty += qty
      }
    return Object.values(stats)
      .sort((a, b) => b.orders - a.orders || b.qty - a.qty)
      .slice(0, 4)
  }, [orders])
  const last = orders[0]?.items.filter((i) => getBread(i.id)) ?? []

  if (top.length === 0) return null
  return (
    <section className="section" aria-labelledby="again-title">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="again-title" className="h2">
            Buy again
          </h2>
          <button
            type="button"
            className="btn"
            onClick={() => {
              addMany(last)
              onBasket()
            }}
          >
            Add my last order
          </button>
        </div>
        <div className="grid grid-4">
          {top.map((s) => (
            <ProductCard key={s.id} item={getBread(s.id)} />
          ))}
        </div>
      </div>
    </section>
  )
}
