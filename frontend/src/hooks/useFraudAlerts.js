import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addLiveAlert } from '../redux/fraudSlice.js'
import useWebSocket from './useWebSocket.js'

const useFraudAlerts = () => {
  const dispatch = useDispatch()
  const liveAlerts = useSelector(state => state.fraud.liveAlerts)

  // Spring Boot publishes to /topic/fraud-alerts
  // React subscribes to the same path via STOMP
  const handleMessage = useCallback((data) => {
    if (data.type === 'FRAUD_ALERT') {
      dispatch(addLiveAlert(data.payload))
    }
  }, [dispatch])

  useWebSocket('/topic/fraud-alerts', handleMessage)

  return { liveAlerts }
}

export default useFraudAlerts
