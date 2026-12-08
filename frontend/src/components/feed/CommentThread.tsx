import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Loader2, Pencil, Send, Trash2, X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { useUserProfile } from '@/hooks/useUserProfile'
import { formatRelativeTime } from '@/lib/date'
import { getApiErrorMessage } from '@/lib/errors'
import {
  createComment,
  deleteComment,
  fetchPostComments,
  updateComment,
} from '@/services/postApi'
import { useAuthStore } from '@/store/authStore'
import type { CommentResponse } from '@/types/pulse'

function CommentRow({
  comment,
  postId,
}: {
  comment: CommentResponse
  postId: string
}) {
  const queryClient = useQueryClient()
  const { userId: currentUserId } = useAuthStore()
  const { data: author } = useUserProfile(comment.userId)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(comment.content)

  const isOwner = currentUserId === comment.userId

  const updateMutation = useMutation({
    mutationFn: () => updateComment(comment.id, draft.trim()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', postId, 'comments'] })
      setEditing(false)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteComment(comment.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', postId, 'comments'] })
    },
  })

  const displayName = author?.name || 'Builder'
  const handle = author?.githubUsername
    ? `@${author.githubUsername}`
    : author?.college || `@${comment.userId.slice(0, 6)}`

  return (
    <div className="flex gap-3 py-2.5">
      <Avatar src={author?.pic} name={displayName} size="xs" />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {displayName}
            </span>
            <span className="truncate font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
              {handle} · {formatRelativeTime(comment.createdAt)}
            </span>
          </div>

          {isOwner && !editing && (
            <div className="flex items-center gap-1 text-[var(--text-muted)]">
              <button
                type="button"
                onClick={() => {
                  setDraft(comment.content)
                  setEditing(true)
                }}
                className="rounded-full p-1 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                aria-label="Edit comment"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="rounded-full p-1 hover:bg-rose-500/10 hover:text-rose-400"
                aria-label="Delete comment"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="mt-1.5 flex items-center gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => updateMutation.mutate()}
              disabled={!draft.trim() || updateMutation.isPending}
              className="rounded-full bg-emerald-500/20 p-1.5 text-emerald-400 hover:bg-emerald-500/30"
              aria-label="Save comment"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
              aria-label="Cancel edit"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {comment.content}
          </p>
        )}
      </div>
    </div>
  )
}

export function CommentThread({ postId }: { postId: string }) {
  const queryClient = useQueryClient()
  const { accessToken, name, profile } = useAuthStore()
  const [reply, setReply] = useState('')

  const { data: comments = [], isLoading } = useQuery<CommentResponse[]>({
    queryKey: ['posts', postId, 'comments'],
    queryFn: () => fetchPostComments(postId),
    enabled: Boolean(accessToken),
  })

  const createMutation = useMutation({
    mutationFn: () => createComment(postId, reply.trim()),
    onSuccess: () => {
      setReply('')
      queryClient.invalidateQueries({ queryKey: ['posts', postId, 'comments'] })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!reply.trim() || createMutation.isPending) return
    createMutation.mutate()
  }

  return (
    <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
      {isLoading ? (
        <div className="flex items-center gap-2 py-2 text-xs text-[var(--text-muted)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading thread...
        </div>
      ) : comments.length === 0 ? (
        <p className="py-1 text-xs text-[var(--text-muted)]">
          No replies yet. Start the thread!
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)]">
          {comments.map((c) => (
            <CommentRow key={c.id} comment={c} postId={postId} />
          ))}
        </div>
      )}

      {accessToken && (
        <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-2.5">
          <Avatar src={profile?.pic} name={profile?.name || name || 'You'} size="xs" />
          <input
            type="text"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            maxLength={2000}
            placeholder="Reply to thread..."
            className="flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!reply.trim() || createMutation.isPending}
            className="pulse-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-50"
            aria-label="Send reply"
          >
            {createMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </form>
      )}

      {createMutation.isError && (
        <p className="mt-1.5 text-[11px] text-rose-400">
          {getApiErrorMessage(createMutation.error, 'Could not post reply')}
        </p>
      )}
    </div>
  )
}
