import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
const open = [] // open dialogs, last = top-most. Keys only act on the top-most one.

// Shared pop-up behaviour: fade in/out, focus trap, Escape (top-most only), page scroll lock, focus back to the opener.
export default function useDialog(onClose) {
  const root = useRef(null)
  const box = useRef(null)
  const closing = useRef(false)

  const close = () => {
    if (closing.current) return
    closing.current = true
    gsap.to(root.current, { opacity: 0, duration: reduced() ? 0 : 0.22, ease: 'power1.in', onComplete: onClose })
  }
  const closeRef = useRef(close)
  closeRef.current = close

  useEffect(() => {
    const me = {}
    open.push(me)
    const opener = document.activeElement
    const el = box.current
    const prevOverflow = document.body.style.overflow
    el.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (open[open.length - 1] !== me) return
      if (e.key === 'Escape') return closeRef.current()
      if (e.key !== 'Tab') return
      const items = [...el.querySelectorAll(FOCUSABLE)]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      open.splice(open.indexOf(me), 1)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [])

  useGSAP(
    () => {
      if (reduced()) return
      gsap.from(root.current, { opacity: 0, duration: 0.3 })
      gsap.from(box.current, { opacity: 0, y: 28, scale: 0.97, duration: 0.5, ease: 'power3.out', clearProps: 'transform' })
    },
    { scope: root }
  )

  return { root, box, close }
}
