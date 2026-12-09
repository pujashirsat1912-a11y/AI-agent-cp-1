import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Stats from './components/Stats.jsx'
import LocationSection from './components/LocationSection.jsx'
import LeadTable from './components/LeadTable.jsx'
import UploadDialog from './components/UploadDialog.jsx'

export default function App() {
  const [leads, setLeads] = useState([])
  const [fileName, setFileName] = useState('')
  const [tab, setTab] = useState('all')
  const [selLoc, setSelLoc] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [whatsappOn, setWhatsappOn] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)

  function handleLoad(list, name) {
    setLeads(list.map((l, i) => ({ ...l, i })))
    setFileName(name)
    setTab('all')
    setSelLoc(null)
  }

  return (
    <div className="app">
      <Sidebar
        onUpload={() => setUploadOpen(true)}
        whatsappOn={whatsappOn}
        onWhatsappChange={() => setWhatsappOn((value) => !value)}
        voiceOn={voiceOn}
        onVoiceChange={() => setVoiceOn((value) => !value)}
      />

      <main className="main">
        <header className="top">
          <div>
            <h1>Real Estate AI Agent Engine</h1>
            <p>Lead-to-Sales Automation</p>
          </div>
          <div className="top-right">
            <div className="user">
              <div className="avatar" aria-hidden="true">R</div>
              <div>
                <b>CP Rohan Sir</b>
                <span>Channel Partner</span>
              </div>
            </div>
          </div>
        </header>

        <Stats leads={leads} />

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
          fileName={fileName}
        />
      </main>

      {uploadOpen && <UploadDialog onClose={() => setUploadOpen(false)} onLoad={handleLoad} />}
    </div>
  )
}
