const IDENTIFIER_KEYS = [
  ['id', 'id'],
  ['leadId', 'id'],
  ['lead_id', 'id'],
  ['phone', 'phone'],
  ['Phone', 'phone'],
  ['mobile', 'phone'],
  ['phoneNumber', 'phone'],
  ['phone_number', 'phone'],
  ['lead_phone', 'phone'],
  ['contact', 'phone'],
  ['email', 'email'],
  ['Email', 'email'],
]

function getIdentifiers(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return []
  const identifiers = []
  for (const [field, type] of IDENTIFIER_KEYS) {
    const value = record[field]
    if (value === undefined || value === null || value === '') continue
    const normalized = type === 'phone'
      ? String(value).replace(/\D/g, '')
      : String(value).trim().toLowerCase()
    if (normalized) identifiers.push(`${type}:${normalized}`)
  }
  return identifiers
}

function responseRows(payload, depth = 0) {
  if (depth > 4 || payload === null || payload === undefined) return []
  if (Array.isArray(payload)) {
    return payload.flatMap((item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return []
      return item.json && typeof item.json === 'object'
        ? responseRows(item.json, depth + 1)
        : [item]
    })
  }
  if (typeof payload !== 'object') return []

  for (const key of ['leads', 'results', 'responses', 'data', 'items']) {
    const value = payload[key]
    if (Array.isArray(value)) {
      return responseRows(value, depth + 1)
    }
    if (value && typeof value === 'object') {
      const nested = responseRows(value, depth + 1)
      if (nested.length) return nested
    }
  }
  return getIdentifiers(payload).length ? [payload] : []
}

function responseText(record) {
  const value = record.whatsappResponse
    ?? record.whatsapp_response
    ?? record.deliveryStatus
    ?? record.delivery_status
    ?? record.message
    ?? record.response
    ?? record.status
    ?? record.result
    ?? record.error
    ?? record
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return ''
  }
}

export function mapWhatsappResponses(payload) {
  const responses = {}
  for (const row of responseRows(payload)) {
    const identifiers = getIdentifiers(row)
    if (!identifiers.length) continue
    const text = responseText(row)
    for (const identifier of identifiers) responses[identifier] = text
  }
  return responses
}

export function getWhatsappResponse(lead, responses) {
  for (const identifier of getIdentifiers(lead)) {
    if (responses[identifier] !== undefined) return responses[identifier]
  }
  return ''
}

export function getWhatsappResponseMessage(payload) {
  if (typeof payload === 'string') return payload
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return ''
  const message = payload.message ?? payload.error
  return typeof message === 'string' ? message : ''
}
