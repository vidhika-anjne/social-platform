import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  hasRing?: boolean
  online?: boolean
  className?: string
}

const sizeMap = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-2xl',
}

export function Avatar({
  src,
  name,
  size = 'md',
  hasRing = false,
  online = false,
  className,
}: AvatarProps) {
  const initials = (name || 'P')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  const inner = (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]',
        sizeMap[size],
        hasRing && 'ring-2 ring-[var(--bg-canvas)]',
        className
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name || 'User avatar'}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )

  return (
    <div className="relative inline-flex shrink-0">
      {hasRing ? (
        <div className="pulse-ring rounded-full p-[2px]">{inner}</div>
      ) : (
        inner
      )}
      {online && (
        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-canvas)]" />
      )}
    </div>
  )
}
