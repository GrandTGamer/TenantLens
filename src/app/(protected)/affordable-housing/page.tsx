'use client'

import { useMemo, useState, useCallback, useRef, useEffect } from 'react'
import { HandCoins, Search, Info } from 'lucide-react'
import type { AffordableHousingEligibility, Borough, MockAffordableListing } from '@/types'
import { cn } from '@/lib/utils'
import { addSavedResult, getSavedResults, removeSavedResult } from '@/lib/storage'
import { normalizeSavedAddress } from '@/lib/savedListingSummary'
import AffordableHousingCard from '@/components/affordable-housing/AffordableHousingCard'
import EligibilityResultBox from '@/components/affordable-housing/EligibilityResultBox'
import NycHousingResourcesPanel from '@/components/affordable-housing/NycHousingResourcesPanel'
import Button from '@/components/ui/Button'

const BOROUGHS: (Borough | 'All')[] = [
  'All',
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
]

const HOUSING_TYPES = [
  'All',
  'Public / Affordable Programs',
  'Private Housing Options',
] as const

type SearchDraft = {
  borough: (typeof BOROUGHS)[number]
  housingType: (typeof HOUSING_TYPES)[number]
  maxRent: number
  householdSize: number
  cunyStudent: boolean
  needsAccessible: boolean
}

type SearchResponse = {
  resultsType: 'AI web search results' | 'NYC Open Data fallback results' | 'Sample fallback results'
  results: WebSearchHousingResult[]
  message?: string
  usedFallback?: boolean
  fallbackSource?: 'nyc-open-data' | 'sample'
}

type WebSearchHousingResult = {
  title: string
  address?: string
  borough: string
  coordinates?: {
    lat: number
    lng: number
  } | null
  estimatedRent: string
  householdSize: string
  programType: 'Housing Connect' | 'NYCHA' | 'Rental Listing' | 'Nonprofit' | 'Other'
  sourceName: string
  sourceUrl: string
  applyUrl: string
  summary: string
  eligibilityNotes: string[]
  requiredDocuments: string[]
  accessibilityInfo: string
  confidence: 'High' | 'Medium' | 'Low'
}

const DEFAULT_SEARCH: SearchDraft = {
  borough: 'All',
  housingType: 'All',
  maxRent: 1500,
  householdSize: 1,
  cunyStudent: false,
  needsAccessible: false,
}

function formatRentRange(l: MockAffordableListing) {
  if (l.estimatedRentLabel) return l.estimatedRentLabel
  const range = `$${l.rentMin.toLocaleString()} – $${l.rentMax.toLocaleString()}/mo`
  return l.rentIsEstimated ? `Est. ${range}` : range
}

function estimatedRentToRange(estimatedRent: string, maxRent: number) {
  const amounts = Array.from(estimatedRent.matchAll(/\$?\s*([\d,]+)(?:\.\d+)?/g))
    .map((m) => Number(m[1].replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0)

  if (amounts.length === 0) return { min: 1, max: Math.max(1, maxRent) }
  return { min: Math.min(...amounts), max: Math.max(...amounts) }
}

function webResultToCard(
  result: WebSearchHousingResult,
  index: number,
  maxRent: number
): MockAffordableListing {
  const rent = estimatedRentToRange(result.estimatedRent, maxRent)
  return {
    id: `ai-web-${index}-${result.sourceUrl}`,
    name: result.title,
    address: result.address,
    borough: result.borough as MockAffordableListing['borough'],
    coordinates: result.coordinates ?? null,
    dataSource: 'ai-web-search',
    sourceUrl: result.sourceUrl,
    applyUrl: result.applyUrl || result.sourceUrl,
    sourceDataset: 'AI web search results',
    realDataNote: result.summary,
    rentMin: rent.min,
    rentMax: rent.max,
    rentIsEstimated: true,
    estimatedRentLabel: result.estimatedRent,
    bedroomInfo: result.householdSize,
    programType: result.programType,
    sourceLabel: result.sourceName,
    applicationDeadline: 'Check the linked source for current deadlines and availability.',
    incomeBandEstimate:
      result.eligibilityNotes[0] || 'Eligibility details were not clearly published in the source.',
    requiredDocuments:
      result.requiredDocuments.length > 0
        ? result.requiredDocuments
        : ['Check the official source for required application documents'],
    accessibilityAvailability: result.accessibilityInfo,
    tags: [
      `Confidence: ${result.confidence}`,
      result.householdSize,
      ...result.eligibilityNotes.slice(0, 2),
    ],
  }
}

function sameSearch(a: SearchDraft, b: SearchDraft) {
  return (
    a.borough === b.borough &&
    a.housingType === b.housingType &&
    a.maxRent === b.maxRent &&
    a.householdSize === b.householdSize &&
    a.cunyStudent === b.cunyStudent &&
    a.needsAccessible === b.needsAccessible
  )
}

export default function AffordableHousingPage() {
  const [draft, setDraft] = useState<SearchDraft>(DEFAULT_SEARCH)
  const [applied, setApplied] = useState<SearchDraft>(DEFAULT_SEARCH)
  const [results, setResults] = useState<MockAffordableListing[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [searchMessage, setSearchMessage] = useState(
    'Search public web sources for current affordable housing opportunities.'
  )
  const [searchSource, setSearchSource] = useState<
    'ai-web-search' | 'nyc-open-data' | 'sample' | null
  >(null)
  const [saved, setSaved] = useState<Set<string>>(() => new Set())
  const [checkingId, setCheckingId] = useState<string | null>(null)
  const [eligibility, setEligibility] = useState<{
    listing: MockAffordableListing
    result: AffordableHousingEligibility
  } | null>(null)
  const [eligibilityError, setEligibilityError] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const filtersMatchApplied = useMemo(() => sameSearch(draft, applied), [draft, applied])
  const appliedMaxRentClamped = Math.max(1, applied.maxRent)

  useEffect(() => {
    const ids = getSavedResults()
      .filter((r) => r.type === 'listing' && r.id.startsWith('affordable-housing:'))
      .map((r) => r.id.replace('affordable-housing:', ''))
    setSaved(new Set(ids))
  }, [])

  const toggleSave = useCallback((listing: MockAffordableListing) => {
    const savedId = `affordable-housing:${listing.id}`
    const isAlreadySaved = saved.has(listing.id)
    const savedAddress = normalizeSavedAddress(
      listing.address || '',
      listing.borough
    )

    if (isAlreadySaved) {
      removeSavedResult(savedId)
      setSaved((prev) => {
        const next = new Set(prev)
        next.delete(listing.id)
        return next
      })
      setSaveMessage(null)
      return
    }

    if (!savedAddress) {
      setSaveMessage('This listing cannot be saved because no location data is available.')
      return
    }

    const listingSummary = {
      title: listing.name,
      address: savedAddress,
      borough: listing.borough,
      sourceUrl: listing.sourceUrl || listing.applyUrl,
      coordinates: listing.coordinates ?? null,
    }

    console.log('Saved listing:', listingSummary)

    addSavedResult({
      id: savedId,
      type: 'listing',
      title: listing.name,
      listing: listingSummary,
      data: {
        ...listing,
        title: listingSummary.title,
        address: listingSummary.address,
        borough: listingSummary.borough,
        sourceUrl: listingSummary.sourceUrl,
        coordinates: listingSummary.coordinates,
        savedKind: 'affordable-housing',
        savedFrom: 'Affordable Housing Search',
      },
      savedAt: new Date().toISOString(),
    })

    setSaved((prev) => {
      const next = new Set(prev)
      next.add(listing.id)
      return next
    })
    setSaveMessage(null)
  }, [saved])

  const applyFilters = useCallback(async () => {
    setSearchLoading(true)
    setSearchError(null)
    setResults([])
    setSearchSource(null)
    setEligibility(null)
    setEligibilityError(null)
    try {
      const res = await fetch('/api/affordable-housing-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borough: draft.borough,
          housingType: draft.housingType,
          maxRent: Math.max(1, draft.maxRent),
          householdSize: draft.householdSize,
          isCunyStudent: draft.cunyStudent,
          needsAccessible: draft.needsAccessible,
        }),
      })
      const data = (await res.json()) as SearchResponse | { error?: string }
      if (!res.ok) {
        setResults([])
        setSearchSource(null)
        setSearchError(
          typeof data === 'object' && data && 'error' in data && data.error
            ? String(data.error)
            : 'Search failed. Try again.'
        )
        return
      }
      if ('results' in data && Array.isArray(data.results)) {
        const mappedResults = data.results.map((r, i) =>
          webResultToCard(r, i, Math.max(1, draft.maxRent))
        )
        setApplied({ ...draft })
        setResults(mappedResults)
        setSearchSource(
          data.resultsType === 'AI web search results'
            ? 'ai-web-search'
            : data.fallbackSource || 'nyc-open-data'
        )
        setSearchMessage(
          data.message ||
            'Results are found from public web sources. Always verify availability, rent, and eligibility on the official website before applying.'
        )
        setHasSearched(true)
      } else {
        setResults([])
        setSearchSource(null)
        setSearchError('Unexpected search response from server.')
      }
    } catch {
      setResults([])
      setSearchSource(null)
      setSearchError('Network error while searching public housing sources.')
    } finally {
      setSearchLoading(false)
    }
  }, [draft])

  useEffect(() => {
    if (eligibility && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [eligibility])

  async function checkEligibility(listing: MockAffordableListing) {
    setCheckingId(listing.id)
    setEligibility(null)
    setEligibilityError(null)
    try {
      const res = await fetch('/api/affordable-housing-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: appliedMaxRentClamped,
          borough: applied.borough === 'All' ? 'All' : applied.borough,
          householdSize: applied.householdSize,
          isCunyStudent: applied.cunyStudent,
          needsAccessible: applied.needsAccessible,
          listing: {
            id: listing.id,
            name: listing.name,
            borough: listing.borough,
            rentMin: listing.rentMin,
            rentMax: listing.rentMax,
            dataSource: listing.dataSource,
            sourceUrl: listing.sourceUrl,
            applyUrl: listing.applyUrl,
            sourceDataset: listing.sourceDataset,
            realDataNote: listing.realDataNote,
            rentIsEstimated: listing.rentIsEstimated,
            estimatedRentLabel: listing.estimatedRentLabel,
            bedroomInfo: listing.bedroomInfo,
            programType: listing.programType,
            sourceLabel: listing.sourceLabel,
            applicationDeadline: listing.applicationDeadline,
            incomeBandEstimate: listing.incomeBandEstimate,
            requiredDocuments: listing.requiredDocuments,
            accessibilityAvailability: listing.accessibilityAvailability,
            tags: listing.tags,
          },
        }),
      })
      const data = (await res.json()) as
        | AffordableHousingEligibility
        | { error?: string }
      if (!res.ok) {
        setEligibility(null)
        setEligibilityError(
          typeof data === 'object' && data && 'error' in data && data.error
            ? String(data.error)
            : 'Request failed. Try again.'
        )
        return
      }
      if (
        'matchStatus' in data &&
        'score' in data &&
        'reasons' in data &&
        'nextSteps' in data
      ) {
        setEligibility({ listing, result: data })
      } else {
        setEligibility(null)
        setEligibilityError('Unexpected response from server.')
      }
    } catch {
      setEligibility(null)
      setEligibilityError('Network error. Check your connection and try again.')
    } finally {
      setCheckingId(null)
    }
  }

  return (
    <div className="animate-fade-in w-full">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-brand">
            <HandCoins className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Affordable Housing Search
            </h1>
            <p className="mt-1 text-sm text-zinc-500 max-w-2xl">
              Find NYC affordable housing options based on your budget, borough, and
              household needs.
            </p>
          </div>
        </div>
      </div>

      <div
        className="mb-6 flex gap-3 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 to-white p-4 dark:border-brand-900/50 dark:from-brand-950/50 dark:to-zinc-900/80"
        role="status"
      >
        <Info className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
            {searchSource === 'sample'
              ? 'Sample data fallback.'
              : searchSource === 'ai-web-search'
                ? applied.housingType === 'Private Housing Options'
                  ? 'Showing Private Housing Options.'
                  : 'Showing AI web search results.'
                : searchSource === 'nyc-open-data'
                ? 'NYC Open Data fallback.'
                : 'AI web search.'}
          </span>{' '}
          {searchMessage}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_17.5rem] lg:items-start lg:gap-8 xl:grid-cols-[1fr_19.5rem]">
        <div className="min-w-0 space-y-6">
          <div className="card">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Your search
                </h2>
                <p className="text-xs text-zinc-500">
                  Adjust filters, then <strong>Find matches</strong> to search public web sources
                  for current opportunities. AI screening runs only when you use{' '}
                  <strong>Check Eligibility</strong> on a card (your key stays on the server).
                </p>
              </div>
            </div>

            {!filtersMatchApplied && (
              <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                Filters changed — click <strong>Find matches</strong> to update the list.
              </p>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="input-group sm:col-span-2">
                <label htmlFor="ah-housing-type" className="label">
                  Housing type
                </label>
                <select
                  id="ah-housing-type"
                  value={draft.housingType}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      housingType: e.target.value as (typeof HOUSING_TYPES)[number],
                    }))
                  }
                  className="select"
                >
                  {HOUSING_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label htmlFor="ah-borough" className="label">
                  Borough
                </label>
                <select
                  id="ah-borough"
                  value={draft.borough}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      borough: e.target.value as (typeof BOROUGHS)[number],
                    }))
                  }
                  className="select"
                >
                  {BOROUGHS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label htmlFor="ah-rent" className="label">
                  Max monthly rent
                </label>
                <input
                  id="ah-rent"
                  type="number"
                  min={200}
                  max={15000}
                  step={25}
                  value={draft.maxRent}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, maxRent: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className="input tabular-nums"
                />
              </div>
              <div className="input-group sm:col-span-2">
                <label htmlFor="ah-household" className="label">
                  Household size
                </label>
                <input
                  id="ah-household"
                  type="number"
                  min={1}
                  max={20}
                  value={draft.householdSize}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                    }))
                  }
                  className="input max-w-xs tabular-nums"
                />
              </div>
              <div className="input-group sm:col-span-2">
                <p className="label mb-2">Preferences</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={draft.cunyStudent}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, cunyStudent: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                    />
                    CUNY student
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={draft.needsAccessible}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, needsAccessible: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                    />
                    Needs accessible housing
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-surface-200 pt-4 dark:border-zinc-800">
              <Button
                type="button"
                onClick={applyFilters}
                isLoading={searchLoading}
                className="min-w-[10rem]"
                rightIcon={<Search className="h-4 w-4" />}
              >
                Find matches
              </Button>
              <p className="text-xs text-zinc-500">
                {hasSearched ? (
                  <>
                    Showing{' '}
                    <strong className="text-zinc-700 dark:text-zinc-300">{results.length}</strong>{' '}
                    {searchSource === 'ai-web-search'
                      ? applied.housingType === 'Private Housing Options'
                        ? 'Private Housing Options'
                        : 'AI web search'
                      : searchSource === 'sample'
                        ? 'sample fallback'
                        : 'NYC Open Data fallback'}{' '}
                    result
                    {results.length === 1 ? '' : 's'}
                  </>
                ) : (
                  'No search run yet'
                )}
              </p>
            </div>
          </div>

          {searchError && (
            <div className="alert-danger" role="alert">
              {searchError}
            </div>
          )}

          {saveMessage && (
            <div className="alert-danger" role="alert">
              {saveMessage}
            </div>
          )}

          {eligibility && (
            <div ref={resultRef} className="scroll-mt-8">
              <EligibilityResultBox
                listingName={eligibility.listing.name}
                listingBorough={eligibility.listing.borough}
                programLabel={eligibility.listing.programType}
                sourceLabel={eligibility.listing.sourceLabel}
                result={eligibility.result}
              />
            </div>
          )}

          {eligibilityError && (
            <div className="alert-danger" role="alert">
              {eligibilityError}
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {applied.housingType === 'Private Housing Options'
                ? 'Private Housing Options'
                : 'Matching programs'}
            </h2>
            <p className="mt-0.5 text-sm text-zinc-500">
              {searchSource === 'sample'
                ? 'Sample data fallback — use official city tools to apply'
                : searchSource === 'ai-web-search'
                  ? applied.housingType === 'Private Housing Options'
                    ? 'Current rental listings found from public web sources like Apartments.com, StreetEasy, Zillow, and other housing websites.'
                    : 'Showing AI web search results'
                  : searchSource === 'nyc-open-data'
                  ? 'NYC Open Data fallback rows — verify current applications through official portals'
                  : 'Run a search to find current affordable housing options'}
            </p>
            <p className="mt-3 rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs leading-relaxed text-brand-900 dark:border-brand-900/60 dark:bg-brand-950/30 dark:text-brand-100">
              Results are found from public web sources. Always verify availability, rent, and
              eligibility on the official website before applying.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
              {results.length === 0 ? (
                <div
                  className={cn(
                    'card col-span-full flex min-h-[18rem] flex-col items-center justify-center',
                    'border-dashed border-2 border-surface-200 bg-surface-50/50 text-center',
                    'dark:border-zinc-700 dark:bg-zinc-900/30'
                  )}
                >
                  <Search className="h-9 w-9 text-surface-300" />
                  <p className="mt-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {hasSearched ? 'No housing rows match' : 'Find real NYC housing rows'}
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-zinc-500">
                    {hasSearched ? (
                      <>
                        Widen <strong>max rent</strong>, set borough to <strong>All</strong>, or
                        click <strong>Find matches</strong> after looser numbers.
                      </>
                    ) : (
                      <>
                        Fill out the form and click <strong>Find matches</strong> to search public
                        web sources for current affordable housing options.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                results.map((l) => (
                  <AffordableHousingCard
                    key={l.id}
                    listing={l}
                    rentLabel={formatRentRange(l)}
                    saved={saved.has(l.id)}
                    onToggleSave={() => toggleSave(l)}
                    canSave={!!normalizeSavedAddress(l.address || '', l.borough)}
                    onCheckEligibility={() => checkEligibility(l)}
                    isChecking={checkingId === l.id}
                    highlightId={eligibility?.listing.id ?? null}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <NycHousingResourcesPanel />
        </div>
      </div>
    </div>
  )
}
