import { Minus, Plus } from './Icons.jsx'

// The "- 1 +" control that replaces "Add to cart" once a dish is in the basket (menu tiles and the item pop-up share it).
export default function Stepper({ item, qty, setQty, className = '' }) {
  return (
    <div className={`tile-step ${className}`} role="group" aria-label={`Quantity of ${item.name} in cart`}>
      <button type="button" onClick={() => setQty(item.id, qty - 1)} aria-label={qty === 1 ? `Remove ${item.name} from cart` : `One fewer ${item.name}`}>
        <Minus />
      </button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => setQty(item.id, qty + 1)} disabled={qty >= 50} aria-label={`One more ${item.name}`}>
        <Plus />
      </button>
    </div>
  )
}
