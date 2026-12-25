import { useMemo } from 'react'
import { fmt, formatPrice, parseLeadDate } from '../data.js'
import WhatsappStatus from './WhatsappStatus.jsx'

const COLUMN_DEFS = [
  { key: 'name', label: 'Name', always: true },
  { key: 'phone', label: 'Phone', always: true },
  { key: 'email', label: 'Email' },
  { key: 'loc', label: 'Location', always: true },
  { key: 'campaign', label: 'Campaign' },
  { key: 'bhk', label: 'BHK' },
  { key: 'configuration', label: 'Configuration' },
  { key: 'source', label: 'Source' },
  { key: 'status', label: 'Status' },
  { key: 'whatsappSendStatus', label: 'WhatsApp send status' },
  { key: 'whatsappReadStatus', label: 'WhatsApp read status' },
  { key: 'whatsappResponse', label: 'WhatsApp response', always: true },
  { key: 'budget', label: 'Budget' },
  { key: 'priceGroup', label: 'Price group' },
  { key: 'siteVisit', label: 'Site visit' },
  { key: 'feedback', label: 'Feedback' },
  { key: 'dateTime', label: 'Date' },
]

function displayDate(value) {
  if (!value) return ''
  const date = parseLeadDate(value)
  return date ? date.toLocaleString('en-IN') : value
}

function feedbackTone(value) {
  const feedback = String(value).toLowerCase()
  if (/\b(not interested|uninterested|no interest|negative|not required|don't|do not|stop|wrong number|invalid|cancel)\b|^no\b/.test(feedback)) {
    return 'negative'
  }
  if (/\b(interested|positive|yes|good|great|excellent|site visit|schedule|ready)\b/.test(feedback)) {
    return 'positive'
  }
  return 'neutral'
}

function displayValue(lead, key) {
  const value = key === 'budget' ? lead.budget : lead[key]
  if (value === undefined || value === null || value === '') return '—'
  if (key === 'budget') return Number.isFinite(value) ? formatPrice(value) : '—'
  if (key === 'dateTime') return displayDate(value)
  if (key === 'siteVisit') return String(value).replace(/_+/g, ' ').trim()
  return value
}

export default function LeadTable({ leads, selLoc, clearLoc }) {
  const rows = useMemo(() => {
    return leads.filter((lead) =>
      (!selLoc || lead.loc === selLoc)
    ).sort((a, b) => {
      const aDate = parseLeadDate(a.dateTime ?? a.date_time)?.getTime() ?? 0
      const bDate = parseLeadDate(b.dateTime ?? b.date_time)?.getTime() ?? 0
      return bDate - aDate
    })
  }, [leads, selLoc])

  const columns = COLUMN_DEFS.filter(({ key, always }) =>
    always || leads.some((lead) => lead[key] !== undefined && lead[key] !== null && lead[key] !== '')
  )

  return (
    <section className="card" aria-labelledby="tblH">
      <div className="card-head">
        <div>
          <h2 id="tblH">Recent leads</h2>
          <p>Filtered by the date range and location above</p>
        </div>
        <div>
          {selLoc && (
            <button type="button" className="chip" onClick={clearLoc}>
              {selLoc} &times;
            </button>
          )}
        </div>
      </div>

      <div className="tbl">
        <table>
          <thead>
            <tr>
              {columns.map(({ key, label }) => <th key={key}>{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((l, index) => (
                <tr key={l.i ?? index}>
                  {columns.map(({ key }) => (
                    <td className={['name', 'email', 'loc', 'campaign', 'feedback'].includes(key) ? 'cell-wrap' : ''} key={key}>
                      {key === 'whatsappResponse'
                        ? (l.whatsappResponse || '—')
                        : key === 'whatsappSendStatus' || key === 'whatsappReadStatus'
                          ? <WhatsappStatus value={l[key]} kind={key === 'whatsappSendStatus' ? 'send' : 'read'} />
                        : key === 'feedback'
                          ? l.feedback
                            ? <span className={`feedback-badge ${feedbackTone(l.feedback)}`}>{l.feedback}</span>
                            : '—'
                        : displayValue(l, key)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length}>
                  <div className="empty">No leads match this filter.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="foot">
        Showing all {fmt(rows.length)} matching leads.
      </div>
    </section>
  )
}
