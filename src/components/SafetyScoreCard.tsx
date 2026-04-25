'use client'

import { AlertTriangle, BarChart2, MapPin, ShieldCheck } from 'lucide-react'
import type { SafetyCheck } from '@/types'
import Badge from './ui/Badge'
import { cn, getScoreColor } from '@/lib/utils'

export interface SafetyScoreCardProps {
  safetyCheck: SafetyCheck
}

export default function SafetyScoreCard({ safetyCheck }: SafetyScoreCardProps) {
  const maxCount = Math.max(...safetyCheck.violationTypes.map((v) => v.count), 1)
  const locationLabel = safetyCheck.zipCode ?? safetyCheck.borough ?? safetyCheck.location

  const riskVariant =
    safetyCheck.riskLevel === 'Low'
      ? 'success'
      : safetyCheck.riskLevel === 'Medium'
        ? 'warning'
        : 'danger'

  return (
    <div className="card animate-slide-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="section-title">Housing Safety Score</h2>
            <Badge variant="neutral">
              <MapPin className="h-3 w-3" />
              {locationLabel}
            </Badge>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-100">
              <div
                className={cn(
                  'h-2 rounded-full transition-all duration-700',
                  safetyCheck.safetyScore >= 70
                    ? 'bg-gradient-safe'
                    : safetyCheck.safetyScore >= 50
                      ? 'bg-warn'
                      : 'bg-gradient-danger'
                )}
                style={{ width: `${Math.max(0, Math.min(100, safetyCheck.safetyScore))}%` }}
              />
            </div>
            <span className="text-sm font-semibold tabular-nums text-zinc-700">
              {safetyCheck.safetyScore}/100
            </span>
            <Badge variant={riskVariant}>{safetyCheck.riskLevel}</Badge>
          </div>

          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-500">
            <BarChart2 className="h-4 w-4 text-zinc-400" />
            {safetyCheck.complaintCount.toLocaleString()} complaints recorded
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-xl border border-surface-200 bg-surface-50 px-4 py-3">
          <ShieldCheck
            className={cn('h-9 w-9', getScoreColor(safetyCheck.safetyScore))}
          />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Safety
            </div>
            <div
              className={cn(
                'text-3xl font-bold tracking-tight tabular-nums',
                getScoreColor(safetyCheck.safetyScore)
              )}
            >
              {safetyCheck.safetyScore}
            </div>
          </div>
        </div>
      </div>

      <div className="divider" />

      <div>
        <h3 className="text-sm font-semibold text-zinc-900">Violation Breakdown</h3>
        <div className="mt-4 space-y-3">
          {safetyCheck.violationTypes.map((v) => {
            const pct = Math.round((v.count / maxCount) * 100)
            const color =
              v.severity === 'High'
                ? 'bg-danger'
                : v.severity === 'Medium'
                  ? 'bg-warn'
                  : 'bg-safe'
            return (
              <div key={v.name} className="flex items-center gap-3">
                <span className="text-sm text-zinc-700 font-medium w-32 truncate">
                  {v.name}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-100">
                  <div
                    className={cn('h-2 rounded-full transition-all duration-500', color)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-zinc-400 tabular-nums w-14 text-right">
                  {v.count.toLocaleString()}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {safetyCheck.commonIssues.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-zinc-900">Common Issues</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {safetyCheck.commonIssues.map((issue) => (
              <span
                key={issue}
                className="rounded-full bg-surface-100 border border-surface-200 px-3 py-1 text-xs font-medium text-zinc-600"
              >
                {issue}
              </span>
            ))}
          </ul>
        </div>
      )}

      <div className="alert-warn mt-6">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-semibold">Health Impact</p>
          <p className="mt-1 leading-relaxed">{safetyCheck.healthImpact}</p>
        </div>
      </div>
    </div>
  )
}
