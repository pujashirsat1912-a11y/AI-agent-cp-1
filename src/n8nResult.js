import { DEFAULT_PRICE_GROUPS } from './data.js'

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function asNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function firstValue(object, keys) {
  for (const key of keys) {
    if (object[key] !== undefined && object[key] !== null && object[key] !== '') {
      return object[key]
    }
  }
  return undefined
}

function unwrapResponse(value) {
  for (let depth = 0; depth < 5; depth++) {
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value)
        continue
      } catch {
        return value
      }
    }
    if (Array.isArray(value)) {
      if (value.length === 1 && isObject(value[0])) {
        const item = value[0]
        const wrapped = item.json ?? item
        if (['leads', 'records', 'rows', 'summary', 'priceCounts', 'priceGroups', 'totals', 'data', 'body', 'result']
          .some((key) => wrapped[key] !== undefined)) {
          value = wrapped
          continue
        }
      }
      break
    }
    if (isObject(value)) {
      const nested = value.json ?? value.data ?? value.body ?? value.result
      if (nested !== undefined) {
        value = nested
        continue
      }
    }
    break
  }
  return value
}

function normalizeLead(row, index) {
  if (isObject(row?.json)) row = row.json
  if (!isObject(row)) {
    throw new Error(`n8n returned an invalid lead at row ${index + 1}.`)
  }
  const loc = firstValue(row, ['loc', 'location', 'locality', 'area', 'campaignName', 'Campaign Name'])
  const budget = asNumber(firstValue(row, ['budget', 'Budget', 'budgetLakh', 'priceLakh', 'price']))
  return {
    ...row,
    i: row.i ?? index,
    name: String(firstValue(row, ['name', 'Name', 'leadName']) ?? ''),
    phone: String(firstValue(row, ['phone', 'Phone', 'Phone No.', 'mobile', 'contact']) ?? ''),
    loc: typeof loc === 'string' && loc.trim() ? loc.trim() : null,
    campaign: firstValue(row, ['campaign', 'campaignName', 'campaign_name', 'Campaign Name']) ?? null,
    siteVisit: firstValue(row, ['siteVisit', 'site_visit']) ?? null,
    dateTime: firstValue(row, ['dateTime', 'date_time']) ?? null,
    budget: budget !== null && budget >= 100000 ? budget / 100000 : budget,
    priceGroup: firstValue(row, ['priceGroup', 'price_group']) ?? null,
  }
}

function countLeads(leads, priceGroups = DEFAULT_PRICE_GROUPS) {
  return leads.reduce((counts, lead) => {
    counts.all++
    if (lead.priceGroup && priceGroups.some((group) => group.key === lead.priceGroup)) {
      counts[lead.priceGroup]++
      return counts
    }
    if (!Number.isFinite(lead.budget)) return counts
    const group = DEFAULT_PRICE_GROUPS.find((item) => {
      const number = lead.budget
      if (item.key === 'u50') return number < 50
      if (item.key === '50') return number >= 50 && number < 75
      if (item.key === '75') return number >= 75 && number < 100
      return number >= 100
    })
    if (group && counts[group.key] !== undefined) counts[group.key]++
    return counts
  }, Object.fromEntries([['all', 0], ...priceGroups.map(({ key }) => [key, 0])]))
}

function groupLeads(leads) {
  const groups = new Map()
  for (const lead of leads) {
    if (typeof lead.loc !== 'string' || !lead.loc.trim()) continue
    const group = groups.get(lead.loc) ?? { loc: lead.loc, n: 0, budgetTotal: 0, budgetCount: 0 }
    group.n++
    if (Number.isFinite(lead.budget)) {
      group.budgetTotal += lead.budget
      group.budgetCount++
    }
    groups.set(lead.loc, group)
  }
  return Array.from(groups.values(), (group) => ({
    loc: group.loc,
    n: group.n,
    avg: group.budgetCount ? group.budgetTotal / group.budgetCount : null,
  })).sort((a, b) => b.n - a.n)
}

function normalizeLocations(value, leads) {
  if (Array.isArray(value)) {
    const locations = value.map((item) => {
      if (!isObject(item)) return null
      const loc = firstValue(item, ['loc', 'location', 'name', 'campaignName', 'Campaign Name'])
      const n = asNumber(firstValue(item, ['n', 'count', 'totalLeads']))
      if (typeof loc !== 'string' || n === null) return null
      return {
        loc,
        n,
        avg: asNumber(firstValue(item, ['avg', 'avgBudget', 'averageBudget'])),
      }
    }).filter(Boolean)
    if (locations.length || !leads.length) return locations
  }
  return groupLeads(leads)
}

function nestedLeadRows(locations) {
  if (!Array.isArray(locations)) return []
  return locations.flatMap((location) => {
    if (!isObject(location) || !isObject(location.byBhk)) return []
    return Object.values(location.byBhk).flatMap((group) => (
      isObject(group) && Array.isArray(group.leads) ? group.leads : []
    ))
  })
}

export function normalizeN8nResult(response) {
  const payload = unwrapResponse(response)
  const groupedRows = isObject(payload) ? nestedLeadRows(payload.locations) : []
  const leadRows = Array.isArray(payload)
    ? payload
    : isObject(payload)
      ? payload.leads ?? payload.records ?? payload.rows ?? (groupedRows.length ? groupedRows : null)
      : null
  const rows = Array.isArray(leadRows)
    ? leadRows
    : isObject(payload) && firstValue(payload, [
      'loc', 'location', 'locality', 'area', 'campaignName', 'campaign_name', 'Campaign Name',
      'name', 'Name', 'phone', 'Phone', 'email', 'configuration',
    ]) !== undefined
      ? [payload]
      : null

  if (!Array.isArray(rows)) {
    const keys = isObject(payload) ? Object.keys(payload).join(', ') : typeof payload
    throw new Error(`n8n response did not contain lead rows (received: ${keys || 'empty response'}).`)
  }

  const leads = rows.map(normalizeLead)
  const locations = normalizeLocations(isObject(payload) ? payload.locations : null, leads)
  const suppliedCounts = isObject(payload) ? payload.priceCounts : null
  const priceGroups = Array.isArray(payload?.priceGroups)
    ? payload.priceGroups
      .filter((group) => isObject(group) && typeof group.key === 'string' && group.key)
      .map((group) => ({ key: group.key, label: String(group.label ?? group.key) }))
    : DEFAULT_PRICE_GROUPS
  const derivedCounts = countLeads(leads, priceGroups)
  const suppliedByPrice = isObject(payload?.totals?.byPrice) ? payload.totals.byPrice : null
  const priceCounts = {
    all: leads.length,
    ...Object.fromEntries(priceGroups.map(({ key }) => [
      key,
      asNumber(suppliedByPrice?.[key] ?? suppliedCounts?.[key] ?? ({
        u50: suppliedCounts?.under50L,
        50: suppliedCounts?.['50to75L'],
        75: suppliedCounts?.['75Lto1Cr'],
        100: suppliedCounts?.above1Cr,
      })[key]) ?? derivedCounts[key] ?? 0,
    ])),
  }
  const derivedByBhk = leads.reduce((counts, lead) => {
    if (lead.bhk) counts[lead.bhk] = (counts[lead.bhk] ?? 0) + 1
    return counts
  }, {})
  const suppliedTotals = isObject(payload?.totals) ? payload.totals : {}
  const byBhk = isObject(suppliedTotals.byBhk) ? Object.fromEntries(
    Object.entries(suppliedTotals.byBhk)
      .map(([key, value]) => [key, asNumber(value)])
      .filter(([, value]) => value !== null)
  ) : derivedByBhk
  const suppliedSummary = isObject(payload) ? payload.summary : null

  return {
    summary: {
      totalLeads: asNumber(suppliedSummary?.totalLeads) ?? leads.length,
      locations: asNumber(suppliedSummary?.locations) ?? locations.length,
    },
    priceCounts,
    priceGroups,
    totals: { byBhk, byPrice: priceCounts },
    locations,
    leads,
  }
}
