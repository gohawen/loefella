import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useShop } from '../store.jsx'
import { heroPhoto } from '../photos.js'
import { reduced } from './useDialog.js'

// Plate positions are measured on the reference image (1024 x 572). The art box is its right-hand part (plus a margin on the
// right, so no shadow is ever cut), so the items sit where they do in the reference and scale together with it.
const BOX = { x: 510, y: 0, w: 540, h: 572 }
const ITEMS = [
  { name: 'bread', x: 736.7, y: 25.3, w: 296.0, h: 248.7, alt: 'Sliced white loaf on a wooden board' },
  { name: 'donut', x: 587.3, y: 98.7, w: 157.3, h: 120.0, alt: 'Chocolate donut on a plate' },
  { name: 'cake', x: 852.7, y: 243.3, w: 160.7, h: 132.0, alt: 'Tiramisu slice with a cherry' },
  { name: 'rollA', x: 526.7, y: 205.3, w: 161.3, h: 135.3, alt: 'Marbled roll cake slice' },
  { name: 'rollB', x: 685.3, y: 236.7, w: 166.0, h: 140.7, alt: 'Swirl roll cake slice' },
  { name: 'cookies', x: 843.3, y: 368.7, w: 125.3, h: 123.3, alt: 'Nastar cookies' },
  { name: 'croissant', x: 536.0, y: 342.7, w: 174.0, h: 142.7, alt: 'Croissant' },
  { name: 'pudding', x: 673.3, y: 384.7, w: 174.0, h: 157.3, alt: 'Caramel pudding on a plate' },
]
const pct = (v, of) => `${(v / of) * 100}%`

export default function Hero() {
  const { shop } = useShop()
  const root = useRef(null)

  // Entrance: the words rise in while each plate pops up in turn. About a second end to end.
  useGSAP(
    () => {
      const plates = gsap.utils.toArray('.plate')
      if (reduced()) return gsap.set(plates, { opacity: 1 })
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-word, .hero-tag', { opacity: 0, y: 22, duration: 0.6, stagger: 0.1 }, 0)
      tl.fromTo(plates, { opacity: 0, y: 26, scale: 0.88 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.07, clearProps: 'transform' }, 0.1)
    },
    { scope: root }
  )

  return (
    <section className="hero" ref={root} aria-label="Welcome">
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1 className="hero-word">{shop.name}</h1>
          <p className="hero-tag">&ldquo;{shop.tagline}&rdquo;</p>
        </div>
        <div className="hero-art" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
          {ITEMS.map((it) => (
            <img
              key={it.name}
              className="plate"
              src={heroPhoto(it.name)}
              alt={it.alt}
              decoding="async"
              style={{ left: pct(it.x - BOX.x, BOX.w), top: pct(it.y - BOX.y, BOX.h), width: pct(it.w, BOX.w), height: pct(it.h, BOX.h) }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
