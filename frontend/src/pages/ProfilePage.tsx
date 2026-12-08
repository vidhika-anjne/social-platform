import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Ban,
  Building2,
  Check,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  MessageCircle,
  Pin,
  Settings,
  ShieldAlert,
  Terminal,
  Trophy,
  UserCog,
  UserPlus,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { Avatar } from '@/components/ui/Avatar'
import { PostCard } from '@/components/feed/PostCard'
import { GithubContributionCard } from '@/components/profile/GithubContributionCard'
import { GithubPickerModal } from '@/components/profile/GithubPickerModal'
import { GitHubMark } from '@/components/auth/AuthLayout'
import { formatRelativeTime } from '@/lib/date'
import { fetchMyPosts, fetchUserPosts } from '@/services/postApi'
import {
  blockUser,
  checkIsBlocked,
  checkIsFollowing,
  fetchFollowersCount,
  fetchFollowingCount,
  fetchMySelectedGithubContributions,
  fetchUserProfile,
  fetchUserSelectedGithubContributions,
  followUser,
  unblockUser,
  unfollowUser,
  unselectGithubRepo,
} from '@/services/userApi'
import { useAuthStore } from '@/store/authStore'
import type { HackathonRegistrationResponse } from '@/types/pulse'

type ProfileTab = 'posts' | 'github' | 'hackathons'

export function ProfilePage() {
  const { userId: paramUserId } = useParams<{ userId?: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { accessToken, userId: currentUserId, name: authName, role, profile: myProfile } =
    useAuthStore()

  const targetUserId = paramUserId || currentUserId || undefined
  const isOwnProfile = Boolean(currentUserId && targetUserId === currentUserId)

  const [activeTab, setActiveTab] = useState<ProfileTab>('posts')
  const [pickerOpen, setPickerOpen] = useState(false)

  const profileQuery = useQuery({
    queryKey: ['users', 'profile', targetUserId],
    queryFn: () => fetchUserProfile(targetUserId!),
    enabled: Boolean(accessToken && targetUserId && !isOwnProfile),
    retry: false,
  })

  const activeProfile = isOwnProfile ? myProfile : profileQuery.data

  const followersCountQuery = useQuery({
    queryKey: ['users', targetUserId, 'followers-count'],
    queryFn: () => fetchFollowersCount(targetUserId!),
    enabled: Boolean(accessToken && targetUserId),
    retry: false,
  })

  const followingCountQuery = useQuery({
    queryKey: ['users', targetUserId, 'following-count'],
    queryFn: () => fetchFollowingCount(targetUserId!),
    enabled: Boolean(accessToken && targetUserId),
    retry: false,
  })

  const isFollowingQuery = useQuery({
    queryKey: ['users', currentUserId, 'is-following', targetUserId],
    queryFn: () => checkIsFollowing(currentUserId!, targetUserId!),
    enabled: Boolean(accessToken && currentUserId && targetUserId && !isOwnProfile),
    retry: false,
  })

  const isBlockedQuery = useQuery({
    queryKey: ['users', currentUserId, 'is-blocked', targetUserId],
    queryFn: () => checkIsBlocked(currentUserId!, targetUserId!),
    enabled: Boolean(accessToken && currentUserId && targetUserId && !isOwnProfile),
    retry: false,
  })

  const postsQuery = useQuery({
    queryKey: isOwnProfile ? ['posts', 'my'] : ['posts', 'user', targetUserId],
    queryFn: () =>
      isOwnProfile ? fetchMyPosts() : fetchUserPosts(targetUserId!),
    enabled: Boolean(accessToken && targetUserId),
    retry: false,
  })

  const githubQuery = useQuery({
    queryKey: ['github', 'selected', isOwnProfile ? 'me' : targetUserId],
    queryFn: () =>
      isOwnProfile
        ? fetchMySelectedGithubContributions()
        : fetchUserSelectedGithubContributions(targetUserId!),
    enabled: Boolean(accessToken && targetUserId),
    retry: false,
  })

  const registrationsQuery = useQuery<HackathonRegistrationResponse[]>({
    queryKey: ['hackathons', 'my-registrations'],
    queryFn: async () => {
      const { data } = await api.get<HackathonRegistrationResponse[]>(
        '/api/v1/hackathons/my-registrations'
      )
      return data
    },
    enabled: Boolean(accessToken && isOwnProfile),
    retry: false,
  })

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!targetUserId) return
      if (isFollowingQuery.data) {
        await unfollowUser(targetUserId)
      } else {
        await followUser(targetUserId)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['users', currentUserId, 'is-following', targetUserId],
      })
      queryClient.invalidateQueries({
        queryKey: ['users', targetUserId, 'followers-count'],
      })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const blockMutation = useMutation({
    mutationFn: async () => {
      if (!targetUserId) return
      if (isBlockedQuery.data) {
        await unblockUser(targetUserId)
      } else {
        await blockUser(targetUserId)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['users', currentUserId, 'is-blocked', targetUserId],
      })
    },
  })

  const unpinMutation = useMutation({
    mutationFn: ({ owner, repo }: { owner: string; repo: string }) =>
      unselectGithubRepo(owner, repo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github', 'selected'] })
    },
  })

  const pinnedRepos = githubQuery.data ?? []
  const pinnedKeys = useMemo(
    () =>
      new Set(
        pinnedRepos.map((r) => `${r.repositoryOwner}/${r.repositoryName}`.toLowerCase())
      ),
    [pinnedRepos]
  )

  const totalPrsCreated = pinnedRepos.reduce((acc, r) => acc + r.pullRequestsCreated, 0)
  const totalPrsMerged = pinnedRepos.reduce((acc, r) => acc + r.pullRequestsMerged, 0)

  if (!accessToken) {
    return (
      <div className="px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
            Developer Profiles &amp; GitHub Proof-of-Work
          </p>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
            Sign in to view builder profiles, pin verified GitHub repositories, and manage followers.
          </p>
          <Link
            to="/login"
            className="pulse-gradient mt-5 inline-flex rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          >
            Sign In to Pulse
          </Link>
        </div>
      </div>
    )
  }

  if (!isOwnProfile && profileQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-[var(--text-muted)]">
        <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
        Loading profile...
      </div>
    )
  }

  const displayName =
    activeProfile?.name || (isOwnProfile ? authName || 'Pulse Builder' : 'Pulse Builder')
  const handle = activeProfile?.githubUsername
    ? `@${activeProfile.githubUsername}`
    : activeProfile?.email || ''

  return (
    <div>
      {/* X + IG + Threads Profile Header */}
      <section className="px-4 pt-6 pb-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={activeProfile?.pic}
              name={displayName}
              size="xl"
              hasRing
              online={isOwnProfile}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  {displayName}
                </h1>
                {isOwnProfile && role && (
                  <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold text-violet-400">
                    {role}
                  </span>
                )}
              </div>
              {handle && (
                <p className="mt-0.5 font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                  {handle}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="pulse-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm"
                >
                  <GitHubMark className="h-3.5 w-3.5" />
                  Pin GitHub Repo
                </button>
                <Link
                  to="/onboarding"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <UserCog className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <Link
                  to="/settings"
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                  aria-label="Settings"
                >
                  <Settings className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all disabled:opacity-60',
                    isFollowingQuery.data
                      ? 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'pulse-gradient text-white'
                  )}
                >
                  {isFollowingQuery.data ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" />
                      Follow
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/chat?userId=${targetUserId}`)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Message
                </button>

                <button
                  type="button"
                  onClick={() => blockMutation.mutate()}
                  disabled={blockMutation.isPending}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors',
                    isBlockedQuery.data
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                      : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-rose-500/30 hover:text-rose-400'
                  )}
                >
                  <Ban className="h-3.5 w-3.5" />
                  {isBlockedQuery.data ? 'Unblock' : 'Block'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bio & Academic/Org Chips */}
        {activeProfile?.bio && (
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">
            {activeProfile.bio}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
          {activeProfile?.college && (
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-violet-400" />
              {activeProfile.college}
              {activeProfile.educationDegree ? ` · ${activeProfile.educationDegree}` : ''}
            </span>
          )}
          {activeProfile?.city && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-pink-400" />
              {activeProfile.city}
            </span>
          )}
          {activeProfile?.organizationName && (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-emerald-400" />
              {activeProfile.organizationName}
            </span>
          )}
          {activeProfile?.website && (
            <a
              href={activeProfile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-violet-400 hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              Website
            </a>
          )}
        </div>

        {/* Tabular Follow + Proof-of-Work Counters */}
        <div className="mt-4 flex flex-wrap items-center gap-5 font-[var(--font-mono)] text-xs">
          <div>
            <span className="font-bold tabular-nums text-[var(--text-primary)]">
              {followersCountQuery.data ?? 0}
            </span>{' '}
            <span className="text-[var(--text-muted)]">followers</span>
          </div>
          <div>
            <span className="font-bold tabular-nums text-[var(--text-primary)]">
              {followingCountQuery.data ?? 0}
            </span>{' '}
            <span className="text-[var(--text-muted)]">following</span>
          </div>
          <div>
            <span className="font-bold tabular-nums text-emerald-400">
              {totalPrsMerged}
            </span>{' '}
            <span className="text-[var(--text-muted)]">merged PRs</span>
          </div>
        </div>

        {isBlockedQuery.data && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Direct messages and interactions are restricted due to an active block.
          </div>
        )}
      </section>

      {/* Profile Tabs */}
      <div className="sticky top-[57px] z-20 flex border-y border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md md:top-0">
        {([
          { id: 'posts', label: 'Posts' },
          { id: 'github', label: `GitHub (${pinnedRepos.length})` },
          ...(isOwnProfile ? [{ id: 'hackathons', label: 'Hackathons' }] : []),
        ] as { id: ProfileTab; label: string }[]).map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex-1 py-3.5 text-center text-sm font-semibold transition-colors',
                isActive
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-secondary)]'
              )}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="profile-tab-indicator"
                  className="pulse-gradient absolute right-1/4 bottom-0 left-1/4 h-[2.5px] rounded-full"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <div className="divide-y divide-[var(--border-hairline)]">
          {postsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading posts...
            </div>
          ) : (postsQuery.data?.length ?? 0) === 0 ? (
            <div className="px-6 py-14 text-center text-xs text-[var(--text-muted)]">
              No posts published yet.
            </div>
          ) : (
            postsQuery.data?.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {activeTab === 'github' && (
        <div className="px-4 py-5 sm:px-6">
          {/* Summary Banner */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                <Terminal className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Verified Open-Source Proof of Work
                </p>
                <p className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                  {totalPrsCreated} PRs created · {totalPrsMerged} merged across {pinnedRepos.length} pinned repos
                </p>
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <Pin className="h-3.5 w-3.5 text-violet-400" />
                Manage Pins
              </button>
            )}
          </div>

          {githubQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading GitHub contributions...
            </div>
          ) : pinnedRepos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No GitHub repositories pinned yet
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {isOwnProfile
                  ? 'Verify PRs from your favorite repositories and pin them here as Proof-of-Work.'
                  : 'This builder has not pinned any repositories yet.'}
              </p>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="pulse-gradient mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
                >
                  <GitHubMark className="h-3.5 w-3.5" />
                  Connect &amp; Pin Repo
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {pinnedRepos.map((item) => (
                <GithubContributionCard
                  key={item.id}
                  item={item}
                  canManage={isOwnProfile}
                  unpinning={unpinMutation.isPending}
                  onUnpin={(owner, repo) => unpinMutation.mutate({ owner, repo })}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'hackathons' && isOwnProfile && (
        <div className="space-y-3 px-4 py-5 sm:px-6">
          {registrationsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading hackathon history...
            </div>
          ) : (registrationsQuery.data?.length ?? 0) === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No hackathon registrations yet
              </p>
              <Link
                to="/hackathons"
                className="pulse-gradient mt-3 inline-flex rounded-full px-4 py-2 text-xs font-semibold text-white"
              >
                Browse Hackathons
              </Link>
            </div>
          ) : (
            registrationsQuery.data?.map((reg) => (
              <div
                key={reg.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="pulse-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white">
                    <Trophy className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {reg.teamName ? `Team ${reg.teamName}` : 'Solo Participant'}
                    </p>
                    <p className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                      Hackathon {reg.hackathonId.slice(0, 8)} · registered{' '}
                      {formatRelativeTime(reg.registeredAt)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-full px-3 py-1 font-[var(--font-mono)] text-[10px] font-bold',
                    reg.status === 'WINNER' || reg.status === 'RUNNER_UP'
                      ? 'pulse-gradient text-white'
                      : reg.status === 'SHORTLISTED'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-emerald-500/15 text-emerald-400'
                  )}
                >
                  {reg.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {isOwnProfile && (
        <GithubPickerModal
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          pinnedKeys={pinnedKeys}
        />
      )}
    </div>
  )
}
