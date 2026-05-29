import { useState } from 'react'
import { useSelector } from 'react-redux'
import AlertBanner from '../components/AlertBanner.jsx'

const Section = ({ title, description, children }) => (
  <div style={{
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '10px',
    padding: '20px 22px',
    marginBottom: '18px'
  }}>
    <div style={{ marginBottom: '16px' }}>
      <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '3px' }}>{title}</div>
      {description && (
        <div style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>{description}</div>
      )}
    </div>
    {children}
  </div>
)

const FieldRow = ({ label, value, editable, onChange }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid var(--color-border)',
    gap: '16px'
  }}>
    <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', minWidth: '180px' }}>{label}</div>
    {editable ? (
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          flex: 1,
          maxWidth: '320px',
          padding: '6px 10px',
          fontSize: '13px',
          border: '1px solid var(--color-border)',
          borderRadius: '6px',
          outline: 'none',
          backgroundColor: 'var(--color-bg)',
          color: 'var(--color-text-primary)'
        }}
      />
    ) : (
      <div style={{ fontSize: '13px', color: 'var(--color-text-primary)', flex: 1, maxWidth: '320px' }}>{value}</div>
    )}
  </div>
)

const Toggle = ({ label, description, checked, onChange }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid var(--color-border)'
  }}>
    <div>
      <div style={{ fontSize: '13px', fontWeight: 500 }}>{label}</div>
      {description && <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{description}</div>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 40,
        height: 22,
        borderRadius: '99px',
        border: 'none',
        backgroundColor: checked ? '#1a56db' : 'var(--color-border)',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background 0.2s',
        flexShrink: 0
      }}
    >
      <span style={{
        position: 'absolute',
        top: '3px',
        left: checked ? '21px' : '3px',
        width: 16,
        height: 16,
        borderRadius: '50%',
        backgroundColor: '#fff',
        transition: 'left 0.2s'
      }} />
    </button>
  </div>
)

const SettingsPage = () => {
  const { user } = useSelector(state => state.auth)
  const [name, setName] = useState(user?.name || 'Admin User')
  const [email] = useState(user?.email || 'admin@company.com')
  const [saved, setSaved] = useState(false)

  const [emailAlerts, setEmailAlerts] = useState(true)
  const [blockHighRisk, setBlockHighRisk] = useState(true)
  const [requireReview, setRequireReview] = useState(false)
  const [autoResolve, setAutoResolve] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div>
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>Settings</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Manage your profile and fraud detection preferences.
        </p>
      </div>

      {saved && (
        <AlertBanner type="success" message="Settings saved successfully." onClose={() => setSaved(false)} />
      )}

      <Section
        title="Profile"
        description="Your account information."
      >
        <FieldRow label="Full name" value={name} editable onChange={setName} />
        <FieldRow label="Email" value={email} />
        <FieldRow label="Role" value={user?.role || 'Admin'} />
        <div style={{ paddingTop: '14px' }}>
          <button
            onClick={handleSave}
            style={{
              padding: '7px 18px',
              borderRadius: '7px',
              backgroundColor: '#1a56db',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Save changes
          </button>
        </div>
      </Section>

      <Section
        title="Alert preferences"
        description="Configure how and when you get notified about fraud events."
      >
        <Toggle
          label="Email alerts"
          description="Receive an email for every CRITICAL or HIGH severity alert."
          checked={emailAlerts}
          onChange={setEmailAlerts}
        />
        <Toggle
          label="Auto-block high-risk transactions"
          description="LangGraph agent immediately blocks CRITICAL-severity transactions without human review."
          checked={blockHighRisk}
          onChange={setBlockHighRisk}
        />
        <Toggle
          label="Require manual review for MEDIUM alerts"
          description="MEDIUM-severity transactions are held in PENDING state until a team member reviews them."
          checked={requireReview}
          onChange={setRequireReview}
        />
        <Toggle
          label="Auto-resolve LOW severity alerts"
          description="LOW alerts are automatically closed after 24 hours if no action is taken."
          checked={autoResolve}
          onChange={setAutoResolve}
        />
      </Section>

      <Section
        title="System info"
        description="Read-only environment details."
      >
        <FieldRow label="Backend" value="Spring Boot — localhost:8080" />
        <FieldRow label="Agent" value="LangGraph fraud detection pipeline" />
        <FieldRow label="Vector DB" value="pgvector (PostgreSQL)" />
        <FieldRow label="Message queue" value="Apache Kafka" />
        <FieldRow label="Cache" value="Redis" />
        <FieldRow label="Frontend version" value="1.0.0" />
      </Section>
    </div>
  )
}

export default SettingsPage
