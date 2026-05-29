import { createContext, useContext, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { setUser, clearUser } from '../redux/authSlice.js'
import { login as loginService, logout as logoutService, getCurrentUser } from '../services/authService.js'
import { isLoggedIn ,clearTokens} from '../utils/tokenStorage.js'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch()
  const [initializing, setInitializing] = useState(true)

  // on mount, try to restore session
  useEffect(() => {
    const restore = async () => {
      if (isLoggedIn()) {
        try {
          const user = await getCurrentUser()
          dispatch(setUser(user))
        } catch (err) {
          dispatch(clearUser())
          clearTokens()
        }
      }
      setInitializing(false)
    }
    restore()
  }, [dispatch])

  const login = async (email, password) => {
    const user = await loginService(email, password)
    dispatch(setUser(user))
    return user
  }

  const logout = async () => {
    await logoutService()
    dispatch(clearUser())
  }

  if (initializing) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <LoadingSpinner size={28} />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => useContext(AuthContext)
