export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080'

export const TOKEN_KEY = 'sentinel_token'
export const REFRESH_TOKEN_KEY = 'sentinel_refresh'

export const TRANSACTION_STATUS = {
  ALLOWED: 'ALLOWED',
  BLOCKED: 'BLOCKED',
  PENDING: 'PENDING'
}

export const FRAUD_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
}
