import { useEffect, useState } from 'react'
import { genLeads } from './data.js'
import Sidebar from './components/Sidebar.jsx'
import Stats from './components/Stats.jsx'
import LocationSection from './components/LocationSection.jsx'
import LeadTable from './components/LeadTable.jsx'
import UploadDialog from './components/UploadDialog.jsx'

export default function App() {
  const [leads, setLeads] = useState(() => genLeads())
  const [fileName, setFileName] = useState('demo file')
  const [tab, setTab] = useState('all')
  const [selLoc, setSelLoc] = useState(null)
  const [wa, setWa] = useState(false) // WhatsApp to all
  const [voice, setVoice] = useState(false) // AI voice call
  const [waSent, setWaSent] = useState(1420)
  const [calls, setCalls] = useState(980)
  const [uploadOpen, setUploadOpen] = useState(false)

  const total = leads.length

  // Demo simulation. Replace this block with real API calls to your
  // WhatsApp and voice calling services.
  useEffect(() => {
    if (!wa && !voice) return
    const id = setInterval(() => {
      if (wa) setWaSent((v) => Math.min(total, v + 20 + Math.floor(Math.random() * 26)))
      if (voice) setCalls((v) => Math.min(total, v + 8 + Math.floor(Math.random() * 9)))
    }, 1000)
    return () => clearInterval(id)
  }, [wa, voice, total])

  function handleLoad(list, name) {
    setLeads(list.map((l, i) => ({ ...l, i })))
    setFileName(name)
    setTab('all')
    setSelLoc(null)
    setWaSent(0)
    setCalls(0)
    setWa(false)
    setVoice(false)
  }

  return (
    <div className="app">
      <Sidebar
        wa={wa}
        voice={voice}
        onWa={() => setWa((v) => !v)}
        onVoice={() => setVoice((v) => !v)}
        waSent={waSent}
        calls={calls}
        total={total}
        onUpload={() => setUploadOpen(true)}
      />

      <main className="main">
        <header className="top">
          <div>
            <h1>Real Estate AI Agent Engine</h1>
            <p>Lead-to-Sales Automation</p>
          </div>
          <div className="top-right">
            <span className={`pill ${wa || voice ? 'live' : 'idle'}`}>
              <i />
              <span>{wa || voice ? 'Live' : 'Paused'}</span>
            </span>
            <div className="user">
              <div className="avatar" aria-hidden="true">R</div>
              <div>
                <b>CP Rohan Sir</b>
                <span>Channel Partner</span>
              </div>
            </div>
          </div>
        </header>

        <Stats leads={leads} waSent={waSent} calls={calls} />

        <LocationSection
          leads={leads}
          tab={tab}
          setTab={setTab}
          selLoc={selLoc}
          setSelLoc={setSelLoc}
        />

        <LeadTable
          leads={leads}
          tab={tab}
          selLoc={selLoc}
          clearLoc={() => setSelLoc(null)}
          waSent={waSent}
          calls={calls}
          fileName={fileName}
        />
      </main>

      {uploadOpen && <UploadDialog onClose={() => setUploadOpen(false)} onLoad={handleLoad} />}
    </div>
  )
}
