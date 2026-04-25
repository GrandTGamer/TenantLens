import { NextRequest, NextResponse } from 'next/server'
import { checkHousingSafety } from '@/lib/ai'
import type { Borough } from '@/types'

export const runtime = 'nodejs'

const VALID_BOROUGHS: Borough[] = [
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
]

function isBorough(value: unknown): value is Borough {
  return typeof value === 'string' && (VALID_BOROUGHS as string[]).includes(value)
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { borough?: unknown }

    if (!isBorough(body.borough)) {
      return NextResponse.json(
        { error: 'Invalid borough. Must be one of: ' + VALID_BOROUGHS.join(', ') },
        { status: 400 }
      )
    }

    const result = await checkHousingSafety(body.borough)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[/api/safety]', err)
    return NextResponse.json({ error: 'Failed to check safety' }, { status: 500 })
  }
}
