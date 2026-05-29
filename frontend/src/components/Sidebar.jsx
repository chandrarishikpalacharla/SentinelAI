import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/transactions', label: 'Transactions', icon: '⇄' },
  { to: '/alerts', label: 'Alerts', icon: '⚑' },
  { to: '/query', label: 'AI Query', icon: '✦' },    
  { to: '/settings', label: 'Settings', icon: '⚙' }
]

const Sidebar = () => {
  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      position: 'fixed',
      top: 0,
      left: 0,
      backgroundColor: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100
    }}>
      {/* logo */}
      <div style={{
        padding: '18px 20px',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <span style={{
          width: 28,
          height: 28,
          borderRadius: '7px',
          backgroundColor: '#1a56db',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          color: '#fff',
          fontWeight: 600,
          flexShrink: 0
        }}>S</span>
        <span style={{ fontWeight: 600, fontSize: '14.5px', letterSpacing: '-0.2px' }}>SentinelAI</span>
      </div>

      {/* nav items */}
      <nav style={{ padding: '12px 10px', flex: 1 }}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px',
              borderRadius: '7px',
              fontSize: '13.5px',
              fontWeight: isActive ? 500 : 400,
              color: isActive ? 'var(--color-accent-text)' : 'var(--color-text-secondary)',
              backgroundColor: isActive ? 'var(--color-accent-light)' : 'transparent',
              textDecoration: 'none',
              marginBottom: '2px',
              transition: 'all 0.15s ease'
            })}
          >
            <span style={{ fontSize: '15px', width: 18, textAlign: 'center' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* bottom hint */}
      <div style={{
        padding: '14px 20px',
        borderTop: '1px solid var(--color-border)',
        fontSize: '11.5px',
        color: 'var(--color-text-muted)'
      }}>
        Fraud Detection v1.0
      </div>
    </aside>
  )
}

export default Sidebar
