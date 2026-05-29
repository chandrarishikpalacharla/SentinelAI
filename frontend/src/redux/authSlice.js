import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isLoggedIn: false,
    loading: false,
    error: null
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload
      state.isLoggedIn = true
      state.error = null
    },
    clearUser(state) {
      state.user = null
      state.isLoggedIn = false
    },
    setLoading(state, action) {
      state.loading = action.payload
    },
    setError(state, action) {
      state.error = action.payload
      state.loading = false
    }
  }
})

export const { setUser, clearUser, setLoading, setError } = authSlice.actions
export default authSlice.reducer
