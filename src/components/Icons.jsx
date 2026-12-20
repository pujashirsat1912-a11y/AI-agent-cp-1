import { Building2, LayoutDashboard, Upload, MessageCircle, Mic } from 'lucide-react'

export const BuildingIcon = ({ size = 22 }) => (
  <Building2 size={size} strokeWidth={1.8} aria-hidden="true" />
)

export const DashboardIcon = ({ size = 18 }) => (
  <LayoutDashboard size={size} strokeWidth={1.8} aria-hidden="true" />
)

export const UploadIcon = ({ size = 18 }) => (
  <Upload size={size} strokeWidth={1.8} aria-hidden="true" />
)

export const ChatIcon = ({ size = 18, color }) => (
  <MessageCircle size={size} color={color} strokeWidth={1.8} aria-hidden="true" />
)

export const MicIcon = ({ size = 18, color }) => (
  <Mic size={size} color={color} strokeWidth={1.8} aria-hidden="true" />
)
