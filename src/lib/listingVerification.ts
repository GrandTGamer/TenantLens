import type {
  ExtractedListingData,
  ListingSourceType,
  ListingVerification,
  ListingVerificationFlag,
  ListingVerificationStatus,
} from '@/types'

const VERIFIED_DOMAINS: { source: Exclude<ListingSourceType, 'Unknown'>; domains: string[] }[] = [
  { source: 'Zillow', domains: ['zillow.com'] },
  { source: 'Apartments.com', domains: ['apartments.com'] },
  { source: 'Craigslist', domains: ['craigslist.org'] },
  { source: 'StreetEasy', domains: ['streeteasy.com'] },
  { source: 'Realtor.com', domains: ['realtor.com'] },
  { source: 'RentHop', domains: ['renthop.com'] },
  { source: 'Facebook', domains: ['facebook.com', 'fb.com'] },
]

const URL_SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
])

function normalizeWhitespace(text: string) {
  return text.replace(/\s+/g, ' ').trim()
}

function decodeHtmlEntities(text: string) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
}

function getMetaContent(html: string, key: string) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
    'i'
  )
  const match = html.match(pattern)
  return decodeHtmlEntities(match?.[1] || match?.[2] || '').trim() || null
}

function getFirstMatch(html: string, pattern: RegExp) {
  const match = html.match(pattern)
  return decodeHtmlEntities(match?.[1] || '').trim() || null
}

function stripHtml(html: string) {
  return normalizeWhitespace(
    decodeHtmlEntities(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
    )
  )
}

function toAbsoluteUrl(src: string, baseUrl: string) {
  try {
    return new URL(src, baseUrl).toString()
  } catch {
    return null
  }
}

function unique(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)))
}

function detectSource(hostname: string): {
  sourceType: ListingSourceType
  verificationStatus: ListingVerificationStatus
} {
  const host = hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '')
  const verified = VERIFIED_DOMAINS.find(({ domains }) =>
    domains.some((domain) => host === domain || host.endsWith(`.${domain}`))
  )

  if (verified) {
    return { sourceType: verified.source, verificationStatus: 'Verified platform' }
  }

  const brandImpersonation = VERIFIED_DOMAINS.some(({ domains }) =>
    domains.some((domain) => host.includes(domain.split('.')[0]))
  )
  if (brandImpersonation || URL_SHORTENER_DOMAINS.has(host)) {
    return { sourceType: 'Unknown', verificationStatus: 'Suspicious source' }
  }

  return { sourceType: 'Unknown', verificationStatus: 'Unknown source' }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null
}

function collectJsonLd(html: string) {
  const blocks = Array.from(
    html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
  )

  return blocks.flatMap((block) => {
    try {
      const parsed = JSON.parse(block[1].trim()) as unknown
      const values = Array.isArray(parsed) ? parsed : [parsed]
      return values.flatMap((item) => {
        const record = asRecord(item)
        const graph = Array.isArray(record?.['@graph']) ? record?.['@graph'] : []
        return [item, ...graph]
      })
    } catch {
      return []
    }
  })
}

function findJsonLdString(jsonLd: unknown[], keys: string[]) {
  for (const item of jsonLd) {
    const record = asRecord(item)
    if (!record) continue
    for (const key of keys) {
      const value = record[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return null
}

function findJsonLdPrice(jsonLd: unknown[]) {
  for (const item of jsonLd) {
    const record = asRecord(item)
    if (!record) continue
    const offers = asRecord(record.offers)
    const directPrice = record.price
    const offerPrice = offers?.price
    const price = typeof directPrice === 'string' || typeof directPrice === 'number'
      ? directPrice
      : offerPrice
    const parsed = parsePrice(String(price ?? ''))
    if (parsed) return parsed
  }
  return null
}

function findJsonLdAddress(jsonLd: unknown[]) {
  for (const item of jsonLd) {
    const record = asRecord(item)
    if (!record) continue
    const address = record.address
    if (typeof address === 'string' && address.trim()) return address.trim()
    const addressRecord = asRecord(address)
    if (!addressRecord) continue
    const parts = [
      addressRecord.streetAddress,
      addressRecord.addressLocality,
      addressRecord.addressRegion,
      addressRecord.postalCode,
    ].filter((part): part is string | number => typeof part === 'string' || typeof part === 'number')
    if (parts.length > 0) return parts.join(', ')
  }
  return null
}

function findJsonLdImages(jsonLd: unknown[]) {
  return unique(
    jsonLd.flatMap((item) => {
      const record = asRecord(item)
      const image = record?.image
      if (typeof image === 'string') return [image]
      if (Array.isArray(image)) return image.filter((value): value is string => typeof value === 'string')
      return []
    })
  )
}

function parsePrice(text: string) {
  const match = text.match(/\$\s?(\d{1,2}(?:,\d{3})+|\d{3,5})(?:\s?(?:\/|per)\s?(?:mo|month))?/i)
  if (!match) return null
  const price = Number.parseInt(match[1].replace(/,/g, ''), 10)
  return Number.isFinite(price) ? price : null
}

function extractRentLabel(text: string) {
  const match = text.match(
    /\$\s?\d{1,2}(?:,\d{3})?(?:\s?-\s?\$\s?\d{1,2}(?:,\d{3})?)?(?:\s?(?:\/|per)\s?(?:mo|month))?/i
  )
  return normalizeWhitespace(match?.[0] || '')
}

function extractBedrooms(text: string) {
  const match = text.match(/\b(?:studio|[1-9]\d?\s*(?:bed|beds|bedroom|bedrooms|br))\b/i)
  return normalizeWhitespace(match?.[0] || '')
}

function extractAddress(text: string) {
  const match = text.match(
    /\b\d{1,6}\s+[A-Za-z0-9 .'-]+?\s(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Place|Pl|Lane|Ln|Drive|Dr|Court|Ct|Way|Terrace|Ter|Parkway|Pkwy)\b(?:,\s*(?:Manhattan|Brooklyn|Queens|Bronx|Staten Island|New York|NY))*\.?/i
  )
  return normalizeWhitespace(match?.[0] || '')
}

function extractVerifiedListingText(text: string) {
  const match = text.match(/\b(?:Verified Listing|CoStar Verified)\b/i)
  return match?.[0] ?? ''
}

function hasContactButton(html: string, text: string) {
  return (
    /\b(?:contact (?:property|agent|manager|landlord)|request a tour|check availability|send message|call now)\b/i.test(
      text
    ) ||
    /<(?:a|button)[^>]*>\s*(?:Contact|Request a tour|Check availability|Send message|Call now)/i.test(html)
  )
}

function extractContactInfo(text: string) {
  const emails = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}\b/gi) ?? []
  const phones = text.match(/\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g) ?? []
  const handles = text.match(/\b(?:whatsapp|telegram|signal)\s*:?\s*@?[A-Za-z0-9_.-]+/gi) ?? []
  return unique([...emails, ...phones, ...handles]).slice(0, 8)
}

function extractImages(html: string, baseUrl: string, jsonLdImages: string[]) {
  const metaImages = [
    getMetaContent(html, 'og:image'),
    getMetaContent(html, 'twitter:image'),
    ...jsonLdImages,
  ].filter((image): image is string => Boolean(image))

  const imgTags = Array.from(html.matchAll(/<img[^>]+(?:src|data-src)=["']([^"']+)["'][^>]*>/gi))
    .map((match) => match[1])
    .slice(0, 8)

  return unique([...metaImages, ...imgTags])
    .map((src) => toAbsoluteUrl(src, baseUrl))
    .filter((src): src is string => Boolean(src))
    .slice(0, 10)
}

function extractListingData(html: string, finalUrl: string): ExtractedListingData & { visibleText: string } {
  const jsonLd = collectJsonLd(html)
  const visibleText = stripHtml(html)
  const title =
    getMetaContent(html, 'og:title') ||
    getMetaContent(html, 'twitter:title') ||
    findJsonLdString(jsonLd, ['name', 'headline']) ||
    getFirstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i) ||
    getFirstMatch(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i) ||
    undefined

  const price =
    findJsonLdPrice(jsonLd) ||
    parsePrice(getMetaContent(html, 'product:price:amount') || '') ||
    parsePrice(`${title ?? ''} ${visibleText}`) ||
    undefined
  const rentLabel = extractRentLabel(`${title ?? ''} ${visibleText}`) || undefined

  const address =
    findJsonLdAddress(jsonLd) ||
    getMetaContent(html, 'og:street-address') ||
    extractAddress(visibleText) ||
    undefined

  return {
    title: title ? normalizeWhitespace(title) : undefined,
    price,
    rentLabel,
    address: address ? normalizeWhitespace(address) : undefined,
    bedrooms: extractBedrooms(`${title ?? ''} ${visibleText}`) || undefined,
    verifiedListingText: extractVerifiedListingText(visibleText) || undefined,
    contactButton: hasContactButton(html, visibleText) || undefined,
    images: extractImages(html, finalUrl, findJsonLdImages(jsonLd)),
    contactInfo: extractContactInfo(visibleText),
    visibleText,
  }
}

function getCompletenessScore(extractedData: ExtractedListingData) {
  const checks = [
    Boolean(extractedData.title),
    Boolean(extractedData.price || extractedData.rentLabel),
    Boolean(extractedData.address),
    extractedData.images.length > 0,
    extractedData.contactInfo.length > 0 || Boolean(extractedData.contactButton),
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

function buildCrossCheckFlags(
  extractedData: ExtractedListingData,
  sourceStatus: ListingVerificationStatus,
  urlStatus: ListingVerification['urlStatus']
) {
  const flags: ListingVerificationFlag[] = []

  if (urlStatus === 'Broken') {
    if (sourceStatus === 'Trusted platform - verification limited') {
      flags.push({
        type: 'url',
        severity: 'warning',
        message:
          'We could not automatically read this listing page. Please verify details on the official site.',
      })
    } else {
      flags.push({
        type: 'url',
        severity: 'danger',
        message: 'Listing URL could not be reached from the verification server.',
      })
    }
  }

  if (sourceStatus === 'Suspicious source') {
    flags.push({
      type: 'source',
      severity: 'danger',
      message: 'The URL does not match a known listing platform and may be an impersonation or redirect.',
    })
  } else if (sourceStatus === 'Unknown source') {
    flags.push({
      type: 'source',
      severity: 'warning',
      message: 'The listing is not hosted on a recognized verification platform.',
    })
  }

  if (typeof extractedData.price === 'number' && extractedData.price < 1200) {
    flags.push({
      type: 'price',
      severity: 'danger',
      message: `Rent of $${extractedData.price.toLocaleString()}/mo is unusually low for typical NYC listings.`,
    })
  }

  if (urlStatus === 'Valid' && !extractedData.address) {
    flags.push({
      type: 'address',
      severity: 'warning',
      message: 'No precise street address was found on the listing page.',
    })
  }

  if (urlStatus === 'Valid' && extractedData.contactInfo.length === 0 && !extractedData.contactButton) {
    flags.push({
      type: 'contact',
      severity: 'warning',
      message: 'No direct contact information was found on the listing page.',
    })
  } else if (extractedData.contactInfo.some((item) => /whatsapp|telegram|signal/i.test(item))) {
    flags.push({
      type: 'contact',
      severity: 'warning',
      message: 'Contact details rely on chat apps, which should be verified before sending money.',
    })
  }

  return flags
}

export async function verifyListingUrl(listingUrl: string): Promise<ListingVerification> {
  const parsed = new URL(listingUrl)
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS listing URLs are supported.')
  }

  const initialSource = detectSource(parsed.hostname)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(parsed.toString(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; TenantLens/1.0; +https://tenantlens.local)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: controller.signal,
    })
    const finalUrl = response.url || parsed.toString()
    const finalHost = new URL(finalUrl).hostname
    const source = detectSource(finalHost)
    const html = response.ok ? await response.text() : ''
    const extracted = response.ok
      ? extractListingData(html, finalUrl)
      : { images: [], contactInfo: [], visibleText: '' }
    const extractedData: ExtractedListingData = {
      title: extracted.title,
      price: extracted.price,
      rentLabel: extracted.rentLabel,
      address: extracted.address,
      bedrooms: extracted.bedrooms,
      verifiedListingText: extracted.verifiedListingText,
      contactButton: extracted.contactButton,
      images: extracted.images,
      contactInfo: extracted.contactInfo,
    }
    const urlStatus: ListingVerification['urlStatus'] = response.ok ? 'Valid' : 'Broken'
    const verificationStatus =
      !response.ok && source.verificationStatus === 'Verified platform'
        ? 'Trusted platform - verification limited'
        : source.verificationStatus === 'Unknown source' &&
            initialSource.verificationStatus === 'Suspicious source'
          ? initialSource.verificationStatus
          : source.verificationStatus

    return {
      url: parsed.toString(),
      finalUrl,
      urlStatus,
      sourceType: source.sourceType,
      sourceDomain: finalHost,
      verificationStatus,
      extractedData,
      flags: buildCrossCheckFlags(extractedData, verificationStatus, urlStatus),
      completenessScore: getCompletenessScore(extractedData),
      priceSanityCheck:
        typeof extractedData.price !== 'number'
          ? 'Unknown'
          : extractedData.price < 1200
            ? 'Suspicious'
            : 'Pass',
    }
  } catch {
    const extractedData: ExtractedListingData = { images: [], contactInfo: [] }
    const verificationStatus =
      initialSource.verificationStatus === 'Verified platform'
        ? 'Trusted platform - verification limited'
        : initialSource.verificationStatus

    return {
      url: parsed.toString(),
      urlStatus: 'Broken',
      sourceType: initialSource.sourceType,
      sourceDomain: parsed.hostname,
      verificationStatus,
      extractedData,
      flags: buildCrossCheckFlags(extractedData, verificationStatus, 'Broken'),
      completenessScore: 0,
      priceSanityCheck: 'Unknown',
    }
  } finally {
    clearTimeout(timeout)
  }
}
