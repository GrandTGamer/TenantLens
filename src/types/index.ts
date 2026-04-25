export type CUNYCampus =
  | 'BMCC'
  | 'City College'
  | 'Brooklyn College'
  | 'Queens College'
  | 'Lehman College'
  | 'Baruch College'
  | 'Hunter College'
  | 'John Jay'
  | 'Medgar Evers'
  | 'York College'
  | 'Other'

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'

export type Borough = 'Manhattan' | 'Brooklyn' | 'Queens' | 'Bronx' | 'Staten Island'

export type ListingSourceType =
  | 'Zillow'
  | 'Apartments.com'
  | 'Craigslist'
  | 'StreetEasy'
  | 'Realtor.com'
  | 'RentHop'
  | 'Facebook'
  | 'Unknown'

export type ListingVerificationStatus =
  | 'Verified platform'
  | 'Trusted platform - verification limited'
  | 'Unknown source'
  | 'Suspicious source'

export interface ExtractedListingData {
  title?: string
  price?: number
  rentLabel?: string
  address?: string
  bedrooms?: string
  verifiedListingText?: string
  contactButton?: boolean
  images: string[]
  contactInfo: string[]
}

export interface ListingVerificationFlag {
  type: 'price' | 'address' | 'contact' | 'source' | 'url'
  severity: 'info' | 'warning' | 'danger'
  message: string
}

export interface ListingVerification {
  url: string
  finalUrl?: string
  urlStatus: 'Valid' | 'Broken'
  sourceType: ListingSourceType
  sourceDomain: string
  verificationStatus: ListingVerificationStatus
  extractedData: ExtractedListingData
  flags: ListingVerificationFlag[]
  completenessScore: number
  priceSanityCheck: 'Pass' | 'Suspicious' | 'Unknown'
}

export interface StudentProfile {
  name: string
  campus: CUNYCampus
  budget: number
  maxCommuteMinutes: number
  housingNeeds: string[]
  studentStatus: 'Full-time' | 'Part-time'
  borough?: Borough
}

export interface ListingAnalysis {
  id: string
  listingText: string
  title?: string
  address?: string
  borough?: Borough
  sourceUrl?: string
  verification?: ListingVerification
  score: number
  riskLevel: RiskLevel
  redFlags: string[]
  affordabilityAnalysis: string
  commuteEstimate: string
  listingQualityScore: number
  aiExplanation: string
  suggestedQuestions: string[]
  nextSteps: string[]
  missingInfo: string[]
  scamRisk: RiskLevel
  sourceStatus?: ListingVerificationStatus
  urlReachable?: boolean
  analyzedAt: string
}

export interface ViolationType {
  name: string
  count: number
  severity: 'Low' | 'Medium' | 'High'
}

export interface SafetyCheck {
  id: string
  location: string
  borough?: Borough
  zipCode?: string
  detectedBorough?: Borough
  timeframeLabel: string
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F'
  safetyScore: number
  riskLevel: RiskLevel
  commonIssues: string[]
  topIssues: string[]
  totalComplaints: number
  totalComplaintsLast12Months: number
  totalHpdViolations: number | null
  complaintCount: number
  violationTypes: ViolationType[]
  aiExplanation: string
  summary: string
  healthImpact: string
  tenantRightsGuidance: string
  recommendations: string[]
  dataSources: string[]
  sources: string[]
  nextSteps: string[]
  checkedAt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface MockListing {
  id: string
  title: string
  address?: string
  price: number
  borough: Borough
  bedrooms: number
  description: string
  source: 'StreetEasy' | 'Craigslist' | 'Facebook' | 'Zillow'
  isMock: true
}

export interface SavedResult {
  id: string
  type: 'listing' | 'safety' | 'chat'
  title: string
  listing?: SavedListingSummary
  data: ListingAnalysis | SafetyCheck | ChatMessage[] | AffordableHousingSavedListing
  savedAt: string
}

export interface SavedListingSummary {
  title: string
  address: string
  borough: Borough | 'Citywide/Unknown' | string
  sourceUrl?: string
  coordinates?: {
    lat: number
    lng: number
  } | null
}

export interface NextStepsResult {
  summary: string
  actions: string[]
  documentsNeeded: string[]
  warnings: string[]
  resourceLinks: { label: string; url: string }[]
}

export interface MockAffordableListing {
  id: string
  name: string
  address?: string
  borough: Borough | 'Citywide/Unknown'
  coordinates?: {
    lat: number
    lng: number
  } | null
  dataSource: 'ai-web-search' | 'nyc-open-data' | 'sample'
  sourceUrl?: string
  applyUrl?: string
  sourceDataset?: string
  realDataNote?: string
  /** Inclusive range in USD / month */
  rentMin: number
  rentMax: number
  rentIsEstimated?: boolean
  estimatedRentLabel?: string
  bedroomInfo?: string
  /** e.g. "Lottery", "Public housing", "HPD new construction" */
  programType: string
  /** Portal or agency, e.g. "NYC Housing Connect", "NYCHA" */
  sourceLabel: string
  applicationDeadline: string
  /** Plain-language AMI / income description for demo */
  incomeBandEstimate: string
  requiredDocuments: string[]
  /** e.g. "Yes — 5% adaptable", "Not advertised — ask manager" */
  accessibilityAvailability: string
  tags: string[]
}

export interface AffordableHousingSavedListing extends MockAffordableListing {
  savedKind: 'affordable-housing'
  savedFrom: 'Affordable Housing Search'
}

export interface AffordableHousingEligibility {
  matchStatus: 'Likely Match' | 'Possible Match' | 'Not Enough Info'
  score: number
  reasons: string[]
  nextSteps: string[]
}
