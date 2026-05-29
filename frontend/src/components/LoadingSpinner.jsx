const LoadingSpinner = ({ size = 20, color = 'var(--color-accent)' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    style={{ animation: 'spin 0.7s linear infinite' }}
  >
    <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    <path d="M12 2a10 10 0 0 1 10 10" />
  </svg>
)

export default LoadingSpinner
