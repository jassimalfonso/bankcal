// The quieter half of a page: one list of slim rows that open in place, one at a time.
// Each item: { id, emoji, title, sum, body }. `open`/`setOpen` can be passed to open one from elsewhere.
import { useState } from 'react'

export default function More({ title, items, open, setOpen, end = null }) {
  const own = useState(null)
  const [on, set] = setOpen ? [open, setOpen] : own
  const list = items.filter(Boolean)
  if (!list.length) return null
  return (
    <section className="block later">
      <div className="block-head"><h2 className="group-title">{title}</h2>{end}</div>
      <div className="more-list">
        {list.map((x) => (
          <div key={x.id} id={`more-${x.id}`} className={`more-item ${on === x.id ? 'open' : ''}`}>
            <button className="more-row" onClick={() => set(on === x.id ? null : x.id)} aria-expanded={on === x.id}>
              <span className="more-e" aria-hidden="true">{x.emoji}</span>
              <span className="more-t"><b>{x.title}</b>{x.sum && <small>{x.sum}</small>}</span>
              <i aria-hidden="true">›</i>
            </button>
            {on === x.id && <div className="more-body">{x.body()}</div>}
          </div>
        ))}
      </div>
    </section>
  )
}
