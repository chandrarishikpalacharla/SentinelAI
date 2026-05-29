import {
  getTransactionsApi,
  getAlertsApi,
  resolveAlertApi,
  getDashboardStatsApi,
  getTransactionTrendApi,
  submitTransactionApi,
  deleteTransactionApi
} from '../api/fraudApi.js'

export const fetchTransactions = async (filters = {}) => {
  return await getTransactionsApi(filters)
}

export const fetchAlerts = async (filters = {}) => {
  return await getAlertsApi(filters)
}

export const resolveAlert = async (alertId) => {
  return await resolveAlertApi(alertId)
}

export const fetchDashboardStats = async () => {
  return await getDashboardStatsApi()
}

export const fetchTransactionTrend = async (days) => {
  return await getTransactionTrendApi(days)
}

export const submitTransaction = async (data) => {
  return await submitTransactionApi(data)
}

export const deleteTransaction = async (id) => {
    return await deleteTransactionApi(id)
}