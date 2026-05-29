import { createSlice } from '@reduxjs/toolkit'

const fraudSlice = createSlice({
  name: 'fraud',
  initialState: {
    transactions: [],
    alerts: [],
    dashboardStats: null,
    trendData: [],
    loadingTransactions: false,
    loadingAlerts: false,
    loadingStats: false,
    error: null,
    // real-time alerts from WebSocket
    liveAlerts: []
  },
  reducers: {
    setTransactions(state, action) {
      state.transactions = action.payload
      state.loadingTransactions = false
    },
    setAlerts(state, action) {
      state.alerts = action.payload
      state.loadingAlerts = false
    },
    setDashboardStats(state, action) {
      state.dashboardStats = action.payload
      state.loadingStats = false
    },
    setTrendData(state, action) {
      state.trendData = action.payload
    },
    setLoadingTransactions(state, action) {
      state.loadingTransactions = action.payload
    },
    setLoadingAlerts(state, action) {
      state.loadingAlerts = action.payload
    },
    setLoadingStats(state, action) {
      state.loadingStats = action.payload
    },
    setError(state, action) {
      state.error = action.payload
    },
    addLiveAlert(state, action) {
      // keep last 50 live alerts
      state.liveAlerts = [action.payload, ...state.liveAlerts].slice(0, 50)
    },
    removeTransaction: (state, action) => {
    state.transactions = state.transactions.filter(t => t.id !== action.payload)
    },
    resolveAlertInStore(state, action) {
      const alertId = action.payload
      state.alerts = state.alerts.map(a =>
        a.alertId === alertId ? { ...a, resolved: true } : a
      )
    }
  }
})

export const {
  setTransactions,
  setAlerts,
  setDashboardStats,
  setTrendData,
  setLoadingTransactions,
  setLoadingAlerts,
  setLoadingStats,
  setError,
  addLiveAlert,
  removeTransaction,
  resolveAlertInStore
} = fraudSlice.actions

export default fraudSlice.reducer
