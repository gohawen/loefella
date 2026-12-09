// << ← 1 2 3 … 9 → >>  First / previous / numbered pages / next / last. Every number is a button.
const ARROWS = {
  first: 'M12 5l-6 7 6 7M19 5l-6 7 6 7',
  prev: 'M19 12H5M11 6l-6 6 6 6',
  next: 'M5 12h14M13 6l6 6-6 6',
  last: 'M5 5l6 7-6 7M12 5l6 7-6 7',
}
const Arrow = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

// Up to 7 slots: first, last and the neighbours of the current page; gaps become an ellipsis.
function slots(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const out = new Set([1, pages, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((n) => out.add(n))
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => out.add(n))
  const list = [...out].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  return list.flatMap((n, i) => (i && n - list[i - 1] > 1 ? ['gap' + n, n] : [n]))
}

export default function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null
  const step = (label, d, to, off) => (
    <button type="button" className="pg pg-arrow" aria-label={label} disabled={off} onClick={() => onChange(to)}>
      <Arrow d={d} />
    </button>
  )
  return (
    <nav className="pager" aria-label="Menu pages">
      {step('First page', ARROWS.first, 1, page === 1)}
      {step('Previous page', ARROWS.prev, page - 1, page === 1)}
      <ol className="pg-list">
        {slots(page, pages).map((n) =>
          typeof n === 'string' ? (
            <li key={n} className="pg-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <button type="button" className="pg pg-num" aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>
                {n}
              </button>
            </li>
          )
        )}
      </ol>
      {step('Next page', ARROWS.next, page + 1, page === pages)}
      {step('Last page', ARROWS.last, pages, page === pages)}
    </nav>
  )
}
