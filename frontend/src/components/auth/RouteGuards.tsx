import { Navigate, Outlet } from 'react-router-dom'
import { isJwtExpired } from '@/lib/jwt'
import { useAuthStore } from '@/store/authStore'

export function RequireAuth() {
  const { accessToken } = useAuthStore()
  if (!accessToken || isJwtExpired(accessToken)) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function GuestOnly() {
  const { accessToken } = useAuthStore()
  if (accessToken && !isJwtExpired(accessToken)) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
