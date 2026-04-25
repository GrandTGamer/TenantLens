import type {
  AffordableHousingSavedListing,
  ListingAnalysis,
  SavedListingSummary,
  SavedResult,
} from '@/types'

export const STREET_ADDRESS_PATTERN =
  /\b\d{1,6}\s+[A-Za-z0-9 .'-]+?\s(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Place|Pl|Lane|Ln|Drive|Dr|Court|Ct|Way|Terrace|Ter|Parkway|Pkwy)\b/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function valueAsString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function extractStreetAddress(text: string | null | undefined) {
  if (!text) return null
  const match = text.match(STREET_ADDRESS_PATTERN)
  return match?.[0]?.trim() || null
}

export function normalizeSavedAddress(address: string, borough?: string | null) {
  const trimmed = address.replace(/\s+/g, ' ').trim()
  if (!trimmed) return null

  const hasCityOrState =
    /\b(new york|ny|manhattan|brooklyn|queens|bronx|staten island)\b/i.test(
      trimmed
    )

  if (hasCityOrState) return trimmed
  if (borough && borough !== 'Citywide/Unknown') return `${trimmed}, ${borough}, NY`
  return `${trimmed}, NYC`
}

export function isListingAnalysis(data: SavedResult['data']): data is ListingAnalysis {
  return isRecord(data) && typeof data.listingText === 'string'
}

export function isAffordableHousingSavedListing(
  data: SavedResult['data']
): data is AffordableHousingSavedListing {
  return isRecord(data) && data.savedKind === 'affordable-housing'
}

export function getSavedListingSummary(
  result: SavedResult
): SavedListingSummary | null {
  if (result.listing?.address) return result.listing

  const data = result.data
  if (!isRecord(data)) return null

  const title =
    valueAsString(data.title) ||
    valueAsString(data.name) ||
    result.title ||
    'Saved listing'
  const borough = valueAsString(data.borough) || 'Citywide/Unknown'
  const sourceUrl = valueAsString(data.sourceUrl) || undefined
  const coordinates =
    isRecord(data.coordinates) &&
    typeof data.coordinates.lat === 'number' &&
    typeof data.coordinates.lng === 'number'
      ? {
          lat: data.coordinates.lat,
          lng: data.coordinates.lng,
        }
      : null
  const explicitAddress =
    valueAsString(data.address) ||
    valueAsString(data.streetAddress) ||
    valueAsString(data.location)
  const titleAddress = valueAsString(data.name)
    ?.split(' · ')
    .map((part) => part.trim())
    .find((part) => STREET_ADDRESS_PATTERN.test(part))
  const textAddress = isListingAnalysis(data)
    ? extractStreetAddress(data.listingText)
    : null
  const address = normalizeSavedAddress(
    explicitAddress || titleAddress || textAddress || '',
    borough
  )

  if (!address) return null

  return {
    title,
    address,
    borough,
    sourceUrl,
    coordinates,
  }
}
