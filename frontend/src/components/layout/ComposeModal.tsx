import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, Trophy, X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { useAuthStore } from '@/store/authStore'

interface ComposeModalProps {
  open: boolean
  onClose: () => void
}

export function ComposeModal({ open, onClose }: ComposeModalProps) {
  const { name, profile } = useAuthStore()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24">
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

            <div className="flex gap-3">
              <div className="flex flex-col items-center gap-2">
                <Avatar
                  src={profile?.pic}
                  name={profile?.name || name || 'Guest Builder'}
                  size="md"
                  hasRing
                />
                <div className="w-[2px] flex-1 rounded-full bg-[var(--border-hairline)]" />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {profile?.name || name || 'Guest Builder'}
                </p>
                <textarea
                  rows={4}
                  placeholder="Share a hackathon build, GitHub PR milestone, or update..."
                  className="mt-2 w-full resize-none bg-transparent text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 hover:bg-[var(--bg-hover)]"
                    >
                      <ImagePlus className="h-4 w-4 text-violet-400" />
                      <span>Media</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 hover:bg-[var(--bg-hover)]"
                    >
                      <Trophy className="h-4 w-4 text-pink-400" />
                      <span>Tag Hackathon</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="pulse-gradient rounded-full px-5 py-2 text-sm font-semibold text-white opacity-90 transition hover:opacity-100"
                  >
                    Post (Phase 3)
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
