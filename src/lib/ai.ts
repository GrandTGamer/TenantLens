import type {
  ListingAnalysis,
  SafetyCheck,
  ChatMessage,
  Borough,
  ListingVerification,
  RiskLevel,
} from '@/types'
import { scoreListingText } from './scoring'
import { BOROUGH_COMPLAINT_DATA } from './mockData'
import { generateId } from './utils'

type AiProvider = 'openai' | 'gemini' | 'none'

function getAiProvider(): AiProvider {
  if (process.env.OPENAI_API_KEY?.trim()) return 'openai'
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini'
  return 'none'
}

type ListingAnalysisContext = {
  verification?: ListingVerification
}

type VerificationAiResponse = {
  score?: number
  riskLevel?: 'Low' | 'Medium' | 'High'
  flags?: string[]
  explanation?: string
  recommendations?: string[]
  affordabilityAnalysis?: string
  commuteEstimate?: string
  suggestedQuestions?: string[]
  nextSteps?: string[]
  aiExplanation?: string
}

function verificationPenalty(verification?: ListingVerification) {
  if (!verification) return 0

  return verification.flags.reduce((total, flag) => {
    if (flag.severity === 'danger') return total + 18
    if (flag.severity === 'warning') return total + 8
    return total + 2
  }, 0)
}

function riskFromScore(score: number): RiskLevel {
  if (score < 30) return 'Critical'
  if (score < 50) return 'High'
  if (score < 70) return 'Medium'
  return 'Low'
}

function clampScore(score: unknown, fallback: number) {
  return typeof score === 'number' && Number.isFinite(score)
    ? Math.max(0, Math.min(100, Math.round(score)))
    : fallback
}

function normalizeAiRisk(value: unknown) {
  return value === 'Low' || value === 'Medium' || value === 'High' ? value : null
}

function mergeUnique(...groups: (string[] | undefined)[]) {
  return Array.from(
    new Set(groups.flatMap((group) => group ?? []).map((item) => item.trim()).filter(Boolean))
  )
}

function scoreWithVerificationBounds(
  score: number,
  verification: ListingVerification | undefined,
  scamIndicatorCount: number
) {
  if (!verification || scamIndicatorCount > 0) return score

  if (
    verification.verificationStatus === 'Trusted platform - verification limited' &&
    verification.urlStatus === 'Broken'
  ) {
    return 60
  }

  if (verification.verificationStatus === 'Suspicious source' && verification.urlStatus === 'Broken') {
    return Math.min(score, 30)
  }

  if (
    verification.verificationStatus === 'Verified platform' &&
    verification.urlStatus === 'Valid' &&
    verification.extractedData.verifiedListingText
  ) {
    return Math.max(80, Math.min(95, score))
  }

  return score
}

function riskWithVerificationBounds(
  score: number,
  verification: ListingVerification | undefined,
  scamIndicatorCount: number
): RiskLevel {
  if (!verification || scamIndicatorCount > 0) return riskFromScore(score)

  if (
    verification.verificationStatus === 'Trusted platform - verification limited' &&
    verification.urlStatus === 'Broken'
  ) {
    return 'Medium'
  }

  if (verification.verificationStatus === 'Suspicious source' && verification.urlStatus === 'Broken') {
    return 'High'
  }

  if (
    verification.verificationStatus === 'Verified platform' &&
    verification.urlStatus === 'Valid' &&
    verification.extractedData.verifiedListingText
  ) {
    return 'Low'
  }

  return riskFromScore(score)
}

function shouldTreatAsVerificationLimitedOnly(
  listingText: string,
  verification: ListingVerification | undefined,
  scamIndicatorCount: number
) {
  return (
    listingText.trim().length === 0 &&
    scamIndicatorCount === 0 &&
    verification?.verificationStatus === 'Trusted platform - verification limited' &&
    verification.urlStatus === 'Broken'
  )
}

function appendVerificationLimitedExplanation(explanation: string, verification?: ListingVerification) {
  if (
    verification?.verificationStatus !== 'Trusted platform - verification limited' ||
    verification.urlStatus !== 'Broken'
  ) {
    return explanation
  }

  const note =
    'Some large listing sites block automated server reads. This does not automatically mean the listing is fake. Open the listing directly and verify details on the official website.'
  return explanation.includes(note) ? explanation : `${explanation} ${note}`.trim()
}

// ── Fallback mock responses (used when no API key is set or call fails) ───────

function mockListingAnalysis(
  listingText: string,
  budget?: number,
  context: ListingAnalysisContext = {}
): ListingAnalysis {
  const scoring = scoreListingText({ listingText, budget })
  const score = scoreWithVerificationBounds(
    Math.max(0, scoring.score - verificationPenalty(context.verification)),
    context.verification,
    scoring.scamIndicators.length
  )
  const verificationFlags = context.verification?.flags.map((flag) => flag.message) ?? []
  const verificationLimitedOnly = shouldTreatAsVerificationLimitedOnly(
    listingText,
    context.verification,
    scoring.scamIndicators.length
  )
  const scamRisk =
    scoring.scamIndicators.length + verificationFlags.length > 2
      ? 'High'
      : scoring.scamIndicators.length + verificationFlags.length > 0
        ? 'Medium'
        : 'Low'

  return {
    id: generateId(),
    listingText,
    score,
    riskLevel: riskWithVerificationBounds(score, context.verification, scoring.scamIndicators.length),
    redFlags: mergeUnique(scoring.redFlags, verificationFlags),
    missingInfo: verificationLimitedOnly ? [] : scoring.missingInfo,
    scamRisk,
    sourceStatus: context.verification?.verificationStatus,
    urlReachable: context.verification ? context.verification.urlStatus === 'Valid' : undefined,
    affordabilityAnalysis: budget
      ? `Based on your $${budget}/mo budget, this listing ${
          scoring.score > 70 ? 'appears affordable' : 'may strain your budget'
        }. Always verify the total cost including utilities, broker fees, and security deposits before committing.`
      : 'Set a budget in your profile to unlock personalized affordability analysis.',
    commuteEstimate:
      'Commute estimate requires a confirmed address. This listing may be missing precise location details — ask the landlord for the exact block or cross street.',
    listingQualityScore:
      context.verification?.completenessScore ?? Math.max(0, 100 - scoring.missingInfo.length * 10),
    aiExplanation: appendVerificationLimitedExplanation(
      `This listing scored ${score}/100. ${
        scoring.redFlags.length + verificationFlags.length > 0
          ? `We detected ${scoring.redFlags.length + verificationFlags.length} red flag(s), including: ${
              scoring.redFlags[0] || verificationFlags[0]
            }.`
          : 'No major red flags detected, but always verify listings in person.'
      } Never wire money or pay a deposit before seeing the apartment and signing a lease.`,
      context.verification
    ),
    suggestedQuestions: [
      'Can I see the lease agreement before paying any fees?',
      'Is there a formal rental application process?',
      'Can I do an in-person viewing with you or a licensed agent?',
      'What utilities are included in the rent?',
      'Is this apartment legally registered with the city (HPD)?',
    ],
    nextSteps: [
      'Never pay any deposit without signing a lease first',
      'Do an in-person visit before committing',
      'Request a copy of the lease to review with someone you trust',
      'Look up the address on NYC ACRIS or HPD Online',
      'Contact CUNY Student Affairs for housing resources',
    ],
    verification: context.verification,
    analyzedAt: new Date().toISOString(),
  }
}

function mockSafetyCheck(borough: Borough): SafetyCheck {
  const data = BOROUGH_COMPLAINT_DATA[borough]
  const safetyScore = Math.max(0, 100 - Math.floor(data.total / 100))
  const riskLevel = safetyScore > 70 ? 'Low' : safetyScore > 50 ? 'Medium' : 'High'

  return {
    id: generateId(),
    location: borough,
    borough,
    zipCode: undefined,
    detectedBorough: borough,
    timeframeLabel: 'Based on data from the past 12 months',
    overallGrade: safetyScore >= 85 ? 'A' : safetyScore >= 70 ? 'B' : safetyScore >= 55 ? 'C' : safetyScore >= 40 ? 'D' : 'F',
    safetyScore,
    riskLevel,
    commonIssues: data.topIssues,
    topIssues: data.topIssues,
    totalComplaints: data.total,
    totalComplaintsLast12Months: data.total,
    totalHpdViolations: data.violations.reduce((sum, item) => sum + item.count, 0),
    complaintCount: data.total,
    violationTypes: data.violations,
    aiExplanation: `${borough} has ${data.total.toLocaleString()} recorded housing complaints in recent public data. The most common issues are ${data.topIssues
      .slice(0, 2)
      .join(' and ')}.`,
    summary: `${borough} shows elevated housing complaint activity driven by ${data.topIssues
      .slice(0, 2)
      .join(' and ')}.`,
    healthImpact:
      'Mold and heat failures are linked to respiratory issues, asthma flare-ups, and hypothermia risks during winter. Always inspect for visible mold and ensure heating works before signing.',
    tenantRightsGuidance:
      'NYC tenants have the right to a habitable apartment. Landlords must address heat, hot water, and pest issues within 24 hours for emergencies. File complaints at hpdonline.hpd.nyc.gov or call 311.',
    recommendations: [
      'Ask the landlord for recent violation history.',
      'Check HPD complaints before signing.',
      'Visit the building in person before paying.',
    ],
    dataSources: ['NYC Open Data', 'HPD', '311'],
    sources: ['NYC Open Data', 'HPD', '311'],
    nextSteps: [
      'Look up the specific address on HPD Online before signing',
      'Ask the landlord for the building\'s complaint history',
      'Inspect for mold, pest signs, and working heat during the viewing',
      'Know your rights: 311 or nyc.gov/tenant-rights',
    ],
    checkedAt: new Date().toISOString(),
  }
}

const MOCK_CHAT_REPLY = `Great question! As an NYC tenant, you have important rights. For issues like unpaid repairs, heat failures, or eviction notices, you can contact NYC Housing Court or call 311. If your landlord isn't responding, file a complaint with HPD at hpdonline.hpd.nyc.gov.

Remember: this is general guidance, not legal advice. For free legal help, visit nyc.gov/tenant-rights or call the Legal Aid Society at (212) 577-3300.

⚠️ This is not legal advice. Consult a licensed attorney for your specific situation.`

const CHAT_SYSTEM = `You are a helpful tenant rights assistant for CUNY students in New York City. You provide clear, simple explanations about NYC housing laws, tenant rights, eviction processes, and rental issues. Always:
- Use plain English that a student can understand
- Give NYC-specific guidance
- Suggest official resources (311, HPD, Legal Aid, nyc.gov)
- End with the disclaimer: "⚠️ This is not legal advice. Consult a licensed attorney for your specific situation."
- Keep responses under 200 words`

// ── Gemini (Google AI Studio key) ────────────────────────────────────────────

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash'

async function geminiJson(prompt: string): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY!
  const { GoogleGenerativeAI } = await import('@google/generative-ai')
  const genAI = new GoogleGenerativeAI(key)
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
    },
  })
  const result = await model.generateContent(prompt)
  const text = result.response.text()
  return JSON.parse(text || '{}') as unknown
}

async function geminiText(systemInstruction: string, userPrompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY!
  const { GoogleGenerativeAI } = await import('@google/generative-ai')
  const genAI = new GoogleGenerativeAI(key)
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction,
    generationConfig: { temperature: 0.5, maxOutputTokens: 500 },
  })
  const result = await model.generateContent(userPrompt)
  return result.response.text() || 'Sorry, I could not process that. Please try again.'
}

// ── Main exported functions ──────────────────────────────────────────────────

export async function analyzeListing(
  listingText: string,
  budget?: number,
  context: ListingAnalysisContext = {}
): Promise<ListingAnalysis> {
  const provider = getAiProvider()
  if (provider === 'none') {
    return mockListingAnalysis(listingText, budget, context)
  }

  const scoring = scoreListingText({ listingText, budget })
  const baseScore = Math.max(0, scoring.score - verificationPenalty(context.verification))
  const verificationFlags = context.verification?.flags.map((flag) => flag.message) ?? []
  const scamRisk =
    scoring.scamIndicators.length + verificationFlags.length > 2
      ? 'High'
      : scoring.scamIndicators.length + verificationFlags.length > 0
        ? 'Medium'
        : 'Low'

  const buildResult = (parsed: Partial<ListingAnalysis> & VerificationAiResponse): ListingAnalysis => {
    const score = scoreWithVerificationBounds(
      clampScore(parsed.score, baseScore),
      context.verification,
      scoring.scamIndicators.length
    )
    const verificationLimitedOnly = shouldTreatAsVerificationLimitedOnly(
      listingText,
      context.verification,
      scoring.scamIndicators.length
    )
    return {
      id: generateId(),
      listingText,
      score,
      riskLevel:
        scoring.scamIndicators.length > 0
          ? normalizeAiRisk(parsed.riskLevel) ?? riskFromScore(score)
          : riskWithVerificationBounds(score, context.verification, scoring.scamIndicators.length),
      redFlags: mergeUnique(
        scoring.redFlags,
        verificationFlags,
        verificationLimitedOnly ? [] : parsed.flags
      ),
      missingInfo: verificationLimitedOnly ? [] : scoring.missingInfo,
      scamRisk,
      sourceStatus: context.verification?.verificationStatus,
      urlReachable: context.verification ? context.verification.urlStatus === 'Valid' : undefined,
      listingQualityScore:
        context.verification?.completenessScore ?? Math.max(0, 100 - scoring.missingInfo.length * 10),
      affordabilityAnalysis: parsed.affordabilityAnalysis ?? '',
      commuteEstimate: parsed.commuteEstimate ?? '',
      aiExplanation: appendVerificationLimitedExplanation(
        parsed.explanation ?? parsed.aiExplanation ?? '',
        context.verification
      ),
      suggestedQuestions: parsed.suggestedQuestions ?? [
        'Can I see the lease agreement before paying any fees?',
        'Can I do an in-person viewing with you or a licensed agent?',
        'What utilities are included in the rent?',
      ],
      nextSteps: parsed.recommendations ?? parsed.nextSteps ?? [],
      verification: context.verification,
      analyzedAt: new Date().toISOString(),
    }
  }

  const verificationPayload = context.verification
    ? {
        listingText,
        extractedData: context.verification.extractedData,
        flags: context.verification.flags.map((flag) => flag.message),
        sourceType: context.verification.sourceType,
        sourceStatus: context.verification.verificationStatus,
        urlReachable: context.verification.urlStatus === 'Valid',
      }
    : null

  const prompt = context.verification
    ? `You are a housing safety expert helping CUNY students evaluate NYC rental listings.

Use ONLY the structured data below. Do not invent missing title, address, price, contact details, platform status, or images. If a trusted platform could not be read automatically, treat that as verification limited, not proof of a fake listing. If pasted listing text includes scam language such as deposit-before-viewing or Zelle payment requests, still flag it as high risk.

Structured verification data:
${JSON.stringify(verificationPayload, null, 2)}

Student budget: $${budget ?? 'not specified'}/month

Respond ONLY in this exact JSON format with no extra text:
{
  "score": 0,
  "riskLevel": "Low | Medium | High",
  "flags": ["finding 1", "finding 2"],
  "explanation": "3-4 sentence plain-English explanation that only references observed findings",
  "recommendations": ["step 1", "step 2", "step 3", "step 4"],
  "affordabilityAnalysis": "2-3 sentence analysis",
  "commuteEstimate": "1-2 sentences based only on available location data",
  "suggestedQuestions": ["question 1", "question 2", "question 3", "question 4", "question 5"]
}`
    : `You are a housing safety expert helping CUNY students evaluate rental listings in NYC.

Analyze this listing:
---
${listingText}
---

Student budget: $${budget ?? 'not specified'}/month

Respond ONLY in this exact JSON format with no extra text:
{
  "affordabilityAnalysis": "2-3 sentence analysis",
  "commuteEstimate": "1-2 sentences about location and commute",
  "aiExplanation": "3-4 sentence plain-English summary for a student",
  "suggestedQuestions": ["question 1", "question 2", "question 3", "question 4", "question 5"],
  "nextSteps": ["step 1", "step 2", "step 3", "step 4"]
}`

  try {
    if (provider === 'openai') {
      const { OpenAI } = await import('openai')
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      })
      const parsed = JSON.parse(response.choices[0].message.content ?? '{}') as Partial<ListingAnalysis> & VerificationAiResponse
      return buildResult(parsed)
    }

    const raw = await geminiJson(prompt)
    return buildResult(raw as Partial<ListingAnalysis> & VerificationAiResponse)
  } catch (err) {
    console.error('[ai.analyzeListing] AI call failed, falling back to mock', err)
    return mockListingAnalysis(listingText, budget, context)
  }
}

export async function checkHousingSafety(borough: Borough): Promise<SafetyCheck> {
  const provider = getAiProvider()
  if (provider === 'none') {
    return mockSafetyCheck(borough)
  }

  const data = BOROUGH_COMPLAINT_DATA[borough]
  const prompt = `You are a NYC housing safety expert. A CUNY student is looking for housing in ${borough}.

The borough has ${data.total} housing complaints. Top violations: ${data.violations
    .map((v) => v.name)
    .join(', ')}.

Respond ONLY in this JSON format:
{
  "aiExplanation": "3 sentences about housing conditions",
  "healthImpact": "2 sentences about health risks from common violations",
  "tenantRightsGuidance": "2-3 sentences on NYC tenant rights",
  "nextSteps": ["step 1", "step 2", "step 3", "step 4"]
}`

  try {
    if (provider === 'openai') {
      const { OpenAI } = await import('openai')
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      })
      const parsed = JSON.parse(response.choices[0].message.content ?? '{}') as Partial<SafetyCheck>
      const base = mockSafetyCheck(borough)
      return {
        ...base,
        aiExplanation: parsed.aiExplanation ?? base.aiExplanation,
        healthImpact: parsed.healthImpact ?? base.healthImpact,
        tenantRightsGuidance: parsed.tenantRightsGuidance ?? base.tenantRightsGuidance,
        nextSteps: parsed.nextSteps ?? base.nextSteps,
      }
    }

    const raw = await geminiJson(prompt) as Partial<SafetyCheck>
    const base = mockSafetyCheck(borough)
    return {
      ...base,
      aiExplanation: raw.aiExplanation ?? base.aiExplanation,
      healthImpact: raw.healthImpact ?? base.healthImpact,
      tenantRightsGuidance: raw.tenantRightsGuidance ?? base.tenantRightsGuidance,
      nextSteps: raw.nextSteps ?? base.nextSteps,
    }
  } catch (err) {
    console.error('[ai.checkHousingSafety] AI call failed, falling back to mock', err)
    return mockSafetyCheck(borough)
  }
}

export async function chatWithTenantBot(
  messages: ChatMessage[],
  newMessage: string
): Promise<string> {
  const provider = getAiProvider()
  if (provider === 'none') {
    return MOCK_CHAT_REPLY
  }

  const history = messages.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }))

  try {
    if (provider === 'openai') {
      const { OpenAI } = await import('openai')
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: CHAT_SYSTEM },
          ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
          { role: 'user', content: newMessage },
        ],
        temperature: 0.5,
        max_tokens: 400,
      })
      return response.choices[0].message.content ?? 'Sorry, I could not process that. Please try again.'
    }

    // `messages` already includes the latest user line; de-dupe for the model input
    const last = history[history.length - 1]
    const prior =
      last?.role === 'user' && last.content === newMessage ? history.slice(0, -1) : history
    const priorText = prior
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n')
    const userPrompt = priorText
      ? `Previous conversation:\n${priorText}\n\nUser: ${newMessage}\n\nReply as the Assistant.`
      : `User: ${newMessage}\n\nReply as the Assistant.`

    return await geminiText(CHAT_SYSTEM, userPrompt)
  } catch (err) {
    console.error('[ai.chatWithTenantBot] AI call failed', err)
    return 'I ran into an error. Please try again. If the problem persists, check your API key configuration.'
  }
}
