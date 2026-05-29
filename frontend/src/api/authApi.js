import axiosInstance from './axiosConfig.js'

export const loginApi = async (email, password) => {
  const response = await axiosInstance.post('/auth/login', { email, password })
  return response.data
}

export const refreshTokenApi = async (refreshToken) => {
  const response = await axiosInstance.post('/auth/refresh', { refreshToken })
  return response.data
}

export const logoutApi = async () => {
  const response = await axiosInstance.post('/auth/logout')
  return response.data
}

export const getMeApi = async () => {
  const response = await axiosInstance.get('/auth/me')
  return response.data
}
