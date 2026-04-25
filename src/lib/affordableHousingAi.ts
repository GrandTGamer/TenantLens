import { z } from 'zod'
import type { AffordableHousingEligibility } from '@/types'

const MODEL = 'gpt-5.4-mini'

const listingInputSchema = z.object({
  id: z.string(),
  name: z.string(),
  borough: z.string(),
  dataSource: z.enum(['ai-web-search', 'nyc-open-data', 'sample']).optional(),
  sourceUrl: z.string().optional(),
  applyUrl: z.string().optional(),
  sourceDataset: z.string().optional(),
  realDataNote: z.string().optional(),
  rentMin: z.number(),
  rentMax: z.number(),
  rentIsEstimated: z.boolean().optional(),
  estimatedRentLabel: z.string().optional(),
  bedroomInfo: z.string().optional(),
  programType: z.string(),
  sourceLabel: z.string(),
  applicationDeadline: z.string(),
  incomeBandEstimate: z.string(),
  requiredDocuments: z.array(z.string()),
  accessibilityAvailability: z.string(),
  tags: z.array(z.string()),
})

const bodySchema = z.object({
  budget: z.number().positive().finite(),
  borough: z.string().min(1),
  householdSize: z.number().int().min(1).max(20),
  isCunyStudent: z.boolean(),
  needsAccessible: z.boolean(),
  listing: listingInputSchema,
})

export type AffordableHousingAiInput = z.infer<typeof bodySchema>

const responseSchema = z.object({
  matchStatus: z.enum(['Likely Match', 'Possible Match', 'Not Enough Info']),
  score: z.number().min(0).max(100),
  reasons: z.array(z.string()),
  nextSteps: z.array(z.string()),
})

function mockEligibility(input: AffordableHousingAiInput): AffordableHousingEligibility {
  const { budget, borough, householdSize, needsAccessible, isCunyStudent, listing } = input
  const inBorough = borough === 'All' || listing.borough === borough
  const inBudget = budget >= listing.rentMin
  const tagsLower = listing.tags.map((t) => t.toLowerCase())
  const acc = `${listing.accessibilityAvailability} ${listing.name}`.toLowerCase()
  const hasAccessible =
    tagsLower.some((t) => t.includes('accessible') || t.includes('ada')) ||
    /accessible|ada|visitable|ufas|mobility|hearing|adaptable/.test(acc)
  if (needsAccessible && !hasAccessible) {
    return {
      matchStatus: 'Possible Match',
      score: 42,
      reasons: [
        'This listing may not advertise accessible or adaptable units; confirm with the property manager or lottery administrator.',
        `Your max rent ($${budget}/mo) ${inBudget ? 'fits the listed range' : 'may be below the required income band — verify with official AMI tables'}.`,
        inBorough
          ? 'Location matches your selected borough search.'
          : 'Listing is in a different borough than your search filter — you may want to adjust filters.',
      ],
      nextSteps: [
        'Ask whether units meet your accessibility needs and request a reasonable accommodation if applicable.',
        'Review official eligibility on NYC Housing Connect or NYCHA, not just the mock card.',
      ],
    }
  }
  if (!inBudget) {
    return {
      matchStatus: 'Not Enough Info',
      score: 25,
      reasons: [
        `Stated max rent ($${budget}/mo) is below this program's advertised range ($${listing.rentMin}–$${listing.rentMax}).`,
        'Affordable programs use Area Median Income (AMI), not a simple rent cap — your income tier must be confirmed.',
        'Open Data rows and sample rows do not replace official program eligibility rules; verify through the listed agency or portal.',
      ],
      nextSteps: [
        'Recalculate your affordable rent band using the City’s current AMI chart for your household size.',
        'Apply for Housing Connect or join a public housing / Section 8 waitlist with correct documentation.',
      ],
    }
  }
  if (!inBorough) {
    return {
      matchStatus: 'Possible Match',
      score: 55,
      reasons: [
        'The sample listing is in a different borough than your filter; programs may allow citywide applications.',
        `Budget appears compatible with the rent range ($${listing.rentMin}–$${listing.rentMax}/mo) at a glance.`,
        householdSize > 1
          ? `Household of ${householdSize}: confirm bedroom size and income limits.`
          : 'Single-person household: some buildings prioritize families — check lottery rules.',
      ],
      nextSteps: [
        'Search Housing Connect and NYCHA for your actual borough and income band.',
        isCunyStudent
          ? 'Check CUNY student-specific housing resources and emergency grants if needed.'
          : 'Prepare pay stubs, tax returns, and ID for income verification.',
      ],
    }
  }
  return {
    matchStatus: inBudget && inBorough ? 'Likely Match' : 'Possible Match',
    score: inBudget && inBorough ? 78 : 50,
    reasons: [
      `Estimated rent range $${listing.rentMin}–$${listing.rentMax}/mo and your $${budget}/mo cap look compatible for initial screening.`,
      `${listing.programType}: eligibility depends on official AMI, household size (${householdSize}), and current lottery/waitlist rules.`,
      isCunyStudent
        ? 'CUNY students may qualify for certain set-asides or local programs — confirm with the administrator.'
        : 'General applicant: use documented income to match the building’s published tiers.',
    ],
    nextSteps: [
      'Start an application on Housing Connect (lottery) or join the appropriate waitlist; keep record of confirmation numbers.',
      'Gather three months of pay stubs, prior-year tax return, and government-issued ID before deadlines.',
    ],
  }
}

export function parseAffordableHousingBody(
  data: unknown
):
  | { success: true; data: AffordableHousingAiInput }
  | { success: false; error: string } {
  const parsed = bodySchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: 'Invalid request body.' }
  }
  return { success: true, data: parsed.data }
}

export async function evaluateAffordableHousing(
  input: AffordableHousingAiInput
): Promise<AffordableHousingEligibility> {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return mockEligibility(input)
  }

  const { budget, borough, householdSize, isCunyStudent, needsAccessible, listing } = input

  const system = `You are an NYC affordable housing helper for CUNY students. You assess whether a housing result plausibly matches a user’s situation after the app has already fetched NYC Open Data or clearly labeled sample fallback rows. This is not legal, financial, or benefits advice — you give practical screening-style guidance only. Always respond with a single JSON object, no markdown.`

  const user = `User:
- Max monthly rent (affordability): $${budget}
- Borough filter: ${borough}
- Household size: ${householdSize}
- CUNY student: ${isCunyStudent}
- Needs accessible housing: ${needsAccessible}

Listing:
- Name: ${listing.name}
- Borough: ${listing.borough}
- Data source: ${
  listing.dataSource === 'ai-web-search'
    ? 'AI web search result'
    : listing.dataSource === 'nyc-open-data'
      ? 'NYC Open Data fallback'
      : 'Sample fallback data'
}
- Dataset: ${listing.sourceDataset ?? 'Not provided'}
- Source URL: ${listing.sourceUrl ?? 'Not provided'}
- Apply/verify URL: ${listing.applyUrl ?? 'Not provided'}
- Data note: ${listing.realDataNote ?? 'None'}
- Rent: ${listing.estimatedRentLabel ?? `$${listing.rentMin}–$${listing.rentMax}/mo`}${listing.rentIsEstimated ? ' (estimated, not official)' : ''}
- Bedroom/household info: ${listing.bedroomInfo ?? 'Not provided'}
- Program type: ${listing.programType}
- Source / label: ${listing.sourceLabel}
- Application deadline: ${listing.applicationDeadline}
- Income (estimate on card): ${listing.incomeBandEstimate}
- Required documents: ${listing.requiredDocuments.join('; ')}
- Accessibility: ${listing.accessibilityAvailability}
- Tags: ${listing.tags.join(', ')}

Return ONLY valid JSON in this exact shape (matchStatus must be exactly one of: "Likely Match", "Possible Match", "Not Enough Info"):
{
  "matchStatus": "Likely Match | Possible Match | Not Enough Info",
  "score": <integer 0-100>,
  "reasons": ["reason 1", "reason 2", "reason 3"],
  "nextSteps": ["step 1", "step 2"]
}`

  try {
    const { OpenAI } = await import('openai')
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    })
    const raw = response.choices[0].message.content ?? '{}'
    const parsed = JSON.parse(raw) as unknown
    const checked = responseSchema.safeParse(parsed)
    if (checked.success) {
      return checked.data
    }
    console.error('[affordableHousingAi] JSON parse failed', checked.error)
    return mockEligibility(input)
  } catch (err) {
    console.error('[affordableHousingAi] OpenAI call failed, using heuristic fallback', err)
    return mockEligibility(input)
  }
}
