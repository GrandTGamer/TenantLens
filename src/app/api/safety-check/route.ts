import { NextRequest, NextResponse } from 'next/server'
import { OpenAI } from 'openai'
import { z } from 'zod'
import { generateId } from '@/lib/utils'
import type { Borough, SafetyCheck, ViolationType } from '@/types'

export const runtime = 'nodejs'

const inputSchema = z.object({
  zipCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'ZIP code must be a 5-digit number'),
})

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) {
    const errorBody = await res.text().catch(() => '')
    throw new Error(`Open data request failed (${res.status}): ${errorBody}`)
  }
  return (await res.json()) as T
}

type IssueCount = { label: string; count: number }

function getTwelveMonthsAgoSocrataDate(): string {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 1)
  return `${date.toISOString().slice(0, 10)}T00:00:00.000`
}

function build311DateWhere(): string {
  return `created_date >= '${getTwelveMonthsAgoSocrataDate()}'`
}

async function fetch311ComplaintCount(zipCode: string): Promise<number> {
  const params = new URLSearchParams({
    incident_zip: zipCode,
    agency: 'HPD',
    $select: 'count(*) as total_count',
    $where: build311DateWhere(),
  })
  const url = `https://data.cityofnewyork.us/resource/erm2-nwe9.json?${params.toString()}`
  const data = await fetchJson<Array<{ total_count?: string }>>(url)
  return Number(data[0]?.total_count ?? 0)
}

async function fetch311TopIssues(zipCode: string): Promise<IssueCount[]> {
  const params = new URLSearchParams({
    incident_zip: zipCode,
    agency: 'HPD',
    $select: 'complaint_type,count(*) as total_count',
    $where: build311DateWhere(),
    $group: 'complaint_type',
    $order: 'count(*) DESC',
    $limit: '6',
  })
  const url = `https://data.cityofnewyork.us/resource/erm2-nwe9.json?${params.toString()}`
  const data = await fetchJson<Array<{ complaint_type?: string; total_count?: string }>>(url)
  return data
    .filter((item) => item.complaint_type)
    .map((item) => ({
      label: item.complaint_type as string,
      count: Number(item.total_count ?? 0),
    }))
}

async function fetchHpdViolations(zipCode: string): Promise<number | null> {
  try {
    const params = new URLSearchParams({
      $select: 'count(*) as total_count',
      $where: `zip='${zipCode}'`,
    })
    const url = `https://data.cityofnewyork.us/resource/wvxf-dwi5.json?${params.toString()}`
    const data = await fetchJson<Array<{ total_count?: string }>>(url)
    return Number(data[0]?.total_count ?? 0)
  } catch (error) {
    console.warn('[/api/safety-check] HPD fetch unavailable', error)
    return null
  }
}

function detectBoroughFromZip(zipCode: string): Borough | null {
  const zip = Number(zipCode)
  if ((zip >= 10001 && zip <= 10282) || zip === 10000) return 'Manhattan'
  if (zip >= 10301 && zip <= 10314) return 'Staten Island'
  if (zip >= 10451 && zip <= 10475) return 'Bronx'
  if (zip >= 11201 && zip <= 11256) return 'Brooklyn'
  if ((zip >= 11004 && zip <= 11005) || (zip >= 11101 && zip <= 11109) || (zip >= 11351 && zip <= 11697)) {
    return 'Queens'
  }
  return null
}

function toViolationTypes(items: IssueCount[]): ViolationType[] {
  return items.slice(0, 6).map((item, idx) => ({
    name: item.label,
    count: item.count,
    severity: idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low',
  }))
}

function interpolateScore(count: number, minCount: number, maxCount: number, maxScore: number, minScore: number): number {
  const progress = Math.min(1, Math.max(0, (count - minCount) / (maxCount - minCount)))
  return Math.round(maxScore - progress * (maxScore - minScore))
}

function computeDataDrivenScore(totalComplaints: number): { safetyScore: number; riskLevel: 'Low' | 'Medium' | 'High' } {
  if (totalComplaints <= 100) {
    return { safetyScore: interpolateScore(totalComplaints, 0, 100, 95, 85), riskLevel: 'Low' }
  }
  if (totalComplaints <= 300) {
    return { safetyScore: interpolateScore(totalComplaints, 101, 300, 84, 70), riskLevel: 'Low' }
  }
  if (totalComplaints <= 700) {
    return { safetyScore: interpolateScore(totalComplaints, 301, 700, 69, 55), riskLevel: 'Medium' }
  }
  if (totalComplaints <= 1200) {
    return { safetyScore: interpolateScore(totalComplaints, 701, 1200, 54, 40), riskLevel: 'High' }
  }
  const score = Math.max(10, 39 - Math.floor((totalComplaints - 1200) / 250))
  return { safetyScore: score, riskLevel: 'High' }
}

function getOverallGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 85) return 'A'
  if (score >= 70) return 'B'
  if (score >= 55) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}

function buildDataDrivenGuidance(input: {
  zipCode: string
  detectedBorough: Borough
  totalComplaints: number
  totalHpdViolations: number | null
  topIssues: string[]
  safetyScore: number
  riskLevel: 'Low' | 'Medium' | 'High'
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F'
}) {
  const leadingIssue = input.topIssues[0]
  const hpdText =
    input.totalHpdViolations === null
      ? 'HPD violation totals were unavailable for this ZIP during this check'
      : `HPD records show ${input.totalHpdViolations.toLocaleString()} violations`

  return {
    summary:
      `ZIP ${input.zipCode} in ${input.detectedBorough} has ${input.totalComplaints.toLocaleString()} recent HPD 311 complaints, ` +
      `${hpdText}, and a data-driven safety score of ${input.safetyScore}/100 (${input.overallGrade}, ${input.riskLevel} risk).` +
      (leadingIssue ? ` The most common reported issue is ${leadingIssue}.` : ''),
    recommendations: [
      leadingIssue
        ? `Ask the landlord how recent ${leadingIssue.toLowerCase()} complaints were resolved before applying.`
        : 'Ask the landlord for recent complaint and repair history before applying.',
      input.totalHpdViolations === null
        ? 'Check HPD Online for building-level violation history because the ZIP-level HPD count was unavailable.'
        : `Review HPD Online for the exact building because this ZIP has ${input.totalHpdViolations.toLocaleString()} recorded HPD violations.`,
      input.riskLevel === 'High'
        ? 'Visit the unit in person and request written repair timelines before paying deposits or signing.'
        : 'Verify the building address in HPD Online before paying deposits or signing.',
    ],
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = inputSchema.parse(await req.json())
    const zipCode = body.zipCode
    const detectedBorough = detectBoroughFromZip(zipCode)

    if (!detectedBorough) {
      return NextResponse.json(
        { error: 'Please enter a valid NYC ZIP code.' },
        { status: 400 }
      )
    }

    console.log('ZIP:', zipCode)

    let complaintCount: number
    let rankedIssues: IssueCount[]
    try {
      const [total, issues] = await Promise.all([
        fetch311ComplaintCount(zipCode),
        fetch311TopIssues(zipCode),
      ])
      complaintCount = total
      rankedIssues = issues
    } catch (fetchError) {
      console.error('[/api/safety-check] NYC Open Data fetch failed', fetchError)
      return NextResponse.json(
        {
          error: 'Could not connect to NYC Open Data. Try again.',
        },
        { status: 502 }
      )
    }

    console.log('NYC Data Response:', complaintCount)

    const hpdViolationCount = await fetchHpdViolations(zipCode)

    if (complaintCount === 0) {
      return NextResponse.json(
        {
          error: 'No recent data found for this ZIP code.',
          noDataMessage: 'No recent data found for this ZIP code.',
        },
        { status: 404 }
      )
    }

    const topIssues = rankedIssues.slice(0, 5).map((item) => item.label)
    const hpdViolations = hpdViolationCount
    const { safetyScore, riskLevel } = computeDataDrivenScore(complaintCount)
    const overallGrade = getOverallGrade(safetyScore)
    const violationTypes = toViolationTypes(rankedIssues)
    const sources = hpdViolationCount === null
      ? ['NYC Open Data', '311']
      : ['NYC Open Data', '311', 'HPD']

    console.log('Total complaints:', complaintCount)
    console.log('Top issues:', topIssues)
    console.log('Safety score:', safetyScore)

    const aiInput = {
      zipCode,
      detectedBorough,
      totalComplaints: complaintCount,
      totalHpdViolations: hpdViolations,
      topIssues: topIssues.slice(0, 3),
      safetyScore,
      riskLevel,
      overallGrade,
    }
    let parsed = buildDataDrivenGuidance(aiInput)

    if (process.env.OPENAI_API_KEY?.trim()) {
      const modelPrompt = `You summarize NYC housing safety using ONLY this input JSON:
${JSON.stringify(aiInput)}

Rules:
- Do not invent or change numbers.
- Use only provided fields.
- Keep the summary tied to ZIP code ${zipCode} only.
- Return JSON only with:
{
  "summary": "Short explanation referencing the real complaint patterns.",
  "recommendations": ["item 1", "item 2", "item 3"]
}`

      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: modelPrompt }],
        })
        const aiParsed = JSON.parse(completion.choices[0]?.message?.content || '{}') as {
          summary?: string
          recommendations?: string[]
        }
        parsed = {
          summary: aiParsed.summary || parsed.summary,
          recommendations: aiParsed.recommendations?.length
            ? aiParsed.recommendations
            : parsed.recommendations,
        }
      } catch (aiError) {
        console.warn('[/api/safety-check] AI summary unavailable', aiError)
      }
    }

    const payload: SafetyCheck = {
      id: generateId(),
      location: `ZIP ${zipCode}`,
      borough: detectedBorough,
      zipCode,
      detectedBorough,
      timeframeLabel: 'Based on NYC Open Data records for this ZIP code',
      overallGrade,
      safetyScore,
      riskLevel,
      commonIssues: topIssues.slice(0, 3),
      topIssues: topIssues.slice(0, 3),
      totalComplaints: complaintCount,
      totalComplaintsLast12Months: complaintCount,
      totalHpdViolations: hpdViolations,
      complaintCount,
      violationTypes,
      aiExplanation: parsed.summary,
      summary: parsed.summary,
      healthImpact: 'Review heat, mold, pest, and structural complaints because these can affect habitability and health.',
      tenantRightsGuidance:
        'Use HPD and 311 records to verify building history before signing and request written repair timelines from landlords.',
      recommendations: parsed.recommendations,
      dataSources: sources,
      sources,
      nextSteps: parsed.recommendations,
      checkedAt: new Date().toISOString(),
    }

    return NextResponse.json(payload)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Invalid input.' }, { status: 400 })
    }
    console.error('[/api/safety-check]', error)
    return NextResponse.json(
      { error: 'We could not check this ZIP code right now. Try again.' },
      { status: 500 }
    )
  }
}
