/**
 * Formats an ISO timestamp into X/Threads-style compact relative times ("2m", "4h", "3d", "Dec 8").
 */
export function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return 'now'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'now'

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSeconds < 60) return `${diffSeconds}s`
  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m`
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d`

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
