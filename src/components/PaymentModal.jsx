import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { finalPrice, money } from '../data/index.js'
import { useShop } from '../store.jsx'
import { Close } from './Icons.jsx'
import { explain, placeOrder } from '../api.js'

const METHODS = [
  { id: 'pickup', label: 'Pay at pickup', hint: 'Cash or QRIS at the counter' },
  { id: 'transfer', label: 'Bank transfer', hint: 'We send the account details once we confirm your order' },
]

/**
 * One payment pop-up used by both the basket checkout and the catering form.
 *   lines:   [{ label, detail, amount, sub?: string[] }]   what is being bought
 *   extras:  [{ label, amount }]                           fees added to the total (e.g. delivery)
 *   details: [{ label, value }]                            who / where / when
 *   onSubmit(method) async: saves the order in the database and returns { code }; throws if it fails
 *   onClose(placed)  runs when the pop-up closes
 * The content is copied when the pop-up opens, so it stays correct after the basket is cleared.
 */
export function PaymentModal({ title, lines, extras = [], savings = 0, total, details = [], successNote, onSubmit, onClose }) {
  const [snap] = useState(() => ({ lines, extras, savings, total, details }))
  const [method, setMethod] = useState('pickup')
  const [error, setError] = useState('')
  const [stage, setStage] = useState('review') // review → processing → paid
  const [orderId, setOrderId] = useState('')
  const root = useRef(null)
  const box = useRef(null)
  const stageRef = useRef(stage)
  stageRef.current = stage

  // Focus trap, Escape to close, page scroll lock.
  useEffect(() => {
    const opener = document.activeElement
    const el = box.current
    el.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape' && stageRef.current !== 'processing') onClose(stageRef.current === 'paid')
      if (e.key === 'Tab') {
        const focusable = [...el.querySelectorAll('button, input, select, textarea, a[href]')].filter((n) => !n.disabled && n.offsetParent !== null)
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      opener?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Each stage change returns focus to the dialog so keyboard users aren't dropped.
  useEffect(() => {
    box.current?.focus()
  }, [stage])

  useGSAP(
    () => {
      gsap.from('.scrim-modal', { opacity: 0, duration: 0.3 })
      gsap.from('.modal', { opacity: 0, y: 28, scale: 0.97, duration: 0.5, ease: 'power3.out' })
    },
    { scope: root }
  )

  useGSAP(
    () => {
      if (stage !== 'paid') return
      gsap.fromTo('.ok-circle', { strokeDashoffset: 151 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' })
      gsap.fromTo('.ok-check', { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.45, delay: 0.55, ease: 'power2.out' })
      gsap.from('.paid > *:not(.ok)', { opacity: 0, y: 10, duration: 0.5, stagger: 0.07, delay: 0.5, ease: 'power2.out' })
    },
    { scope: root, dependencies: [stage] }
  )

  const pay = async () => {
    setError('')
    setStage('processing')
    try {
      const order = await onSubmit(method)
      setOrderId(order.code)
      setStage('paid')
    } catch (err) {
      setError(explain(err))
      setStage('review')
    }
  }

  const methodLabel = METHODS.find((m) => m.id === method).label

  return createPortal(
    <div
      className="scrim-modal"
      ref={root}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && stage !== 'processing') onClose(stage === 'paid')
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pay-title" tabIndex={-1} ref={box}>
        {stage === 'review' && (
          <>
            <header className="modal-head">
              <h2 id="pay-title">{title}</h2>
              <button type="button" className="icon-btn sm" onClick={() => onClose(false)} aria-label="Close">
                <Close />
              </button>
            </header>

            <ul className="pay-lines">
              {snap.lines.map((l) => (
                <li key={l.label}>
                  <div>
                    <strong>{l.label}</strong>
                    <span className="muted">{l.detail}</span>
                    {l.sub && (
                      <ul className="pay-sub">
                        {l.sub.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <b>{money(l.amount)}</b>
                </li>
              ))}
            </ul>

            <dl className="pay-sum">
              {snap.extras.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.amount === 0 ? 'Free' : money(x.amount)}</dd>
                </div>
              ))}
              <div className="pay-total">
                <dt>Total</dt>
                <dd>{money(snap.total)}</dd>
              </div>
            </dl>
            {snap.savings > 0 && <p className="pay-save">You saved {money(snap.savings)} with today&rsquo;s discounts.</p>}

            {snap.details.length > 0 && (
              <dl className="pay-details">
                {snap.details.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <fieldset className="methods">
              <legend>Payment method</legend>
              {METHODS.map((m) => (
                <label key={m.id} className="method">
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className="method-body">
                    <b>{m.label}</b>
                    <small>{m.hint}</small>
                  </span>
                </label>
              ))}
            </fieldset>

            {error && (
              <p className="err" role="alert">
                {error}
              </p>
            )}
            <button type="button" className="btn btn-solid btn-block" onClick={pay}>
              Place order · {money(snap.total)}
            </button>
            <p className="demo-note">You pay after we confirm your order. Nothing is charged on this website.</p>
          </>
        )}

        {stage === 'processing' && (
          <div className="pay-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <h2 id="pay-title">Placing your order</h2>
            <p className="muted">Keep this window open for a moment.</p>
          </div>
        )}

        {stage === 'paid' && (
          <div className="pay-state paid">
            <svg className="ok" viewBox="0 0 56 56" width="76" height="76" aria-hidden="true" focusable="false">
              <circle className="ok-circle" cx="28" cy="28" r="24" />
              <path className="ok-check" d="M17 29l8 8 14-16" />
            </svg>
            <h2 id="pay-title">Order received</h2>
            <p className="order-no">{orderId}</p>
            <dl className="pay-details">
              <div>
                <dt>Total</dt>
                <dd>
                  {money(snap.total)}, {methodLabel.toLowerCase()}
                </dd>
              </div>
              {snap.details.map((d) => (
                <div key={d.label}>
                  <dt>{d.label}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
            {successNote && <p className="muted">{successNote}</p>}
            <button type="button" className="btn btn-solid btn-block" onClick={() => onClose(true)}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

// Checkout for whatever is in the basket.
export function CartCheckout({ onClose }) {
  const { lines, subtotal, savings, orderPlaced, shop } = useShop()
  const items = lines.map(({ bread, qty }) => ({ id: bread.id, qty }))

  return (
    <PaymentModal
      title="Checkout"
      lines={lines.map(({ bread, qty }) => ({
        label: bread.name,
        detail: `${qty} × ${money(finalPrice(bread))}`,
        amount: finalPrice(bread) * qty,
      }))}
      savings={savings}
      total={subtotal}
      details={[{ label: 'Pick up', value: `${shop.address}, ready in about 20 minutes` }]}
      successNote="We'll have it warm and bagged at the counter. Show this order number when you arrive."
      onSubmit={async (method) => {
        const order = await placeOrder(items, subtotal, method)
        orderPlaced()
        return order
      }}
      onClose={onClose}
    />
  )
}
