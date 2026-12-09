import { useEffect, useRef } from 'react'
import { finalPrice, money, pack } from '../data/index.js'
import { useShop } from '../store.jsx'
import { itemPhoto } from '../photos.js'
import { Close, Minus, Plus } from './Icons.jsx'

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { lines, subtotal, savings, setQty } = useShop()
  const closeBtn = useRef(null)
  const closeFn = useRef(onClose)
  closeFn.current = onClose

  // Move focus into the drawer while it's open, close on Escape, then return focus.
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    closeBtn.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closeFn.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      opener?.focus?.()
    }
  }, [open])

  return (
    <>
      <div className={`scrim${open ? ' on' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`drawer${open ? ' open' : ''}`} role="dialog" aria-label="Cart" aria-hidden={!open} inert={!open}>
        <header className="drawer-head">
          <h2>Your cart</h2>
          <button type="button" className="icon-btn" onClick={onClose} ref={closeBtn} aria-label="Close cart">
            <Close />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <ul className="drawer-lines">
            {lines.map(({ bread, qty }) => (
              <li key={bread.id} className="line">
                <span className="line-art">{itemPhoto(bread.id) && <img src={itemPhoto(bread.id)} alt="" />}</span>
                <div className="line-main">
                  <strong>{bread.name}</strong>
                  <span>{pack(bread)}</span>
                  <div className="stepper" role="group" aria-label={`Quantity of ${bread.name}`}>
                    <button type="button" onClick={() => setQty(bread.id, qty - 1)} aria-label={qty === 1 ? `Remove ${bread.name}` : `One fewer ${bread.name}`}>
                      <Minus />
                    </button>
                    <output aria-live="polite">{qty}</output>
                    <button type="button" onClick={() => setQty(bread.id, qty + 1)} aria-label={`One more ${bread.name}`}>
                      <Plus />
                    </button>
                  </div>
                </div>
                <b className="line-total">{money(finalPrice(bread) * qty)}</b>
              </li>
            ))}
          </ul>
        )}

        <footer className="drawer-foot">
          {savings > 0 && <p className="pay-save">You save {money(savings)} today.</p>}
          <div className="sum-row">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          <button type="button" className="btn btn-solid btn-block" disabled={lines.length === 0} onClick={onCheckout}>
            Checkout
          </button>
        </footer>
      </aside>
    </>
  )
}
