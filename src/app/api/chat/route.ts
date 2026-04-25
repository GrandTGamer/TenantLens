import { NextRequest, NextResponse } from 'next/server'
import { chatWithTenantBot } from '@/lib/ai'
import type { ChatMessage } from '@/types'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { messages?: unknown; message?: unknown }
    const { messages, message } = body

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'message is required' }, { status: 400 })
    }

    const history = Array.isArray(messages) ? (messages as ChatMessage[]) : []
    const reply = await chatWithTenantBot(history, message.trim())
    return NextResponse.json({ reply })
  } catch (err) {
    console.error('[/api/chat]', err)
    return NextResponse.json({ error: 'Failed to get response' }, { status: 500 })
  }
}
