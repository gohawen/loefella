import { useState } from 'react'
import { money } from '../data/index.js'
import { useShop } from '../store.jsx'
import { PaymentModal } from '../components/PaymentModal.jsx'
import { bookCatering } from '../api.js'

const pad = (n) => String(n).padStart(2, '0')
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const longDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const EMPTY = { name: '', phone: '', date: '', address: '' }

export default function Catering() {
  const { deliveryFee, cateringPackages, shop } = useShop()
  const [pkgId, setPkgId] = useState('A')
  const [form, setForm] = useState({ ...EMPTY })
  const [pickup, setPickup] = useState(false)
  const [errors, setErrors] = useState({})
  const [paying, setPaying] = useState(false)

  const pkg = cateringPackages.find((p) => p.id === pkgId) ?? cateringPackages[0]
  const fee = pickup ? 0 : deliveryFee
  const total = pkg.price + fee

  // Catering needs 48 hours' notice.
  const earliest = new Date()
  earliest.setDate(earliest.getDate() + 2)
  const minDate = toISO(earliest)

  const set = (key) => (e) => {
    const value = key === 'phone' ? e.target.value.replace(/[^\d+\s-]/g, '') : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Enter the name for this order.'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 9 || digits.length > 14) e.phone = 'Enter a phone number with 9 to 14 digits.'
    if (!form.date) e.date = 'Choose the date of your event.'
    else if (form.date < minDate) e.date = `We need 48 hours’ notice. The earliest date is ${longDate(minDate)}.`
    if (!pickup && form.address.trim().length < 8) e.address = 'Enter a delivery address, or choose in-store pickup.'
    return e
  }

  const onSubmit = (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const firstBad = ['name', 'phone', 'date', 'address'].find((k) => e[k])
    if (firstBad) {
      document.getElementById(`f-${firstBad}`)?.focus()
      return
    }
    setPaying(true)
  }

  const onClosePayment = (paid) => {
    setPaying(false)
    if (paid) {
      setForm({ ...EMPTY })
      setPickup(false)
      setPkgId('A')
    }
  }

  const field = (key, label, input, hint) => (
    <div className={`field${errors[key] ? ' invalid' : ''}`}>
      <label htmlFor={`f-${key}`}>{label}</label>
      {input}
      {hint && !errors[key] && <span className="hint">{hint}</span>}
      {errors[key] && (
        <span className="err" id={`e-${key}`} role="alert">
          {errors[key]}
        </span>
      )}
    </div>
  )
  const aria = (key) => ({ 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? `e-${key}` : undefined })

  return (
    <div>
      <p className="lede">Pick a package, then tell us when and where. We need 48 hours&rsquo; notice.</p>

      <form className="cat-layout" onSubmit={onSubmit} noValidate>
        <div className="cat-main">
          <fieldset className="pkgs">
            <legend>Choose a package</legend>
            {cateringPackages.map((p) => (
              <label key={p.id} className="pkg">
                <input type="radio" name="package" value={p.id} checked={pkgId === p.id} onChange={() => setPkgId(p.id)} />
                <span className="pkg-body">
                  <span className="pkg-top">
                    <span className="pkg-id">Package {p.id}</span>
                    <b className="pkg-price">{money(p.price)}</b>
                  </span>
                  <span className="pkg-name">{p.name}</span>
                  <span className="muted">
                    {p.pieces} pieces, serves {p.serves}
                  </span>
                  <ul className="pkg-items">
                    {p.items.map((it) => (
                      <li key={it.label}>
                        <b>{it.n}</b> {it.label}
                      </li>
                    ))}
                  </ul>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="form-grid">
            {field('name', 'Your name', <input id="f-name" className="input" autoComplete="name" value={form.name} onChange={set('name')} {...aria('name')} />)}
            {field(
              'phone',
              'Phone number',
              <input id="f-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" value={form.phone} onChange={set('phone')} {...aria('phone')} />,
              "We'll call to confirm the details."
            )}
            {field('date', 'Event date', <input id="f-date" className="input" type="date" min={minDate} value={form.date} onChange={set('date')} {...aria('date')} />)}
          </div>

          <div className="fulfil">
            <label className="check">
              <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} />
              <span>
                I&rsquo;ll pick it up in store <small>(no delivery fee)</small>
              </span>
            </label>
            {field(
              'address',
              'Delivery address',
              <textarea
                id="f-address"
                className="input"
                rows={3}
                autoComplete="street-address"
                disabled={pickup}
                placeholder={pickup ? 'Not needed for in-store pickup' : 'Street, building, floor, area'}
                value={pickup ? '' : form.address}
                onChange={set('address')}
                {...aria('address')}
              />
            )}
          </div>
        </div>

        <aside className="cat-summary" aria-label="Order summary">
          <h2>Your order</h2>
          <p className="sum-pkg">
            <b>Package {pkg.id}</b> · {pkg.name}
          </p>
          <ul className="pkg-items">
            {pkg.items.map((it) => (
              <li key={it.label}>
                <b>{it.n}</b> {it.label}
              </li>
            ))}
          </ul>
          <dl className="pay-sum">
            <div>
              <dt>Package</dt>
              <dd>{money(pkg.price)}</dd>
            </div>
            <div>
              <dt>{pickup ? 'In-store pickup' : 'Delivery'}</dt>
              <dd>{fee === 0 ? 'Free' : money(fee)}</dd>
            </div>
            <div className="pay-total">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          <button type="submit" className="btn btn-solid btn-block">
            Confirm
          </button>
        </aside>
      </form>

      {paying && (
        <PaymentModal
          title="Confirm your booking"
          lines={[
            {
              label: `Package ${pkg.id}: ${pkg.name}`,
              detail: `${pkg.pieces} pieces, serves ${pkg.serves}`,
              amount: pkg.price,
              sub: pkg.items.map((it) => `${it.n} × ${it.label}`),
            },
          ]}
          extras={[{ label: pickup ? 'In-store pickup' : 'Delivery fee', amount: fee }]}
          total={total}
          details={[
            { label: 'Name', value: form.name.trim() },
            { label: 'Phone', value: form.phone.trim() },
            { label: 'Event date', value: longDate(form.date) },
            pickup ? { label: 'Pick up at', value: shop.address } : { label: 'Deliver to', value: form.address.trim() },
          ]}
          successNote="We'll call you within one working day to confirm timings. Keep your order number handy."
          onSubmit={(method) => bookCatering({ packageId: pkg.id, name: form.name, phone: form.phone, date: form.date, pickup, address: form.address, total }, method)}
          onClose={onClosePayment}
        />
      )}
    </div>
  )
}
