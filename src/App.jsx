import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Stats from './components/Stats.jsx'
import LocationSection from './components/LocationSection.jsx'
import LeadTable from './components/LeadTable.jsx'
import UploadDialog from './components/UploadDialog.jsx'

const EMPTY_RESULT = {
  summary: { totalLeads: 0, locations: 0 },
  priceCounts: { all: 0 },
  priceGroups: [],
  totals: { byBhk: {}, byPrice: { all: 0 } },
  locations: [],
  leads: [],
}

export default function App() {
  const [result, setResult] = useState(EMPTY_RESULT)
  const [tab, setTab] = useState('all')
  const [selLoc, setSelLoc] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [whatsappOn, setWhatsappOn] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)

  function handleUploaded(data) {
    setResult(data)
    setTab('all')
    setSelLoc(null)
  }

  return (
    <div className="app">
      <Sidebar
        onUpload={() => setUploadOpen(true)}
        totalLeads={result.leads.length}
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

        <Stats summary={result.summary} totals={result.totals} priceGroups={result.priceGroups} />

        <LocationSection
          locations={result.locations}
          priceCounts={result.priceCounts}
          priceGroups={result.priceGroups}
          leads={result.leads}
          tab={tab}
          setTab={setTab}
          selLoc={selLoc}
          setSelLoc={setSelLoc}
        />

        <LeadTable
          leads={result.leads}
          priceGroups={result.priceGroups}
          tab={tab}
          selLoc={selLoc}
          clearLoc={() => setSelLoc(null)}
        />
      </main>

      {uploadOpen && (
        <UploadDialog onClose={() => setUploadOpen(false)} onUploaded={handleUploaded} />
      )}
    </div>
  )
}
