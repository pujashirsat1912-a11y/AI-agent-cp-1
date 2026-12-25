// Shared helpers: formatting, price tabs and CSV parsing.

export const fmt = (n) => Number(n).toLocaleString('en-IN')

export function parseLeadDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }
  if (typeof value !== 'string' || !value.trim()) return null

  const raw = value.trim()
  const dayFirst = raw.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i
  )
  if (dayFirst) {
    const [, dayText, monthText, yearText, hourText = '0', minuteText = '0', secondText = '0', meridiem] = dayFirst
    const day = Number(dayText)
    const month = Number(monthText)
    const year = Number(yearText)
    let hour = Number(hourText)
    const minute = Number(minuteText)
    const second = Number(secondText)
    if (meridiem) {
      if (hour < 1 || hour > 12) return null
      hour = (hour % 12) + (meridiem.toUpperCase() === 'PM' ? 12 : 0)
    }

    const date = new Date(year, month - 1, day, hour, minute, second)
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date.getHours() !== hour ||
      date.getMinutes() !== minute ||
      date.getSeconds() !== second
    ) return null
    return date
  }

  const date = new Date(raw)
  return Number.isNaN(date.getTime()) ? null : date
}

// Budget is stored in lakh. 100 lakh = 1 crore.
export function formatPrice(lakh) {
  const l = Math.round(lakh)
  if (l >= 100) {
    const cr = (l / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
    return `₹${cr} Cr`
  }
  return `₹${l} L`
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
  const cBudget = col(/budget/)
  if ([cName, cPhone, cLoc].some((index) => index < 0)) {
    throw new Error('Could not find all required columns: name, phone and location.')
  }
  const leads = []
  let skipped = 0
  for (let i = 1; i < lines.length; i++) {
    const c = splitLine(lines[i])
    const budget = cBudget >= 0 ? toLakh(c[cBudget]) : null
    if (!c[cName] || !c[cPhone] || !c[cLoc]) {
      skipped++
      continue
    }
    const lead = {
      i: leads.length,
      name: c[cName],
      phone: c[cPhone],
      loc: c[cLoc],
    }
    if (budget !== null) lead.budget = budget
    leads.push(lead)
  }
  if (!leads.length) throw new Error('No valid rows found. Check the name, phone and location values.')
  return { leads, skipped }
}
