import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setAlerts, setLoadingAlerts, resolveAlertInStore } from '../redux/fraudSlice.js'
import { fetchAlerts, resolveAlert } from '../services/fraudService.js'
import { formatDateTime, formatAmount, formatTimeAgo } from '../utils/formatDate.js'
import StatusBadge from '../components/StatusBadge.jsx'
import AlertBanner from '../components/AlertBanner.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const AlertsPage = () => {
  const dispatch = useDispatch()
  const { alerts, loadingAlerts } = useSelector(state => state.fraud)
  const [filter, setFilter] = useState('UNRESOLVED')
  const [resolving, setResolving] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const load = async () => {
      dispatch(setLoadingAlerts(true))
      try {
        const data = await fetchAlerts()
        dispatch(setAlerts(data))
      } catch {
        dispatch(setAlerts([]))
      }
    }
    load()
  }, [dispatch])

  //const source = alerts.length > 0 ? alerts : MOCK_ALERTS

  const filtered = alerts.filter(a => {
    if (filter === 'UNRESOLVED') return !a.resolved
    if (filter === 'RESOLVED') return a.resolved
    return true
  })

  const handleResolve = async (alertId) => {
    setResolving(alertId)
    try {
      await resolveAlert(alertId)
      dispatch(resolveAlertInStore(alertId))
      setToast({ type: 'success', message: `Alert ${alertId} marked as resolved.` })
    } catch {
      setToast({ type: 'error', message: 'Failed to resolve alert. Try again.' })
    } finally {
      setResolving(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }
  const sorted = [...filtered].sort((a, b) =>
    (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4)
  )

  const tabStyle = (active) => ({
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: active ? 500 : 400,
    cursor: 'pointer',
    border: `1px solid ${active ? '#1a56db' : 'var(--color-border)'}`,
    backgroundColor: active ? '#eff4ff' : 'var(--color-surface)',
    color: active ? '#1e40af' : 'var(--color-text-secondary)',
    transition: 'all 0.15s'
  })

  return (
    <div>
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>Fraud Alerts</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Alerts raised by the LangGraph agent. Review and resolve each one.
        </p>
      </div>

      {toast && (
        <AlertBanner type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}

      {/* tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
        {['UNRESOLVED', 'RESOLVED', 'ALL'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={tabStyle(filter === f)}>
            {f.charAt(0) + f.slice(1).toLowerCase()}
            {f === 'UNRESOLVED' && (
              <span style={{
                marginLeft: '6px',
                backgroundColor: '#dc2626',
                color: '#fff',
                borderRadius: '99px',
                fontSize: '10.5px',
                padding: '1px 6px',
                fontWeight: 600
              }}>
                {alerts.filter(a => !a.resolved).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* alert cards */}
      {loadingAlerts ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', color: 'var(--color-text-muted)', gap: '8px' }}>
          <LoadingSpinner size={16} /> Loading alerts...
        </div>
      ) : sorted.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '48px',
          color: 'var(--color-text-muted)',
          fontSize: '13.5px',
          backgroundColor: 'var(--color-surface)',
          borderRadius: '10px',
          border: '1px solid var(--color-border)'
        }}>
          No alerts in this view.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {sorted.map(alert => (
            <div
              key={alert.alertId}
              style={{
                backgroundColor: 'var(--color-surface)',
                border: `1px solid ${alert.severity === 'CRITICAL' ? '#fecaca' : 'var(--color-border)'}`,
                borderRadius: '10px',
                padding: '16px 18px',
                opacity: alert.resolved ? 0.6 : 1,
                transition: 'opacity 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <StatusBadge status={alert.resolved ? 'RESOLVED' : alert.severity} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                      {alert.alertId}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>·</span>
                    <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                      {formatTimeAgo(alert.createdAt)}
                    </span>
                  </div>

                  <div style={{ fontSize: '13.5px', fontWeight: 500, marginBottom: '4px' }}>
                    {alert.reason}
                  </div>

                  <div style={{ display: 'flex', gap: '16px', fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                    <span>{formatAmount(alert.amount)} · {alert.merchant}</span>
                    <span>User: {alert.userId}</span>
                    <span>Txn: <span style={{ fontFamily: 'var(--font-mono)' }}>{alert.transactionId}</span></span>
                  </div>
                </div>

                {!alert.resolved && (
                  <button
                    onClick={() => handleResolve(alert.alertId)}
                    disabled={resolving === alert.alertId}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '7px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-surface)',
                      fontSize: '12.5px',
                      cursor: resolving === alert.alertId ? 'not-allowed' : 'pointer',
                      color: 'var(--color-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexShrink: 0,
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}
                  >
                    {resolving === alert.alertId && <LoadingSpinner size={12} />}
                    {resolving === alert.alertId ? 'Resolving...' : 'Mark resolved'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AlertsPage
