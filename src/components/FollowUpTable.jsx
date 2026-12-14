import { fmt } from '../data.js'

function formatValue(value) {
  if (value === undefined || value === null || value === '') return '—'
  return String(value).replace(/_+/g, ' ').trim()
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('en-IN')
}

export default function FollowUpTable({ leads }) {
  return (
    <section className="card" aria-labelledby="followUpH">
      <div className="card-head">
        <div>
          <h2 id="followUpH">Follow-up</h2>
          <p>Lead follow-up details and WhatsApp responses</p>
        </div>
        <span className="follow-up-count">{fmt(leads.length)} leads</span>
      </div>

      <div className="tbl follow-up-table">
        <table>
          <thead>
            <tr>
              <th>Lead</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Follow-up</th>
              <th>Status</th>
              <th>WhatsApp response</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {leads.length ? (
              leads.map((lead, index) => (
                <tr key={lead.i ?? lead.phone ?? index}>
                  <td>{formatValue(lead.name)}</td>
                  <td>{formatValue(lead.phone)}</td>
                  <td>{formatValue(lead.loc)}</td>
                  <td>{formatValue(lead.siteVisit ?? lead.followUp ?? lead.follow_up ?? lead.feedback)}</td>
                  <td><span className="follow-up-status">{formatValue(lead.status)}</span></td>
                  <td className="follow-up-response">{formatValue(lead.whatsappResponse)}</td>
                  <td>{formatDate(lead.dateTime ?? lead.date_time)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>
                  <div className="empty">No leads available for follow-up.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
