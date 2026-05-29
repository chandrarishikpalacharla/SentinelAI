import { useState } from 'react'
import { useSelector } from 'react-redux'
import { queryAgentApi } from '../api/fraudApi.js'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const SUGGESTIONS = [
  'Show all blocked transactions',
  'How many fraud alerts are unresolved?',
  'Which merchant has the most blocked transactions?',
  'Show transactions above ₹50000',
  'Show my transactions from last 7 days',
]

const QueryPage = () => {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const user = useSelector(state => state.auth.user)

  const handleQuery = async (q) => {
    const query = q || question
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await queryAgentApi(query, user?.email || '')
      if (data.error) {
        setError(data.error)
      } else {
        setResult(data)
      }
    } catch (err) {
      setError('Failed to connect to agent.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>AI Query Assistant</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Ask anything about your transactions and fraud alerts in plain English.
        </p>
      </div>

      {/* input */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleQuery()}
          placeholder="e.g. Show all blocked transactions above ₹50000"
          style={{
            flex: 1, padding: '10px 14px', fontSize: '13.5px',
            border: '1px solid var(--color-border)', borderRadius: '8px',
            backgroundColor: 'var(--color-surface)', color: 'var(--color-text-primary)',
            outline: 'none'
          }}
        />
        <button
          onClick={() => handleQuery()}
          disabled={loading}
          style={{
            padding: '10px 20px', backgroundColor: '#1a56db', color: '#fff',
            border: 'none', borderRadius: '8px', fontSize: '13px',
            fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: '8px'
          }}
        >
          {loading && <LoadingSpinner size={14} color="#fff" />}
          {loading ? 'Running...' : 'Ask'}
        </button>
      </div>

      {/* suggestions */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => { setQuestion(s); handleQuery(s) }}
            style={{
              padding: '5px 12px', fontSize: '12px', borderRadius: '99px',
              border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-secondary)', cursor: 'pointer'
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* error */}
      {error && (
        <div style={{
          padding: '12px 16px', backgroundColor: '#fff5f5', border: '1px solid #fecaca',
          borderRadius: '8px', color: '#dc2626', fontSize: '13px', marginBottom: '16px'
        }}>
          {error}
        </div>
      )}

      {/* results */}
      {result && (
        <div>
          {/* generated SQL */}
          <div style={{
            padding: '12px 16px', backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)', borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Generated SQL
            </div>
            <code style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>
              {result.sql}
            </code>
          </div>

          {/* results table */}
          {result.rows.length === 0 ? (
            <div style={{
              padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)',
              backgroundColor: 'var(--color-surface)', borderRadius: '10px',
              border: '1px solid var(--color-border)', fontSize: '13px'
            }}>
              No results found.
            </div>
          ) : (
            <div style={{
              backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
              borderRadius: '10px', overflow: 'hidden'
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                {result.rows.length} row{result.rows.length !== 1 ? 's' : ''} returned
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {result.columns.map(col => (
                        <th key={col} style={{
                          padding: '10px 14px', fontSize: '11.5px', fontWeight: 500,
                          color: 'var(--color-text-muted)', textAlign: 'left',
                          textTransform: 'uppercase', letterSpacing: '0.4px',
                          borderBottom: '1px solid var(--color-border)',
                          backgroundColor: 'var(--color-bg)', whiteSpace: 'nowrap'
                        }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, i) => (
                      <tr key={i} style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--color-bg)' }}>
                        {result.columns.map(col => (
                          <td key={col} style={{
                            padding: '10px 14px', fontSize: '12.5px',
                            borderBottom: '1px solid var(--color-border)',
                            color: 'var(--color-text-primary)', whiteSpace: 'nowrap'
                          }}>
                            {row[col] === null ? '—' : String(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default QueryPage