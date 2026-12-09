import { useShop } from '../store.jsx'
import ProductCard from './ProductCard.jsx'
import Sheet from './Sheet.jsx'

// The pop-up page for one category: every item in it, with price and Add to cart. Pressing an item opens its details on top.
export default function CategoryModal({ category, onClose }) {
  const { menuItems } = useShop()
  const items = menuItems.filter((i) => i.category === category.id)
  return (
    <Sheet wide title={category.label} blurb={category.blurb} onClose={onClose}>
      <div className="grid grid-3">
        {items.map((i) => (
          <ProductCard key={i.id} item={i} />
        ))}
      </div>
    </Sheet>
  )
}
