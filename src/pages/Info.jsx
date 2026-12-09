import { useShop } from '../store.jsx'

export function StoreLocation() {
  const { shop } = useShop()
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`
  return (
    <div className="page-grid">
      <section className="panel">
        <h2 className="h3">Address</h2>
        <address>{shop.address}</address>
        <a className="btn btn-solid" href={mapsUrl} target="_blank" rel="noopener noreferrer">
          Open in Maps
        </a>
      </section>
      <section className="panel">
        <h2 className="h3">Opening hours</h2>
        <dl className="hours">
          {shop.hours.map((h) => (
            <div key={h.days}>
              <dt>{h.days}</dt>
              <dd>{h.time}</dd>
            </div>
          ))}
        </dl>
        <p>Everything is baked before we open, so the shelves are full from the first minute.</p>
      </section>
    </div>
  )
}

const FAQ = [
  ['How does pickup work?', 'Place your order online and collect it at the store in about 20 minutes. Show your order number at the counter.'],
  ['How much notice does catering need?', 'Catering orders need 48 hours’ notice. Choose a package, pick a date, and we call you to confirm the details.'],
  ['Can I order for delivery?', 'Catering packages can be delivered for a flat fee, or picked up in store for free. Everyday orders are for pickup.'],
  ['How do I pay?', 'You can pay by QRIS or bank transfer at checkout.'],
  ['What about allergens?', 'Every item lists its allergens on its detail page. Our kitchen also handles nuts, milk, eggs, soy and sesame, so cross-contact is possible.'],
  ['Can I change or cancel an order?', 'Message us on Instagram or call as early as you can. If we have not started baking, we will gladly change it.'],
]

export function Faq() {
  return (
    <div className="faq">
      {FAQ.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  )
}

// Starter texts: have them reviewed against your real policies before launch.
export function Terms() {
  return (
    <div className="legal">
      <h2>Orders</h2>
      <p>An order is confirmed once payment succeeds and you receive an order number. Prices are in rupiah and include the discount shown at checkout.</p>
      <h2>Pickup and delivery</h2>
      <p>Pickup orders are ready in about 20 minutes. Catering needs 48 hours’ notice, and delivery is available for catering packages within our service area.</p>
      <h2>Changes and cancellations</h2>
      <p>Contact us before baking starts and we will change or cancel your order. Once an item is baked for you, we cannot refund it unless it is wrong or damaged.</p>
      <h2>Allergens</h2>
      <p>Allergen information is listed for each item, but our kitchen handles nuts, milk, eggs, soy and sesame. Please tell us about any allergy before you order.</p>
      <h2>Accounts</h2>
      <p>Keep your login details private. You are responsible for orders placed from your account.</p>
    </div>
  )
}

export function Privacy() {
  const { shop } = useShop()
  return (
    <div className="legal">
      <h2>What we collect</h2>
      <p>Your name, email address and phone number, the orders you place, and the delivery address for catering orders.</p>
      <h2>Why we collect it</h2>
      <p>To prepare and deliver your orders, to show your order history and “Buy again” suggestions, and to contact you about an order.</p>
      <h2>Payments</h2>
      <p>Payments are handled by our payment provider. We do not store card details.</p>
      <h2>Sharing</h2>
      <p>We do not sell your information. We share it only with the services we use to run the shop, such as hosting, the database and payments.</p>
      <h2>Your choices</h2>
      <p>Ask us at {shop.email} to see, correct or delete your account and order history.</p>
    </div>
  )
}
