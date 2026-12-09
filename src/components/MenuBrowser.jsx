import { useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import ProductCard from './ProductCard.jsx'
import Pager from './Pager.jsx'
import { Search } from './Icons.jsx'
import { finalPrice } from '../data/index.js'
import { useShop } from '../store.jsx'
import { reduced } from './useDialog.js'

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'asc', label: 'Price: low to high' },
  { id: 'desc', label: 'Price: high to low' },
]
const PAGE_SIZE = 12
const digitsOnly = (v) => v.replace(/\D/g, '').slice(0, 9)

// "All Menu": the whole menu with search, category filters, sorting and a price range.
export default function MenuBrowser() {
  const { categories, menuItems, categoryLabel } = useShop()
  const [query, setQuery] = useState('')
  const [cats, setCats] = useState(() => new Set())
  const [sort, setSort] = useState('featured')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [page, setPage] = useState(1)
  const rootRef = useRef(null)
  const gridRef = useRef(null)
  const seen = useRef(null)

  const swapped = min !== '' && max !== '' && Number(min) > Number(max)
  const lo = swapped ? Number(max) : min === '' ? 0 : Number(min)
  const hi = swapped ? Number(min) : max === '' ? Infinity : Number(max)

  const list = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const out = menuItems.filter((b) => {
      const haystack = `${b.name} ${categoryLabel(b.category)} ${b.blurb}`.toLowerCase()
      const price = finalPrice(b)
      return words.every((w) => haystack.includes(w)) && (cats.size === 0 || cats.has(b.category)) && price >= lo && price <= hi
    })
    if (sort === 'asc') out.sort((a, b) => finalPrice(a) - finalPrice(b) || a.name.localeCompare(b.name))
    if (sort === 'desc') out.sort((a, b) => finalPrice(b) - finalPrice(a) || a.name.localeCompare(b.name))
    return out
  }, [menuItems, categoryLabel, query, cats, sort, lo, hi])

  // Any change to the filters starts again from page 1; a page past the end (list got shorter) falls back to the last one.
  const filterKey = `${query}|${[...cats].join()}|${sort}|${lo}|${hi}`
  const lastFilter = useRef(filterKey)
  if (lastFilter.current !== filterKey) {
    lastFilter.current = filterKey
    if (page !== 1) setPage(1)
  }
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const shown = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const goTo = (n) => {
    setPage(n)
    // Bring the top of the menu back into view so a new page never starts halfway down the screen.
    requestAnimationFrame(() => {
      const top = rootRef.current?.getBoundingClientRect().top + window.scrollY - 96
      if (top < window.scrollY) window.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' })
    })
  }

  const filtersActive = query.trim() !== '' || cats.size > 0 || sort !== 'featured' || min !== '' || max !== ''
  const reset = () => {
    setQuery('')
    setCats(new Set())
    setSort('featured')
    setMin('')
    setMax('')
  }
  const toggleCat = (id) =>
    setCats((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  // Items that newly appear after a search/filter change ease in; the first render doesn't animate.
  const listKey = shown.map((b) => b.id).join()
  useGSAP(
    () => {
      const ids = new Set(shown.map((b) => b.id))
      if (seen.current && gridRef.current) {
        const fresh = [...gridRef.current.children].filter((el) => !seen.current.has(el.dataset.id))
        if (fresh.length) gsap.from(fresh, { opacity: 0, y: 18, duration: 0.55, stagger: 0.04, ease: 'power2.out', clearProps: 'opacity,transform', overwrite: 'auto' })
      }
      seen.current = ids
    },
    { dependencies: [listKey], scope: gridRef }
  )

  return (
    <div ref={rootRef}>
      <div className="controls">
        <label className="search">
          <span className="sr">Search the menu</span>
          <Search />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the menu" />
        </label>

        <div className="chips" role="group" aria-label="Filter by category">
          <button type="button" className="chip" aria-pressed={cats.size === 0} onClick={() => setCats(new Set())}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={cats.has(c.id)} onClick={() => toggleCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        <div className="price-controls">
          <label className="field-inline">
            <span>Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field-inline">
            <span>Min price</span>
            <input inputMode="numeric" value={min} placeholder="Rp 0" onChange={(e) => setMin(digitsOnly(e.target.value))} />
          </label>
          <label className="field-inline">
            <span>Max price</span>
            <input inputMode="numeric" value={max} placeholder="No limit" onChange={(e) => setMax(digitsOnly(e.target.value))} />
          </label>
          {filtersActive && (
            <button type="button" className="link" onClick={reset}>
              Clear
            </button>
          )}
        </div>
      </div>

      <p className="sr" role="status" aria-live="polite">
        Showing {shown.length} of {list.length} items, page {current} of {pages}.{swapped && ' Your minimum was higher than your maximum, so we swapped them.'}
      </p>

      <div className="grid grid-4" ref={gridRef}>
        {shown.map((b) => (
          <ProductCard key={b.id} item={b} />
        ))}
      </div>

      {list.length === 0 && (
        <div className="empty">
          <p>No items match.</p>
          <button type="button" className="btn" onClick={reset}>
            Show everything
          </button>
        </div>
      )}

      <Pager page={current} pages={pages} onChange={goTo} />
    </div>
  )
}
