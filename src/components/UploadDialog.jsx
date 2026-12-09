import { useEffect, useRef, useState } from 'react'
import { UploadIcon } from './Icons.jsx'
import { normalizeN8nResult } from '../n8nResult.js'

const N8N_URL = 'https://instcpai.app.n8n.cloud/webhook-test/lead-upload'

export default function UploadDialog({ onClose, onUploaded }) {
  const [msg, setMsg] = useState(null) // { text, error }
  const [over, setOver] = useState(false)
  const [file, setFile] = useState(null)
  const [sending, setSending] = useState(false)
  const fileRef = useRef(null)
  const doneRef = useRef(null)

  useEffect(() => {
    doneRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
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
      const response = await fetch(N8N_URL, { method: 'POST', body: formData })
      if (!response.ok) {
        throw new Error(`n8n returned HTTP ${response.status} ${response.statusText}.`)
      }
      let responseData
      try {
        responseData = await response.json()
      } catch {
        throw new Error('n8n returned a successful status but the response was not valid JSON.')
      }
      const data = normalizeN8nResult(responseData)
      onUploaded(data)
      setMsg({ text: `Loaded ${data.summary.totalLeads} leads from ${file.name}.` })
    } catch (err) {
      setMsg({
        text: err instanceof Error
          ? `Could not upload file: ${err.message}`
          : 'Could not upload file. Check your connection and try again.',
        error: true,
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="veil" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgH">
        <h2 id="dlgH">Upload leads</h2>
        <p>
          Choose a CSV or Excel (.xlsx) file. The file is sent to the n8n backend when you click
          Upload Leads to AI.
        </p>

        <div
          className={`drop ${over ? 'over' : ''}`}
          onDragEnter={(e) => { e.preventDefault(); setOver(true) }}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }}
          onDragLeave={(e) => { e.preventDefault(); setOver(false) }}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            const f = e.dataTransfer.files[0]
            if (f) selectFile(f)
          }}
        >
          <UploadIcon size={28} />
          <div>Drop a CSV or Excel file here</div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            hidden
            onChange={(e) => {
              if (e.target.files[0]) selectFile(e.target.files[0])
              e.target.value = ''
            }}
          />
          <button type="button" className="btn" onClick={() => fileRef.current.click()}>
            Choose file
          </button>
        </div>

        {file && <div className="msg">{file.name}</div>}
        {msg && <div className={`msg ${msg.error ? 'err' : ''}`} role={msg.error ? 'alert' : 'status'}>{msg.text}</div>}

        <div className="row">
          <button
            type="button"
            className="btn"
            disabled={!file || sending}
            onClick={sendToN8n}
          >
            {sending ? 'Sending...' : 'Upload Leads to AI'}
          </button>
          <button type="button" className="btn primary" ref={doneRef} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
