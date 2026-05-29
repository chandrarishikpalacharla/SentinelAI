import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'

const MainLayout = ({ children }) => {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div style={{
        marginLeft: 'var(--sidebar-width)',
        flex: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <Navbar />
        <main style={{
          marginTop: 'var(--navbar-height)',
          padding: '28px 28px',
          flex: 1
        }}>
          {children}
        </main>
      </div>
    </div>
  )
}

export default MainLayout
