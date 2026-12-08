import { NavLink } from 'react-router-dom'
import {
  Bell,
  Home,
  MessageCircle,
  Moon,
  Plus,
  Sun,
  Trophy,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { PulseLogo } from '@/components/ui/PulseLogo'
import { useThemeStore } from '@/store/themeStore'

interface MobileNavProps {
  unreadNotifications?: number
  onOpenCompose: () => void
}

export function MobileTopHeader({ unreadNotifications = 0 }: { unreadNotifications?: number }) {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 px-4 py-3 backdrop-blur-md md:hidden">
      <NavLink to="/" aria-label="Pulse Home">
        <PulseLogo />
      </NavLink>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <NavLink
          to="/notifications"
          className="relative rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
          )}
        </NavLink>
      </div>
    </header>
  )
}

export function MobileBottomNav({ onOpenCompose }: MobileNavProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex flex-1 items-center justify-center py-3 transition-colors',
      isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
    )

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <NavLink to="/" end className={linkClass} aria-label="Home">
        <Home className="h-6 w-6" />
      </NavLink>
      <NavLink to="/hackathons" className={linkClass} aria-label="Hackathons">
        <Trophy className="h-6 w-6" />
      </NavLink>
      <button
        type="button"
        onClick={onOpenCompose}
        className="pulse-gradient mx-2 flex h-10 w-12 items-center justify-center rounded-xl text-white shadow-sm active:scale-95"
        aria-label="New Post"
      >
        <Plus className="h-5 w-5" />
      </button>
      <NavLink to="/chat" className={linkClass} aria-label="Messages">
        <MessageCircle className="h-6 w-6" />
      </NavLink>
      <NavLink to="/profile" className={linkClass} aria-label="Profile">
        <User className="h-6 w-6" />
      </NavLink>
    </nav>
  )
}
