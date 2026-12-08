import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Code2, Eye, EyeOff, Loader2, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AuthLayout, GitHubMark } from '@/components/auth/AuthLayout'
import { getApiErrorMessage } from '@/lib/errors'
import { getGithubOAuthLoginUrl, registerUser } from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'

export function RegisterPage() {
  const navigate = useNavigate()
  const { setSession } = useAuthStore()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'USER' | 'ORGANIZER'>('USER')
  const [showPassword, setShowPassword] = useState(false)

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (auth) => {
      setSession(auth)
      navigate('/onboarding', { replace: true })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    registerMutation.mutate({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    })
  }

  return (
    <AuthLayout
      title="Join Pulse"
      subtitle="Build your developer identity, verify GitHub work, and launch hackathon teams."
    >
      <a
        href={getGithubOAuthLoginUrl()}
        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
      >
        <GitHubMark className="h-4 w-4" />
        Sign up with GitHub
      </a>

      <div className="my-5 flex items-center gap-3">
        <div className="h-[1px] flex-1 bg-[var(--border-hairline)]" />
        <span className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)] uppercase">
          or email
        </span>
        <div className="h-[1px] flex-1 bg-[var(--border-hairline)]" />
      </div>

      {registerMutation.isError && (
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-400">
          {getApiErrorMessage(registerMutation.error, 'Registration failed')}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Selector */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            I am joining as
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                value: 'USER' as const,
                title: 'Builder',
                desc: 'Student / Dev',
                icon: Code2,
              },
              {
                value: 'ORGANIZER' as const,
                title: 'Organizer',
                desc: 'Host Hackathons',
                icon: Trophy,
              },
            ].map((option) => {
              const Icon = option.icon
              const selected = role === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all',
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      selected ? 'text-violet-400' : 'text-[var(--text-muted)]'
                    )}
                  />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {option.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {option.desc}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Vidhika Anjne"
            className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-3 pr-11 pl-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="pulse-gradient flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
        >
          {registerMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {registerMutation.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-violet-400 hover:text-violet-300"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
