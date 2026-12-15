import { useEffect, useRef, useState } from 'react'
import { UploadIcon } from './Icons.jsx'
import { normalizeN8nResult } from '../n8nResult.js'
import { N8N_DOWNSTREAM_ERROR_MESSAGE, N8N_LEAD_WEBHOOK_URL } from '../n8n.js'

function formatFileSize(size) {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function getDuplicateCount(responseData) {
  const summary = responseData?.summary ?? responseData?.stats ?? responseData
  const count = summary?.duplicateCount ?? summary?.duplicate_count ?? summary?.duplicatesCount
  if (count !== undefined && count !== null && Number.isFinite(Number(count))) {
    return Number(count)
  }
  if (Array.isArray(summary?.duplicates)) return summary.duplicates.length
  return null
}

function responseMessage(responseText) {
  if (!responseText) return ''
  try {
    const responseData = JSON.parse(responseText)
    const message = responseData?.message ?? responseData?.error ?? responseData?.description
    if (typeof message === 'string') return message
  } catch {
    return responseText.trim().slice(0, 240)
  }
  return responseText.trim().slice(0, 240)
}

export default function UploadDialog({ onClose, onUploaded }) {
  const [msg, setMsg] = useState(null)
  const [over, setOver] = useState(false)
  const [file, setFile] = useState(null)
  const [sending, setSending] = useState(false)
  const fileRef = useRef(null)
  const doneRef = useRef(null)

  useEffect(() => {
    doneRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function selectFile(nextFile) {
    const name = nextFile.name.toLowerCase()
    if (!name.endsWith('.csv') && !name.endsWith('.xlsx')) {
      setMsg({ text: 'Choose a CSV or Excel .xlsx file.', error: true })
      setFile(null)
      return
    }
    setFile(nextFile)
    setMsg(null)
  }

  async function sendToN8n() {
    if (!file || sending) return
    setSending(true)
    setMsg(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch(N8N_LEAD_WEBHOOK_URL, {
        method: 'POST',
        body: formData,
      })
      const responseText = await response.text()
      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) {
          throw new Error(N8N_DOWNSTREAM_ERROR_MESSAGE)
        }
        const detail = responseMessage(responseText)
        throw new Error(
          `n8n returned HTTP ${response.status} ${response.statusText}.${detail ? ` ${detail}` : ''}`,
        )
      }

      let responseData
      try {
        responseData = JSON.parse(responseText)
      } catch {
        throw new Error(
          `n8n returned a successful status but the response was not valid JSON.${responseText ? ` Response: ${responseText.trim().slice(0, 240)}` : ''}`,
        )
      }
      if (responseData?.success === false) {
        throw new Error(responseData?.message || responseData?.error || 'The n8n upload workflow reported a failure.')
      }
      const data = normalizeN8nResult(responseData)
      onUploaded(data)
      setMsg({
        text: `Successfully imported ${data.summary.totalLeads} leads from ${file.name}.`,
        duplicateCount: getDuplicateCount(responseData),
      })
    } catch (error) {
      const message = error instanceof TypeError && /fetch|network/i.test(error.message)
        ? N8N_DOWNSTREAM_ERROR_MESSAGE
        : error instanceof Error && error.message === N8N_DOWNSTREAM_ERROR_MESSAGE
          ? N8N_DOWNSTREAM_ERROR_MESSAGE
          : error instanceof Error
            ? `Could not upload file: ${error.message}`
            : 'Could not upload file. Check your connection and try again.'
      setMsg({
        text: message,
        error: true,
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="veil" onClick={(event) => event.target === event.currentTarget && !sending && onClose()}>
      <div className="dlg upload-dialog" role="dialog" aria-modal="true" aria-labelledby="dlgH">
        <div className="upload-dialog-heading">
          <div className="upload-title-icon"><UploadIcon size={20} /></div>
          <div>
            <h2 id="dlgH">Import leads</h2>
            <p>Upload a CSV or Excel workbook to add leads to your CRM.</p>
          </div>
        </div>

        <div
          className={`drop ${over ? 'over' : ''} ${sending ? 'disabled' : ''}`}
          onDragEnter={(event) => { event.preventDefault(); setOver(true) }}
          onDragOver={(event) => { event.preventDefault(); setOver(true) }}
          onDragLeave={(event) => { event.preventDefault(); setOver(false) }}
          onDrop={(event) => {
            event.preventDefault()
            setOver(false)
            if (sending) return
            const nextFile = event.dataTransfer.files[0]
            if (nextFile) selectFile(nextFile)
          }}
        >
          <div className="drop-icon"><UploadIcon size={23} /></div>
          <strong>Drag and drop your file here</strong>
          <span>or browse from your computer</span>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            hidden
            disabled={sending}
            onChange={(event) => {
              if (event.target.files[0]) selectFile(event.target.files[0])
              event.target.value = ''
            }}
          />
          <button type="button" className="btn" disabled={sending} onClick={() => fileRef.current?.click()}>
            Browse files
          </button>
          <small>CSV or XLSX · File size limits are managed by the import service</small>
        </div>

        {file && (
          <div className="selected-file">
            <span className="selected-file-icon"><UploadIcon size={18} /></span>
            <span className="selected-file-details">
              <b>{file.name}</b>
              <small>{formatFileSize(file.size)}</small>
            </span>
            {!sending && (
              <button type="button" className="file-remove" onClick={() => setFile(null)} aria-label="Remove selected file">
                &times;
              </button>
            )}
          </div>
        )}

        {sending && (
          <div className="upload-progress" role="status" aria-live="polite">
            <div className="upload-progress-label">
              <span>Sending file to n8n</span>
            </div>
            <div className="upload-progress-track">
              <span />
            </div>
          </div>
        )}

        {msg && (
          <div className={`msg ${msg.error ? 'err' : 'success'}`} role={msg.error ? 'alert' : 'status'}>
            <span>{msg.text}</span>
            {msg.duplicateCount > 0 && (
              <span className="duplicate-warning">
                {msg.duplicateCount} duplicate {msg.duplicateCount === 1 ? 'lead was' : 'leads were'} detected by the import workflow.
              </span>
            )}
          </div>
        )}

        <div className="row">
          <button type="button" className="btn primary" disabled={!file || sending} onClick={sendToN8n}>
            {sending ? 'Uploading...' : 'Import leads'}
          </button>
          <button type="button" className="btn" ref={doneRef} disabled={sending} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
