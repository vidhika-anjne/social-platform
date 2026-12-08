import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  Loader2,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Trophy,
  UserCog,
} from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { getApiErrorMessage } from '@/lib/errors'
import {
  deleteAccount,
  logoutUser,
  upgradeToOrganizer,
} from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'
import { useThemeStore } from '@/store/themeStore'

export function SettingsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { name, email, role, profile, setSession, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const upgradeMutation = useMutation({
    mutationFn: upgradeToOrganizer,
    onSuccess: (auth) => {
      setSession(auth)
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] })
    },
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        await logoutUser()
      } finally {
        logout()
        queryClient.clear()
      }
    },
    onSuccess: () => navigate('/login', { replace: true }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      logout()
      queryClient.clear()
      navigate('/register', { replace: true })
    },
  })

  const isOrganizer = role === 'ORGANIZER' || role === 'ADMIN'

  return (
    <div className="divide-y divide-[var(--border-hairline)]">
      {/* Header */}
      <div className="px-4 py-5 sm:px-6">
        <h1 className="font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
          Account &amp; Preferences
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Manage your Pulse profile, organizer permissions, and theme.
        </p>
      </div>

      {/* Identity Card */}
      <section className="px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-3.5">
            <Avatar
              src={profile?.pic}
              name={profile?.name || name || 'Builder'}
              size="lg"
              hasRing
              online
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-base font-bold text-[var(--text-primary)]">
                  {profile?.name || name || 'Builder'}
                </p>
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold text-violet-400">
                  {role || 'USER'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{email}</p>
              {profile?.college && (
                <p className="mt-0.5 font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                  {profile.college}
                </p>
              )}
            </div>
          </div>

          <Link
            to="/onboarding"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <UserCog className="h-3.5 w-3.5" />
            Edit Profile
          </Link>
        </div>
      </section>

      {/* Organizer Elevation */}
      <section className="px-4 py-5 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <div className="pulse-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-[var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
                  Hackathon Organizer Access
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Organizers can publish hackathons, inspect team rosters, and shortlist or crown winning teams (triggering automated Novu notifications).
                </p>
              </div>
            </div>
          </div>

          {upgradeMutation.isError && (
            <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
              {getApiErrorMessage(upgradeMutation.error, 'Upgrade failed')}
            </div>
          )}

          <div className="mt-4">
            {isOrganizer ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 font-[var(--font-mono)] text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                Active {role} Privileges
              </div>
            ) : (
              <button
                type="button"
                onClick={() => upgradeMutation.mutate()}
                disabled={upgradeMutation.isPending}
                className="pulse-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {upgradeMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : upgradeMutation.isSuccess ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Trophy className="h-3.5 w-3.5" />
                )}
                {upgradeMutation.isPending ? 'Upgrading...' : 'Upgrade to Organizer'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="px-4 py-5 sm:px-6">
        <div className="flex items-center justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-[var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
              Appearance
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Current theme: <span className="font-[var(--font-mono)]">{theme}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </section>

      {/* Session & Danger Zone */}
      <section className="space-y-3 px-4 py-5 sm:px-6">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
        >
          {logoutMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          Sign out of Pulse
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/5 px-4 py-3 text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Account
          </button>
        ) : (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4">
            <p className="text-xs font-medium text-rose-300">
              This permanently removes your Pulse account and revokes active tokens. Continue?
            </p>
            {deleteMutation.isError && (
              <p className="mt-2 text-xs text-rose-400">
                {getApiErrorMessage(deleteMutation.error, 'Could not delete account')}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-[var(--border-strong)] px-4 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
