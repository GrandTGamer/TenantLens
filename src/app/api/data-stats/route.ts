import { createReadStream } from 'node:fs'
import { access } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createInterface } from 'node:readline'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

type Borough = 'Bronx' | 'Brooklyn' | 'Manhattan' | 'Queens' | 'Staten Island'
type RiskLevel = 'Low' | 'Medium' | 'High'

type AdiResult = {
  available: boolean
  rowCount: number
  borough: Borough | null
  nationalRank: number | null
  stateRank: number | null
  riskLevel: RiskLevel | null
  explanation: string
}

type HeatResult = {
  available: boolean
  borough: Borough
  riskLevel: RiskLevel
  averageRank: number
  maxRank: number
  areaCount: number
  explanation: string
}

type SafetyResult = {
  available: boolean
  borough: Borough
  complaintCount: number
  topCategories: Array<{ category: string; count: number }>
  explanation: string
}

const CSV_PATHS = {
  adi:
    process.env.NESTCHECK_ADI_CSV ??
    path.join(
      os.homedir(),
      'Downloads',
      'Neighborhood Atlas Data',
      'NY_2023_ADI_9 Digit Zip Code_v4_0_1.csv'
    ),
  heat:
    process.env.NESTCHECK_HEAT_CSV ??
    path.join(os.homedir(), 'Downloads', 'Heat Vulnerability Index 2020.csv'),
  nypd:
    process.env.NESTCHECK_NYPD_CSV ??
    path.join(
      os.homedir(),
      'Downloads',
      'NYPD_Complaint_Data_Current_(Year_To_Date)_20260425.csv'
    ),
}

const COUNTY_TO_BOROUGH: Record<string, Borough> = {
  '005': 'Bronx',
  '047': 'Brooklyn',
  '061': 'Manhattan',
  '081': 'Queens',
  '085': 'Staten Island',
}

const NTA_TO_BOROUGH: Record<string, Borough> = {
  BX: 'Bronx',
  BK: 'Brooklyn',
  MN: 'Manhattan',
  QN: 'Queens',
  SI: 'Staten Island',
}

const ZIP_TO_BOROUGH: Record<Borough, string[]> = {
  Bronx: [
    '10451',
    '10452',
    '10453',
    '10454',
    '10455',
    '10456',
    '10457',
    '10458',
    '10459',
    '10460',
    '10461',
    '10462',
    '10463',
    '10464',
    '10465',
    '10466',
    '10467',
    '10468',
    '10469',
    '10470',
    '10471',
    '10472',
    '10473',
    '10474',
    '10475',
  ],
  Brooklyn: [
    '11201',
    '11203',
    '11204',
    '11205',
    '11206',
    '11207',
    '11208',
    '11209',
    '11210',
    '11211',
    '11212',
    '11213',
    '11214',
    '11215',
    '11216',
    '11217',
    '11218',
    '11219',
    '11220',
    '11221',
    '11222',
    '11223',
    '11224',
    '11225',
    '11226',
    '11228',
    '11229',
    '11230',
    '11231',
    '11232',
    '11233',
    '11234',
    '11235',
    '11236',
    '11237',
    '11238',
    '11239',
  ],
  Manhattan: [
    '10001',
    '10002',
    '10003',
    '10004',
    '10005',
    '10006',
    '10007',
    '10009',
    '10010',
    '10011',
    '10012',
    '10013',
    '10014',
    '10016',
    '10017',
    '10018',
    '10019',
    '10020',
    '10021',
    '10022',
    '10023',
    '10024',
    '10025',
    '10026',
    '10027',
    '10028',
    '10029',
    '10030',
    '10031',
    '10032',
    '10033',
    '10034',
    '10035',
    '10036',
    '10037',
    '10038',
    '10039',
    '10040',
    '10044',
  ],
  Queens: [
    '11101',
    '11102',
    '11103',
    '11104',
    '11105',
    '11106',
    '11354',
    '11355',
    '11356',
    '11357',
    '11358',
    '11360',
    '11361',
    '11362',
    '11363',
    '11364',
    '11365',
    '11366',
    '11367',
    '11368',
    '11369',
    '11370',
    '11372',
    '11373',
    '11374',
    '11375',
    '11377',
    '11378',
    '11379',
    '11385',
    '11411',
    '11412',
    '11413',
    '11414',
    '11415',
    '11416',
    '11417',
    '11418',
    '11419',
    '11420',
    '11421',
    '11422',
    '11423',
    '11426',
    '11427',
    '11428',
    '11429',
    '11691',
    '11692',
    '11693',
    '11694',
    '11697',
  ],
  'Staten Island': [
    '10301',
    '10302',
    '10303',
    '10304',
    '10305',
    '10306',
    '10307',
    '10308',
    '10309',
    '10310',
    '10312',
    '10314',
  ],
}

const adiCache = new Map<string, Promise<AdiResult>>()
let heatCache: Promise<Map<Borough, HeatResult>> | null = null
let safetyCache: Promise<Map<Borough, SafetyResult>> | null = null

function parseCsvLine(line: string) {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    const next = line[i + 1]

    if (char === '"' && inQuotes && next === '"') {
      current += '"'
      i += 1
    } else if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      values.push(current)
      current = ''
    } else {
      current += char
    }
  }

  values.push(current)
  return values
}

function numeric(value: string | undefined) {
  if (!value || value === 'U' || value === '(null)') return null
  const parsed = Number(value.replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : null
}

function riskFromAdi(nationalRank: number | null, stateRank: number | null): RiskLevel | null {
  const score = nationalRank ?? (stateRank === null ? null : stateRank * 10)
  if (score === null) return null
  if (score >= 75) return 'High'
  if (score >= 50) return 'Medium'
  return 'Low'
}

function riskFromHeat(rank: number): RiskLevel {
  if (rank >= 4) return 'High'
  if (rank >= 3) return 'Medium'
  return 'Low'
}

function boroughFromFips(fips: string | undefined): Borough | null {
  if (!fips) return null
  const normalized = fips.replace(/\D/g, '').padStart(12, '0')
  return COUNTY_TO_BOROUGH[normalized.slice(2, 5)] ?? null
}

function inferBoroughFromZip(zip: string): Borough | null {
  for (const [borough, zips] of Object.entries(ZIP_TO_BOROUGH) as Array<
    [Borough, string[]]
  >) {
    if (zips.includes(zip)) return borough
  }

  return null
}

function titleCase(value: string) {
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

async function assertReadable(filePath: string) {
  await access(filePath)
}

async function getAdiForZip(zip: string) {
  if (!adiCache.has(zip)) {
    adiCache.set(zip, readAdiForZip(zip))
  }

  return adiCache.get(zip)!
}

async function readAdiForZip(zip: string): Promise<AdiResult> {
  await assertReadable(CSV_PATHS.adi)

  const stream = createReadStream(CSV_PATHS.adi)
  const lines = createInterface({ input: stream, crlfDelay: Infinity })
  let headers: string[] | null = null
  let zipIndex = -1
  let fipsIndex = -1
  let natIndex = -1
  let stateIndex = -1
  let rowCount = 0
  let nationalTotal = 0
  let nationalCount = 0
  let stateTotal = 0
  let stateCount = 0
  let borough: Borough | null = null
  let foundTarget = false

  for await (const line of lines) {
    if (!line.trim()) continue

    const row = parseCsvLine(line)
    if (!headers) {
      headers = row.map((header) => header.replace(/^\uFEFF/, ''))
      zipIndex = headers.indexOf('ZIP_4')
      fipsIndex = headers.indexOf('FIPS')
      natIndex = headers.indexOf('ADI_NATRANK')
      stateIndex = headers.indexOf('ADI_STATERNK')
      continue
    }

    const zip4 = row[zipIndex] ?? ''
    const zip5 = zip4.slice(0, 5)

    if (foundTarget && zip5 > zip) {
      break
    }

    if (zip5 !== zip) continue

    foundTarget = true
    rowCount += 1
    borough = borough ?? boroughFromFips(row[fipsIndex])

    const nationalRank = numeric(row[natIndex])
    if (nationalRank !== null) {
      nationalTotal += nationalRank
      nationalCount += 1
    }

    const stateRank = numeric(row[stateIndex])
    if (stateRank !== null) {
      stateTotal += stateRank
      stateCount += 1
    }
  }

  stream.destroy()

  const nationalRank =
    nationalCount > 0 ? Math.round((nationalTotal / nationalCount) * 10) / 10 : null
  const stateRank =
    stateCount > 0 ? Math.round((stateTotal / stateCount) * 10) / 10 : null
  const riskLevel = riskFromAdi(nationalRank, stateRank)

  return {
    available: rowCount > 0 && riskLevel !== null,
    rowCount,
    borough,
    nationalRank,
    stateRank,
    riskLevel,
    explanation:
      riskLevel === null
        ? 'Data unavailable for this ZIP code'
        : `${riskLevel} neighborhood disadvantage signal based on ADI ranking. Higher ADI ranks mean more socioeconomic disadvantage, which can increase housing instability risk.`,
  }
}

async function getHeatByBorough() {
  if (!heatCache) {
    heatCache = readHeatByBorough()
  }

  return heatCache
}

async function readHeatByBorough() {
  await assertReadable(CSV_PATHS.heat)

  const totals = new Map<Borough, { total: number; count: number; max: number }>()
  const lines = createInterface({
    input: createReadStream(CSV_PATHS.heat),
    crlfDelay: Infinity,
  })
  let headers: string[] | null = null
  let ntaIndex = -1
  let hviIndex = -1

  for await (const line of lines) {
    if (!line.trim()) continue

    const row = parseCsvLine(line)
    if (!headers) {
      headers = row.map((header) => header.replace(/^\uFEFF/, ''))
      ntaIndex = headers.indexOf('NTACode')
      hviIndex = headers.indexOf('HVI_RANK')
      continue
    }

    const borough = NTA_TO_BOROUGH[(row[ntaIndex] ?? '').slice(0, 2)]
    const rank = numeric(row[hviIndex])
    if (!borough || rank === null) continue

    const current = totals.get(borough) ?? { total: 0, count: 0, max: 0 }
    current.total += rank
    current.count += 1
    current.max = Math.max(current.max, rank)
    totals.set(borough, current)
  }

  const results = new Map<Borough, HeatResult>()
  for (const [borough, values] of totals) {
    const averageRank = Math.round((values.total / values.count) * 10) / 10
    const riskLevel = riskFromHeat(averageRank)
    results.set(borough, {
      available: true,
      borough,
      riskLevel,
      averageRank,
      maxRank: values.max,
      areaCount: values.count,
      explanation: `${riskLevel} borough-level heat vulnerability signal based on NYC HVI neighborhood areas. Heat vulnerability matters because poor cooling access and hotter surfaces can make apartments unsafe during extreme heat.`,
    })
  }

  return results
}

async function getSafetyByBorough() {
  if (!safetyCache) {
    safetyCache = readSafetyByBorough()
  }

  return safetyCache
}

async function readSafetyByBorough() {
  await assertReadable(CSV_PATHS.nypd)

  const totals = new Map<Borough, { count: number; categories: Map<string, number> }>()
  const lines = createInterface({
    input: createReadStream(CSV_PATHS.nypd),
    crlfDelay: Infinity,
  })
  let headers: string[] | null = null
  let boroughIndex = -1
  let offenseIndex = -1

  for await (const line of lines) {
    if (!line.trim()) continue

    const row = parseCsvLine(line)
    if (!headers) {
      headers = row.map((header) => header.replace(/^\uFEFF/, ''))
      boroughIndex = headers.indexOf('BORO_NM')
      offenseIndex = headers.indexOf('OFNS_DESC')
      continue
    }

    const rawBorough = row[boroughIndex]
    const borough =
      rawBorough === 'BRONX'
        ? 'Bronx'
        : rawBorough === 'BROOKLYN'
          ? 'Brooklyn'
          : rawBorough === 'MANHATTAN'
            ? 'Manhattan'
            : rawBorough === 'QUEENS'
              ? 'Queens'
              : rawBorough === 'STATEN ISLAND'
                ? 'Staten Island'
                : null
    if (!borough) continue

    const offense = row[offenseIndex] && row[offenseIndex] !== '(null)'
      ? titleCase(row[offenseIndex])
      : 'Unknown'
    const current = totals.get(borough) ?? { count: 0, categories: new Map<string, number>() }
    current.count += 1
    current.categories.set(offense, (current.categories.get(offense) ?? 0) + 1)
    totals.set(borough, current)
  }

  const results = new Map<Borough, SafetyResult>()
  for (const [borough, values] of totals) {
    const topCategories = Array.from(values.categories.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    results.set(borough, {
      available: true,
      borough,
      complaintCount: values.count,
      topCategories,
      explanation:
        'NYPD complaint data does not include ZIP codes in this file, so this uses the searched ZIP code borough as the closest available geography.',
    })
  }

  return results
}

function buildSummary({
  zip,
  borough,
  adi,
  heat,
  safety,
}: {
  zip: string
  borough: Borough | null
  adi: AdiResult
  heat: HeatResult | null
  safety: SafetyResult | null
}) {
  const place = borough ? `${zip} in ${borough}` : zip
  const parts: string[] = []

  if (adi.available && adi.riskLevel) {
    parts.push(
      `ADI shows a ${adi.riskLevel.toLowerCase()} neighborhood disadvantage signal`
    )
  }

  if (heat?.available) {
    parts.push(
      `the closest HVI match shows ${heat.riskLevel.toLowerCase()} heat vulnerability`
    )
  }

  if (safety?.available) {
    const top = safety.topCategories[0]
    parts.push(
      `NYPD data records ${safety.complaintCount.toLocaleString()} borough complaints${top ? `, led by ${top.category}` : ''}`
    )
  }

  if (parts.length === 0) {
    return `Data unavailable for this ZIP code. No housing risk summary can be generated from the uploaded CSV datasets.`
  }

  return `This area may have elevated housing risk because ${parts.join('; ')} for ${place}.`
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const zip = (searchParams.get('zip') ?? '').trim()

  if (!/^\d{5}$/.test(zip)) {
    return NextResponse.json(
      { error: 'Enter a valid 5-digit NYC ZIP code.' },
      { status: 400 }
    )
  }

  try {
    const [adi, heatByBorough, safetyByBorough] = await Promise.all([
      getAdiForZip(zip),
      getHeatByBorough(),
      getSafetyByBorough(),
    ])
    const borough = adi.borough ?? inferBoroughFromZip(zip)
    const heat = borough ? heatByBorough.get(borough) ?? null : null
    const safety = borough ? safetyByBorough.get(borough) ?? null : null

    return NextResponse.json({
      zip,
      borough,
      adi,
      heat: heat ?? {
        available: false,
        explanation: 'Data unavailable for this ZIP code',
      },
      safety: safety ?? {
        available: false,
        explanation: 'Data unavailable for this ZIP code',
        complaintCount: null,
        topCategories: [],
      },
      summary: buildSummary({ zip, borough, adi, heat, safety }),
      sources: [
        'Area Deprivation Index 2023',
        'NYC Heat Vulnerability Index 2020',
        'NYPD Complaint Data Current Year-To-Date',
      ],
    })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unable to load the local CSV datasets.',
      },
      { status: 500 }
    )
  }
}
