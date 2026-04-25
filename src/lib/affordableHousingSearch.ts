import { z } from 'zod'
import { MOCK_AFFORDABLE_HOUSING } from '@/lib/mockData'
import { normalizeSavedAddress } from '@/lib/savedListingSummary'
import type { Borough, MockAffordableListing } from '@/types'

const NYC_OPEN_DATA_BASE = 'https://data.cityofnewyork.us/resource'

const DATASETS = {
  building: {
    id: 'hg8x-zxpr',
    label: 'Affordable Housing Production by Building',
    url: 'https://data.cityofnewyork.us/Housing-Development/Affordable-Housing-Production-by-Building/hg8x-zxpr',
  },
  project: {
    id: 'hq68-rnsi',
    label: 'Affordable Housing Production by Project',
    url: 'https://data.cityofnewyork.us/Housing-Development/Affordable-Housing-Production-by-Project/hq68-rnsi',
  },
  nycha: {
    id: 'phvi-damg',
    label: 'NYCHA Public Housing Developments',
    url: 'https://data.cityofnewyork.us/Housing-Development/NYCHA-Public-Housing-Developments/phvi-damg',
  },
} as const

const searchSchema = z.object({
  borough: z
    .enum(['All', 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'])
    .default('All'),
  housingType: z
    .enum(['All', 'Public / Affordable Programs', 'Private Housing Options'])
    .default('All'),
  maxRent: z.number().positive().finite().default(1500),
  householdSize: z.number().int().min(1).max(20).default(1),
  isCunyStudent: z.boolean().default(false),
  needsAccessible: z.boolean().default(false),
})

export type AffordableHousingSearchInput = z.infer<typeof searchSchema>

export type AffordableHousingSearchResponse = {
  source: 'nyc-open-data' | 'sample'
  usedFallback: boolean
  message: string
  results: MockAffordableListing[]
}

const webSearchResultSchema = z.object({
  title: z.string(),
  address: z.string(),
  borough: z.string(),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .nullable()
    .optional(),
  estimatedRent: z.string(),
  householdSize: z.string(),
  programType: z.enum(['Housing Connect', 'NYCHA', 'Rental Listing', 'Nonprofit', 'Other']),
  sourceName: z.string(),
  sourceUrl: z.string().url(),
  applyUrl: z.string().url(),
  summary: z.string(),
  eligibilityNotes: z.array(z.string()),
  requiredDocuments: z.array(z.string()),
  accessibilityInfo: z.string(),
  confidence: z.enum(['High', 'Medium', 'Low']),
})

const webSearchResponseSchema = z.object({
  resultsType: z.string(),
  results: z.array(webSearchResultSchema),
  message: z.string().optional(),
  usedFallback: z.boolean().optional(),
  fallbackSource: z.enum(['nyc-open-data', 'sample']).optional(),
})

export type AffordableHousingWebSearchResult = z.infer<typeof webSearchResultSchema>

export type AffordableHousingWebSearchResponse = {
  resultsType: 'AI web search results' | 'NYC Open Data fallback results' | 'Sample fallback results'
  results: AffordableHousingWebSearchResult[]
  message?: string
  usedFallback?: boolean
  fallbackSource?: 'nyc-open-data' | 'sample'
}

const BAD_LOCATION_PATTERN =
  /^(?:n\/a|na|none|null|unknown|not available|not provided|tbd|varies|citywide)$/i

function isUsableBorough(value: string | undefined | null) {
  const normalized = value?.trim()
  return Boolean(
    normalized &&
      !BAD_LOCATION_PATTERN.test(normalized) &&
      normalized !== 'All' &&
      normalized !== 'Citywide/Unknown'
  )
}

function buildUsableAddress({
  title,
  address,
  borough,
}: {
  title: string
  address?: string | null
  borough?: string | null
}) {
  const trimmedAddress = address?.replace(/\s+/g, ' ').trim()
  if (trimmedAddress && !BAD_LOCATION_PATTERN.test(trimmedAddress)) {
    return normalizeSavedAddress(trimmedAddress, borough)
  }

  if (isUsableBorough(borough)) {
    const fallbackName = title.replace(/\s+/g, ' ').trim()
    if (fallbackName && !BAD_LOCATION_PATTERN.test(fallbackName)) {
      return normalizeSavedAddress(fallbackName, borough)
    }
  }

  return null
}

function normalizeCoordinates(
  coordinates: AffordableHousingWebSearchResult['coordinates']
) {
  if (
    coordinates &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng)
  ) {
    return coordinates
  }
  return null
}

type BuildingRow = {
  project_id?: string
  project_name?: string
  project_start_date?: string
  house_number?: string
  street_name?: string
  borough?: string
  postcode?: string
  reporting_construction_type?: string
  extremely_low_income_units?: string
  very_low_income_units?: string
  low_income_units?: string
  moderate_income_units?: string
  middle_income_units?: string
  studio_units?: string
  _1_br_units?: string
  _2_br_units?: string
  _3_br_units?: string
  all_counted_units?: string
  total_units?: string
}

type ProjectRow = {
  project_id?: string
  project_name?: string
  program_group?: string
  project_start_date?: string
  project_completion_date?: string
  extremely_low_income_units?: string
  very_low_income?: string
  low_income_units?: string
  moderate_income?: string
  middle_income?: string
  all_counted_units?: string
  total_units?: string
  senior_units?: string
}

type NychaRow = {
  developmen?: string
  development?: string
  tds_num?: string
  borough?: string
}

function toNumber(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function normalizeBorough(value: string | undefined): Borough | undefined {
  const normalized = value?.trim().toLowerCase()
  if (!normalized) return undefined
  if (normalized === 'mn' || normalized === 'manhattan') return 'Manhattan'
  if (normalized === 'bk' || normalized === 'brooklyn') return 'Brooklyn'
  if (normalized === 'qn' || normalized === 'queens') return 'Queens'
  if (normalized === 'bx' || normalized === 'bronx') return 'Bronx'
  if (
    normalized === 'si' ||
    normalized === 'staten island' ||
    normalized === 'staten-island'
  ) {
    return 'Staten Island'
  }
  return undefined
}

function housingSizeLabel(row: Pick<BuildingRow, 'studio_units' | '_1_br_units' | '_2_br_units' | '_3_br_units'>) {
  const sizes = [
    ['Studio', row.studio_units],
    ['1 BR', row._1_br_units],
    ['2 BR', row._2_br_units],
    ['3+ BR', row._3_br_units],
  ]
    .filter(([, count]) => toNumber(count) > 0)
    .map(([label]) => label)
  return sizes.length ? sizes.slice(0, 3).join(', ') : 'Unit mix varies'
}

function estimateRentBand({
  extremelyLow,
  veryLow,
  low,
  moderate,
  middle,
  isNycha,
}: {
  extremelyLow: number
  veryLow: number
  low: number
  moderate: number
  middle: number
  isNycha?: boolean
}) {
  if (isNycha) return { min: 250, max: 1500, label: 'Income-based rent; often around 30% of adjusted income' }
  const buckets = [
    { units: extremelyLow, min: 450, max: 950, label: 'Extremely low-income units listed' },
    { units: veryLow, min: 650, max: 1250, label: 'Very low-income units listed' },
    { units: low, min: 900, max: 1750, label: 'Low-income units listed' },
    { units: moderate, min: 1250, max: 2400, label: 'Moderate-income units listed' },
    { units: middle, min: 1600, max: 3200, label: 'Middle-income units listed' },
  ]
  const primary = buckets.sort((a, b) => b.units - a.units)[0]
  if (primary?.units > 0) {
    return { min: primary.min, max: primary.max, label: primary.label }
  }
  return { min: 700, max: 2200, label: 'Income band not published in the returned row' }
}

function tagsForContext(input: AffordableHousingSearchInput, extra: string[]) {
  return [
    ...extra,
    input.isCunyStudent ? 'CUNY user context' : 'General applicant',
    input.needsAccessible ? 'Accessibility requested' : 'Accessibility not specified',
    `Household size: ${input.householdSize}`,
  ]
}

function filterByBudget(results: MockAffordableListing[], maxRent: number) {
  // NYC Open Data production datasets do not publish exact rents, so we use
  // conservative estimated bands only for a coarse UI filter.
  return results.filter((r) => maxRent >= r.rentMin)
}

async function fetchSocrata<T>(
  datasetId: string,
  params: Record<string, string>
): Promise<T[]> {
  const url = new URL(`${NYC_OPEN_DATA_BASE}/${datasetId}.json`)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  const headers: HeadersInit = { Accept: 'application/json' }
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) {
    headers['X-App-Token'] = process.env.NYC_OPEN_DATA_APP_TOKEN
  }
  const res = await fetch(url, { headers, next: { revalidate: 60 * 60 } })
  if (!res.ok) {
    throw new Error(`NYC Open Data request failed (${datasetId}): ${res.status}`)
  }
  return (await res.json()) as T[]
}

function buildBoroughParams(input: AffordableHousingSearchInput) {
  const params: Record<string, string> = {
    $limit: '12',
    $order: 'project_start_date DESC',
  }
  if (input.borough !== 'All') {
    params.$where = `upper(borough)='${input.borough.toUpperCase().replace("'", "''")}'`
  }
  return params
}

function normalizeBuilding(row: BuildingRow, input: AffordableHousingSearchInput): MockAffordableListing | null {
  const borough = normalizeBorough(row.borough)
  if (!borough) return null
  const address = [row.house_number, row.street_name].filter(Boolean).join(' ')
  const totalUnits = toNumber(row.all_counted_units || row.total_units)
  const rent = estimateRentBand({
    extremelyLow: toNumber(row.extremely_low_income_units),
    veryLow: toNumber(row.very_low_income_units),
    low: toNumber(row.low_income_units),
    moderate: toNumber(row.moderate_income_units),
    middle: toNumber(row.middle_income_units),
  })

  return {
    id: `nyc-building-${row.project_id || row.project_name || address}`,
    name: `${row.project_name || 'Affordable housing building'}${address ? ` · ${address}` : ''}`,
    address,
    borough,
    dataSource: 'nyc-open-data',
    sourceUrl: DATASETS.building.url,
    sourceDataset: DATASETS.building.label,
    realDataNote: 'Real NYC Open Data row. Rent and income guidance are estimated because this production dataset does not publish current apartment rents or active lottery rules.',
    rentMin: rent.min,
    rentMax: rent.max,
    rentIsEstimated: true,
    programType: row.reporting_construction_type
      ? `HPD affordable production · ${row.reporting_construction_type}`
      : 'HPD affordable housing production',
    sourceLabel: 'Source: NYC Open Data',
    applicationDeadline: row.project_start_date
      ? `Production start: ${new Date(row.project_start_date).toLocaleDateString('en-US')}; check Housing Connect/HPD for active applications.`
      : 'Deadline not published in this dataset; verify active opportunities on official portals.',
    incomeBandEstimate: `${rent.label}. Exact AMI and rent limits must be checked on Housing Connect or with the project administrator.`,
    requiredDocuments: [
      'Housing Connect or program application profile',
      'Photo ID and household composition documents',
      'Income, asset, tax, and benefit documentation for all household members',
    ],
    accessibilityAvailability: 'Accessibility set-aside details are not in this dataset. Contact the program or building manager and request reasonable accommodation details.',
    tags: tagsForContext(input, [
      `${totalUnits || 'Unknown'} affordable units`,
      housingSizeLabel(row),
      row.postcode ? `ZIP ${row.postcode}` : 'NYC Open Data',
    ]),
  }
}

function normalizeProject(row: ProjectRow, input: AffordableHousingSearchInput): MockAffordableListing | null {
  // The project-level dataset does not include borough in the returned schema, so
  // only use it when the user is searching citywide.
  if (input.borough !== 'All') return null
  const totalUnits = toNumber(row.all_counted_units || row.total_units)
  const rent = estimateRentBand({
    extremelyLow: toNumber(row.extremely_low_income_units),
    veryLow: toNumber(row.very_low_income),
    low: toNumber(row.low_income_units),
    moderate: toNumber(row.moderate_income),
    middle: toNumber(row.middle_income),
  })

  return {
    id: `nyc-project-${row.project_id || row.project_name}`,
    name: row.project_name || 'Affordable housing project',
    borough: 'Citywide/Unknown',
    dataSource: 'nyc-open-data',
    sourceUrl: DATASETS.project.url,
    sourceDataset: DATASETS.project.label,
    realDataNote: 'Real NYC Open Data project row. This dataset does not expose a borough field, so borough is shown as citywide/unknown.',
    rentMin: rent.min,
    rentMax: rent.max,
    rentIsEstimated: true,
    programType: row.program_group || 'HPD affordable housing project',
    sourceLabel: 'Source: NYC Open Data',
    applicationDeadline: row.project_completion_date
      ? `Completed: ${new Date(row.project_completion_date).toLocaleDateString('en-US')}; check official portals for current openings.`
      : 'Deadline not published in project dataset; verify active opportunities on official portals.',
    incomeBandEstimate: `${rent.label}. Exact rent and income limits are not included in this production dataset.`,
    requiredDocuments: [
      'Official program application or Housing Connect profile',
      'Income and asset verification documents',
      'Household IDs and tax/benefits documentation',
    ],
    accessibilityAvailability: 'Accessible unit details are not published in this project row. Verify with HPD, Housing Connect, or the project manager.',
    tags: tagsForContext(input, [
      `${totalUnits || 'Unknown'} units counted`,
      row.senior_units && toNumber(row.senior_units) > 0 ? 'Senior units listed' : 'Project-level row',
      'Borough unavailable in dataset',
    ]),
  }
}

function normalizeNycha(row: NychaRow, input: AffordableHousingSearchInput): MockAffordableListing | null {
  const borough = normalizeBorough(row.borough)
  if (!borough) return null
  const rent = estimateRentBand({
    extremelyLow: 1,
    veryLow: 0,
    low: 0,
    moderate: 0,
    middle: 0,
    isNycha: true,
  })
  return {
    id: `nycha-${row.tds_num || row.developmen || row.development}`,
    name: row.developmen || row.development || 'NYCHA public housing development',
    borough,
    dataSource: 'nyc-open-data',
    sourceUrl: DATASETS.nycha.url,
    sourceDataset: DATASETS.nycha.label,
    realDataNote: 'Real NYCHA development row from NYC Open Data. Availability and eligibility depend on NYCHA waitlists and program rules.',
    rentMin: rent.min,
    rentMax: rent.max,
    rentIsEstimated: true,
    programType: 'NYCHA public housing development',
    sourceLabel: 'Source: NYC Open Data',
    applicationDeadline: 'Ongoing NYCHA application / waitlist process; no listing deadline in this dataset.',
    incomeBandEstimate: 'NYCHA rent is generally income-based and depends on household composition, income verification, and waitlist rules.',
    requiredDocuments: [
      'NYCHA application and waitlist confirmation',
      'Identity, citizenship/eligible immigration, and household documents',
      'Income, benefits, assets, and student documentation when requested',
    ],
    accessibilityAvailability: 'NYCHA handles reasonable accommodation and accessible unit requests through its application/accommodation process.',
    tags: tagsForContext(input, ['Public housing', row.tds_num ? `TDS #${row.tds_num}` : 'NYCHA']),
  }
}

export function parseAffordableHousingSearchBody(
  data: unknown
):
  | { success: true; data: AffordableHousingSearchInput }
  | { success: false; error: string } {
  const parsed = searchSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: 'Invalid search request.' }
  }
  return { success: true, data: parsed.data }
}

export async function searchAffordableHousing(
  input: AffordableHousingSearchInput
): Promise<AffordableHousingSearchResponse> {
  try {
    const [buildingRows, projectRows, nychaRows] = await Promise.all([
      fetchSocrata<BuildingRow>(DATASETS.building.id, buildBoroughParams(input)),
      input.borough === 'All'
        ? fetchSocrata<ProjectRow>(DATASETS.project.id, {
            $limit: '8',
            $order: 'project_start_date DESC',
          })
        : Promise.resolve([] as ProjectRow[]),
      fetchSocrata<NychaRow>(DATASETS.nycha.id, {
        $limit: '10',
        ...(input.borough !== 'All'
          ? { $where: `upper(borough)='${input.borough.toUpperCase().replace("'", "''")}'` }
          : {}),
      }),
    ])

    const normalized = [
      ...buildingRows.map((row) => normalizeBuilding(row, input)),
      ...projectRows.map((row) => normalizeProject(row, input)),
      ...nychaRows.map((row) => normalizeNycha(row, input)),
    ].filter((row): row is MockAffordableListing => Boolean(row))

    const results = filterByBudget(normalized, input.maxRent).slice(0, 18)
    return {
      source: 'nyc-open-data',
      usedFallback: false,
      message:
        results.length > 0
          ? 'Source: NYC Open Data. Rent and income values are estimates where official datasets do not publish active listing rents.'
          : 'Source: NYC Open Data. No rows matched these filters; try widening rent or borough.',
      results,
    }
  } catch (err) {
    console.error('[affordableHousingSearch] NYC Open Data failed, using sample fallback', err)
    const filteredFallback = MOCK_AFFORDABLE_HOUSING.filter((l) => {
      if (input.borough !== 'All' && l.borough !== input.borough) return false
      return input.maxRent >= l.rentMin
    })
    return {
      source: 'sample',
      usedFallback: true,
      message:
        'Sample data fallback: NYC Open Data could not be reached. These rows are fictional demo examples.',
      results: filteredFallback,
    }
  }
}

function extractResponseText(data: unknown): string {
  if (
    typeof data === 'object' &&
    data !== null &&
    'output_text' in data &&
    typeof data.output_text === 'string'
  ) {
    return data.output_text
  }

  if (
    typeof data === 'object' &&
    data !== null &&
    'output' in data &&
    Array.isArray(data.output)
  ) {
    return data.output
      .flatMap((item) => {
        if (
          typeof item === 'object' &&
          item !== null &&
          'content' in item &&
          Array.isArray(item.content)
        ) {
          return item.content
        }
        return []
      })
      .map((content) => {
        if (
          typeof content === 'object' &&
          content !== null &&
          'text' in content &&
          typeof content.text === 'string'
        ) {
          return content.text
        }
        return ''
      })
      .join('')
  }

  return ''
}

function sanitizeWebResults(
  results: AffordableHousingWebSearchResult[],
  input: AffordableHousingSearchInput
) {
  const borough = input.borough.toLowerCase()
  const seen = new Set<string>()
  return results
    .flatMap((r) => {
      const address = buildUsableAddress({
        title: r.title,
        address: r.address,
        borough: r.borough,
      })

      if (!address) return []

      return [{
        ...r,
        address,
        coordinates: normalizeCoordinates(r.coordinates),
      }]
    })
    .filter((r) => {
      if (!r.sourceUrl.startsWith('https://') && !r.sourceUrl.startsWith('http://')) return false
      if (!r.applyUrl.startsWith('https://') && !r.applyUrl.startsWith('http://')) return false
      const normalizedUrl = r.sourceUrl.replace(/\/$/, '').toLowerCase()
      const normalizedTitle = `${r.title}|${r.borough}|${r.estimatedRent}`.toLowerCase()
      const key = normalizedUrl || normalizedTitle
      if (seen.has(key)) return false
      seen.add(key)
      if (
        input.housingType === 'Public / Affordable Programs' &&
        r.programType === 'Rental Listing'
      ) {
        return false
      }
      if (
        input.housingType === 'Private Housing Options' &&
        !['Rental Listing', 'Nonprofit', 'Other'].includes(r.programType)
      ) {
        return false
      }
      if (input.borough === 'All') return true
      return (
        r.borough.toLowerCase().includes(borough) ||
        r.summary.toLowerCase().includes(borough) ||
        r.title.toLowerCase().includes(borough)
      )
    })
    .slice(0, 8)
}

function fallbackResultFromListing(
  l: MockAffordableListing
): AffordableHousingWebSearchResult | null {
  const sourceUrl =
    l.sourceUrl ||
    (l.dataSource === 'sample'
      ? 'https://housingconnect.nyc.gov/PublicWeb/search-lotteries'
      : 'https://data.cityofnewyork.us/')
  const address = buildUsableAddress({
    title: l.name,
    address: l.address,
    borough: l.borough,
  })

  if (!address) return null

  return {
    title: l.name,
    address,
    borough: l.borough,
    coordinates: null,
    estimatedRent: `${l.rentIsEstimated ? 'Est. ' : ''}$${l.rentMin.toLocaleString()} – $${l.rentMax.toLocaleString()}/mo`,
    householdSize: l.tags.find((t) => t.toLowerCase().includes('household size')) || 'Check source for household size rules',
    programType: l.programType.toLowerCase().includes('nycha')
      ? 'NYCHA'
      : l.dataSource === 'nyc-open-data'
        ? 'Other'
        : 'Housing Connect',
    sourceName: l.sourceLabel,
    sourceUrl,
    applyUrl: l.applyUrl || sourceUrl,
    summary: l.realDataNote || l.programType,
    eligibilityNotes: [l.incomeBandEstimate, l.accessibilityAvailability],
    requiredDocuments: l.requiredDocuments,
    accessibilityInfo: l.accessibilityAvailability,
    confidence: l.dataSource === 'nyc-open-data' ? 'Medium' : 'Low',
  }
}

function fallbackResponseFromOpenData(
  fallback: AffordableHousingSearchResponse
): AffordableHousingWebSearchResponse {
  const results = fallback.results
    .flatMap((listing) => {
      const result = fallbackResultFromListing(listing)
      return result ? [result] : []
    })

  return {
    resultsType:
      fallback.source === 'nyc-open-data'
        ? 'NYC Open Data fallback results'
        : 'Sample fallback results',
    results,
    message: fallback.message,
    usedFallback: true,
    fallbackSource: fallback.source,
  }
}

export async function searchAffordableHousingWithAiWeb(
  input: AffordableHousingSearchInput
): Promise<AffordableHousingWebSearchResponse> {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return fallbackResponseFromOpenData(await searchAffordableHousing(input))
  }

  const schema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      resultsType: { type: 'string', enum: ['AI web search results'] },
      results: {
        type: 'array',
        maxItems: 8,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            title: { type: 'string' },
            address: { type: 'string' },
            borough: { type: 'string' },
            coordinates: {
              anyOf: [
                {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    lat: { type: 'number' },
                    lng: { type: 'number' },
                  },
                  required: ['lat', 'lng'],
                },
                { type: 'null' },
              ],
            },
            estimatedRent: { type: 'string' },
            householdSize: { type: 'string' },
            programType: {
              type: 'string',
              enum: ['Housing Connect', 'NYCHA', 'Rental Listing', 'Nonprofit', 'Other'],
            },
            sourceName: { type: 'string' },
            sourceUrl: { type: 'string' },
            applyUrl: { type: 'string' },
            summary: { type: 'string' },
            eligibilityNotes: { type: 'array', items: { type: 'string' } },
            requiredDocuments: { type: 'array', items: { type: 'string' } },
            accessibilityInfo: { type: 'string' },
            confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] },
          },
          required: [
            'title',
            'address',
            'borough',
            'coordinates',
            'estimatedRent',
            'householdSize',
            'programType',
            'sourceName',
            'sourceUrl',
            'applyUrl',
            'summary',
            'eligibilityNotes',
            'requiredDocuments',
            'accessibilityInfo',
            'confidence',
          ],
        },
      },
    },
    required: ['resultsType', 'results'],
  }

  const bedroomNeed =
    input.householdSize === 1
      ? 'studio or 1 bedroom'
      : input.householdSize === 2
        ? '1 bedroom or 2 bedrooms'
        : '2+ bedrooms'
  const privateMode = input.housingType === 'Private Housing Options'
  const publicMode = input.housingType === 'Public / Affordable Programs'

  const prompt = `Run a fresh public web search for current NYC housing opportunities for this user.

User filters:
- Borough: ${input.borough}
- Housing type: ${input.housingType}
- Max monthly rent: $${input.maxRent}
- Household size: ${input.householdSize}
- Bedroom need derived from household size: ${bedroomNeed}
- CUNY student: ${input.isCunyStudent}
- Needs accessible housing: ${input.needsAccessible}

Search focus:
${
  privateMode
    ? '- Focus on current private rental listings and private affordable rental options. Prioritize Apartments.com, StreetEasy, Zillow, Realtor.com, RentHop, Craigslist housing, local nonprofit housing listing pages, private affordable rental websites, and any other real website with current NYC rental listings. Search by rent range, borough/location, and bedroom count. Return only real clickable listing/detail URLs.'
    : publicMode
      ? '- Focus on public/affordable programs. Prioritize NYC Housing Connect, NYCHA, NYC HPD, nonprofit housing providers, and CUNY/student housing support pages when relevant.'
      : '- Search both public/affordable programs and private rental options. Include NYC Housing Connect, NYCHA, HPD, nonprofit providers, StreetEasy, Apartments.com, Zillow, Realtor.com, RentHop, Craigslist housing, and student/CUNY support resources when relevant.'
}

Rules:
- Return JSON only.
- Only include real URLs found from web search.
- Do not invent fake links.
- Every result must include a usable address string.
- If the source provides a full street address, put the full address in address.
- If only partial location is available, construct address from the listing/building name and borough, for example "Archer Towers, Queens, NY".
- If no usable street address, building name, borough, neighborhood, or location is available, exclude that listing from results.
- Always include borough when available. If exact coordinates are published by the source, include coordinates as {"lat": number, "lng": number}; otherwise use null.
- Do not include duplicate listings, duplicate source URLs, or the same apartment from the same site twice.
- If a direct application link cannot be found, use the official listing/source URL as applyUrl.
- Prefer currently active/open pages over historical production records.
- For private housing, only include clickable listing, search-result, provider, or detail pages that appear to be current and relevant to the rent, borough/location, and bedroom needs.
- For private housing, programType should usually be "Rental Listing" unless it is a nonprofit/private affordable provider.
- For public programs, programType should be "Housing Connect", "NYCHA", "Nonprofit", or "Other" as appropriate.
- If rent, accessibility, or documents are not clearly available, say that in the relevant field and set confidence to Medium or Low.
- Keep summaries short and useful for a CUNY student.`

  try {
    const res = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_SEARCH_MODEL || 'gpt-4.1-mini',
        tools: [{ type: 'web_search_preview' }],
        input: prompt,
        text: {
          format: {
            type: 'json_schema',
            name: 'affordable_housing_web_search_results',
            schema,
            strict: true,
          },
        },
      }),
    })

    if (!res.ok) {
      throw new Error(`OpenAI web search failed: ${res.status}`)
    }

    const data = (await res.json()) as unknown
    const text = extractResponseText(data)
    const parsed = webSearchResponseSchema.safeParse(JSON.parse(text || '{}'))
    if (!parsed.success || parsed.data.resultsType !== 'AI web search results') {
      throw new Error('OpenAI web search returned invalid JSON')
    }

    const results = sanitizeWebResults(parsed.data.results, input)
    if (results.length === 0) {
      throw new Error('OpenAI web search returned no usable URLs')
    }

    return {
      resultsType: 'AI web search results',
      results,
      message:
        privateMode
          ? 'Showing Private Housing Options found from public web sources. Verify availability, rent, and eligibility on the official website before applying.'
          : 'Showing AI web search results from public sources. Verify availability, rent, and eligibility on the official website before applying.',
      usedFallback: false,
    }
  } catch (err) {
    console.error('[affordableHousingSearch] AI web search failed, using NYC Open Data fallback', err)
    return fallbackResponseFromOpenData(await searchAffordableHousing(input))
  }
}
