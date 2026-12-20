import { useEffect, useRef, useState } from 'react'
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

function statusTone(value) {
  const status = String(value ?? '').toLowerCase().replace(/[_-]+/g, ' ')
  if (/(inactive|non active|not sent|failed|cancelled|canceled|lost|rejected|not interested|disqualified)/.test(status)) return 'danger'
  if (/(unread|pending|scheduled|follow|progress|this week)/.test(status)) return 'active'
  if (/(active|qualified|converted|completed|visited|success|sent|read|won)/.test(status)) return 'success'
  return 'neutral'
}

function leadActivity(value) {
  if (typeof value === 'boolean') return value ? 'Active' : 'Inactive'
  const status = String(value ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ')
  if (!status) return 'Unknown'
  return /(inactive|non active|not active|closed|lost|cancelled|canceled|rejected|not interested|disqualified|unqualified|archived|expired)/.test(status)
    ? 'Inactive'
    : 'Active'
}

function FollowUpRows({ leads }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Number</th>
          <th>Location</th>
          <th>Follow-up</th>
          <th>Lead status</th>
          <th>WhatsApp response</th>
          <th>WhatsApp status</th>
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
              <td>
                <span className={`follow-up-status ${statusTone(leadActivity(lead.status ?? lead.leadStatus ?? lead.lead_status))}`}>
                  {leadActivity(lead.status ?? lead.leadStatus ?? lead.lead_status)}
                </span>
              </td>
              <td className="follow-up-response">{formatValue(lead.whatsappResponse)}</td>
              <td>
                {lead.whatsappSendStatus || lead.whatsappReadStatus
                  ? (
                    <div className="follow-up-whatsapp-status">
                      <span className={`follow-up-status ${statusTone(lead.whatsappSendStatus)}`}>
                        {formatValue(lead.whatsappSendStatus)}
                      </span>
                      <span className={`follow-up-status ${statusTone(lead.whatsappReadStatus)}`}>
                        {formatValue(lead.whatsappReadStatus)}
                      </span>
                    </div>
                  )
                  : '—'}
              </td>
              <td>{formatDate(lead.dateTime ?? lead.date_time)}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={8}>
              <div className="empty">No leads available for follow-up.</div>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )
}

export default function FollowUpTable({ leads }) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    closeRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  return (
    <section className="card follow-up-card" aria-labelledby="followUpH">
      <div className="card-head">
        <div>
          <h2 id="followUpH">Follow-up</h2>
          <p>Lead follow-up details and WhatsApp responses</p>
        </div>
        <span className="follow-up-count">{fmt(leads.length)} leads</span>
      </div>
      <div className="follow-up-summary">
        <button
          type="button"
          className="btn primary"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          View follow-up list
        </button>
      </div>

      {open && (
        <div className="veil" onClick={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="dlg follow-up-dialog" role="dialog" aria-modal="true" aria-labelledby="followUpDialogTitle">
            <div className="follow-up-dialog-head">
              <div>
                <h2 id="followUpDialogTitle">Lead follow-ups</h2>
                <p>{fmt(leads.length)} leads · Follow-up activity and WhatsApp responses</p>
              </div>
              <button
                type="button"
                className="btn"
                ref={closeRef}
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="tbl follow-up-table">
              <FollowUpRows leads={leads} />
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
