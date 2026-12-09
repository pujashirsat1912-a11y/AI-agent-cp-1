import { useEffect, useRef, useState } from 'react'
import { fmt, genLeads, parseCSV } from '../data.js'
import { UploadIcon } from './Icons.jsx'

export default function UploadDialog({ onClose, onLoad }) {
  const [msg, setMsg] = useState(null) // { text, error }
  const [over, setOver] = useState(false)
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

  function finish(list, name, skipped = 0) {
    onLoad(list, name)
    const locs = new Set(list.map((l) => l.loc)).size
    setMsg({
      text:
        `Loaded ${fmt(list.length)} leads from ${name} across ${locs} locations. ` +
        'WhatsApp and AI call counters were reset.' +
        (skipped ? ` ${skipped} rows were skipped.` : ''),
    })
  }

  function readFile(file) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const { leads, skipped } = parseCSV(String(reader.result))
        finish(leads, file.name, skipped)
      } catch (err) {
        setMsg({ text: err.message, error: true })
      }
    }
    reader.onerror = () => setMsg({ text: 'The file could not be read.', error: true })
    reader.readAsText(file)
  }

  return (
    <div className="veil" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgH">
        <h2 id="dlgH">Upload leads</h2>
        <p>
          Choose a CSV file with the columns <code>name</code>, <code>phone</code>,{' '}
          <code>location</code> and <code>budget</code>. Budget can be in lakh (65), rupees
          (6500000) or text like 1.2 Cr.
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
            if (f) readFile(f)
          }}
        >
          <UploadIcon size={28} />
          <div>Drop a CSV file here</div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(e) => {
              if (e.target.files[0]) readFile(e.target.files[0])
              e.target.value = ''
            }}
          />
          <button type="button" className="btn" onClick={() => fileRef.current.click()}>
            Choose file
          </button>
        </div>

        {msg && <div className={`msg ${msg.error ? 'err' : ''}`}>{msg.text}</div>}

        <div className="row">
          <button type="button" className="btn" onClick={() => finish(genLeads(2540), 'demo file')}>
            Use demo file (2,540 leads)
          </button>
          <button type="button" className="btn primary" ref={doneRef} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
