import { BuildingIcon, DashboardIcon, UploadIcon, ChatIcon, MicIcon } from './Icons.jsx'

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
              label="Toggle WhatsApp messages"
            />
          </div>
          <div className={`ctl-state ${whatsappOn ? 'on' : 'off'}`}>
            {whatsappOn ? 'ON' : 'OFF'}
          </div>
        </div>

        <div className="ctl">
          <div className="ctl-row">
            <div className="ctl-title"><MicIcon /> AI voice call</div>
            <Switch
              on={voiceOn}
              onClick={onVoiceChange}
              label="Toggle AI voice calls"
            />
          </div>
          <div className={`ctl-state ${voiceOn ? 'on' : 'off'}`}>
            {voiceOn ? 'ON' : 'OFF'}
          </div>
        </div>
        <p className="ctl-note">Switches show status only; no messaging or calling service is connected.</p>
      </div>
    </aside>
  )
}
