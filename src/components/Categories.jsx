import { useShop } from '../store.jsx'
import { categoryPhoto } from '../photos.js'

// The 2 x 4 selection grid. The first tile only introduces the menu: it is not a button and does not react to the pointer.
export default function Categories({ onOpen }) {
  const { categories } = useShop()
  return (
    <section className="section" aria-label="Menu categories">
      <div className="wrap">
        <div className="cats">
          <div className="cat cat-intro">
            <h2 className="cat-title">
              All our menu selections
            </h2>
            <p className="cat-copy">Explore our daily-baked goodness.</p>
          </div>
          {categories.map((c) => (
            <button key={c.id} type="button" className="cat cat-btn" onClick={() => onOpen(c.id)} aria-haspopup="dialog">
              <span className="cat-title">{c.label}</span>
              {categoryPhoto(c.id) && <img className="cat-img" src={categoryPhoto(c.id)} alt="" loading="lazy" decoding="async" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
