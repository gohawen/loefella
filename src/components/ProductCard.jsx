import { useState } from 'react'
import { finalPrice, money, pack } from '../data/index.js'
import { itemPhoto } from '../photos.js'
import { useShop } from '../store.jsx'
import ItemModal from './ItemModal.jsx'
import Stepper from './Stepper.jsx'

// One menu tile: photo on a lighter terracotta block, name, price and basket control on the tile colour below.
// Pressing the tile opens the details pop-up; "Add to cart" puts the dish in the basket and turns into a - 1 + stepper.
export default function ProductCard({ item }) {
  const { add, setQty, cart } = useShop()
  const [open, setOpen] = useState(false)
  const qty = cart[item.id] || 0
  const price = finalPrice(item)

  return (
    <article className="tile" data-id={item.id}>
      <button type="button" className="tile-hit" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`${item.name}, ${money(price)}. View details`} />
      {item.discount > 0 && <span className="sale">{item.discount}% off</span>}
      <span className="tile-art">{itemPhoto(item.id) && <img src={itemPhoto(item.id)} alt="" loading="lazy" decoding="async" />}</span>
      <div className="tile-body">
        <h3 className="tile-name">{item.name}</h3>
        <p className="tile-pack">{pack(item)}</p>
        <div className="tile-foot">
          <span className="price">
            <b>{money(price)}</b>
            {item.discount > 0 && <s>{money(item.price)}</s>}
          </span>
          {qty ? (
            <Stepper item={item} qty={qty} setQty={setQty} />
          ) : (
            <button type="button" className="btn btn-sm" onClick={() => add(item.id)} aria-label={`Add ${item.name} to cart`}>
              Add to cart
            </button>
          )}
        </div>
      </div>
      {open && <ItemModal item={item} onClose={() => setOpen(false)} />}
    </article>
  )
}
