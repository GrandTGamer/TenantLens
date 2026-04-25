'use client'

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { RiskLevel } from '@/types'
import Badge from './ui/Badge'
import { cn, getScoreStrokeColor } from '@/lib/utils'

export interface TenantLensRatingProps {
  score: number
  riskLevel: RiskLevel
  redFlags: string[]
  explanation: string
}

function riskToVariant(risk: RiskLevel) {
  switch (risk) {
    case 'Low':
      return 'success' as const
    case 'Medium':
      return 'warning' as const
    case 'High':
      return 'danger' as const
    case 'Critical':
      return 'danger' as const
  }
}

function scoreRingBg(score: number) {
  if (score >= 75) return 'bg-green-50'
  if (score >= 50) return 'bg-amber-50'
  if (score >= 25) return 'bg-orange-50'
  return 'bg-red-50'
}

export default function TenantLensRating({
  score,
  riskLevel,
  redFlags,
  explanation,
}: TenantLensRatingProps) {
  const [expanded, setExpanded] = useState(false)
  const [animatedScore, setAnimatedScore] = useState(0)

  useEffect(() => {
    const clamped = Math.max(0, Math.min(100, score))
    const duration = 1200
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setAnimatedScore(Math.round(eased * clamped))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [score])

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset =
    circumference - (Math.max(0, Math.min(100, animatedScore)) / 100) * circumference
  const stroke = getScoreStrokeColor(score)

  return (
    <div className="card animate-slide-up">
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div
          className={cn(
            'relative h-40 w-40 shrink-0 rounded-full p-1',
            scoreRingBg(score)
          )}
        >
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke="#f4f4f5"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke={stroke}
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 120ms linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold tracking-tight text-zinc-900 tabular-nums">
              {animatedScore}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              / 100
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-500" aria-hidden="true" />
            <h2 className="section-title">TenantLens Rating</h2>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-100">
              <div
                className="h-2 rounded-full bg-gradient-brand shadow-[0_0_8px_rgba(124,58,237,0.4)] transition-all duration-700"
                style={{ width: `${Math.max(0, Math.min(100, animatedScore))}%` }}
              />
            </div>
            <span className="text-sm font-semibold tabular-nums text-zinc-700">
              {score}/100
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">Risk Level:</span>
            <Badge variant={riskToVariant(riskLevel)}>
              {riskLevel === 'Low' ? (
                <ShieldCheck className="h-3 w-3" />
              ) : (
                <Shield className="h-3 w-3" />
              )}
              {riskLevel}
            </Badge>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-600">
            {redFlags.length > 0
              ? `AI detected ${redFlags.length} red flag${redFlags.length === 1 ? '' : 's'} in this listing.`
              : 'AI found no red flags in this listing — looks reasonable at first glance.'}
          </p>
        </div>
      </div>

      {redFlags.length > 0 && (
        <>
          <div className="divider" />
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <AlertTriangle className="h-4 w-4 text-danger" />
              Red Flags
              <span className="rounded-full bg-danger-light px-2 py-0.5 text-xs font-semibold text-danger-dark">
                {redFlags.length}
              </span>
            </h3>
            <ul className="mt-3 space-y-2">
              {redFlags.slice(0, expanded ? redFlags.length : 3).map((flag, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-light p-3 text-sm text-danger-dark"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
            {redFlags.length > 3 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors"
              >
                {expanded ? (
                  <>
                    Show less <ChevronUp className="h-3 w-3" />
                  </>
                ) : (
                  <>
                    Show {redFlags.length - 3} more <ChevronDown className="h-3 w-3" />
                  </>
                )}
              </button>
            )}
          </div>
        </>
      )}

      <div className="divider" />

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
          <Sparkles className="h-4 w-4 text-brand-500" />
          AI Explanation
        </h3>
        <div className="mt-3 rounded-r-xl border-l-4 border-brand-300 bg-brand-50 p-4 text-sm leading-relaxed text-zinc-700">
          {explanation}
        </div>
      </div>

      <div
        className={cn(
          'mt-6 rounded-xl border p-4',
          riskLevel === 'Low'
            ? 'border-safe/25 bg-safe-light'
            : riskLevel === 'Critical'
              ? 'border-danger/25 bg-danger-light'
              : 'border-warn/25 bg-warn-light'
        )}
      >
        <p
          className={cn(
            'text-xs font-semibold uppercase tracking-wider',
            riskLevel === 'Low'
              ? 'text-safe-dark'
              : riskLevel === 'Critical'
                ? 'text-danger-dark'
                : 'text-warn-dark'
          )}
        >
          What this means for you
        </p>
        <p
          className={cn(
            'mt-1 text-sm leading-relaxed',
            riskLevel === 'Low'
              ? 'text-safe-dark'
              : riskLevel === 'Critical'
                ? 'text-danger-dark'
                : 'text-warn-dark'
          )}
        >
          {riskLevel === 'Low'
            ? 'This listing looks reasonable, but always verify it in person before paying any money.'
            : riskLevel === 'Medium'
              ? 'Proceed with caution. Ask the suggested questions and never pay before signing a lease.'
              : riskLevel === 'High'
                ? 'This listing has serious warning signs. Do not pay anything before an in-person viewing.'
                : 'Strong scam indicators detected. We recommend walking away from this listing.'}
        </p>
      </div>
    </div>
  )
}
