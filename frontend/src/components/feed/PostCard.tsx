import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Check,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Share,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { CommentThread } from '@/components/feed/CommentThread'
import { MediaCarousel } from '@/components/feed/MediaCarousel'
import { useUserProfile } from '@/hooks/useUserProfile'
import { formatRelativeTime } from '@/lib/date'
import {
  deletePost,
  fetchPostComments,
  fetchPostLikes,
  likePost,
  unlikePost,
  updatePost,
} from '@/services/postApi'
import { useAuthStore } from '@/store/authStore'
import type { LikeResponse, PostResponse } from '@/types/pulse'

interface PostCardProps {
  post: PostResponse
}

export function PostCard({ post }: PostCardProps) {
  const queryClient = useQueryClient()
  const { accessToken, userId: currentUserId } = useAuthStore()
  const { data: author } = useUserProfile(post.userId)

  const [threadOpen, setThreadOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editDraft, setEditDraft] = useState(post.content)
  const [copied, setCopied] = useState(false)

  const isOwner = Boolean(currentUserId && currentUserId === post.userId)

  const { data: likes = [] } = useQuery<LikeResponse[]>({
    queryKey: ['posts', post.id, 'likes'],
    queryFn: () => fetchPostLikes(post.id),
    enabled: Boolean(accessToken),
    retry: false,
  })

  const { data: comments = [] } = useQuery({
    queryKey: ['posts', post.id, 'comments'],
    queryFn: () => fetchPostComments(post.id),
    enabled: Boolean(accessToken),
    retry: false,
  })

  const hasLiked = Boolean(
    currentUserId && likes.some((l) => l.userId === currentUserId)
  )

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (hasLiked) {
        await unlikePost(post.id)
      } else {
        await likePost(post.id)
      }
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['posts', post.id, 'likes'] })
      const previous = queryClient.getQueryData<LikeResponse[]>([
        'posts',
        post.id,
        'likes',
      ])
      if (currentUserId) {
        queryClient.setQueryData<LikeResponse[]>(
          ['posts', post.id, 'likes'],
          (old = []) =>
            hasLiked
              ? old.filter((l) => l.userId !== currentUserId)
              : [
                  ...old,
                  {
                    id: 'optimistic-' + Date.now(),
                    postId: post.id,
                    userId: currentUserId,
                    createdAt: new Date().toISOString(),
                  },
                ]
        )
      }
      return { previous }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(['posts', post.id, 'likes'], ctx.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', post.id, 'likes'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: () => updatePost(post.id, editDraft.trim()),
    onSuccess: (updated) => {
      queryClient.setQueryData(['posts', 'detail', post.id], updated)
      queryClient.invalidateQueries({ queryKey: ['posts', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      setEditing(false)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const authorName = author?.name || (isOwner ? 'You' : 'Pulse Builder')
  const authorHandle = author?.githubUsername
    ? `@${author.githubUsername}`
    : author?.college || `@${post.userId.slice(0, 6)}`

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?post=${post.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <article className="px-4 py-5 transition-colors hover:bg-[var(--bg-surface)]/40 sm:px-6">
      <div className="flex gap-3.5">
        {/* Avatar + Threads Vertical Connector */}
        <div className="flex flex-col items-center">
          <Link to={`/profile/${post.userId}`}>
            <Avatar
              src={author?.pic}
              name={authorName}
              size="md"
              hasRing={Boolean(post.hackathonId)}
            />
          </Link>
          {threadOpen && (
            <div className="my-2 w-[2px] flex-1 rounded-full bg-[var(--border-strong)]" />
          )}
        </div>

        {/* Post Body */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                to={`/profile/${post.userId}`}
                className="text-[15px] font-semibold text-[var(--text-primary)] hover:underline"
              >
                {authorName}
              </Link>
              <span className="font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                {authorHandle} · {formatRelativeTime(post.createdAt)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {post.hackathonTagType && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold',
                    post.hackathonTagType === 'WINNER'
                      ? 'pulse-gradient text-white'
                      : 'bg-violet-500/15 text-violet-400'
                  )}
                >
                  <Trophy className="h-3 w-3" />
                  {post.hackathonTagType.replace('_', ' ')}
                </span>
              )}

              {isOwner && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    aria-label="Post options"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 z-20 mt-1 w-36 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setEditDraft(post.content)
                          setEditing(true)
                          setMenuOpen(false)
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit post
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          deleteMutation.mutate()
                        }}
                        disabled={deleteMutation.isPending}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {editing ? (
            <div className="mt-2 space-y-2">
              <textarea
                rows={3}
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                maxLength={5000}
                className="w-full resize-none rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                >
                  <X className="h-3 w-3" />
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => updateMutation.mutate()}
                  disabled={!editDraft.trim() || updateMutation.isPending}
                  className="pulse-gradient inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Check className="h-3 w-3" />
                  )}
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-[var(--text-primary)]">
              {post.content}
            </p>
          )}

          {/* IG-inspired Media Carousel */}
          {post.mediaUrls && post.mediaUrls.length > 0 && (
            <MediaCarousel urls={post.mediaUrls} />
          )}

          {/* Action Bar */}
          <div className="mt-3 flex items-center gap-6 text-[var(--text-muted)]">
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={() => accessToken && likeMutation.mutate()}
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium transition-colors',
                hasLiked ? 'text-rose-500' : 'hover:text-rose-400'
              )}
              aria-label="Like post"
            >
              <Heart className={cn('h-[18px] w-[18px]', hasLiked && 'fill-current')} />
              <span className="font-[var(--font-mono)] tabular-nums">
                {likes.length}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => setThreadOpen((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium transition-colors',
                threadOpen
                  ? 'text-[var(--text-primary)]'
                  : 'hover:text-[var(--text-primary)]'
              )}
              aria-label="Toggle replies"
            >
              <MessageCircle className="h-[18px] w-[18px]" />
              <span className="font-[var(--font-mono)] tabular-nums">
                {comments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-violet-400"
              aria-label="Copy post link"
            >
              {copied ? (
                <>
                  <Check className="h-[17px] w-[17px] text-emerald-400" />
                  <span className="text-[11px] text-emerald-400">Copied</span>
                </>
              ) : (
                <Share className="h-[17px] w-[17px]" />
              )}
            </button>
          </div>

          {threadOpen && <CommentThread postId={post.id} />}
        </div>
      </div>
    </article>
  )
}
