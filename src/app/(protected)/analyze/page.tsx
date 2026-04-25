'use client'

import { useEffect, useState } from 'react'
import {
  Sparkles,
  BookmarkPlus,
  RotateCcw,
  FileText,
  Lightbulb,
  CheckCircle2,
  Zap,
  DollarSign,
  AlertTriangle,
  Mail,
  MapPin,
  Search,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import TenantLensRating from '@/components/TenantLensRating'
import RedFlagList from '@/components/RedFlagList'
import type { Borough, ListingAnalysis } from '@/types'
import { getProfile, addSavedResult } from '@/lib/storage'
import { extractStreetAddress, normalizeSavedAddress } from '@/lib/savedListingSummary'
import { generateId, truncate } from '@/lib/utils'
import { MOCK_LISTINGS } from '@/lib/mockData'

const EXAMPLE_PLACEHOLDER = `Example:
Cozy 1-bedroom in Harlem. $1200/mo. No broker fee. Email only — no calls.
Must send first month, last month, and security deposit via Zelle before viewing.
I'm out of the country so my assistant will show the apartment. Act fast!`

const LOADING_STEPS = [
  'Verifying listing source...',
  'Fetching public page details...',
  'Checking for scam patterns...',
  'Analyzing price vs. NYC market...',
  'Evaluating listing quality...',
]

const CHECKS = [
  { icon: AlertTriangle, label: 'Scam indicators' },
  { icon: Search, label: 'Missing information' },
  { icon: DollarSign, label: 'Price vs. budget' },
  { icon: FileText, label: 'Lease term clarity' },
  { icon: Mail, label: 'Contact legitimacy' },
  { icon: MapPin, label: 'Neighborhood fit' },
]

const BOROUGHS: Borough[] = [
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
]

function extractBorough(text: string): Borough | null {
  const lower = text.toLowerCase()
  return BOROUGHS.find((borough) => lower.includes(borough.toLowerCase())) ?? null
}

function extractSourceUrl(text: string) {
  return text.match(/https?:\/\/\S+/)?.[0]?.replace(/[),.]+$/g, '')
}

function badgeForSeverity(
  severity: 'info' | 'warning' | 'danger'
): 'info' | 'warning' | 'danger' {
  if (severity === 'danger') return 'danger'
  if (severity === 'warning') return 'warning'
  return 'info'
}

function statusBadge(
  status:
    | 'Verified platform'
    | 'Trusted platform - verification limited'
    | 'Unknown source'
    | 'Suspicious source'
): 'success' | 'warning' | 'danger' {
  if (status === 'Verified platform') return 'success'
  if (status === 'Suspicious source') return 'danger'
  return 'warning'
}

export default function AnalyzePage() {
  const [text, setText] = useState('')
  const [listingUrl, setListingUrl] = useState('')
  const [result, setResult] = useState<ListingAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const prefill = sessionStorage.getItem('tenantlens_prefill_listing')
    if (prefill) {
      setText(prefill)
      sessionStorage.removeItem('tenantlens_prefill_listing')
    }
  }, [])

  useEffect(() => {
    if (!loading) return
    setLoadingStep(0)
    const id = window.setInterval(() => {
      setLoadingStep((s) => (s + 1) % LOADING_STEPS.length)
    }, 1400)
    return () => window.clearInterval(id)
  }, [loading])

  async function analyze() {
    setError(null)
    setResult(null)
    if (text.trim().length < 20 && !listingUrl.trim()) {
      setError('Please paste at least 20 characters of listing text or add a listing URL.')
      return
    }
    setLoading(true)
    try {
      const profile = getProfile()
      const res = await fetch('/api/analyze-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingText: text,
          listingUrl: listingUrl.trim() || undefined,
          budget: profile?.budget,
        }),
      })
      if (!res.ok) {
        const data = (await res.json()) as { error?: string }
        throw new Error(data.error ?? 'Failed to analyze listing')
      }
      const data = (await res.json()) as ListingAnalysis
      setResult(data)
      setSaved(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function saveResult() {
    if (!result) return
    const borough = extractBorough(result.listingText)
    const address = normalizeSavedAddress(
      result.address ||
        result.verification?.extractedData.address ||
        extractStreetAddress(result.listingText) ||
        '',
      borough
    )
    if (!address || !borough) {
      setError(
        'No address available. Add a street address and borough to the listing before saving.'
      )
      return
    }

    const title = truncate(result.listingText.split('\n')[0] || 'Listing analysis', 60)
    const sourceUrl = result.sourceUrl || extractSourceUrl(result.listingText)

    addSavedResult({
      id: generateId(),
      type: 'listing',
      title,
      listing: {
        title,
        address,
        borough,
        sourceUrl,
      },
      data: {
        ...result,
        title,
        address,
        borough,
        sourceUrl,
      },
      savedAt: new Date().toISOString(),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  function reset() {
    setText('')
    setListingUrl('')
    setResult(null)
    setError(null)
  }

  function loadSample(sampleText: string) {
    setText(sampleText)
    setListingUrl('')
    setResult(null)
    setError(null)
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div className="page-header">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Paste Any Listing
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Get a 0–100 TenantLens score with red flags and next steps.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="card">
            <Input
              id="listing-url"
              label="Listing URL (optional)"
              value={listingUrl}
              onChange={(e) => setListingUrl(e.target.value)}
              placeholder="https://www.zillow.com/homedetails/..."
              type="url"
              inputMode="url"
              hint="Use a public Zillow, Apartments.com, Craigslist, StreetEasy, Realtor.com, RentHop, or Facebook URL for source verification."
            />

            <div className="my-4 h-px bg-surface-200" />

            <Textarea
              label="Listing text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={EXAMPLE_PLACEHOLDER}
              rows={12}
              className="min-h-[280px] text-sm"
              hint="Paste from Craigslist, Facebook, StreetEasy, Zillow — anything."
              error={error ?? undefined}
            />

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-500">
                Quick Load Sample:
              </span>
              {MOCK_LISTINGS.slice(0, 4).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => loadSample(l.description)}
                  className="rounded-full border border-surface-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  {l.source} · {l.borough}
                </button>
              ))}
            </div>

            <div className="divider" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-xs text-zinc-500">
                <FileText className="h-4 w-4" />
                We never store your listing text or URL.
              </p>
              <div className="flex items-center gap-2">
                {result && (
                  <Button
                    variant="secondary"
                    onClick={reset}
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                  >
                    Analyze Another
                  </Button>
                )}
                <Button
                  size="lg"
                  onClick={analyze}
                  isLoading={loading}
                  leftIcon={!loading ? <Sparkles className="h-4 w-4" /> : undefined}
                >
                  {loading ? 'Analyzing…' : 'Analyze Listing'}
                </Button>
              </div>
            </div>
          </div>

          {loading && (
            <div className="card mt-6 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-mesh-brand opacity-40"
              />
              <div className="relative flex flex-col items-center gap-4 py-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-brand">
                  <Sparkles className="h-6 w-6 animate-pulse" />
                </div>
                <p className="text-base font-semibold text-zinc-900">
                  AI is reading your listing...
                </p>
                <ul className="space-y-1.5">
                  {LOADING_STEPS.map((step, i) => {
                    const done = i < loadingStep
                    const active = i === loadingStep
                    return (
                      <li
                        key={step}
                        className="flex items-center gap-2 text-sm"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-safe" />
                        ) : active ? (
                          <span className="relative flex h-3 w-3">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75 animate-ping" />
                            <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-500" />
                          </span>
                        ) : (
                          <span className="h-3 w-3 rounded-full border-2 border-surface-300" />
                        )}
                        <span
                          className={
                            active
                              ? 'font-medium text-zinc-900'
                              : done
                                ? 'text-zinc-500'
                                : 'text-zinc-400'
                          }
                        >
                          {step}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="card sticky top-20">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="section-title text-base">What We Check</h3>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              Our AI scans every listing for these signals.
            </p>
            <ul className="mt-5 space-y-3">
              {CHECKS.map((c) => {
                const Icon = c.icon
                return (
                  <li
                    key={c.label}
                    className="flex items-center gap-3 text-sm text-zinc-700"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span>{c.label}</span>
                    <CheckCircle2 className="ml-auto h-4 w-4 text-safe" />
                  </li>
                )
              })}
            </ul>
            <div className="alert-info mt-5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-xs leading-relaxed">
                <strong>Pro tip:</strong> Always verify listings in person before
                paying anything.
              </p>
            </div>
          </div>
        </div>
      </div>

      {result && !loading && (
        <div className="space-y-6 animate-slide-up">
          <TenantLensRating
            score={result.score}
            riskLevel={result.riskLevel}
            redFlags={result.redFlags}
            explanation={result.aiExplanation}
          />

          {result.verification && (
            <div className="card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-brand-500" />
                    <h3 className="section-title text-base">Verification Results</h3>
                  </div>
                  <p className="text-sm text-zinc-500">
                    TenantLens checked the URL, source domain, extracted listing details,
                    and basic NYC listing sanity signals.
                  </p>
                </div>
                <Badge variant={statusBadge(result.verification.verificationStatus)}>
                  {result.verification.verificationStatus}
                </Badge>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-5">
                <div className="rounded-xl border border-surface-200 bg-white p-3">
                  <p className="text-xs font-medium text-zinc-500">Source</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {result.verification.sourceType}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {result.verification.sourceDomain}
                  </p>
                </div>
                <div className="rounded-xl border border-surface-200 bg-white p-3">
                  <p className="text-xs font-medium text-zinc-500">Verification Status</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {result.verification.verificationStatus ===
                    'Trusted platform - verification limited'
                      ? 'Trusted platform, verification limited'
                      : result.verification.verificationStatus}
                  </p>
                </div>
                <div className="rounded-xl border border-surface-200 bg-white p-3">
                  <p className="text-xs font-medium text-zinc-500">URL status</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {result.verification.urlStatus}
                  </p>
                </div>
                <div className="rounded-xl border border-surface-200 bg-white p-3">
                  <p className="text-xs font-medium text-zinc-500">Price sanity check</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {result.verification.priceSanityCheck}
                  </p>
                </div>
                <div className="rounded-xl border border-surface-200 bg-white p-3">
                  <p className="text-xs font-medium text-zinc-500">Completeness score</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {result.verification.completenessScore}/100
                  </p>
                </div>
              </div>

              {result.verification.verificationStatus ===
                'Trusted platform - verification limited' && (
                <div className="alert-info mt-5">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="text-xs leading-relaxed">
                    Some large listing sites block automated server reads. This does not
                    automatically mean the listing is fake. Open the listing directly and
                    verify details on the official website.
                  </p>
                </div>
              )}

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-surface-50 p-4">
                  <h4 className="text-sm font-semibold text-zinc-900">
                    Extracted listing data
                  </h4>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Title</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.title || 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Price</dt>
                      <dd className="text-zinc-800">
                        {typeof result.verification.extractedData.price === 'number'
                          ? `$${result.verification.extractedData.price.toLocaleString()}/mo`
                          : 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Rent</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.rentLabel || 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Bedrooms</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.bedrooms || 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Address</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.address || 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Contact info</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.contactInfo.length > 0
                          ? result.verification.extractedData.contactInfo.join(', ')
                          : result.verification.extractedData.contactButton
                            ? 'Contact button found'
                          : 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Verified listing text</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.verifiedListingText || 'Not found'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Images</dt>
                      <dd className="text-zinc-800">
                        {result.verification.extractedData.images.length} found
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl bg-surface-50 p-4">
                  <h4 className="text-sm font-semibold text-zinc-900">
                    Cross-check findings
                  </h4>
                  {result.verification.flags.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {result.verification.flags.map((flag, i) => (
                        <li
                          key={`${flag.type}-${i}`}
                          className="flex items-start gap-2 text-sm text-zinc-700"
                        >
                          <Badge
                            variant={badgeForSeverity(flag.severity)}
                            className="mt-0.5 shrink-0"
                          >
                            {flag.type}
                          </Badge>
                          <span className="leading-relaxed">{flag.message}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-zinc-600">
                      No URL-based verification issues were detected.
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        window.open(
                          result.verification?.finalUrl || result.verification?.url,
                          '_blank'
                        )
                      }
                      leftIcon={<ExternalLink className="h-4 w-4" />}
                    >
                      Open Source
                    </Button>
                    {result.verification.extractedData.address && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          window.location.href = `/map-search?address=${encodeURIComponent(
                            result.verification?.extractedData.address || ''
                          )}`
                        }}
                        leftIcon={<MapPin className="h-4 w-4" />}
                      >
                        View on Map
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="card">
              <div className="mb-3 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-brand-500" />
                <h3 className="section-title text-base">Affordability</h3>
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed">
                {result.affordabilityAnalysis}
              </p>
            </div>
            <div className="card">
              <div className="mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-500" />
                <h3 className="section-title text-base">Commute Estimate</h3>
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed">
                {result.commuteEstimate}
              </p>
            </div>
          </div>

          {result.missingInfo.length > 0 && (
            <div className="card">
              <h3 className="section-title text-base mb-3">
                Missing Information
              </h3>
              <RedFlagList
                items={result.missingInfo}
                title="Details this listing is missing"
                emptyLabel="This listing includes all key details."
              />
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="card">
              <h3 className="section-title text-base mb-4">
                Suggested Questions to Ask
              </h3>
              <ul className="space-y-3">
                {result.suggestedQuestions.map((q, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-zinc-700"
                  >
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
                    <span className="leading-relaxed">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card">
              <h3 className="section-title text-base mb-4">
                Recommended Next Steps
              </h3>
              <ol className="space-y-3">
                {result.nextSteps.map((s, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-zinc-700"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            {saved && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-safe-dark animate-fade-in">
                <CheckCircle2 className="h-4 w-4" /> Saved
              </span>
            )}
            <Button
              variant="ghost"
              onClick={reset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Analyze Another
            </Button>
            <Button
              onClick={saveResult}
              leftIcon={<BookmarkPlus className="h-4 w-4" />}
            >
              Save This Result
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
