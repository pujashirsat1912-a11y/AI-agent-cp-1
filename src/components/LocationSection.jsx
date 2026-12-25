import { useMemo } from 'react'
import { fmt } from '../data.js'

export default function LocationSection({
  locations,
  selLoc,
  setSelLoc,
}) {
  const total = useMemo(
    () => locations.reduce((sum, location) => sum + location.n, 0),
    [locations]
  )
  const max = locations.length ? locations[0].n : 1
  const locationTabs = [
    { loc: null, label: 'All Leads', count: total },
    ...locations.map((location) => ({
      loc: location.loc,
      label: location.loc,
      count: location.n,
    })),
  ]

  return (
    <section className="card" aria-labelledby="locH">
      <div className="card-head">
        <div>
          <h2 id="locH">Location-wise summary</h2>
          <p>Lead volume from the imported file</p>
        </div>
        {locations.length > 0 && (
          <div className="tabs" role="tablist" aria-label="Filter leads by location">
            {locationTabs.map((item) => (
              <button
                key={item.loc ?? 'all-locations'}
                type="button"
                role="tab"
                className="tab"
                aria-selected={item.loc === selLoc}
                onClick={() => setSelLoc(item.loc)}
              >
                {item.label} <span>{fmt(item.count)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="location-summary">
        <div className="location-summary-meta">
          <span><b>{fmt(total)}</b> leads across <b>{fmt(locations.length)}</b> locations</span>
          {locations[0] && <span>Top location: <b>{locations[0].loc}</b></span>}
        </div>
        {locations.length ? (
          <div className="location-table-wrap">
            <table className="location-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Lead volume</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((location) => (
                  <tr key={location.loc} className={selLoc === location.loc ? 'selected-location' : ''}>
                    <td>
                      <button
                        type="button"
                        className="location-select"
                        aria-pressed={selLoc === location.loc}
                        onClick={() => setSelLoc(selLoc === location.loc ? null : location.loc)}
                      >
                        {location.loc}
                      </button>
                    </td>
                    <td>
                      <div className="location-volume">
                        <b>{fmt(location.n)}</b>
                        <span className="location-volume-track">
                          <i style={{ width: `${Math.max(3, (location.n / max) * 100)}%` }} />
                        </span>
                      </div>
                    </td>
                    <td>{total ? `${((location.n / total) * 100).toFixed(1)}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">No location data is available yet.</div>
        )}
      </div>
    </section>
  )
}
