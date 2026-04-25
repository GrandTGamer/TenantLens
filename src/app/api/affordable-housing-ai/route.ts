import { NextRequest, NextResponse } from 'next/server'
import { evaluateAffordableHousing, parseAffordableHousingBody } from '@/lib/affordableHousingAi'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown
    const parsed = parseAffordableHousingBody(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }

    const result = await evaluateAffordableHousing(parsed.data)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[/api/affordable-housing-ai]', err)
    return NextResponse.json(
      { error: 'Failed to check eligibility' },
      { status: 500 }
    )
  }
}
