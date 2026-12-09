export default function Page({ title, children, wide }) {
  return (
    <main className={`page${wide ? ' page-wide' : ''}`} id="main">
      <div className="wrap">
        <h1 className="h1">{title}</h1>
        {children}
      </div>
    </main>
  )
}
