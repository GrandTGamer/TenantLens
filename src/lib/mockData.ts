import type { MockAffordableListing, MockListing, ViolationType } from '@/types'

export const MOCK_LISTINGS: MockListing[] = [
  {
    id: 'mock-1',
    title: '1BR in Harlem — $1,200/mo',
    address: '125 W 125th St',
    price: 1200,
    borough: 'Manhattan',
    bedrooms: 1,
    source: 'Craigslist',
    isMock: true,
    description: `Cozy 1-bedroom in Harlem. $1200/mo. No broker fee. Email only — no calls.
Must send first month, last month, and security deposit via Zelle before viewing.
I'm out of the country right now so my assistant will show the apartment.
Great location, near subway. Will not last long — act fast!`,
  },
  {
    id: 'mock-2',
    title: '2BR in Flatbush — $1,800/mo',
    address: '1234 Flatbush Ave',
    price: 1800,
    borough: 'Brooklyn',
    bedrooms: 2,
    source: 'StreetEasy',
    isMock: true,
    description: `Spacious 2-bedroom apartment in Flatbush, Brooklyn. $1,800/month.
Lease: 12 months. Heat and hot water included. Laundry in building.
Close to B/Q train. Application requires: pay stubs, photo ID, credit check.
Contact: (718) 555-0122. Available January 1st.`,
  },
  {
    id: 'mock-3',
    title: 'Room in Flushing — $750/mo',
    address: '37-01 Main St',
    price: 750,
    borough: 'Queens',
    bedrooms: 0,
    source: 'Facebook',
    isMock: true,
    description: `Private room in shared house, Flushing Queens. $750/mo including utilities.
No deposit, no lease — month to month. Shared kitchen and bathroom with 4 others.
No pets. Quiet hours 10pm. Text only: 929-555-0188.`,
  },
  {
    id: 'mock-4',
    title: 'Studio in South Bronx — $900/mo',
    address: '553 E 149th St',
    price: 900,
    borough: 'Bronx',
    bedrooms: 0,
    source: 'Craigslist',
    isMock: true,
    description: `Studio apartment available immediately. $900/month. No address listed.
You must pay $500 application fee to be considered. Cash only.
Beautiful views, great neighborhood. Contact ASAP before it's gone!`,
  },
]

/**
 * Fictional sample programs for UI/hackathon demo — not real lotteries.
 * All deadlines and figures are placeholders; use official city portals to apply.
 */
export const MOCK_AFFORDABLE_HOUSING: MockAffordableListing[] = [
  {
    id: 'ah-1',
    name: 'Sample: Harlem South · NYCHA re-rental waitlist (family)',
    address: 'Harlem, Manhattan, NY',
    borough: 'Manhattan',
    dataSource: 'sample',
    sourceUrl: 'https://www.nyc.gov/site/nycha/index.page',
    sourceDataset: 'Sample data',
    rentMin: 485,
    rentMax: 1125,
    rentIsEstimated: true,
    programType: 'Public housing re-rental / waitlist',
    sourceLabel: 'Sample data',
    applicationDeadline: 'Ongoing — join waitlist (as-of demo date)',
    incomeBandEstimate: '~$38k–$72k/yr (varies by household; AMI bands updated yearly)',
    requiredDocuments: [
      'Photo ID for all household members 18+',
      '12 months of pay stubs or benefit letters',
      'Prior-year tax return or non-filer attestation',
      'Landlord contact & current lease (if any)',
    ],
    accessibilityAvailability: 'A small share of units are adaptable; place an accessibility need on the application & request a reasonable accommodation.',
    tags: ['Waitlist', 'Income & asset check', 'Not a current opening — demo data'],
  },
  {
    id: 'ah-2',
    name: 'Sample: Crown Heights · New 80/20 HPD mixed-income (lottery)',
    address: 'Crown Heights, Brooklyn, NY',
    borough: 'Brooklyn',
    dataSource: 'sample',
    sourceUrl: 'https://housingconnect.nyc.gov/',
    sourceDataset: 'Sample data',
    rentMin: 975,
    rentMax: 1680,
    rentIsEstimated: true,
    programType: 'HPD new construction / NYC Housing Connect lottery',
    sourceLabel: 'Sample data',
    applicationDeadline: 'May 2, 2026 — 11:59 p.m. ET (fictional deadline for demo)',
    incomeBandEstimate: 'Studio–2 BR tiers roughly ~$46k–$99k/yr (depends on unit & AMI band)',
    requiredDocuments: [
      'Housing Connect profile + lottery application',
      '3–4 most recent pay stubs or award letters',
      'Tax return or IRS transcript, bank & asset info',
      'NYC self-attestation and household composition form',
    ],
    accessibilityAvailability: 'Developers typically set aside 5% mobility / 2% communication accessible units; confirm in the project offering plan.',
    tags: ['Lottery', 'New building', 'Demo listing — not real project'],
  },
  {
    id: 'ah-3',
    name: 'Sample: Flushing — HPD resyndication / rehab affordable',
    address: 'Flushing, Queens, NY',
    borough: 'Queens',
    dataSource: 'sample',
    sourceUrl: 'https://housingconnect.nyc.gov/',
    sourceDataset: 'Sample data',
    rentMin: 715,
    rentMax: 1285,
    rentIsEstimated: true,
    programType: 'HPD / nonprofit manager · income-restricted',
    sourceLabel: 'Sample data',
    applicationDeadline: 'Next lottery round TBD (watch housingconnect for similar sites)',
    incomeBandEstimate: '1–3 BR units often align with ~$52k–$88k/yr in recent comparable buildings',
    requiredDocuments: [
      'Notarized HPD / manager application + fee (if any)',
      'Proof of income, assets, and student status (if set-aside)',
      'NYC City ID or passport, Social Security card or ITIN doc',
    ],
    accessibilityAvailability: 'Building has a Type B visitable design; fully accessible units subject to waitlist and verification.',
    tags: ['Rehab', 'Queens', 'Fictional example row'],
  },
  {
    id: 'ah-4',
    name: 'Sample: Mott Haven · CUNY-adjacent student & workforce set-aside',
    address: 'Mott Haven, Bronx, NY',
    borough: 'Bronx',
    dataSource: 'sample',
    sourceUrl: 'https://housingconnect.nyc.gov/',
    sourceDataset: 'Sample data',
    rentMin: 595,
    rentMax: 1110,
    rentIsEstimated: true,
    programType: 'HPD new construction w/ CUNY documentation preference',
    sourceLabel: 'Sample data',
    applicationDeadline: 'Application window: Mar 1–Apr 20, 2026 (fictional demo window)',
    incomeBandEstimate: 'Student / workforce band ~$35k–$65k/yr; verify in offering materials',
    requiredDocuments: [
      'CUNY class schedule or enrollment verification',
      'Income and asset forms for all earners 18+',
      'IDNYC or state ID, plus birth certificates for minors',
    ],
    accessibilityAvailability: 'Not all units are accessible; ask the leasing agent for a unit match list and inspection.',
    tags: ['Student preference (demo)', 'Bronx', 'Fictional'],
  },
  {
    id: 'ah-5',
    name: 'Sample: St. George — family-sized HDC program units',
    address: 'St. George, Staten Island, NY',
    borough: 'Staten Island',
    dataSource: 'sample',
    sourceUrl: 'https://housingconnect.nyc.gov/',
    sourceDataset: 'Sample data',
    rentMin: 820,
    rentMax: 1440,
    rentIsEstimated: true,
    programType: 'HDC / Housing Connect family lottery',
    sourceLabel: 'Sample data',
    applicationDeadline: 'Lottery log number posted within ~8 weeks of close (fictional timeline)',
    incomeBandEstimate: '3–4 BR units often need ~$68k–$120k+ depending on size & AMI year',
    requiredDocuments: [
      'Housing Connect household profile and lottery entry',
      'W-2s or pay stubs, plus proof of other income (SSI, TANF, etc.)',
      'Landlord reference if currently housed',
    ],
    accessibilityAvailability: 'Some units meet UFAS / adaptable specs; not guaranteed in lottery without documentation.',
    tags: ['3+ BR', 'Family', 'Mock row for UI testing'],
  },
]

export const BOROUGH_COMPLAINT_DATA: Record<
  string,
  {
    total: number
    violations: ViolationType[]
    topIssues: string[]
  }
> = {
  Manhattan: {
    total: 4821,
    violations: [
      { name: 'Heat/Hot Water', count: 1204, severity: 'High' },
      { name: 'Mold', count: 892, severity: 'High' },
      { name: 'Pests', count: 734, severity: 'Medium' },
      { name: 'Broken Locks', count: 543, severity: 'High' },
      { name: 'Elevator Issues', count: 312, severity: 'Medium' },
    ],
    topIssues: ['Mold', 'Heat failures in winter', 'Rodent infestations'],
  },
  Brooklyn: {
    total: 5912,
    violations: [
      { name: 'Heat/Hot Water', count: 1543, severity: 'High' },
      { name: 'Mold', count: 1102, severity: 'High' },
      { name: 'Pests', count: 923, severity: 'Medium' },
      { name: 'Lead Paint', count: 621, severity: 'High' },
      { name: 'Broken Windows', count: 412, severity: 'Medium' },
    ],
    topIssues: ['Lead paint in older buildings', 'Heat issues', 'Mold'],
  },
  Queens: {
    total: 3211,
    violations: [
      { name: 'Pests', count: 987, severity: 'Medium' },
      { name: 'Heat/Hot Water', count: 743, severity: 'High' },
      { name: 'Illegal Sublets', count: 512, severity: 'High' },
      { name: 'Mold', count: 431, severity: 'High' },
      { name: 'Parking Issues', count: 201, severity: 'Low' },
    ],
    topIssues: ['Illegal sublets', 'Pest control', 'Overcrowding'],
  },
  Bronx: {
    total: 6104,
    violations: [
      { name: 'Heat/Hot Water', count: 1987, severity: 'High' },
      { name: 'Mold', count: 1402, severity: 'High' },
      { name: 'Pests', count: 1103, severity: 'Medium' },
      { name: 'Broken Locks', count: 743, severity: 'High' },
      { name: 'Water Damage', count: 512, severity: 'Medium' },
    ],
    topIssues: ['Heat outages', 'Mold and water damage', 'Security'],
  },
  'Staten Island': {
    total: 1023,
    violations: [
      { name: 'Pests', count: 312, severity: 'Medium' },
      { name: 'Heat/Hot Water', count: 241, severity: 'High' },
      { name: 'Mold', count: 198, severity: 'High' },
      { name: 'Structural Issues', count: 143, severity: 'High' },
      { name: 'Noise Complaints', count: 89, severity: 'Low' },
    ],
    topIssues: ['Structural issues', 'Pest control', 'Mold'],
  },
}

export const CUNY_CAMPUS_COORDS: Record<string, { lat: number; lng: number; borough: string }> = {
  BMCC: { lat: 40.7185, lng: -74.0132, borough: 'Manhattan' },
  'City College': { lat: 40.8198, lng: -73.9498, borough: 'Manhattan' },
  'Brooklyn College': { lat: 40.6312, lng: -73.9517, borough: 'Brooklyn' },
  'Queens College': { lat: 40.7368, lng: -73.82, borough: 'Queens' },
  'Lehman College': { lat: 40.8731, lng: -73.8945, borough: 'Bronx' },
  'Baruch College': { lat: 40.7405, lng: -73.9833, borough: 'Manhattan' },
  'Hunter College': { lat: 40.7685, lng: -73.9643, borough: 'Manhattan' },
  'John Jay': { lat: 40.7707, lng: -73.9893, borough: 'Manhattan' },
  'Medgar Evers': { lat: 40.6696, lng: -73.9617, borough: 'Brooklyn' },
  'York College': { lat: 40.7012, lng: -73.7962, borough: 'Queens' },
}

export const HOUSING_TIPS = [
  'Never send a security deposit before viewing the apartment in person.',
  'Request the lease in writing and read every clause before signing.',
  'Look up the building on HPD Online (hpdonline.hpd.nyc.gov) for violations.',
  'NYC landlords cannot charge more than one month\'s rent as a security deposit.',
  'If there\'s no heat between October 1 and May 31, call 311 immediately — it\'s illegal.',
]
