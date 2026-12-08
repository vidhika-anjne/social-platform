import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Heart,
  Loader2,
  MessageCircle,
  Repeat2,
  Share,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { PostCard } from '@/components/feed/PostCard'
import { getApiErrorMessage } from '@/lib/errors'
import {
  createPost,
  fetchFeed,
  fetchMyPosts,
  fetchPostById,
} from '@/services/postApi'
import { useAuthStore } from '@/store/authStore'
import type { PostResponse } from '@/types/pulse'

const previewPulses = [
  {
    id: 'demo-1',
    author: 'Aarav Sharma',
    handle: 'aarav_builds',
    time: '12m',
    hasRing: true,
    online: true,
    badge: { label: 'WINNER · Pulse AI Hack', tone: 'winner' as const },
    content:
      'Just shipped our distributed Transactional Outbox pipeline in Spring Boot 3.4 + Kafka KRaft. Zero dual-write drops even when killing the broker mid-registration!',
    repo: { owner: 'pulse-dev', name: 'outbox-dispatcher', prs: 14, commits: 68 },
    likes: 42,
    replies: 2,
    threadPreview: {
      author: 'Vidhika Anjne',
      handle: 'vidhika_dev',
      time: '4m',
      text: 'Clean! Are you using Debezium or a scheduled batch poller for the outbox table?',
    },
  },
  {
    id: 'demo-2',
    author: 'Riya Patel',
    handle: 'riya_codes',
    time: '1h',
    hasRing: true,
    online: false,
    badge: { label: 'TEAM FORMED', tone: 'team' as const },
    content:
      'Team CyberKnights just locked in our 4th member! Chat room auto-provisioned in MongoDB and everyone got the Novu push alert immediately.',
    likes: 27,
    replies: 5,
  },
]

export function HomePage() {
  const queryClient = useQueryClient()
  const { accessToken, name, profile } = useAuthStore()
  const [activeTab, setActiveTab] = useState<'feed' | 'my'>('feed')
  const [quickText, setQuickText] = useState('')
  const [likedDemoIds, setLikedDemoIds] = useState<Record<string, boolean>>({})

  const feedQuery = useQuery({
    queryKey: ['feed'],
    queryFn: fetchFeed,
    enabled: Boolean(accessToken),
    retry: false,
  })

  const myPostsQuery = useQuery({
    queryKey: ['posts', 'my'],
    queryFn: fetchMyPosts,
    enabled: Boolean(accessToken),
    retry: false,
  })

  const feedPostIds = useMemo(
    () => (feedQuery.data ?? []).map((item) => item.postId),
    [feedQuery.data]
  )

  const hydratedFeedQueries = useQueries({
    queries: feedPostIds.map((postId) => ({
      queryKey: ['posts', 'detail', postId],
      queryFn: () => fetchPostById(postId),
      enabled: Boolean(accessToken),
      staleTime: 1000 * 60 * 2,
      retry: false,
    })),
  })

  const combinedPosts = useMemo(() => {
    const map = new Map<string, PostResponse>()
    for (const q of hydratedFeedQueries) {
      if (q.data) map.set(q.data.id, q.data)
    }
    for (const post of myPostsQuery.data ?? []) {
      map.set(post.id, post)
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [hydratedFeedQueries, myPostsQuery.data])

  const visiblePosts =
    activeTab === 'my' ? myPostsQuery.data ?? [] : combinedPosts

  const isLoadingLive =
    Boolean(accessToken) &&
    (feedQuery.isLoading ||
      myPostsQuery.isLoading ||
      hydratedFeedQueries.some((q) => q.isLoading))

  const quickPostMutation = useMutation({
    mutationFn: () => createPost({ content: quickText.trim() }),
    onSuccess: () => {
      setQuickText('')
      queryClient.invalidateQueries({ queryKey: ['posts', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const handleQuickPost = (e: FormEvent) => {
    e.preventDefault()
    if (!quickText.trim() || quickPostMutation.isPending) return
    quickPostMutation.mutate()
  }

  return (
    <div>
      {/* Sticky Threads/X Top Tabs */}
      <div className="sticky top-[57px] z-20 flex border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 backdrop-blur-md md:top-0">
        {([
          { id: 'feed', label: 'For You' },
          { id: 'my', label: 'My Pulses' },
        ] as const).map((tab) => {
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
                  layoutId="feed-tab-indicator"
                  className="pulse-gradient absolute right-1/4 bottom-0 left-1/4 h-[2.5px] rounded-full"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Authenticated Inline Threads Composer OR Guest Sign-in Prompt */}
      {accessToken ? (
        <form
          onSubmit={handleQuickPost}
          className="border-b border-[var(--border-hairline)] px-4 py-4 sm:px-6"
        >
          <div className="flex items-start gap-3.5">
            <Avatar
              src={profile?.pic}
              name={profile?.name || name || 'Builder'}
              size="md"
              hasRing
            />
            <div className="min-w-0 flex-1">
              <textarea
                rows={2}
                maxLength={5000}
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Start a thread or drop a build update..."
                className="w-full resize-none bg-transparent pt-1 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {quickPostMutation.isError && (
                <p className="mt-1 text-xs text-rose-400">
                  {getApiErrorMessage(quickPostMutation.error, 'Could not post')}
                </p>
              )}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-muted)]">
                  Press <kbd className="rounded border border-[var(--border-strong)] px-1 font-[var(--font-mono)]">N</kbd> for media &amp; hackathon tags
                </span>
                <button
                  type="submit"
                  disabled={!quickText.trim() || quickPostMutation.isPending}
                  className="pulse-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-45"
                >
                  {quickPostMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Post
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="pulse-gradient flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Preview Feed · Sign in to see live builders
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Connect via email or GitHub OAuth to post, follow, like, and reply.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="pulse-gradient rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Join
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Feed Content */}
      {accessToken ? (
        isLoadingLive ? (
          <div className="divide-y divide-[var(--border-hairline)]">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex gap-3.5 px-4 py-5 sm:px-6 animate-pulse">
                <div className="h-10 w-10 shrink-0 rounded-full bg-[var(--bg-elevated)]" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-3.5 w-36 rounded bg-[var(--bg-elevated)]" />
                  <div className="h-3.5 w-full rounded bg-[var(--bg-elevated)]" />
                  <div className="h-3.5 w-2/3 rounded bg-[var(--bg-elevated)]" />
                </div>
              </div>
            ))}
          </div>
        ) : visiblePosts.length > 0 ? (
          <div className="divide-y divide-[var(--border-hairline)]">
            {visiblePosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <p className="font-[var(--font-display)] text-base font-bold text-[var(--text-primary)]">
              {activeTab === 'my' ? 'You have not posted yet' : 'Your feed is quiet'}
            </p>
            <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeTab === 'my'
                ? 'Share your first build update above or tag a hackathon project.'
                : 'Follow builders in the right panel or drop your first Pulse above to kick things off.'}
            </p>
          </div>
        )
      ) : (
        /* Unauthenticated Preview Stream */
        <div className="divide-y divide-[var(--border-hairline)]">
          {previewPulses.map((post) => {
            const liked = Boolean(likedDemoIds[post.id])
            const likeCount = post.likes + (liked ? 1 : 0)

            return (
              <article
                key={post.id}
                className="px-4 py-5 transition-colors hover:bg-[var(--bg-surface)]/40 sm:px-6"
              >
                <div className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <Avatar
                      name={post.author}
                      size="md"
                      hasRing={post.hasRing}
                      online={post.online}
                    />
                    {post.threadPreview && (
                      <div className="my-2 w-[2px] flex-1 rounded-full bg-[var(--border-strong)]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                          {post.author}
                        </span>
                        <span className="font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                          @{post.handle} · {post.time}
                        </span>
                      </div>

                      {post.badge && (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold',
                            post.badge.tone === 'winner'
                              ? 'pulse-gradient text-white'
                              : 'bg-emerald-500/15 text-emerald-400'
                          )}
                        >
                          <Trophy className="h-3 w-3" />
                          {post.badge.label}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-primary)]">
                      {post.content}
                    </p>

                    {post.repo && (
                      <div className="mt-3 flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Terminal className="h-4 w-4 shrink-0 text-violet-400" />
                          <span className="truncate font-[var(--font-mono)] text-xs font-medium text-[var(--text-primary)]">
                            {post.repo.owner}/{post.repo.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-[var(--font-mono)] text-[11px] text-emerald-400">
                          {post.repo.prs} PRs · {post.repo.commits} commits
                        </span>
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-6 text-[var(--text-muted)]">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() =>
                          setLikedDemoIds((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-medium transition-colors',
                          liked ? 'text-rose-500' : 'hover:text-rose-400'
                        )}
                      >
                        <Heart className={cn('h-[18px] w-[18px]', liked && 'fill-current')} />
                        <span className="font-[var(--font-mono)] tabular-nums">
                          {likeCount}
                        </span>
                      </motion.button>

                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <MessageCircle className="h-[18px] w-[18px]" />
                        <span className="font-[var(--font-mono)] tabular-nums">
                          {post.replies}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <Repeat2 className="h-[18px] w-[18px]" />
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <Share className="h-[17px] w-[17px]" />
                      </span>
                    </div>
                  </div>
                </div>

                {post.threadPreview && (
                  <div className="mt-3 flex gap-3.5">
                    <div className="flex w-10 justify-center">
                      <Avatar name={post.threadPreview.author} size="xs" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {post.threadPreview.author}
                        </span>
                        <span className="font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                          @{post.threadPreview.handle} · {post.threadPreview.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                        {post.threadPreview.text}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
