'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Bookmark,
  Trash2,
  Eye,
  Search,
  Shield,
  MessageCircle,
  ArrowRight,
} from 'lucide-react'
import * as Tabs from '@radix-ui/react-tabs'
import type {
  ChatMessage as ChatMessageType,
  AffordableHousingSavedListing,
  ListingAnalysis,
  SafetyCheck,
  SavedResult,
} from '@/types'
import { getSavedResults, removeSavedResult } from '@/lib/storage'
import { formatDateTime, cn } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import TenantLensRating from '@/components/TenantLensRating'
import SafetyScoreCard from '@/components/SafetyScoreCard'
import ChatMessage from '@/components/ChatMessage'
import Skeleton from '@/components/ui/Skeleton'

type TabKey = 'listing' | 'safety' | 'chat'

const TYPE_META: Record<
  SavedResult['type'],
  { icon: typeof Search; label: string; tint: string; bg: string }
> = {
  listing: {
    icon: Search,
    label: 'Listing',
    tint: 'text-brand-600',
    bg: 'bg-brand-50',
  },
  safety: {
    icon: Shield,
    label: 'Safety',
    tint: 'text-safe',
    bg: 'bg-safe-light',
  },
  chat: {
    icon: MessageCircle,
    label: 'Chat',
    tint: 'text-info',
    bg: 'bg-info-light',
  },
}

export default function SavedPage() {
  const [results, setResults] = useState<SavedResult[]>([])
  const [viewing, setViewing] = useState<SavedResult | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('listing')

  useEffect(() => {
    setResults(getSavedResults())
    setLoaded(true)
  }, [])

  function handleDelete(id: string) {
    removeSavedResult(id)
    setResults((r) => r.filter((x) => x.id !== id))
  }

  function refresh() {
    setResults(getSavedResults())
  }

  const byType: Record<TabKey, SavedResult[]> = {
    listing: results.filter((r) => r.type === 'listing'),
    safety: results.filter((r) => r.type === 'safety'),
    chat: results.filter((r) => r.type === 'chat'),
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Saved Results
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {loaded
            ? `${results.length} result${results.length === 1 ? '' : 's'} saved`
            : 'Loading your saved items…'}
        </p>
      </div>

      {!loaded ? (
        <div className="card space-y-3">
          <Skeleton variant="text" className="w-40" />
          <Skeleton variant="card" />
        </div>
      ) : results.length === 0 ? (
        <EmptyState />
      ) : (
        <Tabs.Root
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as TabKey)}
          className="flex flex-col gap-4"
        >
          <Tabs.List className="flex gap-1 rounded-xl bg-surface-100 p-1 shadow-inner-sm">
            <TabTrigger
              value="listing"
              label="Listings"
              count={byType.listing.length}
              icon={<Search className="h-4 w-4" />}
            />
            <TabTrigger
              value="safety"
              label="Safety Checks"
              count={byType.safety.length}
              icon={<Shield className="h-4 w-4" />}
            />
            <TabTrigger
              value="chat"
              label="Conversations"
              count={byType.chat.length}
              icon={<MessageCircle className="h-4 w-4" />}
            />
          </Tabs.List>

          {(['listing', 'safety', 'chat'] as TabKey[]).map((key) => (
            <Tabs.Content key={key} value={key} className="space-y-3">
              <div key={`content-${key}`} className="animate-fade-in space-y-3">
                {byType[key].length === 0 ? (
                  <div className="card flex flex-col items-center py-10 text-center">
                    <Bookmark className="h-8 w-8 text-surface-300" />
                    <p className="mt-2 text-sm text-zinc-500">
                      Nothing saved in this category yet.
                    </p>
                  </div>
                ) : (
                  byType[key].map((r) => {
                    const meta = TYPE_META[r.type]
                    const Icon = meta.icon
                    return (
                      <div
                        key={r.id}
                        className="card-hover flex items-center gap-4"
                      >
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                            meta.bg,
                            meta.tint
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-zinc-900">
                            {r.title}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <span>{formatDateTime(r.savedAt)}</span>
                            <Badge variant="neutral">{meta.label}</Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setViewing(r)}
                            leftIcon={<Eye className="h-4 w-4" />}
                          >
                            View
                          </Button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-danger-light hover:text-danger transition-colors"
                            aria-label="Delete saved item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}

      <Modal
        open={!!viewing}
        onOpenChange={(open) => {
          if (!open) {
            setViewing(null)
            refresh()
          }
        }}
        title={viewing?.title ?? 'Saved result'}
        description={viewing ? formatDateTime(viewing.savedAt) : undefined}
        className="max-w-3xl"
      >
        {viewing && <SavedDetail result={viewing} />}
      </Modal>
    </div>
  )
}

function TabTrigger({
  value,
  label,
  count,
  icon,
}: {
  value: string
  label: string
  count: number
  icon: React.ReactNode
}) {
  return (
    <Tabs.Trigger
      value={value}
      className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 transition-all hover:text-zinc-700 data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-card"
    >
      {icon}
      <span>{label}</span>
      <span className="rounded-full bg-surface-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 tabular-nums">
        {count}
      </span>
    </Tabs.Trigger>
  )
}

function SavedDetail({ result }: { result: SavedResult }) {
  if (result.type === 'listing') {
    if (isAffordableHousingSavedListing(result.data)) {
      return <AffordableHousingSavedDetail listing={result.data} />
    }

    const data = result.data as ListingAnalysis
    return (
      <div className="space-y-4">
        <TenantLensRating
          score={data.score}
          riskLevel={data.riskLevel}
          redFlags={data.redFlags}
          explanation={data.aiExplanation}
        />
        <div className="rounded-xl border border-surface-200 bg-surface-50 p-3 text-xs text-zinc-600 whitespace-pre-wrap leading-relaxed">
          {data.listingText}
        </div>
      </div>
    )
  }

  if (result.type === 'safety') {
    const data = result.data as SafetyCheck
    return <SafetyScoreCard safetyCheck={data} />
  }

  const messages = result.data as ChatMessageType[]
  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <ChatMessage key={m.id} message={m} />
      ))}
    </div>
  )
}

function isAffordableHousingSavedListing(
  data: SavedResult['data']
): data is AffordableHousingSavedListing {
  return (
    typeof data === 'object' &&
    data !== null &&
    'savedKind' in data &&
    data.savedKind === 'affordable-housing'
  )
}

function AffordableHousingSavedDetail({
  listing,
}: {
  listing: AffordableHousingSavedListing
}) {
  const verifyUrl = listing.applyUrl || listing.sourceUrl

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-900/60 dark:bg-brand-950/30">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-700 dark:text-brand-300">
          Affordable Housing Search
        </p>
        <h3 className="mt-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
          {listing.name}
        </h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          {listing.borough} · {listing.sourceLabel} · {listing.programType}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <InfoRow label="Rent" value={listing.estimatedRentLabel ?? `$${listing.rentMin.toLocaleString()} – $${listing.rentMax.toLocaleString()}/mo`} />
        <InfoRow label="Bedroom / household" value={listing.bedroomInfo ?? 'Check source'} />
        <InfoRow label="Application" value={listing.applicationDeadline} />
        <InfoRow label="Accessibility" value={listing.accessibilityAvailability} />
      </div>

      {listing.realDataNote && (
        <div className="rounded-xl border border-surface-200 bg-surface-50 p-3 text-sm leading-relaxed text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
          {listing.realDataNote}
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Required documents / notes
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-200">
          {listing.requiredDocuments.map((doc) => (
            <li key={doc}>{doc}</li>
          ))}
        </ul>
      </div>

      {verifyUrl && (
        <a
          href={verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-md btn-primary"
        >
          Apply / Verify <ArrowRight className="h-4 w-4" />
        </a>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-surface-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-100">
        {value}
      </p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="card flex flex-col items-center py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-100">
        <Bookmark className="h-7 w-7 text-zinc-300" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-zinc-400">
        Nothing saved yet
      </h3>
      <p className="mt-1 max-w-sm text-sm text-zinc-500">
        Save listing analyses, safety checks, and chat conversations so you can
        return to them later.
      </p>
      <Link href="/analyze" className="btn-md btn-primary mt-4">
        Analyze a listing <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
