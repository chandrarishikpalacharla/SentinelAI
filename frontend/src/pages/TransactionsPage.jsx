import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setTransactions, setLoadingTransactions, removeTransaction } from '../redux/fraudSlice.js'
import { fetchTransactions, submitTransaction, deleteTransaction } from '../services/fraudService.js'
import { formatDateTime, formatAmount } from '../utils/formatDate.js'
import StatusBadge from '../components/StatusBadge.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const PAGE_SIZE = 15

const inputStyle = {
  padding: '7px 11px',
  fontSize: '13px',
  border: '1px solid var(--color-border)',
  borderRadius: '7px',
  outline: 'none',
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-text-primary)'
}

const TransactionsPage = () => {
  const dispatch = useDispatch()
  const { transactions, loadingTransactions } = useSelector(state => state.fraud)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({ amount: '', merchant: '', deviceId: '' })
  const [formError, setFormError] = useState(null)
  const [deleting, setDeleting] = useState(null)   // ← NEW

  const handleDelete = async (id) => {             // ← NEW
    if (!window.confirm(`Delete transaction ${id}?`)) return
    setDeleting(id)
    try {
      await deleteTransaction(id)
      dispatch(removeTransaction(id))
    } catch {
      alert('Failed to delete.')
    } finally {
      setDeleting(null)
    }
  }

  const handleSubmit = async () => {
    if (!formData.amount || !formData.merchant) {
      setFormError('Amount and merchant are required.')
      return
    }
    setSubmitting(true)
    setFormError(null)
    try {
      await submitTransaction({
        amount: parseFloat(formData.amount),
        merchant: formData.merchant,
        deviceId: formData.deviceId || 'unknown'
      })
      setShowForm(false)
      setFormData({ amount: '', merchant: '', deviceId: '' })
      setTimeout(async () => {
        const data = await fetchTransactions()
        dispatch(setTransactions(data))
      }, 3000)
    } catch (err) {
      setFormError('Failed to submit. Check backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      dispatch(setLoadingTransactions(true))
      try {
        const data = await fetchTransactions()
        dispatch(setTransactions(data))
      } catch {
        dispatch(setTransactions([]))
      }
    }
    load()
  }, [dispatch])

  const filtered = transactions.filter(t => {
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter
    const matchSearch = !search ||
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.merchant.toLowerCase().includes(search.toLowerCase()) ||
      t.userId.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const thStyle = {
    padding: '10px 14px',
    fontSize: '11.5px',
    fontWeight: 500,
    color: 'var(--color-text-muted)',
    textAlign: 'left',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    borderBottom: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-bg)',
    whiteSpace: 'nowrap'
  }

  const tdStyle = {
    padding: '11px 14px',
    fontSize: '13px',
    borderBottom: '1px solid var(--color-border)',
    color: 'var(--color-text-primary)'
  }

  return (
    <div>
      {/* header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>Transactions</h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            All payment events processed by the LangGraph fraud agent.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: '8px 16px',
            backgroundColor: '#1a56db',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer'
          }}
        >
          + New Transaction
        </button>
      </div>

      {/* submit modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div style={{
            backgroundColor: 'var(--color-surface)', borderRadius: '12px',
            padding: '28px', width: '360px', border: '1px solid var(--color-border)'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '20px' }}>Submit Transaction</h2>

            {formError && (
              <div style={{ color: '#dc2626', fontSize: '12.5px', marginBottom: '14px' }}>{formError}</div>
            )}

            {[
              { label: 'Amount (₹)', key: 'amount', placeholder: 'e.g. 5000', type: 'number' },
              { label: 'Merchant', key: 'merchant', placeholder: 'e.g. Amazon' },
              { label: 'Device ID (optional)', key: 'deviceId', placeholder: 'e.g. dev_laptop_01' }
            ].map(({ label, key, placeholder, type }) => (
              <div key={key} style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '5px' }}>
                  {label}
                </label>
                <input
                  type={type || 'text'}
                  placeholder={placeholder}
                  value={formData[key]}
                  onChange={e => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
                  style={{
                    width: '100%', padding: '8px 11px', fontSize: '13px',
                    border: '1px solid var(--color-border)', borderRadius: '7px',
                    backgroundColor: 'var(--color-bg)', color: 'var(--color-text-primary)',
                    outline: 'none', boxSizing: 'border-box'
                  }}
                />
              </div>
            ))}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                style={{
                  flex: 1, padding: '9px', backgroundColor: '#1a56db', color: '#fff',
                  border: 'none', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 500, cursor: submitting ? 'not-allowed' : 'pointer',
                  opacity: submitting ? 0.7 : 1
                }}
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
              <button
                onClick={() => { setShowForm(false); setFormError(null) }}
                style={{
                  flex: 1, padding: '9px', backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)', borderRadius: '8px',
                  fontSize: '13px', cursor: 'pointer', color: 'var(--color-text-secondary)'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by ID, merchant, user..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          style={{ ...inputStyle, width: '260px' }}
        />
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          style={inputStyle}
        >
          <option value="ALL">All statuses</option>
          <option value="ALLOWED">Allowed</option>
          <option value="BLOCKED">Blocked</option>
          <option value="PENDING">Pending</option>
        </select>
        <span style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', alignSelf: 'center', marginLeft: 'auto' }}>
          {filtered.length} results
        </span>
      </div>

      {/* table */}
      <div style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '10px',
        overflow: 'hidden'
      }}>
        {loadingTransactions ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', color: 'var(--color-text-muted)', gap: '8px' }}>
            <LoadingSpinner size={16} /> Loading transactions...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={thStyle}>Transaction ID</th>
                  <th style={thStyle}>User</th>
                  <th style={thStyle}>Merchant</th>
                  <th style={thStyle}>Amount</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Time</th>
                  <th style={thStyle}>Action</th>  {/* ← NEW */}
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-muted)', padding: '32px' }}>
                      No transactions found.
                    </td>
                  </tr>
                ) : paginated.map((txn, i) => (
                  <tr
                    key={txn.id}
                    style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--color-bg)' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'transparent' : 'var(--color-bg)'}
                  >
                    <td style={tdStyle}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                        {txn.id}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--color-text-secondary)', fontSize: '12.5px' }}>{txn.userId}</td>
                    <td style={tdStyle}>{txn.merchant}</td>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>{formatAmount(txn.amount)}</td>
                    <td style={tdStyle}><StatusBadge status={txn.status} /></td>
                    <td style={{ ...tdStyle, color: 'var(--color-text-muted)', fontSize: '12px' }}>{formatDateTime(txn.createdAt)}</td>
                    <td style={tdStyle}>  {/* ← NEW */}
                      <button
                        onClick={() => handleDelete(txn.id)}
                        disabled={deleting === txn.id}
                        style={{
                          padding: '4px 10px',
                          fontSize: '12px',
                          borderRadius: '6px',
                          border: '1px solid #fecaca',
                          backgroundColor: '#fff5f5',
                          color: '#dc2626',
                          cursor: deleting === txn.id ? 'not-allowed' : 'pointer',
                          opacity: deleting === txn.id ? 0.6 : 1
                        }}
                      >
                        {deleting === txn.id ? '...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '18px' }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '5px 12px', borderRadius: '6px',
              border: '1px solid var(--color-border)', fontSize: '12.5px',
              cursor: page === 1 ? 'not-allowed' : 'pointer',
              opacity: page === 1 ? 0.4 : 1,
              backgroundColor: 'var(--color-surface)'
            }}
          >
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              style={{
                padding: '5px 10px', borderRadius: '6px',
                border: '1px solid var(--color-border)', fontSize: '12.5px',
                cursor: 'pointer',
                backgroundColor: p === page ? '#1a56db' : 'var(--color-surface)',
                color: p === page ? '#fff' : 'var(--color-text-primary)',
                fontWeight: p === page ? 500 : 400
              }}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '5px 12px', borderRadius: '6px',
              border: '1px solid var(--color-border)', fontSize: '12.5px',
              cursor: page === totalPages ? 'not-allowed' : 'pointer',
              opacity: page === totalPages ? 0.4 : 1,
              backgroundColor: 'var(--color-surface)'
            }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}

export default TransactionsPage