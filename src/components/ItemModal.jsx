import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { finalPrice, money } from '../data/index.js'
import { itemPhoto } from '../photos.js'
import { useShop } from '../store.jsx'
import { Close } from './Icons.jsx'
import Stepper from './Stepper.jsx'
import useDialog, { reduced } from './useDialog.js'

// Detail pop-up for one menu item (weights and sizes live here, not on the tiles). It sits on top of any other pop-up.
export default function ItemModal({ item, onClose }) {
  const { add, setQty, cart, categoryLabel } = useShop()
  const { root, box, close } = useDialog(onClose)
  const qty = cart[item.id] || 0
  const price = finalPrice(item)

  // The button that was pressed is swapped for the other control, so hand focus to it (the dialog traps Tab).
  const inCart = useRef(qty > 0)
  useEffect(() => {
    if (inCart.current === qty > 0) return
    inCart.current = qty > 0
    box.current?.querySelector(qty > 0 ? '.bm-step button:last-child' : '.bm-add')?.focus()
  }, [qty, box])

  useGSAP(
    () => {
      if (reduced()) return
      gsap.from('.bm-info > *', { opacity: 0, y: 10, duration: 0.4, stagger: 0.04, delay: 0.12, ease: 'power2.out', clearProps: 'opacity,transform' })
    },
    { scope: root }
  )

  const facts = [
    ['Ingredients', item.ingredients.join(', ')],
    ['Allergens', item.allergens.join(', ') || 'None listed'],
    ['Size', item.size],
    ['Tip', item.tip],
  ]

  return createPortal(
    <div className="scrim-modal" ref={root} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal bm" role="dialog" aria-modal="true" aria-labelledby="bm-title" tabIndex={-1} ref={box}>
        <button type="button" className="icon-btn bm-close" onClick={close} aria-label="Close">
          <Close />
        </button>

        <div className="bm-art">{itemPhoto(item.id) && <img src={itemPhoto(item.id)} alt={item.name} />}</div>

        <div className="bm-info">
          <p className="kicker">{categoryLabel(item.category)}</p>
          <h2 id="bm-title">{item.name}</h2>
          <p className="bm-price">
            <b>{money(price)}</b>
            {item.discount > 0 && (
              <>
                <s>{money(item.price)}</s>
                <span className="sale-inline">{item.discount}% off</span>
              </>
            )}
          </p>
          <p className="bm-desc">{item.blurb}</p>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {qty ? (
            <Stepper item={item} qty={qty} setQty={setQty} className="bm-step" />
          ) : (
            <button type="button" className="btn btn-solid btn-block bm-add" onClick={() => add(item.id)}>
              Add to cart
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
