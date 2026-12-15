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
  ['number', 'phone'],
  ['recipient', 'phone'],
  ['to', 'phone'],
  ['wa_id', 'phone'],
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

  for (const key of ['leads', 'results', 'responses', 'messages', 'statuses', 'data', 'items']) {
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

function firstValue(record, keys) {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null && record[key] !== '') {
      return record[key]
    }
  }
  return undefined
}

function booleanValue(value) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number' && (value === 0 || value === 1)) return value === 1
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase().replace(/[_-]+/g, ' ')
  if (['true', '1', 'yes', 'read', 'seen', 'viewed'].includes(normalized)) return true
  if (['false', '0', 'no', 'unread', 'not read', 'not seen'].includes(normalized)) return false
  return null
}

function sendStatus(record) {
  const value = firstValue(record, [
    'deliveryStatus', 'delivery_status', 'messageStatus', 'message_status',
    'sendStatus', 'send_status', 'status', 'sent', 'isSent', 'is_sent',
    'success', 'result', 'whatsappResponse', 'whatsapp_response', 'response', 'message',
  ])
  if (value === undefined) return 'Not returned'
  const boolean = booleanValue(value)
  if (boolean !== null) return boolean ? 'Sent' : 'Not sent'
  const normalized = String(value).toLowerCase().replace(/[_-]+/g, ' ')
  if (/(not sent|failed|failure|error|reject|undeliver|blocked)/.test(normalized)) return 'Not sent'
  if (/(sent|deliver|read|seen|success|accepted|queued)/.test(normalized)) return 'Sent'
  return 'Not returned'
}

function readStatus(record) {
  const value = firstValue(record, [
    'readStatus', 'read_status', 'readReceipt', 'read_receipt',
    'isRead', 'is_read', 'read', 'isSeen', 'is_seen', 'seen',
  ])
  const statusValue = value ?? (
    /^(read|seen|viewed|unread|not read|not seen)$/i.test(String(record.status ?? ''))
      ? record.status
      : undefined
  )
  if (statusValue === undefined) return 'Unavailable'
  const boolean = booleanValue(statusValue)
  if (boolean !== null) return boolean ? 'Read' : 'Unread'
  return 'Unavailable'
}

export function mapWhatsappDeliveryStatuses(payload) {
  const statuses = {}
  for (const row of responseRows(payload)) {
    const identifiers = getIdentifiers(row)
    if (!identifiers.length) continue
    const status = {
      send: sendStatus(row),
      read: readStatus(row),
    }
    for (const identifier of identifiers) statuses[identifier] = status
  }
  return statuses
}

export function getWhatsappDeliveryStatus(lead, statuses) {
  for (const identifier of getIdentifiers(lead)) {
    if (statuses[identifier] !== undefined) return statuses[identifier]
  }
  return { send: 'Not returned', read: 'Unavailable' }
}

export function getWhatsappResponseMessage(payload) {
  if (typeof payload === 'string') return payload
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return ''
  const message = payload.message ?? payload.error
  return typeof message === 'string' ? message : ''
}
