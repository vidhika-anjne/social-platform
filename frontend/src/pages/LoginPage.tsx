import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { AuthLayout, GitHubMark } from '@/components/auth/AuthLayout'
import { getApiErrorMessage } from '@/lib/errors'
import {
  fetchMyProfile,
  getGithubOAuthLoginUrl,
  loginUser,
} from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'

export function LoginPage() {
  const navigate = useNavigate()
  const { setSession, setProfile } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: async (auth) => {
      setSession(auth)
      try {
        const profile = await fetchMyProfile()
        setProfile(profile)
        const needsSetup = !profile.bio && !profile.college && !profile.organizationName
        navigate(needsSetup ? '/onboarding' : '/', { replace: true })
      } catch {
        navigate('/onboarding', { replace: true })
      }
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    loginMutation.mutate({ email: email.trim(), password })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to follow builders, join hackathon teams, and ship together."
    >
      {/* GitHub OAuth CTA */}
      <a
        href={getGithubOAuthLoginUrl()}
        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
      >
        <GitHubMark className="h-4 w-4" />
        Continue with GitHub
      </a>

      <div className="my-5 flex items-center gap-3">
        <div className="h-[1px] flex-1 bg-[var(--border-hairline)]" />
        <span className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)] uppercase">
          or email
        </span>
        <div className="h-[1px] flex-1 bg-[var(--border-hairline)]" />
      </div>

      {loginMutation.isError && (
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-400">
          {getApiErrorMessage(loginMutation.error, 'Invalid email or password')}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Email
          </label>
          <input
            id="login-email"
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
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
          disabled={loginMutation.isPending}
          className="pulse-gradient flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
        >
          {loginMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
        New to Pulse?{' '}
        <Link
          to="/register"
          className="font-semibold text-violet-400 hover:text-violet-300"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
