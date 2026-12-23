import { useMemo, useState } from 'react'
import { CalendarDays, RefreshCw } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import Stats from './components/Stats.jsx'
import Analytics from './components/Analytics.jsx'
import LocationSection from './components/LocationSection.jsx'
import FollowUpTable from './components/FollowUpTable.jsx'
import LeadTable from './components/LeadTable.jsx'
import UploadDialog from './components/UploadDialog.jsx'
import WhatsappReplies from './components/WhatsappReplies.jsx'
import { normalizeN8nResult } from './n8nResult.js'
import { N8N_DOWNSTREAM_ERROR_MESSAGE, N8N_LEAD_WEBHOOK_URL } from './n8n.js'
import {
  getWhatsappDeliveryStatus,
  getWhatsappDeliverySummary,
  getWhatsappResponse,
  getWhatsappResponseMessage,
  mapWhatsappDeliveryStatuses,
  mapWhatsappResponses,
} from './whatsappResult.js'

const EMPTY_RESULT = {
  summary: { totalLeads: 0, locations: 0 },
  priceCounts: { all: 0 },
  priceGroups: [],
  totals: { byBhk: {}, byPrice: { all: 0 } },
  locations: [],
  leads: [],
}

function getLeadSerialNo(lead, index) {
  const leadIndex = Number(lead.i)
  return lead.i !== undefined && lead.i !== null && lead.i !== '' && Number.isInteger(leadIndex) && leadIndex >= 0
    ? leadIndex + 1
    : index + 1
}

export default function App() {
  const [result, setResult] = useState(EMPTY_RESULT)
  const [tab, setTab] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [selLoc, setSelLoc] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [whatsappOn, setWhatsappOn] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)
  const [sheetsOn, setSheetsOn] = useState(false)
  const [sheetsFetching, setSheetsFetching] = useState(false)
  const [sheetsStatus, setSheetsStatus] = useState(null)
  const [sheetsConnected, setSheetsConnected] = useState(false)
  const [lastRefreshAt, setLastRefreshAt] = useState(null)
  const [lastImportSource, setLastImportSource] = useState(null)
  const [whatsappSending, setWhatsappSending] = useState(false)
  const [whatsappStatus, setWhatsappStatus] = useState(null)
  const [whatsappResponses, setWhatsappResponses] = useState({})
  const [whatsappDeliveryStatuses, setWhatsappDeliveryStatuses] = useState({})
  const [whatsappDeliverySummary, setWhatsappDeliverySummary] = useState(null)

  const dashboardResult = useMemo(() => {
    if (dateRange === 'all') return result
    const cutoff = Date.now() - Number(dateRange) * 24 * 60 * 60 * 1000
    const leads = result.leads.filter((lead) => {
      const date = new Date(lead.dateTime ?? lead.date_time ?? '')
      return !Number.isNaN(date.getTime()) && date.getTime() >= cutoff
    })
    return normalizeN8nResult({ leads, priceGroups: result.priceGroups })
  }, [dateRange, result])

  const leadsWithWhatsappResponses = dashboardResult.leads.map((lead, index) => {
    const deliveryStatus = getWhatsappDeliveryStatus(
      lead,
      whatsappDeliveryStatuses,
      getLeadSerialNo(lead, index),
    )
    return {
      ...lead,
      whatsappResponse: getWhatsappResponse(lead, whatsappResponses),
      whatsappSendStatus: whatsappStatus ? deliveryStatus.send : '',
      whatsappReadStatus: whatsappStatus ? deliveryStatus.read : '',
    }
  })
  const whatsappDeliveryRows = result.leads.map((lead, index) => ({
    id: lead.i ?? lead.phone ?? index,
    name: lead.name,
    phone: lead.phone,
    ...getWhatsappDeliveryStatus(lead, whatsappDeliveryStatuses, getLeadSerialNo(lead, index)),
  }))

  function handleUploaded(data) {
    setResult(data)
    setTab('all')
    setSelLoc(null)
    setWhatsappStatus(null)
    setWhatsappResponses({})
    setWhatsappDeliveryStatuses({})
    setWhatsappDeliverySummary(null)
    setLastRefreshAt(new Date().toISOString())
    setLastImportSource('File upload')
  }

  async function handleSendWhatsApp() {
    if (!whatsappOn || result.leads.length === 0 || whatsappSending) return

    setWhatsappSending(true)
    setWhatsappStatus(null)
    setWhatsappResponses({})
    setWhatsappDeliveryStatuses({})
    setWhatsappDeliverySummary(null)
    try {
      const response = await fetch(N8N_LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_whatsapp_all' }),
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
      const responseEnvelope = Array.isArray(responseData)
        ? responseData[0]?.body ?? responseData[0]
        : responseData?.body ?? responseData
      if (responseEnvelope?.success === false) {
        throw new Error(getWhatsappResponseMessage(responseEnvelope) || 'WhatsApp send failed.')
      }
      setWhatsappResponses(mapWhatsappResponses(responseData))
      setWhatsappDeliveryStatuses(mapWhatsappDeliveryStatuses(responseData))
      setWhatsappDeliverySummary(getWhatsappDeliverySummary(responseData))
      setWhatsappStatus({
        text: getWhatsappResponseMessage(responseEnvelope) || `WhatsApp sent to ${result.leads.length} leads.`,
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

  async function handleFetchSheets(force = false) {
    if ((!sheetsOn && !force) || sheetsFetching) return
    if (force) setSheetsOn(true)

    setSheetsFetching(true)
    setSheetsStatus(null)
    try {
      const response = await fetch(N8N_LEAD_WEBHOOK_URL, {
        method: 'POST',
        body: new URLSearchParams({ action: 'google_sheets' }),
      })
      const responseText = await response.text()
      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) {
          throw new Error(N8N_DOWNSTREAM_ERROR_MESSAGE)
        }
        let detail = ''
        try {
          const errorData = JSON.parse(responseText)
          detail = errorData?.message ?? errorData?.error ?? errorData?.description ?? ''
        } catch {
          detail = responseText.trim().slice(0, 240)
        }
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
        throw new Error(responseData?.message || 'Google Sheets fetch failed.')
      }

      const data = normalizeN8nResult(responseData)
      const syncedAt = new Date().toISOString()
      setResult(data)
      setTab('all')
      setSelLoc(null)
      setWhatsappResponses({})
      setWhatsappStatus(null)
      setWhatsappDeliveryStatuses({})
      setWhatsappDeliverySummary(null)
      setSheetsConnected(true)
      setLastRefreshAt(syncedAt)
      setLastImportSource('Google Sheets')
      setSheetsStatus({
        text: `Successfully imported ${data.leads.length} records from Google Sheets.`,
        error: false,
      })
    } catch (error) {
      setSheetsConnected(false)
      setSheetsStatus({
        text: error instanceof TypeError && /fetch|network/i.test(error.message)
          ? N8N_DOWNSTREAM_ERROR_MESSAGE
          : error instanceof Error && error.message === N8N_DOWNSTREAM_ERROR_MESSAGE
            ? N8N_DOWNSTREAM_ERROR_MESSAGE
          : error instanceof Error ? error.message : 'Could not fetch Google Sheets data.',
        error: true,
      })
    } finally {
      setSheetsFetching(false)
    }
  }

  const sheetsConnectionText = sheetsFetching
    ? 'Syncing'
    : !sheetsOn
      ? 'Disconnected'
      : sheetsStatus?.error
        ? 'Failed'
        : sheetsConnected
          ? 'Connected'
          : 'Disconnected'

  return (
    <div className="app">
      <Sidebar
        onUpload={() => setUploadOpen(true)}
        totalLeads={dashboardResult.leads.length}
        whatsappOn={whatsappOn}
        onWhatsappChange={() => setWhatsappOn((value) => !value)}
        voiceOn={voiceOn}
        onVoiceChange={() => setVoiceOn((value) => !value)}
        sheetsOn={sheetsOn}
        onSheetsChange={() => setSheetsOn((value) => !value)}
        sheetsFetching={sheetsFetching}
        sheetsConnected={sheetsConnected}
        sheetsStatus={sheetsStatus}
        onFetchSheets={() => handleFetchSheets()}
        whatsappSending={whatsappSending}
        whatsappStatus={whatsappStatus}
        onSendWhatsapp={handleSendWhatsApp}
      />

      <main className="main">
        <header className="top">
          <div>
            <h1>Real Estate CRM Dashboard</h1>
            <p>Lead management and sales automation</p>
          </div>
          <div className="top-right">
            <label className="date-filter">
              <span>Date range</span>
              <div className="date-filter-control">
                <CalendarDays size={15} aria-hidden="true" />
                <select value={dateRange} onChange={(event) => setDateRange(event.target.value)}>
                  <option value="all">All time</option>
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                </select>
              </div>
            </label>
            <div className="user">
              <div className="avatar" aria-hidden="true">R</div>
              <div>
                <b>CP Rohan Sir</b>
                <span>Channel Partner</span>
              </div>
            </div>
          </div>
        </header>

        <Stats summary={dashboardResult.summary} leads={dashboardResult.leads} />
        <Analytics
          totals={dashboardResult.totals}
          priceGroups={dashboardResult.priceGroups}
          whatsappDeliveryRows={whatsappDeliveryRows}
          whatsappDeliverySummary={whatsappDeliverySummary}
          showWhatsappResults={whatsappStatus !== null && !whatsappSending}
        />
        <LocationSection
          locations={dashboardResult.locations}
          priceCounts={dashboardResult.priceCounts}
          priceGroups={dashboardResult.priceGroups}
          leads={dashboardResult.leads}
          tab={tab}
          setTab={setTab}
          selLoc={selLoc}
          setSelLoc={setSelLoc}
        />

        <section className="card system-health">
          <div className="system-health-heading">
            <span className={`health-indicator ${sheetsConnectionText.toLowerCase()}`} />
            <div>
              <h2>System health &amp; data refresh</h2>
              <p>Google Sheets: {sheetsConnectionText}</p>
            </div>
          </div>
          <div className="system-health-metrics">
            <div><small>Latest source</small><b>{lastImportSource || 'No data imported yet'}</b></div>
            <div>
              <small>Last refresh</small>
              <b>{lastRefreshAt ? new Date(lastRefreshAt).toLocaleString('en-IN') : '—'}</b>
            </div>
          </div>
          <button
            type="button"
            className="btn"
            disabled={sheetsFetching}
            onClick={() => handleFetchSheets(true)}
          >
            <RefreshCw size={15} aria-hidden="true" />
            {sheetsFetching ? 'Refreshing...' : 'Refresh from Google Sheets'}
          </button>
        </section>

        <FollowUpTable leads={leadsWithWhatsappResponses} />
        <WhatsappReplies />
        <LeadTable
          leads={leadsWithWhatsappResponses}
          priceGroups={dashboardResult.priceGroups}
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
