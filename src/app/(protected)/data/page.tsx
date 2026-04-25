'use client'

import { FormEvent, useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  Flame,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { SafetyCheck } from '@/types'

type RiskLevel = 'Low' | 'Medium' | 'High'

type DataStatsResult = {
  zip: string
  borough: string | null
  adi: {
    available: boolean
    rowCount: number
    nationalRank: number | null
    stateRank: number | null
    riskLevel: RiskLevel | null
    explanation: string
  }
  heat: {
    available: boolean
    riskLevel?: RiskLevel
    averageRank?: number
    maxRank?: number
    areaCount?: number
    explanation: string
  }
  safety: {
    available: boolean
    complaintCount: number | null
    topCategories: Array<{ category: string; count: number }>
    explanation: string
  }
  summary: string
  sources: string[]
}

function riskBadgeClass(level: RiskLevel | null | undefined) {
  if (level === 'High') return 'bg-danger-light text-danger-dark'
  if (level === 'Medium') return 'bg-warn-light text-warn-dark'
  if (level === 'Low') return 'bg-safe-light text-safe-dark'
  return 'bg-surface-100 text-zinc-500'
}

function housingRiskBadgeClass(level: SafetyCheck['riskLevel'] | null | undefined) {
  if (level === 'Critical' || level === 'High') return 'bg-danger-light text-danger-dark'
  if (level === 'Medium') return 'bg-warn-light text-warn-dark'
  if (level === 'Low') return 'bg-safe-light text-safe-dark'
  return 'bg-surface-100 text-zinc-500'
}

function DataUnavailable() {
  return <p className="text-sm text-zinc-500">Data unavailable for this ZIP code</p>
}

function HousingSafetyOverview({
  result,
  message,
}: {
  result: SafetyCheck | null
  message: string
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="section-title">Housing Safety Overview</h2>
        <p className="section-sub">
          Housing complaints, HPD violations, and safety guidance for the searched ZIP.
        </p>
      </div>

      <div className="card space-y-5 animate-slide-up">
        {result ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="section-title text-base">
                  Safety results for ZIP {result.zipCode}
                </h3>
                <p className="section-sub">{result.timeframeLabel}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl border border-brand-100 bg-white px-3 py-2 text-sm font-semibold text-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-brand-300">
                  Overall Grade: {result.overallGrade}
                </span>
                <span className="rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
                  Safety Score: {result.safetyScore}/100
                </span>
                <span
                  className={`rounded-xl px-3 py-2 text-sm font-semibold ${housingRiskBadgeClass(result.riskLevel)}`}
                >
                  Risk: {result.riskLevel}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Total complaints for this ZIP
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {result.totalComplaints.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Total HPD violations
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {result.totalHpdViolations === null
                    ? 'Unavailable'
                    : result.totalHpdViolations.toLocaleString()}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Top housing issues
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.topIssues.map((issue) => (
                  <span
                    key={issue}
                    className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {issue}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                AI summary
              </h4>
              <p className="rounded-xl border border-brand-100 bg-brand-50/70 p-4 text-sm leading-relaxed text-zinc-700 dark:border-brand-900 dark:bg-brand-950/30 dark:text-zinc-200">
                {result.summary}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Recommendations
              </h4>
              <ol className="space-y-3">
                {result.recommendations.map((recommendation, index) => (
                  <li
                    key={recommendation}
                    className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-200"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{recommendation}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Data sources
              </h4>
              <div className="flex flex-wrap gap-2">
                {(result.sources ?? result.dataSources).map((source) => (
                  <span
                    key={source}
                    className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-900 dark:bg-brand-950/30 dark:text-brand-300"
                  >
                    {source}
                  </span>
                ))}
              </div>
            </div>

            <div className="alert-warn">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">
                These are area-level signals. Always review a specific building record on HPD before signing a lease.
              </p>
            </div>
          </>
        ) : (
          <div className="alert-warn">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="leading-relaxed">
              {message || 'Housing safety data unavailable for this ZIP code.'}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default function DataPage() {
  const [zip, setZip] = useState('')
  const [result, setResult] = useState<DataStatsResult | null>(null)
  const [housingSafety, setHousingSafety] = useState<SafetyCheck | null>(null)
  const [housingSafetyMessage, setHousingSafetyMessage] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedZip = zip.trim()

    if (!/^\d{5}$/.test(normalizedZip)) {
      setError('Enter a valid 5-digit NYC ZIP code.')
      setResult(null)
      setHousingSafety(null)
      setHousingSafetyMessage('')
      return
    }

    setIsLoading(true)
    setError('')
    setHousingSafetyMessage('')

    try {
      const [statsResponse, safetyResponse] = await Promise.all([
        fetch(`/api/data-stats?zip=${normalizedZip}`),
        fetch('/api/safety-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ zipCode: normalizedZip }),
        }),
      ])
      const payload = await statsResponse.json()
      const safetyPayload = (await safetyResponse.json()) as SafetyCheck & {
        error?: string
        fallbackMessage?: string
        noDataMessage?: string
      }

      if (!statsResponse.ok) {
        throw new Error(payload.error ?? 'Unable to load stats for this ZIP code.')
      }

      setResult(payload)
      if (safetyResponse.ok) {
        setHousingSafety(safetyPayload)
        setHousingSafetyMessage('')
      } else {
        setHousingSafety(null)
        setHousingSafetyMessage(
          safetyPayload.noDataMessage ??
            safetyPayload.fallbackMessage ??
            safetyPayload.error ??
            'Housing safety data unavailable for this ZIP code.'
        )
      }
    } catch (err) {
      setResult(null)
      setHousingSafety(null)
      setHousingSafetyMessage('')
      setError(
        err instanceof Error ? err.message : 'Unable to load stats for this ZIP code.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Data &amp; Stats
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Explore NYC housing, safety, and neighborhood risk indicators.
        </p>
      </div>

      <div className="card-brand">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <Input
            label="ZIP code"
            inputMode="numeric"
            maxLength={5}
            placeholder="Enter NYC ZIP code"
            value={zip}
            onChange={(event) => setZip(event.target.value.replace(/\D/g, ''))}
            error={error}
          />
          <Button
            type="submit"
            className="shrink-0"
            isLoading={isLoading}
            leftIcon={<Search className="h-4 w-4" />}
          >
            View Stats
          </Button>
        </form>
      </div>

      {result ? (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <span className="stat-label">ZIP Searched</span>
                <Search className="h-4 w-4 text-brand-600" />
              </div>
              <div className="stat-value">{result.zip}</div>
            </div>
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <span className="stat-label">Detected Borough</span>
                <MapPin className="h-4 w-4 text-danger" />
              </div>
              <div className="stat-value truncate text-2xl">
                {result.borough ?? 'Unavailable'}
              </div>
            </div>
          </div>

          <HousingSafetyOverview
            result={housingSafety}
            message={housingSafetyMessage}
          />

          <section className="space-y-4">
            <div>
              <h2 className="section-title">Neighborhood Data</h2>
              <p className="section-sub">
                ADI, heat vulnerability, public safety, and local context for the same ZIP.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="stat-card">
                <div className="flex items-center justify-between">
                  <span className="stat-label">ADI Signal</span>
                  <BarChart3 className="h-4 w-4 text-brand-600" />
                </div>
                <div className="stat-value">{result.adi.riskLevel ?? '—'}</div>
              </div>
              <div className="stat-card">
                <div className="flex items-center justify-between">
                  <span className="stat-label">Heat Risk</span>
                  <Flame className="h-4 w-4 text-warn" />
                </div>
                <div className="stat-value">{result.heat.riskLevel ?? '—'}</div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
            <div className="card animate-fade-in">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="section-title text-base">
                    Neighborhood Risk Index
                  </h3>
                  <p className="section-sub">Based on Area Deprivation Index data.</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${riskBadgeClass(result.adi.riskLevel)}`}
                >
                  {result.adi.riskLevel ?? 'Unavailable'}
                </span>
              </div>
              {result.adi.available ? (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-surface-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
                      <p className="stat-label">National ADI rank</p>
                      <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                        {result.adi.nationalRank ?? '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-surface-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
                      <p className="stat-label">NY state rank</p>
                      <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                        {result.adi.stateRank ?? '—'}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {result.adi.explanation}
                  </p>
                </div>
              ) : (
                <DataUnavailable />
              )}
            </div>

            <div className="card animate-fade-in">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="section-title text-base">Heat Vulnerability</h3>
                  <p className="section-sub">
                    Matched by borough from NYC HVI neighborhood areas.
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${riskBadgeClass(result.heat.riskLevel)}`}
                >
                  {result.heat.riskLevel ?? 'Unavailable'}
                </span>
              </div>
              {result.heat.available ? (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-surface-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
                      <p className="stat-label">Average HVI rank</p>
                      <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                        {result.heat.averageRank}
                      </p>
                    </div>
                    <div className="rounded-xl border border-surface-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
                      <p className="stat-label">Areas reviewed</p>
                      <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                        {result.heat.areaCount}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {result.heat.explanation}
                  </p>
                </div>
              ) : (
                <DataUnavailable />
              )}
            </div>

            <div className="card animate-fade-in">
              <div className="mb-4">
                <h3 className="section-title text-base">Public Safety Signals</h3>
                <p className="section-sub">
                  Based on NYPD complaint data for the closest available geography.
                </p>
              </div>
              {result.safety.available ? (
                <div className="space-y-4">
                  <div>
                    <p className="stat-label">Complaint count</p>
                    <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                      {result.safety.complaintCount?.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-2">
                    {result.safety.topCategories.map((item) => (
                      <div
                        key={item.category}
                        className="flex items-center justify-between gap-3 rounded-xl border border-surface-200 px-3 py-2 text-sm dark:border-zinc-800"
                      >
                        <span className="truncate text-zinc-700 dark:text-zinc-200">
                          {item.category}
                        </span>
                        <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                          {item.count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {result.safety.explanation}
                  </p>
                </div>
              ) : (
                <DataUnavailable />
              )}
            </div>

            <div className="card animate-fade-in">
              <div className="mb-4">
                <h3 className="section-title text-base">Housing Context Summary</h3>
                <p className="section-sub">
                  Plain-English summary from the available extracted values.
                </p>
              </div>
              <div className="alert-info">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-relaxed">{result.summary}</p>
              </div>
            </div>
            </div>
          </section>

          <div className="card animate-fade-in">
            <div className="mb-4">
              <h3 className="section-title text-base">Data Sources</h3>
              <p className="section-sub">
                Results are parsed locally from the uploaded CSV datasets.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {result.sources.map((source) => (
                <div
                  key={source}
                  className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {source}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="alert-info">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="leading-relaxed">
            Enter a NYC ZIP code to view neighborhood disadvantage, heat
            vulnerability, and public safety signals from the uploaded CSV
            datasets.
          </p>
        </div>
      )}
    </div>
  )
}
