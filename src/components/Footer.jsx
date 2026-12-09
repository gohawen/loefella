import { useShop } from '../store.jsx'
import { href } from '../router.js'
import { Facebook, Instagram, Mail, Phone, TikTok } from './Icons.jsx'

const PAGES = [
  { route: 'location', label: 'Store Location' },
  { route: 'terms', label: 'Terms of Use' },
  { route: 'faq', label: 'FAQ' },
  { route: 'privacy', label: 'Privacy Policy' },
]

export function getSocials(shop) {
  return [
    { name: 'Instagram', icon: <Instagram />, text: `@${shop.instagram}`, href: `https://instagram.com/${shop.instagram}`, external: true },
    { name: 'Facebook', icon: <Facebook />, text: shop.facebook, href: `https://facebook.com/${shop.facebook}`, external: true },
    { name: 'TikTok', icon: <TikTok />, text: `@${shop.tiktok}`, href: `https://www.tiktok.com/@${shop.tiktok}`, external: true },
    { name: 'Email', icon: <Mail />, text: shop.email, href: `mailto:${shop.email}`, external: false },
    { name: 'Phone', icon: <Phone />, text: shop.phone, href: `tel:${shop.phone.replace(/\D/g, '')}`, external: false },
  ]
}

export default function Footer() {
  const { shop } = useShop()
  const socials = getSocials(shop)
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div className="ftr-left">
          <p className="ftr-brand">{shop.name}</p>
          <nav aria-label="Footer" className="ftr-links">
            {PAGES.map((p) => (
              <a key={p.route} href={href(p.route)}>
                {p.label}
              </a>
            ))}
          </nav>
        </div>
        <ul className="socials">
          {socials.map((s) => (
            <li key={s.name}>
              <a className="icon-btn" href={s.href} aria-label={`${s.name}: ${s.text}`} title={s.name} {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {s.icon}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
