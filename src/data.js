// Shared helpers: formatting, price tabs and CSV parsing.

export const fmt = (n) => Number(n).toLocaleString('en-IN')

// Budget is stored in lakh. 100 lakh = 1 crore.
export function formatPrice(lakh) {
  const l = Math.round(lakh)
  if (l >= 100) {
    const cr = (l / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
    return `₹${cr} Cr`
  }
  return `₹${l} L`
}

export const TABS = [
  { id: 'all', label: 'All prices', test: () => true },
  { id: 'u50', label: 'Under ₹50L', test: (b) => b < 50 },
  { id: '50', label: '₹50L – 75L', test: (b) => b >= 50 && b < 75 },
  { id: '75', label: '₹75L – 1Cr', test: (b) => b >= 75 && b < 100 },
  { id: '100', label: 'Above ₹1Cr', test: (b) => b >= 100 },
]

export const DEFAULT_PRICE_GROUPS = TABS.slice(1).map(({ id, label }) => ({ key: id, label }))

export function matchesPriceGroup(lead, key) {
  if (lead.priceGroup) return lead.priceGroup === key
  const group = TABS.find((item) => item.id === key)
  return group ? group.test(lead.budget) : false
}

// ---- CSV parsing ----
function splitLine(line) {
  const out = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else quoted = !quoted
    } else if (c === ',' && !quoted) {
      out.push(cur)
      cur = ''
    } else cur += c
  }
  out.push(cur)
  return out.map((s) => s.trim())
}

// Accepts 65, 6500000, "65L", "1.2 Cr" and returns lakh.
function toLakh(value) {
  const s = String(value).toLowerCase().replace(/[₹,\s]/g, '')
  const n = parseFloat(s)
  if (Number.isNaN(n)) return null
  if (/cr/.test(s)) return n * 100
  if (/l(ac|akh)?s?$/.test(s)) return n
  if (n >= 100000) return n / 100000
  return n
}

export function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) throw new Error('The file has no data rows.')
  const head = splitLine(lines[0]).map((h) => h.toLowerCase())
  const col = (re) => head.findIndex((h) => re.test(h))
  const cName = col(/name/)
  const cPhone = col(/phone|mobile|contact/)
  const cLoc = col(/loc|area|city|locality/)
  const cBudget = col(/budget|price|range/)
  if ([cName, cPhone, cLoc, cBudget].some((index) => index < 0)) {
    throw new Error('Could not find all required columns: name, phone, location and budget.')
  }
  const leads = []
  let skipped = 0
  for (let i = 1; i < lines.length; i++) {
    const c = splitLine(lines[i])
    const budget = toLakh(c[cBudget])
    if (budget === null || !c[cName] || !c[cPhone] || !c[cLoc]) {
      skipped++
      continue
    }
    leads.push({
      i: leads.length,
      name: c[cName],
      phone: c[cPhone],
      loc: c[cLoc],
      budget,
    })
  }
  if (!leads.length) throw new Error('No valid rows found. Check the budget and location values.')
  return { leads, skipped }
}
