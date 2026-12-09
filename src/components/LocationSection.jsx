import { useMemo } from 'react'
import { TABS, fmt, formatPrice } from '../data.js'

export default function LocationSection({ leads, tab, setTab, selLoc, setSelLoc }) {
  const tabCounts = useMemo(
    () => TABS.map((t) => leads.filter((l) => t.test(l.budget)).length),
    [leads]
  )

  const { list, total } = useMemo(() => {
    const test = TABS.find((t) => t.id === tab).test
    const map = {}
    for (const l of leads) {
      if (!test(l.budget)) continue
      const m = (map[l.loc] ||= { n: 0, sum: 0 })
      m.n++
      m.sum += l.budget
    }
    const rows = Object.keys(map)
      .map((loc) => ({ loc, n: map[loc].n, avg: map[loc].sum / map[loc].n }))
      .sort((a, b) => b.n - a.n)
    return { list: rows, total: rows.reduce((s, x) => s + x.n, 0) }
  }, [leads, tab])

  const max = list.length ? list[0].n : 1
  const tabLabel = TABS.find((t) => t.id === tab).label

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
        <div className="tabs" role="tablist" aria-label="Price range">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={t.id === tab}
              onClick={() => setTab(t.id)}
            >
              {t.label} <span>{fmt(tabCounts[i])}</span>
            </button>
          ))}
        </div>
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
                  <span>Avg {formatPrice(x.avg)}</span>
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
