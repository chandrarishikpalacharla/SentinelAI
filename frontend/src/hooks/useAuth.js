import { useSelector } from 'react-redux'
import { useAuthContext } from '../context/AuthContext.jsx'

const useAuth = () => {
  const { user, isLoggedIn, loading, error } = useSelector(state => state.auth)
  const { login, logout } = useAuthContext()

  return { user, isLoggedIn, loading, error, login, logout }
}

export default useAuth
