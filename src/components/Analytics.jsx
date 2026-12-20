import { fmt } from '../data.js'

const CHART_COLORS = ['#2563eb', '#7c3aed', '#f97316', '#16a34a', '#0891b2', '#64748b']

function BHKDistribution({ totals }) {
  const items = Object.entries(totals.byBhk)
    .map(([label, value], index) => ({ label: label.replace(/_+/g, ' '), value, color: CHART_COLORS[index % CHART_COLORS.length] }))
    .filter((item) => item.value > 0)
  const total = items.reduce((sum, item) => sum + item.value, 0)
  let offset = 0
  const gradient = items.map((item) => {
    const start = offset
    offset += (item.value / total) * 100
    return `${item.color} ${start}% ${offset}%`
  }).join(', ')

  return items.length ? (
    <div className="donut-layout">
      <div className="donut-chart" style={{ background: `conic-gradient(${gradient})` }}>
        <div className="donut-center">
          <strong>{fmt(total)}</strong>
          <span>Leads</span>
        </div>
      </div>
      <ul className="chart-legend">
        {items.map((item) => (
          <li key={item.label}>
            <i style={{ background: item.color }} aria-hidden="true" />
            <span>{item.label}</span>
            <b>{fmt(item.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <div className="chart-empty">Configuration data is not available yet.</div>
  )
}

function BudgetDistribution({ totals, priceGroups }) {
  const items = priceGroups.map((group) => ({
    label: group.label,
    value: totals.byPrice[group.key] ?? 0,
  }))
  const max = Math.max(1, ...items.map((item) => item.value))

  return (
    <div className="budget-chart">
      {items.length ? items.map((item) => (
        <div className="budget-chart-row" key={item.label}>
          <span>{item.label}</span>
          <div className="budget-chart-track">
            <i style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
          <b>{fmt(item.value)}</b>
        </div>
      )) : <div className="chart-empty">Budget data is not available yet.</div>}
    </div>
  )
}

function WhatsappResults({ rows }) {
  return (
    <section className="whatsapp-results-section">
      <div className="whatsapp-results-heading">
        <div>
          <h3>WhatsApp delivery results</h3>
          <p>Live send and read status from the latest workflow response</p>
        </div>
      </div>
      <div className="tbl whatsapp-results-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Send status</th>
              <th>Read status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.id}-${index}`}>
                <td>{row.name || '—'}</td>
                <td>{row.phone || '—'}</td>
                <td>
                  <span className={`whatsapp-result-status ${row.send === 'Sent' ? 'sent' : row.send === 'Not sent' ? 'failed' : 'unknown'}`}>
                    {row.send}
                  </span>
                </td>
                <td>
                  <span className={`whatsapp-result-status ${row.read === 'Read' ? 'read' : row.read === 'Unread' ? 'unread' : 'unknown'}`}>
                    {row.read}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default function Analytics({
  totals,
  priceGroups,
  whatsappDeliveryRows,
  showWhatsappResults,
}) {
  return (
    <section className="analytics-grid" aria-label="Lead analytics">
      <article className="card chart-card budget-analysis-card">
        <div className="card-head">
          <div>
            <h2>Budget analysis</h2>
            <p>Lead count across budget ranges</p>
          </div>
          <span className="chart-kicker">Live data</span>
        </div>
        <BudgetDistribution totals={totals} priceGroups={priceGroups} />
        {showWhatsappResults && <WhatsappResults rows={whatsappDeliveryRows} />}
      </article>

      <div className="analytics-side-column">
        <article className="card chart-card">
          <div className="card-head">
            <div>
              <h2>BHK distribution</h2>
              <p>Lead count by configuration</p>
            </div>
          </div>
          <BHKDistribution totals={totals} />
        </article>
      </div>
    </section>
  )
}
