// A long card shown short: the top part, a soft fade and a "show more" button. Opens in place.
// If the content is not much taller than the cut, it is simply shown whole.
import { useLayoutEffect, useRef, useState } from 'react'

export default function Fold({ height = 230, more = 'Show more', less = 'Show less', spaced = false, children }) {
  const [open, setOpen] = useState(false)
  const [tall, setTall] = useState(true)
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setTall(el.scrollHeight > height + 90)
    check()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null
    ro?.observe(el.firstElementChild ?? el)
    return () => ro?.disconnect()
  }, [height])
  const shut = tall && !open
  return (
    <div className={`fold ${shut ? 'shut' : ''} ${spaced ? 'spaced' : ''}`}>
      <div ref={ref} className="fold-in" style={shut ? { maxHeight: height } : undefined} inert={shut || undefined}>{children}</div>
      {shut && <button className="fold-more" onClick={() => setOpen(true)} aria-expanded="false">{more} <span aria-hidden="true">⌄</span></button>}
      {tall && open && <button className="link-btn fold-less" onClick={() => setOpen(false)} aria-expanded="true">{less}</button>}
    </div>
  )
}
