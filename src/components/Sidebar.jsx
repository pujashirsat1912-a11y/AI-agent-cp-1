import { BuildingIcon, DashboardIcon, UploadIcon, ChatIcon, MicIcon } from './Icons.jsx'
import { fmt } from '../data.js'

function Switch({ on, onClick, label }) {
  return (
    <button
      type="button"
      className="sw"
      role="switch"
      aria-checked={on}
      aria-label={label}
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
          <button type="button" className="automation-action" disabled>
            Send WhatsApp to {fmt(totalLeads)} leads
          </button>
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
