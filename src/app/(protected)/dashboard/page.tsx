'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  Search,
  Shield,
  MessageCircle,
  ArrowRight,
  Bookmark,
  Lightbulb,
  CheckCircle2,
  Sparkles,
  BarChart2,
  FileSearch,
  TrendingUp,
} from 'lucide-react'
import { useSession } from 'next-auth/react'
import type { ListingAnalysis, SavedResult, StudentProfile } from '@/types'
import { getProfile, getSavedResults } from '@/lib/storage'
import { formatDate } from '@/lib/utils'
import { HOUSING_TIPS } from '@/lib/mockData'
import Badge from '@/components/ui/Badge'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [allResults, setAllResults] = useState<SavedResult[]>([])
  const [tip, setTip] = useState<string>(HOUSING_TIPS[0])

  useEffect(() => {
    setProfile(getProfile())
    setAllResults(getSavedResults())
    setTip(HOUSING_TIPS[Math.floor(Math.random() * HOUSING_TIPS.length)])
  }, [])

  const firstName = session?.user?.name?.split(' ')[0] ?? 'there'
  const saved = allResults.slice(0, 3)
  const analysisCount = allResults.filter((r) => r.type === 'listing').length
  const safetyCount = allResults.filter((r) => r.type === 'safety').length
  const savedCount = allResults.length

  const lastListing = allResults.find((r) => r.type === 'listing')
  const lastRisk =
    lastListing && (lastListing.data as ListingAnalysis).riskLevel
      ? (lastListing.data as ListingAnalysis).riskLevel
      : '—'

  return (
    <div className="animate-fade-in space-y-8">
      <div className="page-header">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {greeting()}, {firstName}{' '}
          <span role="img" aria-label="wave">
            👋
          </span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Here's your housing safety overview.
        </p>
      </div>

      {!profile ? (
        <div className="card-brand">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-brand">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-brand-900 dark:text-brand-100">
                  Complete your profile to get personalized results
                </h3>
                <p className="mt-1 text-sm text-brand-900/80 dark:text-brand-200/90">
                  Add your campus, budget, and commute — we'll tailor every
                  analysis to you.
                </p>
              </div>
            </div>
            <Link href="/profile" className="btn-md btn-primary shrink-0">
              Set Up Profile <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="card border-safe/20 bg-safe-light dark:border-emerald-800/40 dark:bg-emerald-950/35">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-safe dark:text-emerald-400" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-safe-dark dark:text-emerald-100">
                Profile complete
              </p>
              <p className="text-xs text-safe-dark/80 dark:text-emerald-200/85">
                {profile.campus} · ${profile.budget}/mo ·{' '}
                {profile.maxCommuteMinutes}-min commute
              </p>
            </div>
            <Link
              href="/profile"
              className="text-xs font-medium text-safe-dark hover:underline dark:text-emerald-200 dark:hover:text-white"
            >
              Edit
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Analyses Run',
            value: analysisCount,
            icon: FileSearch,
            tint: 'text-brand-600',
          },
          {
            label: 'Results Saved',
            value: savedCount,
            icon: Bookmark,
            tint: 'text-info',
          },
          {
            label: 'Safety Checks',
            value: safetyCount,
            icon: Shield,
            tint: 'text-safe',
          },
          {
            label: 'Last Risk Level',
            value: lastRisk,
            icon: TrendingUp,
            tint: 'text-warn',
          },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center justify-between">
                <span className="stat-label">{s.label}</span>
                <Icon className={`h-4 w-4 ${s.tint}`} />
              </div>
              <div className="stat-value">{s.value}</div>
            </div>
          )
        })}
      </div>

      <div>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="section-title">Quick Actions</h2>
            <p className="section-sub">Get started with any tool below</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              href: '/analyze',
              icon: Search,
              title: 'Analyze Listing',
              desc: 'Paste any listing to get a 0–100 safety score.',
              topBar: 'bg-gradient-brand',
              tint: 'text-brand-600',
            },
            {
              href: '/data',
              icon: Shield,
              title: 'View Area Report',
              desc: 'See housing safety, ADI, heat, and public safety signals.',
              topBar: 'bg-gradient-safe',
              tint: 'text-safe',
            },
            {
              href: '/chatbot',
              icon: MessageCircle,
              title: 'Ask Chatbot',
              desc: 'Plain-English answers about your tenant rights.',
              topBar:
                'bg-gradient-to-r from-info via-blue-500 to-indigo-500',
              tint: 'text-info',
            },
          ].map((a) => {
            const Icon = a.icon
            return (
              <Link
                key={a.href}
                href={a.href}
                className="card-hover group overflow-hidden p-0"
              >
                <div className={`h-1.5 w-full ${a.topBar}`} aria-hidden="true" />
                <div className="p-6">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 transition-transform group-hover:scale-105 dark:bg-brand-950/60 ${a.tint}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    {a.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {a.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:text-brand-700 dark:text-brand-400 dark:group-hover:text-brand-300">
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="section-title">Recent Activity</h3>
                <p className="section-sub">Your last saved analyses</p>
              </div>
              {saved.length > 0 && (
                <Link
                  href="/saved"
                  className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
                >
                  View All →
                </Link>
              )}
            </div>

            {saved.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-200 bg-surface-50 px-4 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
                <Bookmark className="h-10 w-10 text-surface-300 dark:text-zinc-600" />
                <p className="mt-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  No analyses yet
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Paste your first listing to get started.
                </p>
                <Link href="/analyze" className="btn-md btn-primary mt-4">
                  Analyze a listing <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-surface-100 dark:divide-zinc-800">
                {saved.map((r) => {
                  const Icon =
                    r.type === 'listing'
                      ? FileSearch
                      : r.type === 'safety'
                        ? Shield
                        : MessageCircle
                  return (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                            {r.title}
                          </p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500">
                            {formatDate(r.savedAt)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="info">{r.type}</Badge>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-brand p-6 text-white shadow-card">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"
          />
          <div className="relative flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                Tip of the day
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/95">{tip}</p>
            </div>
          </div>
          <div className="relative mt-6 flex items-center gap-2 text-xs text-white/80">
            <BarChart2 className="h-3.5 w-3.5" />
            Pulled from NYC tenant resources
          </div>
        </div>
      </div>
    </div>
  )
}
