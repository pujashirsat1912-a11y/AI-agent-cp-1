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

    const map = {}
    for (const l of leads) {
      if (!l.loc || !matchesPriceGroup(l, tab)) continue
      const m = (map[l.loc] ||= { n: 0, sum: 0 })
      m.n++
      if (Number.isFinite(l.budget)) m.sum += l.budget
    }
    const rows = Object.keys(map)
      .map((loc) => ({
        loc,
        n: map[loc].n,
        avg: map[loc].n ? map[loc].sum / map[loc].n : null,
      }))
      .sort((a, b) => b.n - a.n)
    return { list: rows, total: rows.reduce((s, x) => s + x.n, 0) }
  }, [leads, locations, tab])

  const max = list.length ? list[0].n : 1
  const tabLabel = tabs.find((item) => item.key === tab)?.label ?? 'selected price range'

  return (
    <section className="card" aria-labelledby="locH">
      <div className="card-head">
        <div>
          <h2 id="locH">Leads by location</h2>
          <p>
            {tab === 'all'
              ? 'Lead count per area, all price ranges'
              : `Lead count per area with budget ${tabLabel}`}
          </p>
        </div>
        {hasPriceData && (
          <div className="tabs" role="tablist" aria-label="Price range">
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

      <div className="card-body">
        <div className="sum">
          <span>Total leads <b>{fmt(total)}</b></span>
          <span>Locations <b>{list.length}</b></span>
          {list[0] && (
            <span>Highest <b>{list[0].loc} ({fmt(list[0].n)})</b></span>
          )}
        </div>

        {list.length ? (
          <div className="locs">
            {list.map((x) => (
              <button
                key={x.loc}
                type="button"
                className="tile"
                aria-pressed={selLoc === x.loc}
                onClick={() => setSelLoc(selLoc === x.loc ? null : x.loc)}
              >
                <span className="nm">{x.loc}</span>
                <span className="ct">{fmt(x.n)}</span>
                <span className="bar">
                  <i style={{ width: `${Math.max(3, Math.round((x.n / max) * 100))}%` }} />
                </span>
                <span className="meta">
                  <span>{total ? ((x.n / total) * 100).toFixed(1) : 0}% of leads</span>
                  {Number.isFinite(x.avg) && <span>Avg {formatPrice(x.avg)}</span>}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty">No leads in this price range.</div>
        )}
      </div>
    </section>
  )
}
