import { createPortal } from 'react-dom'
import { Close } from './Icons.jsx'
import useDialog from './useDialog.js'

// A pop-up page with a title bar and a scrolling body.
export default function Sheet({ title, blurb, wide, onClose, children }) {
  const { root, box, close } = useDialog(onClose)
  return createPortal(
    <div className="scrim-modal" ref={root} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={`modal sheet${wide ? ' sheet-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1} ref={box}>
        <header className="sheet-head">
          <div>
            <h2 id="sheet-title">{title}</h2>
            {blurb && <p>{blurb}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close">
            <Close />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body
  )
}
