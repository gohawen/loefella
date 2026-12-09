import { useEffect, useState } from 'react'

// Tiny hash router: "#/catering" -> "catering", "" -> "home", "#/menu" -> the home page scrolled to The Full Menu. Keeps the site a static, host-anywhere bundle.
const read = () => window.location.hash.replace(/^#\/?/, '').split('?')[0] || 'home'

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onHash = () => {
      setRoute(read())
      if (read() !== 'menu') window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export const href = (route) => (route === 'home' ? '#/' : `#/${route}`)

// Scrolls to the top (home) or to The Full Menu (menu); used on load, on route changes and on repeat clicks.
export function scrollToRoute(route, smooth = true) {
  const behavior = smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto'
  if (route === 'menu') document.getElementById('menu')?.scrollIntoView({ behavior, block: 'start' })
  else window.scrollTo({ top: 0, behavior })
}
