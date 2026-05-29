import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext.jsx'
import AlertBanner from '../components/AlertBanner.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  fontSize: '13.5px',
  border: '1px solid var(--color-border)',
  borderRadius: '7px',
  outline: 'none',
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-text-primary)',
  transition: 'border-color 0.15s'
}

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { login } = useAuthContext()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
        <span style={{
          width: 34,
          height: 34,
          borderRadius: '9px',
          backgroundColor: '#1a56db',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '15px',
          color: '#fff',
          fontWeight: 700
        }}>S</span>
        <span style={{ fontWeight: 600, fontSize: '16px', letterSpacing: '-0.3px' }}>SentinelAI</span>
      </div>

      <h1 style={{ fontSize: '20px', fontWeight: 500, marginBottom: '6px' }}>Sign in</h1>
      <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
        Enter your credentials to access the dashboard.
      </p>

      {error && <AlertBanner type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, marginBottom: '6px', color: 'var(--color-text-secondary)' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@company.com"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          />
        </div>

        <div style={{ marginBottom: '22px' }}>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, marginBottom: '6px', color: 'var(--color-text-secondary)' }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '7px',
            backgroundColor: loading ? '#93c5fd' : '#1a56db',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 500,
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'background 0.15s'
          }}
        >
          {loading && <LoadingSpinner size={16} color="#fff" />}
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage
