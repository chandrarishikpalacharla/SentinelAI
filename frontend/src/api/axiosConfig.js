import axios from 'axios'
import { API_BASE_URL } from '../utils/constants.js'
import { getToken, getRefreshToken, saveToken, clearTokens } from '../utils/tokenStorage.js'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// attach JWT to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// auto refresh on 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const refreshToken = getRefreshToken()
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
        saveToken(res.data.accessToken)
        original.headers.Authorization = `Bearer ${res.data.accessToken}`
        return axiosInstance(original)
      } catch (refreshError) {
        clearTokens()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
