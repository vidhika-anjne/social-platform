import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { isJwtExpired } from '@/lib/jwt'
import { fetchMyProfile } from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'

/**
 * Validates the stored JWT on startup and keeps the authenticated user's profile synced.
 */
export function useSessionSync() {
  const { accessToken, userId, setProfile, logout } = useAuthStore()

  useEffect(() => {
    if (accessToken && isJwtExpired(accessToken)) {
      logout()
    }
  }, [accessToken, logout])

  const query = useQuery({
    queryKey: ['users', 'me', userId],
    queryFn: fetchMyProfile,
    enabled: Boolean(accessToken && !isJwtExpired(accessToken)),
    retry: 1,
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (query.data) {
      setProfile(query.data)
    }
  }, [query.data, setProfile])

  return query
}
