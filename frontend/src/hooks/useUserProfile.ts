import { useQuery } from '@tanstack/react-query'
import { fetchUserProfile } from '@/services/userApi'
import { useAuthStore } from '@/store/authStore'
import type { ProfileResponse } from '@/types/pulse'

export function useUserProfile(userId?: string) {
  const { accessToken, userId: myId, profile: myProfile } = useAuthStore()

  return useQuery<ProfileResponse | null>({
    queryKey: ['users', 'profile', userId],
    queryFn: async () => {
      if (!userId) return null
      if (userId === myId && myProfile) return myProfile
      try {
        return await fetchUserProfile(userId)
      } catch {
        return null
      }
    },
    enabled: Boolean(userId && accessToken),
    staleTime: 1000 * 60 * 5,
    retry: false,
  })
}
