import type { RiskLevel } from '@/types'

export interface ScoringInput {
  listingText: string
  budget?: number
  campus?: string
}

export interface ScoringResult {
  score: number
  riskLevel: RiskLevel
  deductions: { reason: string; points: number }[]
  redFlags: string[]
  missingInfo: string[]
  scamIndicators: string[]
}

const SCAM_PATTERNS: { pattern: RegExp; flag: string; points: number }[] = [
  {
    pattern: /zelle|cashapp|venmo|western union|wire transfer/i,
    flag: 'Requests payment via peer-to-peer app (scam risk)',
    points: 25,
  },
  {
    pattern: /out of (the )?country|overseas|abroad/i,
    flag: 'Landlord claims to be out of the country',
    points: 20,
  },
  {
    pattern: /act fast|won't last|hurry|limited time/i,
    flag: 'Fake urgency language detected',
    points: 10,
  },
  {
    pattern: /no viewing|can't show|remote only/i,
    flag: 'No in-person viewing offered',
    points: 15,
  },
  {
    pattern: /deposit before (viewing|seeing)/i,
    flag: 'Requests deposit before property viewing',
    points: 30,
  },
  {
    pattern: /no (address|location listed)/i,
    flag: 'No address provided',
    points: 15,
  },
  {
    pattern: /application fee.*cash/i,
    flag: 'Cash-only application fee',
    points: 20,
  },
]

const MISSING_INFO_CHECKS: { check: (t: string) => boolean; label: string }[] = [
  {
    check: (t) =>
      !/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(t) &&
      !/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}\b/i.test(t),
    label: 'No contact information',
  },
  {
    check: (t) => !/lease|month.to.month|rental agreement/i.test(t),
    label: 'Lease terms not mentioned',
  },
  {
    check: (t) => !/(heat|utilities|electric|gas).*(included|not included)/i.test(t),
    label: 'Utility information missing',
  },
  {
    check: (t) => !/\d+\s*(bedroom|br|studio)/i.test(t),
    label: 'Number of bedrooms unclear',
  },
  {
    check: (t) => !/\$\d+|\d+\s*\/\s*month/i.test(t),
    label: 'Price not clearly stated',
  },
  {
    check: (t) => !/(available|move.in|start date)/i.test(t),
    label: 'Move-in date not specified',
  },
]

export function scoreListingText(input: ScoringInput): ScoringResult {
  const { listingText, budget } = input
  let score = 100
  const deductions: { reason: string; points: number }[] = []
  const redFlags: string[] = []
  const scamIndicators: string[] = []
  const missingInfo: string[] = []

  for (const { pattern, flag, points } of SCAM_PATTERNS) {
    if (pattern.test(listingText)) {
      score -= points
      deductions.push({ reason: flag, points })
      redFlags.push(flag)
      scamIndicators.push(flag)
    }
  }

  for (const { check, label } of MISSING_INFO_CHECKS) {
    if (check(listingText)) {
      score -= 5
      deductions.push({ reason: `Missing: ${label}`, points: 5 })
      missingInfo.push(label)
    }
  }

  const priceMatch = listingText.match(/\$(\d{1,4}),?(\d{3})?/)
  if (priceMatch && budget) {
    const price = parseInt(priceMatch[0].replace(/[$,]/g, ''), 10)
    if (!Number.isNaN(price) && price > budget * 1.3) {
      score -= 15
      deductions.push({ reason: 'Price significantly exceeds your budget', points: 15 })
      redFlags.push(
        `Price ($${price}/mo) is over 30% above your budget ($${budget}/mo)`
      )
    }
  }

  score = Math.max(0, Math.min(100, score))

  let riskLevel: RiskLevel = 'Low'
  if (score < 30) riskLevel = 'Critical'
  else if (score < 50) riskLevel = 'High'
  else if (score < 70) riskLevel = 'Medium'

  return { score, riskLevel, deductions, redFlags, missingInfo, scamIndicators }
}
