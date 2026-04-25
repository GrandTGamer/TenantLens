import { NextRequest, NextResponse } from 'next/server'
import {
  parseAffordableHousingSearchBody,
  searchAffordableHousingWithAiWeb,
} from '@/lib/affordableHousingSearch'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown
    const parsed = parseAffordableHousingSearchBody(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }

    const result = await searchAffordableHousingWithAiWeb(parsed.data)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[/api/affordable-housing-search]', err)
    return NextResponse.json(
      { error: 'Failed to search affordable housing data' },
      { status: 500 }
    )
  }
}
