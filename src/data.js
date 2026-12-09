// Shared helpers: formatting, price tabs, demo data and CSV parsing.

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

// [area, weight, min budget (lakh), max budget (lakh)]
const AREAS = [
  ['Wakad', 17, 48, 115],
  ['Hinjewadi', 16, 40, 95],
  ['Baner', 12, 85, 210],
  ['Kharadi', 11, 70, 185],
  ['Balewadi', 8, 80, 170],
  ['Hadapsar', 8, 45, 100],
  ['Ravet', 7, 38, 80],
  ['Tathawade', 6, 42, 85],
  ['Pimple Saurabh', 6, 50, 105],
  ['Undri', 5, 40, 90],
]
const FIRST = ['Amit', 'Priya', 'Rahul', 'Sneha', 'Vikram', 'Pooja', 'Rohit', 'Neha', 'Sagar', 'Anjali', 'Mahesh', 'Kavita', 'Nitin', 'Swati', 'Ganesh', 'Rutuja', 'Sanjay', 'Megha', 'Omkar', 'Shweta']
const LAST = ['Patil', 'Deshmukh', 'Kulkarni', 'Jadhav', 'Shinde', 'More', 'Joshi', 'Pawar', 'Gaikwad', 'Kale', 'Bhosale', 'Sharma', 'Mehta', 'Iyer', 'Nair']

// Small seeded random generator so the demo data is the same on every load.
function seeded(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function genLeads(n = 2540) {
  const r = seeded(2540)
  const totalWeight = AREAS.reduce((s, a) => s + a[1], 0)
  const digits = (m) => Array.from({ length: m }, () => Math.floor(r() * 10)).join('')
  const out = []
  for (let i = 0; i < n; i++) {
    let x = r() * totalWeight
    let area = AREAS[0]
    for (const a of AREAS) {
      x -= a[1]
      if (x <= 0) {
        area = a
        break
      }
    }
    out.push({
      i,
      name: `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`,
      phone: `+91 9${digits(3)}•• ••${digits(2)}`,
      loc: area[0],
      budget: area[2] + (area[3] - area[2]) * Math.pow(r(), 1.2),
    })
  }
  return out
}

// ---- CSV upload ----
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
  if (cLoc < 0 || cBudget < 0) {
    throw new Error('Could not find a location and a budget column. Add the headers location and budget.')
  }
  const leads = []
  let skipped = 0
  for (let i = 1; i < lines.length; i++) {
    const c = splitLine(lines[i])
    const budget = toLakh(c[cBudget])
    if (budget === null || !c[cLoc]) {
      skipped++
      continue
    }
    leads.push({
      i: leads.length,
      name: cName >= 0 && c[cName] ? c[cName] : `Lead ${i}`,
      phone: cPhone >= 0 && c[cPhone] ? c[cPhone] : '-',
      loc: c[cLoc],
      budget,
    })
  }
  if (!leads.length) throw new Error('No valid rows found. Check the budget and location values.')
  return { leads, skipped }
}
