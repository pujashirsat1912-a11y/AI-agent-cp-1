const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
}

export const BuildingIcon = ({ size = 22 }) => (
  <svg {...base} width={size} height={size} aria-hidden="true">
    <path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16" />
    <path d="M15 9h4a1 1 0 0 1 1 1v11" />
    <path d="M8 8h3M8 12h3M8 16h3M3 21h18" />
  </svg>
)

export const DashboardIcon = ({ size = 18 }) => (
  <svg {...base} width={size} height={size} aria-hidden="true">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
)

export const UploadIcon = ({ size = 18 }) => (
  <svg {...base} width={size} height={size} aria-hidden="true">
    <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
  </svg>
)

export const ChatIcon = ({ size = 18, color = '#4ade80' }) => (
  <svg {...base} width={size} height={size} stroke={color} aria-hidden="true">
    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12z" />
  </svg>
)

export const MicIcon = ({ size = 18, color = '#a78bfa' }) => (
  <svg {...base} width={size} height={size} stroke={color} aria-hidden="true">
    <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
    <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
  </svg>
)
