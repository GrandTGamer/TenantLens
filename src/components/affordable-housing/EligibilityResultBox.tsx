'use client'

import { cn } from '@/lib/utils'
import type { AffordableHousingEligibility } from '@/types'
import { CheckCircle2, AlertTriangle, HelpCircle, Building2, MapPin } from 'lucide-react'

const STATUS_STYLES: Record<
  AffordableHousingEligibility['matchStatus'],
  { border: string; icon: typeof CheckCircle2; color: string }
> = {
  'Likely Match': {
    border: 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/40',
    icon: CheckCircle2,
    color: 'text-emerald-700 dark:text-emerald-300',
  },
  'Possible Match': {
    border: 'border-amber-200 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/40',
    icon: AlertTriangle,
    color: 'text-amber-800 dark:text-amber-200',
  },
  'Not Enough Info': {
    border: 'border-surface-200 bg-surface-100/80 dark:border-zinc-700 dark:bg-zinc-900/50',
    icon: HelpCircle,
    color: 'text-zinc-600 dark:text-zinc-300',
  },
}

const DISCLAIMER =
  'This is not an official eligibility decision. Always verify through NYC Housing Connect, NYCHA, or the official housing program.'

type Props = {
  listingName: string
  listingBorough: string
  programLabel: string
  sourceLabel: string
  result: AffordableHousingEligibility
}

export default function EligibilityResultBox({
  listingName,
  listingBorough,
  programLabel,
  sourceLabel,
  result,
}: Props) {
  const s = STATUS_STYLES[result.matchStatus]
  const Icon = s.icon

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border shadow-md transition-all',
        s.border
      )}
    >
      <div className="border-b border-black/5 bg-white/60 px-5 py-4 dark:border-zinc-700/50 dark:bg-zinc-900/40">
        <p className="text-[11px] font-bold uppercase tracking-widest text-brand-700 dark:text-brand-400">
          AI screening result
        </p>
        <h2
          className="mt-2 text-xl font-bold leading-snug text-zinc-900 dark:text-zinc-50 sm:text-2xl"
        >
          Listing checked: {listingName}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-brand-500" />
            {listingBorough}
          </span>
          <span className="text-zinc-300 dark:text-zinc-600" aria-hidden>
            |
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-brand-500" />
            {sourceLabel} · {programLabel}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-zinc-800',
                s.color
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Match
              </p>
              <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {result.matchStatus}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-500">Fit score (AI)</p>
            <p className="text-2xl font-bold tabular-nums text-brand-600">
              {result.score}
              <span className="text-sm font-medium text-zinc-400">/100</span>
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase text-zinc-500">Why</p>
            <ul className="mt-1.5 list-inside list-disc space-y-1.5 text-sm text-zinc-700 dark:text-zinc-200">
              {result.reasons.map((r, i) => (
                <li key={i} className="pl-0.5">
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-zinc-500">Next steps</p>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 text-sm text-zinc-700 dark:text-zinc-200">
              {result.nextSteps.map((n, i) => (
                <li key={i} className="leading-relaxed">
                  {n}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p
          className="mt-5 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/20 dark:text-amber-100/90"
          role="note"
        >
          {DISCLAIMER}
        </p>
      </div>
    </div>
  )
}
