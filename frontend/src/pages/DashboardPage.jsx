import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import {
  setDashboardStats, setTrendData, setLoadingStats
} from '../redux/fraudSlice.js'
import { fetchDashboardStats, fetchTransactionTrend } from '../services/fraudService.js'
import { formatAmount, formatTimeAgo } from '../utils/formatDate.js'
import StatusBadge from '../components/StatusBadge.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import useFraudAlerts from '../hooks/useFraudAlerts.js'

const StatCard = ({ label, value, sub, accent }) => (
  <div style={{
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '10px',
    padding: '18px 20px'
  }}>
    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
      {label}
    </div>
    <div style={{ fontSize: '24px', fontWeight: 500, color: accent || 'var(--color-text-primary)', marginBottom: '4px' }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{sub}</div>}
  </div>
)

const DashboardPage = () => {
  const dispatch = useDispatch()
  const { dashboardStats, trendData, loadingStats } = useSelector(state => state.fraud)
  const { liveAlerts } = useFraudAlerts()
  const [statsError, setStatsError] = useState(null)

  useEffect(() => {
    const load = async () => {
      dispatch(setLoadingStats(true))
      try {
        const [stats, trend] = await Promise.all([
          fetchDashboardStats(),
          fetchTransactionTrend(7)
        ])
        dispatch(setDashboardStats(stats))
        dispatch(setTrendData(trend))
      } catch (err) {
        setStatsError('Failed to load dashboard data.')
      }
    }
    load()
  }, [dispatch])

  // fallback mock data for local dev when backend is not connected
  const stats = dashboardStats || {
    totalTransactions: 0,
    blockedToday: 0,
    fraudRate: 0,
    avgResponseMs: 0
  }

  const trend = trendData

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>Dashboard</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Live overview of transaction activity and fraud signals.
        </p>
      </div>

      {loadingStats && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--color-text-muted)', fontSize: '13px' }}>
          <LoadingSpinner size={14} /> Loading stats...
        </div>
      )}

      {/* stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        <StatCard
          label="Total transactions"
          value={stats.totalTransactions?.toLocaleString('en-IN')}
          sub="last 7 days"
        />
        <StatCard
          label="Blocked today"
          value={stats.blockedToday}
          sub="transactions blocked"
          accent="var(--color-danger)"
        />
        <StatCard
          label="Fraud rate"
          value={`${stats.fraudRate}%`}
          sub="of all transactions"
          accent="var(--color-warning)"
        />
        <StatCard
          label="Avg response"
          value={`${stats.avgResponseMs}ms`}
          sub="LangGraph agent"
          accent="var(--color-success)"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '18px', alignItems: 'start' }}>
        {/* trend chart */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '20px 20px 12px'
        }}>
          <div style={{ fontSize: '13.5px', fontWeight: 500, marginBottom: '18px' }}>Transaction trend — last 7 days</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9a9a96' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9a9a96' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ fontSize: '12px', borderRadius: '7px', border: '1px solid var(--color-border)', boxShadow: 'none' }}
              />
              <Line type="monotone" dataKey="allowed" stroke="#1a56db" strokeWidth={2} dot={false} name="Allowed" />
              <Line type="monotone" dataKey="blocked" stroke="#dc2626" strokeWidth={2} dot={false} name="Blocked" />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: '18px', marginTop: '10px' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 2, backgroundColor: '#1a56db', display: 'inline-block', borderRadius: 1 }} />
              Allowed
            </span>
            <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 2, backgroundColor: '#dc2626', display: 'inline-block', borderRadius: 1 }} />
              Blocked
            </span>
          </div>
        </div>

        {/* live alerts feed */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '13.5px', fontWeight: 500 }}>Live alerts</span>
            <span style={{
              width: 8, height: 8, borderRadius: '50%', backgroundColor: '#16a34a',
              boxShadow: '0 0 0 3px #dcfce7'
            }} />
          </div>

          {liveAlerts.length === 0 ? (
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', padding: '24px 0' }}>
              No alerts yet. Listening...
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {liveAlerts.slice(0, 8).map((alert, i) => (
                <div key={i} style={{
                  padding: '10px 12px',
                  borderRadius: '7px',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 500 }}>
                      {formatAmount(alert.amount)}
                    </span>
                    <StatusBadge status={alert.severity} />
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                    {alert.merchant} · {formatTimeAgo(alert.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
