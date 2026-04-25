'use client'

import {
  MapPin,
  Bookmark,
  CalendarClock,
  FileText,
  Banknote,
  Accessibility,
  ExternalLink,
  BedDouble,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { MockAffordableListing } from '@/types'

const HOUSING_CONNECT_LOTTERIES_URL =
  'https://housingconnect.nyc.gov/PublicWeb/search-lotteries'

function buildHousingConnectUrl(listing: MockAffordableListing) {
  if (listing.applyUrl || listing.sourceUrl) {
    return listing.applyUrl || listing.sourceUrl || HOUSING_CONNECT_LOTTERIES_URL
  }

  const query = listing.name
    .replace(/^Sample:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!query) return HOUSING_CONNECT_LOTTERIES_URL

  const params = new URLSearchParams({ search: query })
  return `${HOUSING_CONNECT_LOTTERIES_URL}?${params.toString()}`
}

type Props = {
  listing: MockAffordableListing
  rentLabel: string
  saved: boolean
  canSave: boolean
  onToggleSave: () => void
  onCheckEligibility: () => void
  isChecking: boolean
  highlightId?: string | null
}

export default function AffordableHousingCard({
  listing,
  rentLabel,
  saved,
  canSave,
  onToggleSave,
  onCheckEligibility,
  isChecking,
  highlightId,
}: Props) {
  const isHighlighted = highlightId === listing.id
  const applyVerifyUrl = buildHousingConnectUrl(listing)

  return (
    <div
      className={cn(
        'card-hover flex h-full min-h-[28rem] flex-col transition-shadow',
        isHighlighted && 'ring-2 ring-brand-400/80 dark:ring-brand-500/50'
      )}
    >
      <div className="flex flex-col gap-3 rounded-xl bg-gradient-to-br from-brand-50/90 to-white p-3 dark:from-brand-950/30 dark:to-zinc-900/80">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="badge bg-white/90 text-xs font-semibold text-brand-800 shadow-sm dark:bg-zinc-800 dark:text-brand-200">
              {listing.sourceLabel}
            </span>
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {listing.programType}
            </span>
            {listing.sourceDataset && (
              <span className="text-xs leading-snug text-zinc-500">
                {listing.sourceDataset}
              </span>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-zinc-500">Est. rent band</p>
            <p className="text-lg font-bold text-brand-600 tabular-nums leading-tight">
              {rentLabel}
            </p>
          </div>
        </div>

        <h3 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50 sm:text-lg">
          {listing.name}
        </h3>

        <div className="flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
          {listing.borough}
        </div>
        {listing.bedroomInfo && (
          <div className="flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            <BedDouble className="h-3.5 w-3.5 shrink-0 text-brand-500" />
            {listing.bedroomInfo}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-3 text-sm">
        <div className="flex gap-2 rounded-lg border border-surface-200 bg-surface-50/80 p-2.5 dark:border-zinc-700 dark:bg-zinc-800/50">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Application deadline
            </p>
            <p className="text-zinc-800 dark:text-zinc-200">{listing.applicationDeadline}</p>
          </div>
        </div>

        <div className="flex gap-2 rounded-lg border border-surface-200 bg-surface-50/80 p-2.5 dark:border-zinc-700 dark:bg-zinc-800/50">
          <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Estimated income requirement
            </p>
            <p className="text-zinc-800 dark:text-zinc-200 leading-snug">
              {listing.incomeBandEstimate}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            <FileText className="h-3.5 w-3.5" />
            Required documents
          </p>
          <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-200">
            {listing.requiredDocuments.map((doc) => (
              <li
                key={doc}
                className="border-l-2 border-brand-200 pl-2.5 leading-snug text-zinc-800 dark:border-brand-800 dark:text-zinc-200"
              >
                {doc}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-2 rounded-lg border border-surface-200 bg-white p-2.5 dark:border-zinc-600 dark:bg-zinc-800/30">
          <Accessibility className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Accessibility
            </p>
            <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              {listing.accessibilityAvailability}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase text-zinc-500">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {listing.tags.map((t) => (
              <span
                key={t}
                className={cn(
                  'inline-flex rounded-lg border border-surface-200 bg-surface-50 px-2 py-1 text-xs font-medium',
                  'text-zinc-600 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                )}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {listing.realDataNote && (
          <p className="rounded-lg bg-brand-50/70 px-2.5 py-2 text-xs leading-relaxed text-brand-900 dark:bg-brand-950/30 dark:text-brand-100">
            {listing.realDataNote}
          </p>
        )}
      </div>

      <div className="divider my-4" />

      <div className="mt-auto space-y-2.5">
        <p className="text-xs leading-relaxed text-zinc-500">
          Verify current availability on{' '}
          <a
            href={applyVerifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800 dark:text-brand-300"
          >
            {listing.dataSource === 'ai-web-search' ? listing.sourceLabel : 'NYC Housing Connect'}
          </a>
          .
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            type="button"
            title={!canSave && !saved ? 'No location data available' : undefined}
            onClick={onToggleSave}
            leftIcon={<Bookmark className={cn('h-3.5 w-3.5', saved && 'fill-current')} />}
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button
            size="sm"
            type="button"
            onClick={onCheckEligibility}
            isLoading={isChecking}
          >
            Check Eligibility
          </Button>
          <a
            href={applyVerifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sm btn-primary"
          >
            Apply / Verify <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
