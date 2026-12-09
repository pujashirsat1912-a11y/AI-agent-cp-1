import { useMemo } from 'react'
import { TABS, fmt, formatPrice } from '../data.js'

const ROWS_SHOWN = 8

export default function LeadTable({ leads, tab, selLoc, clearLoc, waSent, calls, fileName }) {
  const rows = useMemo(() => {
    const test = TABS.find((t) => t.id === tab).test
    return leads.filter((l) => test(l.budget) && (!selLoc || l.loc === selLoc))
  }, [leads, tab, selLoc])

  const shown = rows.slice(0, ROWS_SHOWN)

  return (
    <section className="card" aria-labelledby="tblH">
      <div className="card-head">
        <div>
          <h2 id="tblH">Lead list</h2>
          <p>Filtered by the price tab and location above</p>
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
              <th>Name</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Budget</th>
              <th>WhatsApp</th>
              <th>AI call</th>
            </tr>
          </thead>
          <tbody>
            {shown.length ? (
              shown.map((l) => (
                <tr key={l.i}>
                  <td>{l.name}</td>
                  <td>{l.phone}</td>
                  <td>{l.loc}</td>
                  <td>{formatPrice(l.budget)}</td>
                  <td>
                    <span className={`tag ${l.i < waSent ? 'ok' : 'wait'}`}>
                      {l.i < waSent ? 'Sent' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <span className={`tag ${l.i < calls ? 'ok' : 'wait'}`}>
                      {l.i < calls ? 'Called' : 'Queued'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6}>
                  <div className="empty">No leads match this filter.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="foot">
        Showing {shown.length} of {fmt(rows.length)} leads from {fileName}.
      </div>
    </section>
  )
}
