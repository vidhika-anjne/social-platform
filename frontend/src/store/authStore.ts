import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { decodeJwtPayload } from '@/lib/jwt'
import type { AuthResponse, ProfileResponse, UserRole } from '@/types/pulse'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  userId: string | null
  email: string | null
  name: string | null
  role: UserRole | null
  profile: ProfileResponse | null
  setSession: (auth: AuthResponse) => void
  setProfile: (profile: ProfileResponse | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      userId: null,
      email: null,
      name: null,
      role: null,
      profile: null,

      setSession: (auth) => {
        const claims = decodeJwtPayload(auth.accessToken)
        set({
          accessToken: auth.accessToken,
          refreshToken: auth.refreshToken,
          userId: claims?.sub ?? null,
          email: auth.email || claims?.email || null,
          name: auth.name || claims?.name || null,
          role: auth.role || claims?.role || 'USER',
        })
      },

      setProfile: (profile) => set({ profile }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          userId: null,
          email: null,
          name: null,
          role: null,
          profile: null,
        }),
    }),
    {
      name: 'pulse-auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        userId: state.userId,
        email: state.email,
        name: state.name,
        role: state.role,
      }),
    }
  )
)
