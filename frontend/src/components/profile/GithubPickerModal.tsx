import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  GitMerge,
  GitPullRequest,
  Loader2,
  Pin,
  Search,
  Terminal,
  X,
} from 'lucide-react'
import { GitHubMark } from '@/components/auth/AuthLayout'
import { getApiErrorMessage } from '@/lib/errors'
import {
  connectGithubAccount,
  discoverGithubRepos,
  fetchGithubRepoDetails,
  selectGithubRepo,
} from '@/services/userApi'
import { useAuthStore } from '@/store/authStore'
import type { GithubRepoContributionDetailResponse, GithubRepoItem } from '@/types/pulse'

interface GithubPickerModalProps {
  open: boolean
  onClose: () => void
  pinnedKeys: Set<string>
}

export function GithubPickerModal({
  open,
  onClose,
  pinnedKeys,
}: GithubPickerModalProps) {
  const queryClient = useQueryClient()
  const { profile } = useAuthStore()

  const [ghUsername, setGhUsername] = useState(profile?.githubUsername || '')
  const [ghToken, setGhToken] = useState('')
  const [ownerInput, setOwnerInput] = useState('')
  const [repoInput, setRepoInput] = useState('')
  const [inspectedRepo, setInspectedRepo] =
    useState<GithubRepoContributionDetailResponse | null>(null)

  const reposQuery = useQuery<GithubRepoItem[]>({
    queryKey: ['github', 'discover'],
    queryFn: () => discoverGithubRepos(12),
    enabled: Boolean(open && profile?.githubUsername),
    retry: false,
  })

  const connectMutation = useMutation({
    mutationFn: () =>
      connectGithubAccount({
        githubUsername: ghUsername.trim(),
        githubAccessToken: ghToken.trim() || undefined,
      }),
    onSuccess: () => {
      setGhToken('')
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] })
      queryClient.invalidateQueries({ queryKey: ['github', 'discover'] })
    },
  })

  const inspectMutation = useMutation({
    mutationFn: ({ owner, repo }: { owner: string; repo: string }) =>
      fetchGithubRepoDetails(owner, repo),
    onSuccess: (detail) => {
      setInspectedRepo(detail)
    },
  })

  const pinMutation = useMutation({
    mutationFn: ({ owner, repo }: { owner: string; repo: string }) =>
      selectGithubRepo(owner, repo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github', 'selected'] })
      setInspectedRepo(null)
    },
  })

  const handleConnect = (e: FormEvent) => {
    e.preventDefault()
    if (!ghUsername.trim()) return
    connectMutation.mutate()
  }

  const handleManualInspect = (e: FormEvent) => {
    e.preventDefault()
    if (!ownerInput.trim() || !repoInput.trim()) return
    inspectMutation.mutate({ owner: ownerInput.trim(), repo: repoInput.trim() })
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 pt-10 pb-10 sm:pt-16">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-[620px] rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2">
                <GitHubMark className="h-5 w-5 text-[var(--text-primary)]" />
                <span className="font-[var(--font-display)] text-base font-bold text-[var(--text-primary)]">
                  GitHub Proof-of-Work
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 1. Connect / Update GitHub Credentials */}
            <form
              onSubmit={handleConnect}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {profile?.githubUsername
                  ? `Connected as @${profile.githubUsername}`
                  : 'Connect your GitHub handle'}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Provide your GitHub username (and optional PAT for private/GraphQL discovery) to verify PR statistics.
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={ghUsername}
                  onChange={(e) => setGhUsername(e.target.value)}
                  placeholder="GitHub username"
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <input
                  type="password"
                  value={ghToken}
                  onChange={(e) => setGhToken(e.target.value)}
                  placeholder="GitHub PAT (optional)"
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              {connectMutation.isError && (
                <p className="mt-2 text-xs text-rose-400">
                  {getApiErrorMessage(connectMutation.error, 'Could not connect GitHub')}
                </p>
              )}

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={connectMutation.isPending || !ghUsername.trim()}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
                >
                  {connectMutation.isPending ? 'Saving...' : 'Save GitHub Account'}
                </button>
              </div>
            </form>

            {/* 2. Manual Owner/Repo Verify */}
            <form onSubmit={handleManualInspect} className="mt-4">
              <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Verify &amp; Pin a Repository
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={ownerInput}
                  onChange={(e) => setOwnerInput(e.target.value)}
                  placeholder="owner (e.g. spring-projects)"
                  className="min-w-[140px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <input
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="repo (e.g. spring-boot)"
                  className="min-w-[140px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={inspectMutation.isPending || !ownerInput.trim() || !repoInput.trim()}
                  className="pulse-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {inspectMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  Verify
                </button>
              </div>
            </form>

            {inspectMutation.isError && (
              <p className="mt-2 text-xs text-rose-400">
                {getApiErrorMessage(inspectMutation.error, 'Verification failed')}
              </p>
            )}

            {/* Inspected Repo Preview */}
            {inspectedRepo && (
              <div className="mt-3 rounded-2xl border border-violet-500/40 bg-violet-500/10 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-[var(--font-mono)] text-xs font-bold text-[var(--text-primary)]">
                      {inspectedRepo.nameWithOwner}
                    </p>
                    <div className="mt-1 flex items-center gap-3 font-[var(--font-mono)] text-[11px] text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <GitPullRequest className="h-3.5 w-3.5 text-violet-400" />
                        {inspectedRepo.pullRequestsCreated} created
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <GitMerge className="h-3.5 w-3.5" />
                        {inspectedRepo.pullRequestsMerged} merged
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={pinMutation.isPending}
                    onClick={() => {
                      const [owner, repo] = inspectedRepo.nameWithOwner.split('/')
                      if (owner && repo) {
                        pinMutation.mutate({ owner, repo })
                      }
                    }}
                    className="pulse-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {pinMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Pin className="h-3.5 w-3.5" />
                    )}
                    Pin to Profile
                  </button>
                </div>
              </div>
            )}

            {pinMutation.isError && (
              <p className="mt-2 text-xs text-rose-400">
                {getApiErrorMessage(pinMutation.error, 'Could not pin repository')}
              </p>
            )}

            {/* 3. Auto-Discovered Contributions */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Discovered Contributions
              </p>

              {reposQuery.isLoading ? (
                <div className="flex items-center gap-2 py-4 text-xs text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Querying GitHub contributions...
                </div>
              ) : reposQuery.isError ? (
                <p className="rounded-xl border border-dashed border-[var(--border-hairline)] p-3 text-xs text-[var(--text-muted)]">
                  {getApiErrorMessage(
                    reposQuery.error,
                    'Connect your GitHub username/token above to auto-discover repositories.'
                  )}
                </p>
              ) : (reposQuery.data?.length ?? 0) === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border-hairline)] p-3 text-xs text-[var(--text-muted)]">
                  No repositories discovered yet. Try manual lookup above!
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {reposQuery.data?.map((repo) => {
                    const key = repo.nameWithOwner.toLowerCase()
                    const isPinned = pinnedKeys.has(key)
                    return (
                      <div
                        key={repo.repositoryId}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Terminal className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                          <span className="truncate font-[var(--font-mono)] text-xs text-[var(--text-primary)]">
                            {repo.nameWithOwner}
                          </span>
                        </div>

                        {isPinned ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-emerald-400">
                            <Check className="h-3 w-3" />
                            Pinned
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={pinMutation.isPending}
                            onClick={() =>
                              pinMutation.mutate({ owner: repo.owner, repo: repo.name })
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
                          >
                            <Pin className="h-3 w-3 text-violet-400" />
                            Pin
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
