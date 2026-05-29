import { loginApi, logoutApi, getMeApi } from '../api/authApi.js'
import { saveToken, saveRefreshToken, clearTokens } from '../utils/tokenStorage.js'

export const login = async (email, password) => {
  const data = await loginApi(email, password)
  saveToken(data.accessToken)
  saveRefreshToken(data.refreshToken)
  return data.user
}

export const logout = async () => {
  try {
    await logoutApi()
  } catch (err) {
    // still clear local tokens even if server call fails
    console.warn('Logout API failed, clearing tokens locally', err)
  } finally {
    clearTokens()
  }
}

export const getCurrentUser = async () => {
  const data = await getMeApi()
  return data
}
