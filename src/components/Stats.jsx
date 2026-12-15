import { fmt } from '../data.js'

export default function Stats({ summary, leads }) {
  const qualified = leads.filter((lead) => (
    lead.qualified === true ||
    String(lead.status ?? lead.leadStatus ?? lead.lead_status ?? '').trim().toLowerCase() === 'qualified'
  )).length
  const siteVisits = leads.filter((lead) => (
    Boolean(lead.siteVisit ?? lead.site_visit ?? lead.siteVisitStatus ?? lead.site_visit_status)
  )).length

  const items = [
    { label: 'Total leads', value: summary.totalLeads, note: 'Across all sources', color: 'blue' },
    { label: 'Locations', value: summary.locations, note: 'Unique areas', color: 'purple' },
    { label: 'Qualified leads', value: qualified, note: 'Marked as qualified', color: 'green' },
    { label: 'Site visits', value: siteVisits, note: 'Scheduled or recorded', color: 'orange' },
  ]

  return (
    <section className="stats" aria-label="Key performance indicators">
      {items.map((item) => (
        <article className={`stat stat-${item.color}`} key={item.label}>
          <div className="stat-topline">
            <span>{item.label}</span>
            <i aria-hidden="true" />
          </div>
          <strong>{fmt(item.value)}</strong>
          <small>{item.note}</small>
        </article>
      ))}
    </section>
  )
}
