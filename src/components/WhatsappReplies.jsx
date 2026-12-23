import { useEffect, useState } from 'react'
import { N8N_WHATSAPP_REPLIES_URL, WHATSAPP_REPLIES_REFRESH_INTERVAL } from '../n8n.js'

function extractReplies(payload) {
  let value = payload
  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(value)) {
      if (value.some((reply) => !reply || typeof reply !== 'object' || Array.isArray(reply))) {
        throw new Error('The replies endpoint returned an invalid reply row.')
      }
      return value
    }
    if (!value || typeof value !== 'object') break
    value = value.replies ?? value.body ?? value.data
  }
  throw new Error('The replies endpoint must return a JSON array.')
}

function formatTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('en-IN')
}

export default function WhatsappReplies() {
  const [replies, setReplies] = useState([])
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    if (!N8N_WHATSAPP_REPLIES_URL) return undefined

    let active = true
    let timeoutId
    let controller

    async function loadReplies() {
      controller = new AbortController()
      try {
        const response = await fetch(N8N_WHATSAPP_REPLIES_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'get_replies' }),
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Replies endpoint returned HTTP ${response.status} ${response.statusText}.`)
        }
        const rows = extractReplies(await response.json())
        if (active) {
          setReplies(rows)
          setUpdatedAt(new Date())
          setError('')
        }
      } catch (loadError) {
        if (active && !(loadError instanceof Error && loadError.name === 'AbortError')) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load WhatsApp replies.')
        }
      } finally {
        if (active) timeoutId = window.setTimeout(loadReplies, WHATSAPP_REPLIES_REFRESH_INTERVAL)
      }
    }

    loadReplies()
    return () => {
      active = false
      window.clearTimeout(timeoutId)
      controller?.abort()
    }
  }, [])

  return (
    <section className="card live-replies-card" aria-labelledby="liveRepliesHeading">
      <div className="card-head">
        <div>
          <h2 id="liveRepliesHeading">Live WhatsApp replies</h2>
          <p>
            {updatedAt
              ? `Updated ${updatedAt.toLocaleTimeString('en-IN')}`
              : 'Refreshes every 5 seconds'}
          </p>
        </div>
        <span
          className={`live-replies-indicator ${error ? 'error' : updatedAt ? 'active' : 'pending'}`}
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p className="live-replies-message error" role="alert">{error}</p>
      ) : replies.length ? (
        <ul className="live-replies-list">
          {replies.map((reply, index) => (
            <li key={`${reply.phone ?? 'reply'}-${reply.time ?? index}-${index}`}>
              <div className="live-reply-meta">
                <strong>{reply.phone || 'Unknown number'}</strong>
                <span>{reply.type || 'Message'}</span>
                <time>{formatTime(reply.time)}</time>
              </div>
              <p>{reply.text || '—'}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="live-replies-message" role="status">No WhatsApp replies returned yet.</p>
      )}
    </section>
  )
}
