import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useSessionSync } from '@/hooks/useSessionSync'
import { useAuthStore } from '@/store/authStore'
import { LeftNavRail } from '@/components/layout/LeftNavRail'
import { RightDiscoveryRail } from '@/components/layout/RightDiscoveryRail'
import { MobileBottomNav, MobileTopHeader } from '@/components/layout/MobileNav'
import { ComposeModal } from '@/components/layout/ComposeModal'
import type { UnreadCountResponse } from '@/types/pulse'

export function AppShell() {
  const [composeOpen, setComposeOpen] = useState(false)
  const { accessToken } = useAuthStore()

  useSessionSync()

  const { data: unreadData } = useQuery<UnreadCountResponse>({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const res = await api.get<UnreadCountResponse>(
        '/api/v1/notifications/unread-count'
      )
      return res.data
    },
    enabled: Boolean(accessToken),
    refetchInterval: 30000,
    retry: false,
  })

  // X-style keyboard shortcut: press "n" anywhere outside inputs to open composer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (!isEditable && e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setComposeOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const unreadCount = unreadData?.unreadCount ?? 0

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex max-w-[1280px] justify-center">
        <LeftNavRail
          unreadNotifications={unreadCount}
          onOpenCompose={() => setComposeOpen(true)}
        />

        {/* Center Threads-inspired Stream */}
        <main className="min-h-screen w-full max-w-[640px] border-r border-[var(--border-hairline)] pb-20 md:pb-8">
          <MobileTopHeader unreadNotifications={unreadCount} />
          <Outlet />
        </main>

        <RightDiscoveryRail />
      </div>

      <MobileBottomNav
        unreadNotifications={unreadCount}
        onOpenCompose={() => setComposeOpen(true)}
      />

      <ComposeModal open={composeOpen} onClose={() => setComposeOpen(false)} />
    </div>
  )
}
