import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Search, Sparkles, Trophy, Users } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { Avatar } from '@/components/ui/Avatar'
import type { HackathonResponse, ProfileResponse } from '@/types/pulse'

export function RightDiscoveryRail() {
  const [searchQuery, setSearchQuery] = useState('')
  const { accessToken } = useAuthStore()

  const { data: hackathons } = useQuery<HackathonResponse[]>({
    queryKey: ['hackathons', 'sidebar'],
    queryFn: async () => {
      const res = await api.get<HackathonResponse[]>('/api/v1/hackathons')
      return res.data.slice(0, 3)
    },
    enabled: Boolean(accessToken),
    retry: false,
  })

  const { data: suggestions } = useQuery<ProfileResponse[]>({
    queryKey: ['users', 'suggestions', 'sidebar'],
    queryFn: async () => {
      const res = await api.get<ProfileResponse[]>('/api/v1/users/suggestions')
      return res.data.slice(0, 3)
    },
    enabled: Boolean(accessToken),
    retry: false,
  })

  return (
    <aside className="sticky top-0 hidden h-screen w-[340px] shrink-0 flex-col gap-5 overflow-y-auto px-5 py-5 lg:flex">
      {/* X-style Rounded Pill Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search builders, repos, hackathons..."
          className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
      </div>

      {/* Live Hackathons Card */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-violet-400" />
            <h2 className="font-[var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
              Active Hackathons
            </h2>
          </div>
          <Link
            to="/hackathons"
            className="text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            Explore
          </Link>
        </div>

        {hackathons && hackathons.length > 0 ? (
          <div className="flex flex-col gap-3">
            {hackathons.map((hack) => (
              <Link
                key={hack.id}
                to="/hackathons"
                className="group rounded-xl border border-transparent p-2 transition-colors hover:border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-violet-400">
                    {hack.title}
                  </span>
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-medium text-emerald-400">
                    {hack.mode}
                  </span>
                </div>
                <p className="mt-1 font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                  {hack.registrationCount} registered · Team {hack.minTeamSize}-{hack.maxTeamSize}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--border-hairline)] p-3 text-xs text-[var(--text-secondary)]">
            <p className="font-medium text-[var(--text-primary)]">
              Hackathon Feed Ready
            </p>
            <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
              Sign in in Phase 2 to load live events from <code className="font-[var(--font-mono)] text-violet-400">post-service</code>.
            </p>
          </div>
        )}
      </section>

      {/* Who to Follow Card */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-pink-400" />
            <h2 className="font-[var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
              Builders to Follow
            </h2>
          </div>
          <Sparkles className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        </div>

        {suggestions && suggestions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {suggestions.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar src={user.pic} name={user.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {user.name}
                    </p>
                    <p className="truncate font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                      {user.githubUsername ? `@${user.githubUsername}` : user.college || 'Developer'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/profile"
                  className="shrink-0 rounded-full bg-[var(--text-primary)] px-3 py-1 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-90"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {[
              { name: 'GitHub Proof-of-Work', tag: 'Verified PR & commit cards' },
              { name: 'Team Auto-Chat', tag: 'STOMP + Redis active room' },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {item.name}
                  </p>
                  <p className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                    {item.tag}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="px-2 text-[11px] text-[var(--text-muted)]">
        <p>Pulse Microservices Platform · Gateway :8080</p>
      </footer>
    </aside>
  )
}
