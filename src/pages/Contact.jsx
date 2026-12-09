import { useShop } from '../store.jsx'
import { getSocials } from '../components/Footer.jsx'

export default function Contact() {
  const { shop } = useShop()
  const socials = getSocials(shop)
  return (
    <div className="page-grid">
      <ul className="channels">
        {socials.map((c) => (
          <li key={c.name}>
            <a className="channel" href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <span className="channel-icon">{c.icon}</span>
              <span>
                <b>{c.name}</b>
                <span className="channel-text">{c.text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <section className="panel" aria-labelledby="visit-title">
        <h2 id="visit-title" className="h3">
          Visit us
        </h2>
        <address>{shop.address}</address>
        <dl className="hours">
          {shop.hours.map((h) => (
            <div key={h.days}>
              <dt>{h.days}</dt>
              <dd>{h.time}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
