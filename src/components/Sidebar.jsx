import { fmt } from '../data.js'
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

export default function Sidebar({ wa, voice, onWa, onVoice, waSent, calls, total, onUpload }) {
  const waText = `${wa ? (waSent >= total ? 'ON · All ' : 'ON · Sending · ') : 'OFF · '}${fmt(waSent)} of ${fmt(total)} sent`
  const voiceText = `${voice ? (calls >= total ? 'ON · All ' : 'ON · Calling · ') : 'OFF · '}${fmt(calls)} of ${fmt(total)} called`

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
            <div className="ctl-title"><ChatIcon /> Send WhatsApp to all</div>
            <Switch on={wa} onClick={onWa} label="Send WhatsApp message to all leads" />
          </div>
          <p className="ctl-note">Sends the intro message to every lead in the list.</p>
          <div className={`ctl-state ${wa ? 'on' : 'off'}`}>{waText}</div>
        </div>

        <div className="ctl">
          <div className="ctl-row">
            <div className="ctl-title"><MicIcon /> AI Voice Call</div>
            <Switch on={voice} onClick={onVoice} label="AI voice call to leads" />
          </div>
          <p className="ctl-note">AI agent calls leads one after another.</p>
          <div className={`ctl-state ${voice ? 'on' : 'off'}`}>{voiceText}</div>
        </div>
      </div>
    </aside>
  )
}
