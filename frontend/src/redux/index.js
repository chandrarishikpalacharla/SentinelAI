import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice.js'
import fraudReducer from './fraudSlice.js'

const store = configureStore({
  reducer: {
    auth: authReducer,
    fraud: fraudReducer
  }
})

export default store
