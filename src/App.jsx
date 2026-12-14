import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Stats from './components/Stats.jsx'
import LocationSection from './components/LocationSection.jsx'
import FollowUpTable from './components/FollowUpTable.jsx'
import LeadTable from './components/LeadTable.jsx'
import UploadDialog from './components/UploadDialog.jsx'
import { normalizeN8nResult } from './n8nResult.js'
import { N8N_LEAD_WEBHOOK_URL } from './n8n.js'
import {
  getWhatsappResponse,
  getWhatsappResponseMessage,
  mapWhatsappResponses,
} from './whatsappResult.js'

const SEND_WHATSAPP_URL = 'https://instcpai.app.n8n.cloud/webhook-test/send-whatapp-leads'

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
  const [sheetsOn, setSheetsOn] = useState(false)
  const [sheetsFetching, setSheetsFetching] = useState(false)
  const [sheetsStatus, setSheetsStatus] = useState(null)
  const [whatsappSending, setWhatsappSending] = useState(false)
  const [whatsappStatus, setWhatsappStatus] = useState(null)
  const [whatsappResponses, setWhatsappResponses] = useState({})

  const leadsWithWhatsappResponses = result.leads.map((lead) => ({
    ...lead,
    whatsappResponse: getWhatsappResponse(lead, whatsappResponses),
  }))

  function handleUploaded(data) {
    setResult(data)
    setTab('all')
    setSelLoc(null)
    setWhatsappStatus(null)
    setWhatsappResponses({})
  }

  async function handleSendWhatsApp() {
    if (!whatsappOn || result.leads.length === 0 || whatsappSending) return

    setWhatsappSending(true)
    setWhatsappStatus(null)
    setWhatsappResponses({})
    try {
      const response = await fetch(SEND_WHATSAPP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: result.leads }),
      })
      if (!response.ok) {
        throw new Error(`n8n returned HTTP ${response.status} ${response.statusText}.`)
      }
      const responseText = await response.text()
      let responseData = responseText
      if (responseText) {
        try {
          responseData = JSON.parse(responseText)
        } catch {
          responseData = responseText
        }
      }
      if (responseData?.success === false) {
        throw new Error(getWhatsappResponseMessage(responseData) || 'WhatsApp send failed.')
      }
      setWhatsappResponses(mapWhatsappResponses(responseData))
      setWhatsappStatus({
        text: getWhatsappResponseMessage(responseData) || `WhatsApp sent to ${result.leads.length} leads.`,
        error: false,
      })
    } catch (error) {
      setWhatsappStatus({
        text: error instanceof Error ? error.message : 'Could not send WhatsApp leads.',
        error: true,
      })
    } finally {
      setWhatsappSending(false)
    }
  }

  async function handleFetchSheets() {
    if (!sheetsOn || sheetsFetching) return

    setSheetsFetching(true)
    setSheetsStatus(null)
    try {
      const response = await fetch(N8N_LEAD_WEBHOOK_URL, {
        method: 'POST',
        body: new URLSearchParams({ action: 'google_sheets' }),
      })
      if (!response.ok) {
        throw new Error(`n8n returned HTTP ${response.status} ${response.statusText}.`)
      }

      let responseData
      try {
        responseData = await response.json()
      } catch {
        throw new Error('n8n returned a successful status but the response was not valid JSON.')
      }
      if (responseData?.success === false) {
        throw new Error(responseData?.message || 'Google Sheets fetch failed.')
      }

      const data = normalizeN8nResult(responseData)
      setResult(data)
      setTab('all')
      setSelLoc(null)
      setWhatsappResponses({})
      setSheetsStatus({
        text: `Fetched ${data.leads.length} leads from Google Sheets.`,
        error: false,
      })
    } catch (error) {
      setSheetsStatus({
        text: error instanceof Error ? error.message : 'Could not fetch Google Sheets data.',
        error: true,
      })
    } finally {
      setSheetsFetching(false)
    }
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
        sheetsOn={sheetsOn}
        onSheetsChange={() => setSheetsOn((value) => !value)}
        sheetsFetching={sheetsFetching}
        sheetsStatus={sheetsStatus}
        onFetchSheets={handleFetchSheets}
        whatsappSending={whatsappSending}
        whatsappStatus={whatsappStatus}
        onSendWhatsapp={handleSendWhatsApp}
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

        <FollowUpTable leads={leadsWithWhatsappResponses} />

        <LeadTable
          leads={leadsWithWhatsappResponses}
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
