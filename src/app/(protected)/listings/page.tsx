'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Building2, ArrowRight, BedDouble, MapPin, MapPinned } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { MOCK_LISTINGS } from '@/lib/mockData'
import type { Borough, MockListing } from '@/types'
import { cn } from '@/lib/utils'

const BOROUGHS: (Borough | 'All')[] = [
  'All',
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
]

const SOURCES = ['All', 'StreetEasy', 'Craigslist', 'Facebook', 'Zillow'] as const
type Source = (typeof SOURCES)[number]

const SOURCE_COLORS: Record<string, string> = {
  StreetEasy: 'bg-info-light text-info-dark border-info/20',
  Craigslist: 'bg-warn-light text-warn-dark border-warn/20',
  Facebook: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Zillow: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function ListingsPage() {
  const router = useRouter()
  const [borough, setBorough] = useState<(typeof BOROUGHS)[number]>('All')
  const [source, setSource] = useState<Source>('All')
  const [maxPrice, setMaxPrice] = useState(3000)

  const filtered = useMemo(() => {
    return MOCK_LISTINGS.filter((l) => {
      if (borough !== 'All' && l.borough !== borough) return false
      if (source !== 'All' && l.source !== source) return false
      if (l.price > maxPrice) return false
      return true
    })
  }, [borough, source, maxPrice])

  function analyze(text: string) {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('tenantlens_prefill_listing', text)
    }
    router.push('/analyze')
  }

  function viewOnMap(listing: MockListing) {
    const addressQuery = listing.address
      ? `${listing.address}, ${listing.borough}, NY`
      : `${listing.title.replace(/\s+—\s+\$[\d,]+\/mo$/u, '')}, ${listing.borough}, NY`
    router.push(`/map-search?address=${encodeURIComponent(addressQuery)}`)
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Sample Listings
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Realistic test listings — some safe, some scams. Perfect for trying
            the analyzer.
          </p>
        </div>
        <Link href="/analyze" className="btn-md btn-primary">
          Paste Your Own <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col gap-4">
          <div>
            <p className="stat-label mb-2">Borough</p>
            <div className="flex flex-wrap gap-2 overflow-x-auto">
              {BOROUGHS.map((b) => {
                const active = borough === b
                return (
                  <button
                    key={b}
                    onClick={() => setBorough(b)}
                    className={cn(
                      'rounded-full border px-4 py-1.5 text-sm font-medium transition-all whitespace-nowrap',
                      active
                        ? 'bg-brand-600 text-white border-brand-600 shadow-brand'
                        : 'bg-white text-zinc-700 border-surface-200 hover:border-brand-300 hover:bg-brand-50'
                    )}
                  >
                    {b}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="source-sel" className="label">
                Source
              </label>
              <select
                id="source-sel"
                value={source}
                onChange={(e) => setSource(e.target.value as Source)}
                className="select"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="max-price" className="label mb-0">
                  Max price
                </label>
                <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 tabular-nums">
                  ${maxPrice.toLocaleString()}/mo
                </span>
              </div>
              <input
                id="max-price"
                type="range"
                min={500}
                max={3000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-3 w-full accent-brand-600"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="col-span-full card flex flex-col items-center py-16 text-center">
            <Building2 className="h-10 w-10 text-surface-300" />
            <p className="mt-3 text-sm font-semibold text-zinc-700">
              No listings match your filters
            </p>
            <p className="mt-1 text-xs text-zinc-500">Try widening your search.</p>
          </div>
        ) : (
          filtered.map((l) => (
            <div key={l.id} className="card-hover flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    'badge',
                    SOURCE_COLORS[l.source] ??
                      'bg-surface-100 text-zinc-600 border-surface-200'
                  )}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                  {l.source}
                </span>
                <span className="text-xl font-bold text-brand-600 tabular-nums">
                  ${l.price.toLocaleString()}
                  <span className="text-xs font-medium text-zinc-400">/mo</span>
                </span>
              </div>

              <h3 className="mt-3 text-lg font-semibold text-zinc-900 leading-snug">
                {l.title}
              </h3>

              <div className="mt-2 flex items-center gap-3 text-sm text-zinc-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                  {l.borough}
                </span>
                <span className="text-surface-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5 text-zinc-400" />
                  {l.bedrooms === 0 ? 'Studio/Room' : `${l.bedrooms} BR`}
                </span>
              </div>

              <p className="mt-3 line-clamp-3 text-sm text-zinc-600 leading-relaxed">
                {l.description}
              </p>

              <div className="divider my-4" />

              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-400">Source: {l.source}</span>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => viewOnMap(l)}
                    leftIcon={<MapPinned className="h-3.5 w-3.5" />}
                  >
                    View on Map
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => analyze(l.description)}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Analyze This
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
