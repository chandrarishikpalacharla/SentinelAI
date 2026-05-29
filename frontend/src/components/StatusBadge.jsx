const statusConfig = {
  ALLOWED: { label: 'Allowed', bg: '#f0fdf4', color: '#14532d', dot: '#16a34a' },
  BLOCKED: { label: 'Blocked', bg: '#fef2f2', color: '#991b1b', dot: '#dc2626' },
  PENDING: { label: 'Pending', bg: '#fffbeb', color: '#92400e', dot: '#d97706' },
  LOW: { label: 'Low', bg: '#f0fdf4', color: '#14532d', dot: '#16a34a' },
  MEDIUM: { label: 'Medium', bg: '#fffbeb', color: '#92400e', dot: '#d97706' },
  HIGH: { label: 'High', bg: '#fff7ed', color: '#9a3412', dot: '#ea580c' },
  CRITICAL: { label: 'Critical', bg: '#fef2f2', color: '#991b1b', dot: '#dc2626' },
  RESOLVED: { label: 'Resolved', bg: '#f8f8f6', color: '#5a5a56', dot: '#9a9a96' }
}

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { label: status, bg: '#f8f8f6', color: '#5a5a56', dot: '#9a9a96' }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '3px 9px',
      borderRadius: '99px',
      fontSize: '12px',
      fontWeight: '500',
      backgroundColor: config.bg,
      color: config.color,
      whiteSpace: 'nowrap'
    }}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: config.dot,
        flexShrink: 0
      }} />
      {config.label}
    </span>
  )
}

export default StatusBadge
