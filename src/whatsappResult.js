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
      if (item.json && typeof item.json === 'object') return responseRows(item.json, depth + 1)
      if (item.body && typeof item.body === 'object') return responseRows(item.body, depth + 1)
      return [item]
    })
  }
  if (typeof payload !== 'object') return []

  for (const key of ['body', 'leads', 'results', 'responses', 'messages', 'statuses', 'data', 'items']) {
    const value = payload[key]
    if (Array.isArray(value)) {
      return responseRows(value, depth + 1)
    }
    if (value && typeof value === 'object') {
      const nested = responseRows(value, depth + 1)
      if (nested.length) return nested
    }
  }
  return getIdentifiers(payload).length || payload.serialNo !== undefined ? [payload] : []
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

function countValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return undefined
  if (typeof value === 'string' && !value.trim()) return undefined
  const count = Number(value)
  return Number.isFinite(count) && count >= 0 ? count : undefined
}

function summaryEnvelope(payload, depth = 0) {
  if (depth > 5 || payload === null || payload === undefined) return null
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const envelope = summaryEnvelope(item, depth + 1)
      if (envelope) return envelope
    }
    return null
  }
  if (typeof payload !== 'object') return null

  if (payload.body && typeof payload.body === 'object') {
    return summaryEnvelope(payload.body, depth + 1)
  }
  if (payload.data && typeof payload.data === 'object') {
    return summaryEnvelope(payload.data, depth + 1)
  }
  return payload
}

export function getWhatsappDeliverySummary(payload) {
  const envelope = summaryEnvelope(payload)
  if (!envelope) return null

  const rows = responseRows(payload)
  const rowStatuses = rows.map(sendStatus)
  const hasRowStatuses = rowStatuses.some((status) => status !== 'Not returned')
  let accepted = countValue(firstValue(envelope, ['accepted', 'sent', 'sentCount', 'sent_count']))
    ?? (hasRowStatuses ? rowStatuses.filter((status) => ['Accepted', 'Sent'].includes(status)).length : undefined)
  let failed = countValue(firstValue(envelope, ['failed', 'failureCount', 'failure_count', 'notDelivered', 'not_delivered']))
    ?? (hasRowStatuses ? rowStatuses.filter((status) => status === 'Not sent').length : undefined)
  const total = countValue(firstValue(envelope, ['totalMessages', 'total_messages', 'total', 'messageCount', 'message_count']))
    ?? (Array.isArray(envelope.messages) ? envelope.messages.length : undefined)
    ?? (accepted !== undefined && failed !== undefined ? accepted + failed : undefined)

  if (total === undefined && accepted === undefined && failed === undefined) return null

  if (accepted === undefined && total !== undefined && failed !== undefined) {
    accepted = Math.max(0, total - failed)
  }
  if (failed === undefined && total !== undefined && accepted !== undefined) {
    failed = Math.max(0, total - accepted)
  }

  return {
    total: total ?? (accepted ?? 0) + (failed ?? 0),
    accepted,
    failed,
  }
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
    'sendStatus', 'send_status', 'messageStatus', 'message_status',
    'deliveryStatus', 'delivery_status', 'status', 'sent', 'isSent', 'is_sent',
    'success', 'result', 'whatsappResponse', 'whatsapp_response', 'response', 'message',
  ])
  if (value === undefined) return 'Not returned'
  const boolean = booleanValue(value)
  if (boolean !== null) return boolean ? 'Sent' : 'Not sent'
  const normalized = String(value).toLowerCase().replace(/[_-]+/g, ' ')
  if (normalized === 'accepted') return 'Accepted'
  if (/(not sent|not delivered|failed|failure|error|reject|undeliver|blocked)/.test(normalized)) return 'Not sent'
  if (/(sent|deliver|read|seen|success|queued)/.test(normalized)) return 'Sent'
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
    const serialNo = Number(row.serialNo)
    if (!identifiers.length && !Number.isInteger(serialNo)) continue
    const status = {
      send: sendStatus(row),
      read: readStatus(row),
    }
    for (const identifier of identifiers) statuses[identifier] = status
    if (Number.isInteger(serialNo)) statuses[`serialNo:${serialNo}`] = status
  }
  return statuses
}

export function getWhatsappDeliveryStatus(lead, statuses, serialNo) {
  for (const identifier of getIdentifiers(lead)) {
    if (statuses[identifier] !== undefined) return statuses[identifier]
  }
  if (serialNo !== undefined && statuses[`serialNo:${serialNo}`] !== undefined) {
    return statuses[`serialNo:${serialNo}`]
  }
  return { send: 'Not returned', read: 'Unavailable' }
}

export function getWhatsappResponseMessage(payload) {
  if (typeof payload === 'string') return payload
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const message = getWhatsappResponseMessage(item)
      if (message) return message
    }
    return ''
  }
  if (!payload || typeof payload !== 'object') return ''
  const message = payload.message ?? payload.error ?? payload.summary
  if (typeof message === 'string') return message
  return getWhatsappResponseMessage(payload.body ?? payload.data)
}
