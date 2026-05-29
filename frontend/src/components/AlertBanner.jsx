import { useState } from 'react'

const typeConfig = {
  success: { bg: '#f0fdf4', border: '#bbf7d0', color: '#14532d', icon: '✓' },
  error: { bg: '#fef2f2', border: '#fecaca', color: '#991b1b', icon: '✕' },
  warning: { bg: '#fffbeb', border: '#fed7aa', color: '#92400e', icon: '!' },
  info: { bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af', icon: 'i' }
}

const AlertBanner = ({ type = 'info', message, onClose }) => {
  const [visible, setVisible] = useState(true)
  const config = typeConfig[type]

  if (!visible) return null

  const handleClose = () => {
    setVisible(false)
    onClose?.()
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      padding: '12px 14px',
      borderRadius: '8px',
      border: `1px solid ${config.border}`,
      backgroundColor: config.bg,
      color: config.color,
      fontSize: '13.5px',
      marginBottom: '16px'
    }}>
      <span style={{ fontWeight: 600, flexShrink: 0 }}>{config.icon}</span>
      <span style={{ flex: 1 }}>{message}</span>
      {onClose && (
        <button
          onClick={handleClose}
          style={{ color: config.color, opacity: 0.6, fontSize: '16px', lineHeight: 1, cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          ×
        </button>
      )}
    </div>
  )
}

export default AlertBanner
