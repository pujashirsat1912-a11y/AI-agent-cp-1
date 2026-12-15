import { useMemo } from 'react'
import { fmt, formatPrice, matchesPriceGroup } from '../data.js'

export default function LocationSection({
  locations,
  priceCounts,
  priceGroups,
  leads,
  tab,
  setTab,
  selLoc,
  setSelLoc,
}) {
  const tabs = [{ key: 'all', label: 'All prices' }, ...priceGroups]
  const tabCounts = useMemo(
    () => tabs.map((item) => item.key === 'all'
      ? priceCounts.all ?? leads.length
      : priceCounts[item.key] ?? leads.filter((lead) => matchesPriceGroup(lead, item.key)).length),
    [priceCounts, leads, priceGroups]
  )
  const hasPriceData = leads.some((lead) =>
    Number.isFinite(lead.budget) || Boolean(lead.priceGroup)
  )

  const { list, total } = useMemo(() => {
    if (tab === 'all') {
      return {
        list: locations,
        total: locations.reduce((sum, location) => sum + location.n, 0),
      }
    }

    const groups = new Map()
    for (const lead of leads) {
      if (!lead.loc || !matchesPriceGroup(lead, tab)) continue
      const current = groups.get(lead.loc) ?? { loc: lead.loc, n: 0, budgetTotal: 0, budgetCount: 0 }
      current.n++
      if (Number.isFinite(lead.budget)) {
        current.budgetTotal += lead.budget
        current.budgetCount++
      }
      groups.set(lead.loc, current)
    }
    const rows = Array.from(groups.values(), (group) => ({
      loc: group.loc,
      n: group.n,
      avg: group.budgetCount ? group.budgetTotal / group.budgetCount : null,
    })).sort((a, b) => b.n - a.n)
    return { list: rows, total: rows.reduce((sum, item) => sum + item.n, 0) }
  }, [leads, locations, tab])

  const max = list.length ? list[0].n : 1
  const tabLabel = tabs.find((item) => item.key === tab)?.label ?? 'selected price range'

  return (
    <section className="card" aria-labelledby="locH">
      <div className="card-head">
        <div>
          <h2 id="locH">Location-wise summary</h2>
          <p>{tab === 'all' ? 'Lead volume and average budget by location' : `Leads by location · ${tabLabel}`}</p>
        </div>
        {hasPriceData && (
          <div className="tabs" role="tablist" aria-label="Budget range">
            {tabs.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                className="tab"
                aria-selected={item.key === tab}
                onClick={() => setTab(item.key)}
              >
                {item.label} <span>{fmt(tabCounts[index])}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="location-summary">
        <div className="location-summary-meta">
          <span><b>{fmt(total)}</b> leads across <b>{fmt(list.length)}</b> locations</span>
          {list[0] && <span>Top location: <b>{list[0].loc}</b></span>}
        </div>
        {list.length ? (
          <div className="location-table-wrap">
            <table className="location-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Lead volume</th>
                  <th>Share</th>
                  <th>Average budget</th>
                </tr>
              </thead>
              <tbody>
                {list.map((location) => (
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
                    <td>{Number.isFinite(location.avg) ? formatPrice(location.avg) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">No leads in this price range.</div>
        )}
      </div>
    </section>
  )
}
