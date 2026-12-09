import { useMemo } from 'react'
import { fmt } from '../data.js'

export default function Stats({ leads }) {
  const n = leads.length
  const locCount = useMemo(() => new Set(leads.map((l) => l.loc)).size, [leads])

  const items = [
    { label: 'Total Leads', value: n, note: 'uploaded records', color: '--c-blue' },
    { label: 'Locations', value: locCount, note: 'in uploaded records', color: '--c-cyan' },
  ]

  return (
    <section className="stats" aria-label="Summary">
      {items.map((s) => (
        <div className="stat" key={s.label} style={{ '--c': `var(${s.color})` }}>
          <small>{s.label}</small>
          <strong>{fmt(s.value)}</strong>
          <em>{s.note}</em>
        </div>
      ))}
    </section>
  )
}
