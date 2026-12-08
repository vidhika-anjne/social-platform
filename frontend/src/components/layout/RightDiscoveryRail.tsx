import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, Check, Search, Sparkles, Trophy, UserPlus, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { followUser, fetchUserSuggestions, unfollowUser } from '@/services/userApi'
import { useAuthStore } from '@/store/authStore'
import { Avatar } from '@/components/ui/Avatar'
import type { HackathonResponse, ProfileResponse } from '@/types/pulse'

function SuggestionRow({ user }: { user: ProfileResponse }) {
  const queryClient = useQueryClient()
  const [following, setFollowing] = useState(false)

  const toggleMutation = useMutation({
    mutationFn: async () => {
      if (following) {
        await unfollowUser(user.id)
        return false
      }
      await followUser(user.id)
      return true
    },
    onSuccess: (nextState) => {
      setFollowing(nextState)
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  return (
    <div className="flex items-center justify-between gap-2.5">
      <Link
        to={`/profile/${user.id}`}
        className="flex min-w-0 items-center gap-2.5 group"
      >
        <Avatar src={user.pic} name={user.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--text-primary)] group-hover:underline">
            {user.name}
          </p>
          <p className="truncate font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
            {user.githubUsername ? `@${user.githubUsername}` : user.college || 'Developer'}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleMutation.mutate()}
        disabled={toggleMutation.isPending}
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all disabled:opacity-60',
          following
            ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90'
        )}
      >
        {following ? (
          <>
            <Check className="h-3 w-3" />
            Following
          </>
        ) : (
          <>
            <UserPlus className="h-3 w-3" />
            Follow
          </>
        )}
      </button>
    </div>
  )
}

export function RightDiscoveryRail() {
  const [searchQuery, setSearchQuery] = useState('')
  const { accessToken } = useAuthStore()

  const { data: hackathons = [] } = useQuery<HackathonResponse[]>({
    queryKey: ['hackathons', 'sidebar'],
    queryFn: async () => {
      const res = await api.get<HackathonResponse[]>('/api/v1/hackathons')
      return res.data
    },
    enabled: Boolean(accessToken),
    retry: false,
  })

  const { data: suggestions = [] } = useQuery<ProfileResponse[]>({
    queryKey: ['users', 'suggestions', 'sidebar'],
    queryFn: fetchUserSuggestions,
    enabled: Boolean(accessToken),
    retry: false,
  })

  const q = searchQuery.trim().toLowerCase()
  const filteredHackathons = hackathons
    .filter((h) => !q || h.title.toLowerCase().includes(q))
    .slice(0, 3)

  const filteredSuggestions = suggestions
    .filter(
      (u) =>
        !q ||
        u.name.toLowerCase().includes(q) ||
        (u.githubUsername?.toLowerCase().includes(q) ?? false) ||
        (u.college?.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 4)

  return (
    <aside className="sticky top-0 hidden h-screen w-[340px] shrink-0 flex-col gap-5 overflow-y-auto px-5 py-5 lg:flex">
      {/* X-style Rounded Pill Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter builders & hackathons..."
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

        {filteredHackathons.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredHackathons.map((hack) => (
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
              {accessToken ? 'No matching hackathons' : 'Hackathon Feed Ready'}
            </p>
            <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
              {accessToken
                ? 'Browse all events in the Hackathons tab.'
                : 'Sign in to load live events from post-service.'}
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

        {filteredSuggestions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredSuggestions.map((user) => (
              <SuggestionRow key={user.id} user={user} />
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
