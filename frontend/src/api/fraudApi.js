import axiosInstance from './axiosConfig.js'

export const getTransactionsApi = async (params = {}) => {
  const response = await axiosInstance.get('/api/transactions', { params })
  return response.data
}

export const getTransactionByIdApi = async (id) => {
  const response = await axiosInstance.get(`/api/transactions/${id}`)
  return response.data
}

export const getAlertsApi = async (params = {}) => {
  const response = await axiosInstance.get('/api/alerts', { params })
  return response.data
}

export const resolveAlertApi = async (alertId) => {
  const response = await axiosInstance.put(`/api/alerts/${alertId}/resolve`)
  return response.data
}

export const getDashboardStatsApi = async () => {
  const response = await axiosInstance.get('/api/dashboard/stats')
  return response.data
}

export const getTransactionTrendApi = async (days = 7) => {
  const response = await axiosInstance.get('/api/dashboard/trend', { params: { days } })
  return response.data
}

export const submitTransactionApi = async (data) => {
  const res = await axiosInstance.post('/api/transactions', data)
  return res.data
}

export const deleteTransactionApi = async (id) => {
    await axiosInstance.delete(`/api/transactions/${id}`)
}

export const queryAgentApi = async (question, userId) => {
    const res = await axiosInstance.post('/api/query', {
        question,
        userId
    })
    return res.data
}