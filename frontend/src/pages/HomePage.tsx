import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MessageCircle, Repeat2, Share, Sparkles, Terminal, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { useAuthStore } from '@/store/authStore'

const demoPulses = [
  {
    id: 'demo-1',
    author: 'Aarav Sharma',
    handle: 'aarav_builds',
    college: 'IIIT Hyderabad',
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
    college: 'NIT Surathkal',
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
  const { accessToken, name, profile } = useAuthStore()
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you')
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({})

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div>
      {/* Sticky Threads/X Top Tabs */}
      <div className="sticky top-[57px] z-20 flex border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 backdrop-blur-md md:top-0">
        {(['for-you', 'following'] as const).map((tab) => {
          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'relative flex-1 py-3.5 text-center text-sm font-semibold transition-colors',
                isActive
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-secondary)]'
              )}
            >
              {tab === 'for-you' ? 'For You' : 'Following'}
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

      {/* Auth / Session Status Banner */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="pulse-gradient flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {accessToken
                  ? `Signed in as ${profile?.name || name || 'Builder'}`
                  : 'Welcome to Pulse · Phase 2 Auth Ready'}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {accessToken
                  ? 'Live feed wiring arrives in Phase 3. Edit your profile or upgrade to Organizer anytime.'
                  : 'Sign in with email or GitHub OAuth to unlock profiles, hackathons & live chats.'}
              </p>
            </div>
          </div>

          {accessToken ? (
            <Link
              to="/onboarding"
              className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              Edit Profile
            </Link>
          ) : (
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
          )}
        </div>
      </div>

      {/* Threads-inspired Feed Stream */}
      <div className="divide-y divide-[var(--border-hairline)]">
        {demoPulses.map((post) => {
          const liked = Boolean(likedIds[post.id])
          const likeCount = post.likes + (liked ? 1 : 0)

          return (
            <article
              key={post.id}
              className="px-4 py-5 transition-colors hover:bg-[var(--bg-surface)]/40 sm:px-6"
            >
              <div className="flex gap-3.5">
                {/* Avatar + Threads Vertical Connector */}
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

                {/* Main Content */}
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

                  {/* Monospace GitHub Proof-of-Work Bento Card */}
                  {post.repo && (
                    <div className="mt-3 flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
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

                  {/* Springy Action Row */}
                  <div className="mt-3 flex items-center gap-6 text-[var(--text-muted)]">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => toggleLike(post.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 text-xs font-medium transition-colors',
                        liked ? 'text-rose-500' : 'hover:text-rose-400'
                      )}
                    >
                      <Heart className={cn('h-[18px] w-[18px]', liked && 'fill-current')} />
                      <span className="font-[var(--font-mono)] tabular-nums">{likeCount}</span>
                    </motion.button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-[var(--text-primary)]"
                    >
                      <MessageCircle className="h-[18px] w-[18px]" />
                      <span className="font-[var(--font-mono)] tabular-nums">{post.replies}</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-emerald-400"
                    >
                      <Repeat2 className="h-[18px] w-[18px]" />
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-violet-400"
                    >
                      <Share className="h-[17px] w-[17px]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Nested Threads Reply Preview */}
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
    </div>
  )
}
