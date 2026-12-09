import { useMemo } from 'react'
import { fmt, formatPrice, matchesPriceGroup } from '../data.js'

const ROWS_SHOWN = 8

function displayDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN')
}

export default function LeadTable({ leads, priceGroups, tab, selLoc, clearLoc }) {
  const rows = useMemo(() => {
    return leads.filter((lead) =>
      (tab === 'all' || matchesPriceGroup(lead, tab)) &&
      (!selLoc || lead.loc === selLoc)
    )
  }, [leads, tab, selLoc])

  const shown = rows.slice(0, ROWS_SHOWN)
  const optionalColumns = [
    ['email', 'Email'],
    ['campaign', 'Campaign'],
    ['bhk', 'BHK'],
    ['configuration', 'Configuration'],
    ['siteVisit', 'Site visit'],
    ['feedback', 'Feedback'],
    ['dateTime', 'Date'],
    ['priceGroup', 'Price group'],
    ['budgetSource', 'Budget source'],
  ].filter(([key]) => leads.some((lead) => lead[key] !== undefined && lead[key] !== ''))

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
              {optionalColumns.map(([, label]) => <th key={label}>{label}</th>)}
              <th>Location</th>
              <th>Budget</th>
            </tr>
          </thead>
          <tbody>
            {shown.length ? (
              shown.map((l, index) => (
                <tr key={l.i ?? index}>
                  <td>{l.name}</td>
                  <td>{l.phone}</td>
                  {optionalColumns.map(([key]) => (
                    <td key={key}>
                      {key === 'dateTime'
                        ? displayDate(l[key])
                        : key === 'priceGroup'
                          ? priceGroups.find((group) => group.key === l[key])?.label ?? l[key]
                          : l[key] || ''}
                    </td>
                  ))}
                  <td>{l.loc}</td>
                  <td>{Number.isFinite(l.budget) ? formatPrice(l.budget) : 'N/A'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={optionalColumns.length + 4}>
                  <div className="empty">No leads match this filter.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="foot">
        Showing {shown.length} of {fmt(rows.length)} leads.
      </div>
    </section>
  )
}
