import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const { accessToken, logout } = useAuthStore.getState()
      if (accessToken) {
        logout()
      }
    }
    return Promise.reject(error)
  }
)
