import type { LucideIcon } from 'lucide-react'

interface ModulePlaceholderPageProps {
  title: string
  phase: string
  description: string
  endpoints: string[]
  icon: LucideIcon
}

export function ModulePlaceholderPage({
  title,
  phase,
  description,
  endpoints,
  icon: Icon,
}: ModulePlaceholderPageProps) {
  return (
    <div className="px-4 py-6 sm:px-6">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-3">
          <div className="pulse-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-wide text-violet-400 uppercase">
              {phase}
            </span>
            <h1 className="font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
              {title}
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>

        <div className="mt-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
          <p className="mb-2 font-[var(--font-mono)] text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Wired Backend Endpoints
          </p>
          <ul className="space-y-1.5 font-[var(--font-mono)] text-xs text-[var(--text-primary)]">
            {endpoints.map((ep) => (
              <li key={ep} className="truncate text-emerald-400">
                {ep}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
