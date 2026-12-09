import { useEffect, useState } from 'react'
import { href, scrollToRoute } from '../router.js'
import { useShop } from '../store.jsx'
import { Bag, Close, Menu } from './Icons.jsx'

const LINKS = [
  { route: 'home', label: 'Home' },
  { route: 'menu', label: 'Menu' },
  { route: 'catering', label: 'Catering Packages' },
  { route: 'contact', label: 'Contact' },
]

export default function Header({ route, onBasket }) {
  const { count } = useShop()
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setMenu(false), [route])
  // Clicking the link of the page you are already on does not change the hash, so scroll there by hand.
  const go = (e, r) => {
    setMenu(false)
    if (r === route && (r === 'home' || r === 'menu')) {
      e.preventDefault()
      scrollToRoute(r)
    }
  }

  return (
    <header className={`hdr${solid ? ' is-solid' : ''}`}>
      <div className="wrap hdr-in">
        <nav className="nav" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.route} href={href(l.route)} className="link" onClick={(e) => go(e, l.route)} aria-current={route === l.route ? 'page' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hdr-right">
          <button type="button" className="icon-btn" onClick={onBasket} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <Bag />
            {count > 0 && <span className="count">{count}</span>}
          </button>
          <button type="button" className="icon-btn nav-menu-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? 'Close menu' : 'Open menu'}>
            {menu ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="mobile-nav" id="mobile-nav" aria-label="Menu">
          {LINKS.map((l) => (
            <a key={l.route} href={href(l.route)} onClick={(e) => go(e, l.route)} aria-current={route === l.route ? 'page' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
