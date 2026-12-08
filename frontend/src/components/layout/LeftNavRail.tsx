import { NavLink } from 'react-router-dom'
import {
  Bell,
  Feather,
  Home,
  MessageCircle,
  Moon,
  Settings,
  Sun,
  Trophy,
  User,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { PulseLogo } from '@/components/ui/PulseLogo'
import { Avatar } from '@/components/ui/Avatar'
import { useThemeStore } from '@/store/themeStore'
import { useAuthStore } from '@/store/authStore'

interface LeftNavRailProps {
  unreadNotifications?: number
  onOpenCompose: () => void
}

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/hackathons', label: 'Hackathons', icon: Trophy },
  { to: '/chat', label: 'Messages', icon: MessageCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'notif' as const },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function LeftNavRail({
  unreadNotifications = 0,
  onOpenCompose,
}: LeftNavRailProps) {
  const { theme, toggleTheme } = useThemeStore()
  const { name, email, role, profile, accessToken } = useAuthStore()

  return (
    <aside className="sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-[var(--border-hairline)] px-3 py-5 md:flex md:w-[76px] xl:w-[248px] xl:px-4">
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <NavLink to="/" aria-label="Pulse Home">
            <PulseLogo showText={false} className="xl:hidden" />
            <PulseLogo showText className="hidden xl:inline-flex" />
          </NavLink>
        </div>

        {/* Primary Navigation */}
        <nav className="flex flex-col gap-1.5" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon
            const showBadge =
              item.badgeKey === 'notif' && unreadNotifications > 0

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center justify-center gap-3.5 rounded-2xl px-3 py-3 text-[15px] font-medium transition-colors xl:justify-start xl:px-4',
                    isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="left-nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]"
                      />
                    )}
                    <div className="relative flex items-center justify-center">
                      <Icon
                        className={cn(
                          'h-[22px] w-[22px] transition-transform group-hover:scale-105',
                          isActive && 'stroke-[2.3]'
                        )}
                      />
                      {showBadge && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                          {unreadNotifications > 9 ? '9+' : unreadNotifications}
                        </span>
                      )}
                    </div>
                    <span className="hidden xl:inline">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Compose CTA (X + Threads style) */}
        <button
          type="button"
          onClick={onOpenCompose}
          className="pulse-gradient flex h-12 w-12 items-center justify-center self-center rounded-full font-semibold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] xl:w-full xl:gap-2 xl:px-5"
        >
          <Feather className="h-5 w-5" />
          <span className="hidden xl:inline text-[15px]">New Post</span>
        </button>
      </div>

      {/* Bottom: Theme Toggle + Compact Account Card */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center justify-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] xl:justify-start xl:px-4"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-[18px] w-[18px]" />
              <span className="hidden xl:inline">Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="h-[18px] w-[18px]" />
              <span className="hidden xl:inline">Dark Mode</span>
            </>
          )}
        </button>

        {accessToken ? (
          <NavLink
            to="/profile"
            className="flex items-center justify-center gap-3 rounded-2xl border border-transparent p-2 transition-colors hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] xl:justify-start"
          >
            <Avatar
              src={profile?.pic}
              name={profile?.name || name || 'Builder'}
              size="sm"
              hasRing
              online
            />
            <div className="hidden min-w-0 flex-1 xl:block">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {profile?.name || name || 'Builder'}
              </p>
              <p className="truncate font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                {role || 'USER'} · {email}
              </p>
            </div>
          </NavLink>
        ) : (
          <NavLink
            to="/login"
            className="flex items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] xl:px-4"
          >
            <Avatar name="?" size="xs" />
            <span className="hidden xl:inline">Sign in to Pulse</span>
          </NavLink>
        )}
      </div>
    </aside>
  )
}
