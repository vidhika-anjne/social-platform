import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, Loader2, Trash2, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/errors'
import { createPost } from '@/services/postApi'
import { useAuthStore } from '@/store/authStore'
import type { HackathonResponse, HackathonTagType } from '@/types/pulse'

interface ComposeModalProps {
  open: boolean
  onClose: () => void
}

const tagTypes: { value: HackathonTagType; label: string }[] = [
  { value: 'PARTICIPATED', label: 'Participated' },
  { value: 'PROJECT_SHOWCASE', label: 'Project Showcase' },
  { value: 'WINNER', label: 'Winner' },
  { value: 'RUNNER_UP', label: 'Runner Up' },
  { value: 'MENTOR', label: 'Mentor' },
]

export function ComposeModal({ open, onClose }: ComposeModalProps) {
  const queryClient = useQueryClient()
  const { accessToken, name, profile } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [content, setContent] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [showHackathonPicker, setShowHackathonPicker] = useState(false)
  const [hackathonId, setHackathonId] = useState('')
  const [hackathonTagType, setHackathonTagType] = useState<HackathonTagType>('PROJECT_SHOWCASE')

  const { data: hackathons = [] } = useQuery<HackathonResponse[]>({
    queryKey: ['hackathons', 'compose'],
    queryFn: async () => {
      const { data } = await api.get<HackathonResponse[]>('/api/v1/hackathons')
      return data
    },
    enabled: Boolean(open && accessToken && showHackathonPicker),
    retry: false,
  })

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    const objectUrls = files.map((file) => URL.createObjectURL(file))
    setPreviews(objectUrls)
    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [files])

  const resetAndClose = () => {
    setContent('')
    setFiles([])
    setHackathonId('')
    setShowHackathonPicker(false)
    onClose()
  }

  const createMutation = useMutation({
    mutationFn: () =>
      createPost({
        content: content.trim(),
        files: files.length > 0 ? files : undefined,
        hackathonId: hackathonId || undefined,
        hackathonTagType: hackathonId ? hackathonTagType : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      resetAndClose()
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !accessToken || createMutation.isPending) return
    createMutation.mutate()
  }

  const handleFileChange = (selected: FileList | null) => {
    if (!selected) return
    const next = Array.from(selected).slice(0, 4)
    setFiles((prev) => [...prev, ...next].slice(0, 4))
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-12 sm:pt-20">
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
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-[580px] rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <span className="font-[var(--font-display)] text-base font-bold text-[var(--text-primary)]">
                New Pulse
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                aria-label="Close composer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!accessToken ? (
              <div className="py-6 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  Sign in to publish posts, share media, and tag hackathons.
                </p>
                <Link
                  to="/login"
                  onClick={onClose}
                  className="pulse-gradient mt-4 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-3">
                <div className="flex flex-col items-center gap-2">
                  <Avatar
                    src={profile?.pic}
                    name={profile?.name || name || 'Builder'}
                    size="md"
                    hasRing
                  />
                  <div className="w-[2px] flex-1 rounded-full bg-[var(--border-hairline)]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {profile?.name || name || 'Builder'}
                    </p>
                    <span className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                      {content.length}/5000
                    </span>
                  </div>

                  <textarea
                    rows={4}
                    maxLength={5000}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share a hackathon build, GitHub PR milestone, or update..."
                    className="mt-2 w-full resize-none bg-transparent text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />

                  {/* Media Preview Grid */}
                  {previews.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {previews.map((url, idx) => (
                        <div
                          key={url}
                          className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)]"
                        >
                          <img
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            className="h-32 w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-black"
                            aria-label="Remove attachment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Hackathon Tag Selector */}
                  {showHackathonPicker && (
                    <div className="mt-3 grid gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 sm:grid-cols-2">
                      <select
                        value={hackathonId}
                        onChange={(e) => setHackathonId(e.target.value)}
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="">Select Hackathon...</option>
                        {hackathons.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.title}
                          </option>
                        ))}
                      </select>

                      <select
                        value={hackathonTagType}
                        onChange={(e) =>
                          setHackathonTagType(e.target.value as HackathonTagType)
                        }
                        disabled={!hackathonId}
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none disabled:opacity-50"
                      >
                        {tagTypes.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {createMutation.isError && (
                    <p className="mt-2 text-xs text-rose-400">
                      {getApiErrorMessage(createMutation.error, 'Could not publish post')}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={(e) => handleFileChange(e.target.files)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 hover:bg-[var(--bg-hover)]"
                      >
                        <ImagePlus className="h-4 w-4 text-violet-400" />
                        <span>Media {files.length > 0 ? `(${files.length})` : ''}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowHackathonPicker((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 hover:bg-[var(--bg-hover)]"
                      >
                        <Trophy className="h-4 w-4 text-pink-400" />
                        <span>{hackathonId ? 'Tagged' : 'Tag Hackathon'}</span>
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={!content.trim() || createMutation.isPending}
                      className="pulse-gradient inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
                    >
                      {createMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      {createMutation.isPending ? 'Posting...' : 'Post'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
