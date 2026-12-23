export default function WhatsappStatus({ value, kind }) {
  if (value === 'Unavailable') {
    return (
      <span className="whatsapp-result-status unknown" aria-label={`${kind} status unavailable`}>
        —
      </span>
    )
  }

  if (kind === 'read' && value === 'Read') {
    return (
      <span className="whatsapp-result-status read">
        <span className="whatsapp-double-check" aria-hidden="true">✓✓</span>
        Read
      </span>
    )
  }

  if (kind === 'send' && (value === 'Sent' || value === 'Accepted')) {
    return (
      <span className="whatsapp-result-status sent">
        <span aria-hidden="true">✓</span>
        {value}
      </span>
    )
  }

  if (value === 'Not sent') {
    return <span className="whatsapp-result-status failed">{value}</span>
  }

  if (value === 'Unread') {
    return <span className="whatsapp-result-status unread">{value}</span>
  }

  return <span className="whatsapp-result-status unknown">{value || '—'}</span>
}
