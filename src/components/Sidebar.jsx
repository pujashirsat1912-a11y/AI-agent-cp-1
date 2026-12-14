import { BuildingIcon, DashboardIcon, UploadIcon, ChatIcon, MicIcon } from './Icons.jsx'
import { fmt } from '../data.js'

function Switch({ on, onClick, label, disabled = false }) {
  return (
    <button
      type="button"
      className="sw"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    />
  )
}

export default function Sidebar({
  onUpload,
  totalLeads,
  whatsappOn,
  onWhatsappChange,
  voiceOn,
  onVoiceChange,
  sheetsOn,
  onSheetsChange,
  sheetsFetching,
  sheetsStatus,
  onFetchSheets,
  whatsappSending,
  whatsappStatus,
  onSendWhatsapp,
}) {
  return (
    <aside className="side" aria-label="Sidebar">
      <div className="brand">
        <div className="brand-mark"><BuildingIcon /></div>
        <div>
          <b>AI WORK</b>
          <span>Real Estate</span>
        </div>
      </div>

      <hr />

      <nav>
        <button type="button" className="nav-item active">
          <DashboardIcon /> Dashboard
        </button>
      </nav>

      <div>
        <p className="eyebrow">Lead management</p>
        <button type="button" className="btn-upload" onClick={onUpload}>
          <UploadIcon /> Upload Leads
        </button>
        <br />
        <div className="ctl">
          <div className="ctl-row">
            <div className="ctl-title">Get File from Google sheets</div>
            <Switch
              on={sheetsOn}
              onClick={onSheetsChange}
              label="Enable getting files from Google Sheets"
              disabled={sheetsFetching}
            />
          </div>
          <div className={`ctl-state ${sheetsOn ? 'on' : 'off'}`}>
            {sheetsOn ? 'ON' : 'OFF'}
          </div>
          <p className="ctl-note">Connect Google Sheets to fetch files.</p>
          {sheetsOn && (
            <>
              <button
                type="button"
                className={`automation-action sheets-fetch-action ${sheetsFetching ? 'is-loading' : ''}`}
                disabled={sheetsFetching}
                onClick={onFetchSheets}
              >
                {sheetsFetching && <span className="loading-spinner" aria-hidden="true" />}
                {sheetsFetching ? 'Fetching file from Google Sheets...' : 'Get Leads from Google Sheets'}
              </button>
              {sheetsStatus && (
                <p
                  className={`automation-status ${sheetsStatus.error ? 'error' : 'success'}`}
                  role={sheetsStatus.error ? 'alert' : 'status'}
                >
                  {sheetsStatus.text}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <div>
        <p className="eyebrow">AI automation</p>
        <div className="ctl">
          <div className="ctl-row">
            <div className="ctl-title"><ChatIcon /> WhatsApp messages</div>
            <Switch
              on={whatsappOn}
              onClick={onWhatsappChange}
              label="Enable WhatsApp automation"
            />
          </div>
          <div className={`ctl-state ${whatsappOn ? 'on' : 'off'}`}>
            {whatsappOn ? 'ON' : 'OFF'}
          </div>
          <p className="ctl-note">{fmt(totalLeads)} leads available to message</p>
          <button
            type="button"
            className="automation-action"
            disabled={!whatsappOn || totalLeads === 0 || whatsappSending}
            onClick={onSendWhatsapp}
          >
            {whatsappSending
              ? 'Sending WhatsApp...'
              : `Send WhatsApp to ${fmt(totalLeads)} leads`}
          </button>
          {whatsappStatus && (
            <p className={`automation-status ${whatsappStatus.error ? 'error' : 'success'}`}>
              {whatsappStatus.text}
            </p>
          )}
        </div>

        <div className="ctl">
          <div className="ctl-row">
            <div className="ctl-title"><MicIcon /> AI voice call</div>
            <Switch
              on={voiceOn}
              onClick={onVoiceChange}
              label="Enable AI voice calls"
            />
          </div>
          <div className={`ctl-state ${voiceOn ? 'on' : 'off'}`}>
            {voiceOn ? 'ON' : 'OFF'}
          </div>
          <p className="ctl-note">{fmt(totalLeads)} leads available to call</p>
          <button type="button" className="automation-action" disabled>
            Call {fmt(totalLeads)} leads
          </button>
        </div>
        <p className="ctl-note">Switches update the UI only; connect providers to send or call.</p>
      </div>
    </aside>
  )
}
