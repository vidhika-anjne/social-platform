import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Loader2,
  Lock,
  Sparkles,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { PulseLogo } from '@/components/ui/PulseLogo'
import { getApiErrorMessage } from '@/lib/errors'
import { createOrUpdateProfile } from '@/services/authApi'
import { useAuthStore } from '@/store/authStore'
import type { MessagePrivacy } from '@/types/pulse'

export function OnboardingPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { name: authName, email, role, profile, setProfile } = useAuthStore()

  const [step, setStep] = useState<1 | 2>(1)
  const [name, setName] = useState(profile?.name || authName || '')
  const [pic, setPic] = useState(profile?.pic || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [college, setCollege] = useState(profile?.college || '')
  const [educationDegree, setEducationDegree] = useState(profile?.educationDegree || '')
  const [currentYear, setCurrentYear] = useState(profile?.currentYear || '')
  const [city, setCity] = useState(profile?.city || '')
  const [githubUsername, setGithubUsername] = useState(profile?.githubUsername || '')
  const [messagePrivacy, setMessagePrivacy] = useState<MessagePrivacy>(
    profile?.messagePrivacy || 'EVERYONE'
  )
  const [organizationName, setOrganizationName] = useState(profile?.organizationName || '')
  const [organizationType, setOrganizationType] = useState(profile?.organizationType || '')
  const [website, setWebsite] = useState(profile?.website || '')

  useEffect(() => {
    if (profile) {
      setName((v) => v || profile.name || '')
      setPic((v) => v || profile.pic || '')
      setBio((v) => v || profile.bio || '')
      setCollege((v) => v || profile.college || '')
      setEducationDegree((v) => v || profile.educationDegree || '')
      setCurrentYear((v) => v || profile.currentYear || '')
      setCity((v) => v || profile.city || '')
      setGithubUsername((v) => v || profile.githubUsername || '')
      setMessagePrivacy(profile.messagePrivacy || 'EVERYONE')
      setOrganizationName((v) => v || profile.organizationName || '')
      setOrganizationType((v) => v || profile.organizationType || '')
      setWebsite((v) => v || profile.website || '')
    }
  }, [profile])

  const saveMutation = useMutation({
    mutationFn: createOrUpdateProfile,
    onSuccess: (saved) => {
      setProfile(saved)
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] })
      navigate('/', { replace: true })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    saveMutation.mutate({
      name: name.trim(),
      email: email || undefined,
      pic: pic.trim() || undefined,
      bio: bio.trim() || undefined,
      college: college.trim() || undefined,
      educationDegree: educationDegree.trim() || undefined,
      currentYear: currentYear.trim() || undefined,
      city: city.trim() || undefined,
      githubUsername: githubUsername.trim() || undefined,
      messagePrivacy,
      organizationName: organizationName.trim() || undefined,
      organizationType: organizationType.trim() || undefined,
      website: website.trim() || undefined,
    })
  }

  const isOrganizer = role === 'ORGANIZER' || role === 'ADMIN'

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-[540px]">
        <div className="mb-6 flex items-center justify-between">
          <PulseLogo />
          <div className="flex items-center gap-2 font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
            <span>Step {step} of 2</span>
            <div className="flex gap-1.5">
              <span className="h-1.5 w-6 rounded-full bg-violet-500" />
              <span
                className={cn(
                  'h-1.5 w-6 rounded-full transition-colors',
                  step === 2 ? 'bg-violet-500' : 'bg-[var(--border-strong)]'
                )}
              />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-8"
        >
          {saveMutation.isError && (
            <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-400">
              {getApiErrorMessage(saveMutation.error, 'Could not save profile')}
            </div>
          )}

          {step === 1 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 border-b border-[var(--border-hairline)] pb-4">
                <Avatar src={pic || undefined} name={name || authName} size="lg" hasRing />
                <div>
                  <h1 className="font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
                    Set up your builder card
                  </h1>
                  <p className="text-xs text-[var(--text-secondary)]">
                    This appears on your Pulse profile, posts, and hackathon rosters.
                  </p>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Vidhika Anjne"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    GitHub Username
                  </label>
                  <input
                    type="text"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="vidhika-anjne"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Avatar URL (optional)
                </label>
                <input
                  type="url"
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  placeholder="https://avatars.githubusercontent.com/..."
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Bio
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Building distributed systems, Java microservices & hackathon prototypes."
                  className="w-full resize-none rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    College / University
                  </label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="IIIT / NIT / BITS"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Degree
                  </label>
                  <input
                    type="text"
                    value={educationDegree}
                    onChange={(e) => setEducationDegree(e.target.value)}
                    placeholder="B.Tech CSE"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Year / Cohort
                  </label>
                  <input
                    type="text"
                    value={currentYear}
                    onChange={(e) => setCurrentYear(e.target.value)}
                    placeholder="3rd Year"
                    className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="pulse-gradient inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h1 className="font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
                  Privacy &amp; Ecosystem
                </h1>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Control who can start a direct chat with you on Pulse.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    value: 'EVERYONE' as const,
                    title: 'Everyone',
                    desc: 'Open to hackathon team invites & DMs from any builder.',
                    icon: Users,
                  },
                  {
                    value: 'FOLLOWERS_ONLY' as const,
                    title: 'Followers Only',
                    desc: 'Restrict new 1-on-1 DMs to people you follow/mutuals.',
                    icon: Lock,
                  },
                ].map((opt) => {
                  const Icon = opt.icon
                  const selected = messagePrivacy === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMessagePrivacy(opt.value)}
                      className={cn(
                        'flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all',
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)]'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={cn('h-4 w-4', selected ? 'text-violet-400' : 'text-[var(--text-muted)]')} />
                        {selected && <Check className="h-4 w-4 text-violet-400" />}
                      </div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {opt.title}
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {opt.desc}
                      </p>
                    </button>
                  )
                })}
              </div>

              {/* Organizer Metadata */}
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-pink-400" />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {isOrganizer
                      ? 'Organizer Identity (Required for Hosting)'
                      : 'Club / Organization (Optional)'}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Organization / Club Name"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={organizationType}
                    onChange={(e) => setOrganizationType(e.target.value)}
                    placeholder="e.g. Tech Club / University"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://club.dev"
                  className="mt-3 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <button
                  type="submit"
                  disabled={saveMutation.isPending || !name.trim()}
                  className="pulse-gradient inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {saveMutation.isPending ? 'Saving...' : 'Complete Profile'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
