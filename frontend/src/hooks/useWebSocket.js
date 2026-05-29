// Spring Boot uses STOMP over SockJS — install these:
// npm install @stomp/stompjs sockjs-client

import { useEffect, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { API_BASE_URL } from '../utils/constants.js'
import { getToken } from '../utils/tokenStorage.js'

const useWebSocket = (destination, onMessage) => {
  const clientRef = useRef(null)

  const connect = useCallback(() => {
    const token = getToken()
    if (!token) return

    const client = new Client({
      // SockJS factory — Spring Boot exposes /ws with SockJS support
      webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),

      connectHeaders: {
        Authorization: `Bearer ${token}`
      },

      reconnectDelay: 3000,

      onConnect: () => {
        console.log(`[STOMP] Connected, subscribing to ${destination}`)
        client.subscribe(destination, (message) => {
          try {
            const data = JSON.parse(message.body)
            onMessage(data)
          } catch (err) {
            console.warn('[STOMP] Failed to parse message', err)
          }
        })
      },

      onDisconnect: () => {
        console.log('[STOMP] Disconnected')
      },

      onStompError: (frame) => {
        console.error('[STOMP] Error', frame)
      }
    })

    client.activate()
    clientRef.current = client
  }, [destination, onMessage])

  useEffect(() => {
    connect()
    return () => {
      clientRef.current?.deactivate()
    }
  }, [connect])
}

export default useWebSocket
