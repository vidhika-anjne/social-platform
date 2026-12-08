import {
  CheckCircle2,
  ExternalLink,
  GitMerge,
  GitPullRequest,
  Terminal,
  Trash2,
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/date'
import type { GithubContributionResponse } from '@/types/pulse'

interface GithubContributionCardProps {
  item: GithubContributionResponse
  canManage?: boolean
  onUnpin?: (owner: string, repo: string) => void
  unpinning?: boolean
}

export function GithubContributionCard({
  item,
  canManage = false,
  onUnpin,
  unpinning = false,
}: GithubContributionCardProps) {
  const mergeRate =
    item.pullRequestsCreated > 0
      ? Math.round((item.pullRequestsMerged / item.pullRequestsCreated) * 100)
      : 0

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Terminal className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-[var(--font-mono)] text-xs font-semibold text-[var(--text-primary)]">
                {item.repositoryOwner}/{item.repositoryName}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 font-[var(--font-mono)] text-[10px] text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                <span>Verified PRs</span>
                {item.lastSyncedAt && (
                  <span className="text-[var(--text-muted)]">
                    · synced {formatRelativeTime(item.lastSyncedAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {item.repositoryUrl && (
              <a
                href={item.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                aria-label="Open repository on GitHub"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {canManage && onUnpin && (
              <button
                type="button"
                disabled={unpinning}
                onClick={() => onUnpin(item.repositoryOwner, item.repositoryName)}
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                aria-label="Unpin repository"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <GitPullRequest className="h-3.5 w-3.5 text-violet-400" />
              <span>PRs Created</span>
            </div>
            <p className="mt-1 font-[var(--font-mono)] text-base font-bold tabular-nums text-[var(--text-primary)]">
              {item.pullRequestsCreated}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <GitMerge className="h-3.5 w-3.5 text-emerald-400" />
              <span>Merged</span>
            </div>
            <p className="mt-1 font-[var(--font-mono)] text-base font-bold tabular-nums text-emerald-400">
              {item.pullRequestsMerged}
            </p>
          </div>
        </div>
      </div>

      {/* Merge Rate Progress */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between font-[var(--font-mono)] text-[10px] text-[var(--text-muted)]">
          <span>Merge acceptance</span>
          <span>{mergeRate}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${Math.min(100, mergeRate)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
