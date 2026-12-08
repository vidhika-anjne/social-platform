import { cn } from '@/lib/utils'

interface PulseLogoProps {
  className?: string
  showText?: boolean
}

export function PulseLogo({ className, showText = true }: PulseLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="pulse-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          stroke="currentColor"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
        </svg>
      </div>
      {showText && (
        <span className="font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Pulse
        </span>
      )}
    </div>
  )
}
