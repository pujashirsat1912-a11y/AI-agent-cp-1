import { useMemo } from 'react'
import { fmt } from '../data.js'

export default function Stats({ summary, totals, priceGroups }) {
  const items = useMemo(() => [
    { label: 'Total Leads', value: summary.totalLeads, note: 'uploaded records', color: '--c-blue' },
    { label: 'Locations', value: summary.locations, note: 'in uploaded records', color: '--c-cyan' },
    ...Object.entries(totals.byBhk).map(([label, value]) => ({
      label,
      value,
      note: 'leads by configuration',
      color: '--c-violet',
    })),
    ...priceGroups.map((group) => ({
      label: group.label,
      value: totals.byPrice[group.key] ?? 0,
      note: 'leads by budget',
      color: '--c-green',
    })),
  ], [summary, totals, priceGroups])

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
