import { NextRequest, NextResponse } from 'next/server'
import { analyzeListing } from '@/lib/ai'
import { verifyListingUrl } from '@/lib/listingVerification'

export const runtime = 'nodejs'

function summarizeExtractedListing(verification: Awaited<ReturnType<typeof verifyListingUrl>>) {
  const { extractedData } = verification
  return [
    extractedData.title ? `Title: ${extractedData.title}` : null,
    typeof extractedData.price === 'number'
      ? `Price: $${extractedData.price.toLocaleString()}/mo`
      : null,
    extractedData.address ? `Address: ${extractedData.address}` : null,
    extractedData.contactInfo.length > 0
      ? `Contact: ${extractedData.contactInfo.join(', ')}`
      : null,
    verification.finalUrl ? `Source URL: ${verification.finalUrl}` : `Source URL: ${verification.url}`,
  ]
    .filter(Boolean)
    .join('\n')
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      listingText?: unknown
      listingUrl?: unknown
      budget?: unknown
    }
    const { listingText, listingUrl, budget } = body
    const text = typeof listingText === 'string' ? listingText.trim() : ''
    const url = typeof listingUrl === 'string' ? listingUrl.trim() : ''

    if (text.length < 20 && !url) {
      return NextResponse.json(
        { error: 'Please provide at least 20 characters of listing text or a listing URL.' },
        { status: 400 }
      )
    }

    let verification: Awaited<ReturnType<typeof verifyListingUrl>> | undefined
    if (url) {
      try {
        verification = await verifyListingUrl(url)
      } catch {
        return NextResponse.json(
          { error: 'Please provide a valid HTTP or HTTPS listing URL.' },
          { status: 400 }
        )
      }
    }

    const budgetNumber = typeof budget === 'number' && budget > 0 ? budget : undefined
    const extractedSummary =
      verification?.urlStatus === 'Valid' ? summarizeExtractedListing(verification) : ''
    const analysisText = [text, extractedSummary].filter(Boolean).join('\n\n')
    const result = await analyzeListing(analysisText, budgetNumber, { verification })

    return NextResponse.json({
      ...result,
      title: verification?.extractedData.title,
      address: verification?.extractedData.address,
      sourceUrl: verification?.finalUrl ?? verification?.url,
      verification,
    })
  } catch (err) {
    console.error('[/api/analyze]', err)
    return NextResponse.json({ error: 'Failed to analyze listing' }, { status: 500 })
  }
}
