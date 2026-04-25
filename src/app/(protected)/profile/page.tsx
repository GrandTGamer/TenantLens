'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { CheckCircle2, ChevronDown, HelpCircle, Lock } from 'lucide-react'
import ProfileForm from '@/components/ProfileForm'
import Progress from '@/components/ui/Progress'
import { getProfile } from '@/lib/storage'
import type { StudentProfile } from '@/types'

function computeCompleteness(p: StudentProfile | null): number {
  if (!p) return 0
  let filled = 0
  const total = 5
  if (p.name && p.name.trim().length > 0) filled += 1
  if (p.campus) filled += 1
  if (p.budget > 0) filled += 1
  if (p.maxCommuteMinutes > 0) filled += 1
  if (p.housingNeeds && p.housingNeeds.length > 0) filled += 1
  return Math.round((filled / total) * 100)
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [whyOpen, setWhyOpen] = useState(false)

  useEffect(() => {
    setProfile(getProfile())
  }, [])

  const hasProfile = !!profile
  const completeness = computeCompleteness(profile)

  const displayName =
    profile?.name && profile.name.length > 0
      ? profile.name
      : (session?.user?.name ?? 'CUNY Student')
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Your Profile
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Powers personalized listing and safety analysis.
          </p>
        </div>
        {hasProfile && (
          <span className="badge-success shrink-0">
            <CheckCircle2 className="h-3 w-3" /> Profile complete
          </span>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <div className="card">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-brand-600 text-2xl font-bold">
                {initials || 'CU'}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-zinc-900 truncate max-w-full">
                {displayName}
              </h2>
              {profile?.campus && (
                <span className="badge-brand mt-2">{profile.campus}</span>
              )}
              {session?.user?.email && (
                <p className="mt-2 text-xs text-zinc-500 truncate max-w-full">
                  {session.user.email}
                </p>
              )}
            </div>

            <div className="divider" />

            <div>
              <div className="flex items-center justify-between">
                <span className="stat-label">Completeness</span>
                <span className="text-sm font-semibold text-brand-700 tabular-nums">
                  {completeness}%
                </span>
              </div>
              <Progress value={completeness} className="mt-2" />
            </div>
          </div>

          <div className="card">
            <button
              type="button"
              onClick={() => setWhyOpen((v) => !v)}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={whyOpen}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                <HelpCircle className="h-4 w-4 text-brand-500" />
                Why we ask
              </span>
              <ChevronDown
                className={`h-4 w-4 text-zinc-400 transition-transform ${whyOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {whyOpen && (
              <div className="mt-3 space-y-2 text-sm text-zinc-600 leading-relaxed animate-fade-in">
                <p>
                  Your <strong>campus</strong> helps us estimate commute time and
                  neighborhood fit.
                </p>
                <p>
                  Your <strong>budget</strong> is compared to each listing's price
                  to detect unrealistic deals.
                </p>
                <p>
                  Your <strong>housing needs</strong> help us flag missing features
                  in listings that matter to you.
                </p>
              </div>
            )}
          </div>

          <div className="alert-info">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Your data stays with you</p>
              <p className="mt-0.5 leading-relaxed">
                Profile info is saved only in your browser's local storage. We
                never sell, share, or transmit it.
              </p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <ProfileForm />
        </div>
      </div>
    </div>
  )
}
