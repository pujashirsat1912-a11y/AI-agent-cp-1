import { useMemo } from 'react'
import { fmt } from '../data.js'

export default function Stats({ leads, waSent, calls }) {
  const n = leads.length
  const locCount = useMemo(() => new Set(leads.map((l) => l.loc)).size, [leads])

  const interested = Math.floor(calls * 0.35)
  const visits = Math.floor(interested * 0.43)
  const converted = Math.floor(visits * 0.74)
  const pct = (v) => (n ? `${Math.round((v / n) * 100)}% of leads` : '')

  const items = [
    { label: 'Total Leads', value: n, note: `in ${fmt(locCount)} locations`, color: '--c-blue' },
    { label: 'WhatsApp Sent', value: waSent, note: pct(waSent), color: '--c-green' },
    { label: 'AI Calls Done', value: calls, note: pct(calls), color: '--c-violet' },
    { label: 'Interested Leads', value: interested, note: 'from AI calls', color: '--c-orange' },
    { label: 'Site Visits', value: visits, note: 'booked', color: '--c-amber' },
    { label: 'Converted', value: converted, note: 'customers', color: '--c-cyan' },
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
