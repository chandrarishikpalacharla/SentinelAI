import { useSelector } from 'react-redux'
import useAuth from '../hooks/useAuth.js'

const Navbar = () => {
  const { user } = useSelector(state => state.auth)
  const { logout } = useAuth()

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <header style={{
      height: 'var(--navbar-height)',
      position: 'fixed',
      top: 0,
      left: 'var(--sidebar-width)',
      right: 0,
      backgroundColor: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 99
    }}>
      <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '13.5px', fontWeight: 500 }}>{user?.name || 'User'}</div>
          <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>{user?.email || ''}</div>
        </div>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          backgroundColor: 'var(--color-accent-light)',
          color: 'var(--color-accent-text)',
          fontWeight: 600,
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {initials}
        </div>
        <button
          onClick={logout}
          style={{
            fontSize: '12.5px',
            color: 'var(--color-text-muted)',
            padding: '5px 10px',
            borderRadius: '6px',
            border: '1px solid var(--color-border)',
            cursor: 'pointer',
            transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

export default Navbar
