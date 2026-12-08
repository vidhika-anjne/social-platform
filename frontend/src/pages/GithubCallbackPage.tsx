import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { AuthLayout, GitHubMark } from '@/components/auth/AuthLayout'
import { getApiErrorMessage } from '@/lib/errors'
import { fetchMyProfile, loginWithGithubCode } from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'

export function GithubCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setSession, setProfile } = useAuthStore()
  const exchangedRef = useRef(false)
  const [manualCode, setManualCode] = useState('')

  const oauthError = searchParams.get('error_description') || searchParams.get('error')
  const code = searchParams.get('code')

  const githubMutation = useMutation({
    mutationFn: loginWithGithubCode,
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

  const { mutate: exchangeCode } = githubMutation

  useEffect(() => {
    if (code && !exchangedRef.current) {
      exchangedRef.current = true
      exchangeCode(code)
    }
  }, [code, exchangeCode])

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!manualCode.trim()) return
    githubMutation.mutate(manualCode.trim())
  }

  return (
    <AuthLayout
      title="GitHub Authentication"
      subtitle="Exchanging your GitHub authorization code with Pulse Auth Service."
    >
      {code && githubMutation.isPending && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Completing GitHub sign-in...
          </p>
        </div>
      )}

      {githubMutation.isSuccess && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Signed in! Redirecting...
          </p>
        </div>
      )}

      {(oauthError || githubMutation.isError) && (
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-400">
          {oauthError || getApiErrorMessage(githubMutation.error, 'GitHub sign-in failed')}
        </div>
      )}

      {!code && !githubMutation.isPending && (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            No <code className="font-[var(--font-mono)] text-violet-400">?code=</code> parameter was detected in this URL. If your GitHub OAuth app redirected elsewhere, paste the authorization code below to exchange it via{' '}
            <code className="font-[var(--font-mono)] text-emerald-400">POST /api/v1/auth/github</code>.
          </p>

          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Paste GitHub OAuth code"
            className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 font-[var(--font-mono)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />

          <button
            type="submit"
            disabled={githubMutation.isPending || !manualCode.trim()}
            className="pulse-gradient flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <GitHubMark className="h-4 w-4" />
            Exchange Code & Sign In
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
