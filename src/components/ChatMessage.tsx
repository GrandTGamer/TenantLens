import { Shield, User } from 'lucide-react'
import type { ChatMessage as ChatMessageType } from '@/types'
import { cn } from '@/lib/utils'

export interface ChatMessageProps {
  message: ChatMessageType
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const time = message.timestamp ? formatTime(message.timestamp) : ''

  if (isUser) {
    return (
      <div className="flex w-full justify-end animate-fade-in">
        <div className="flex max-w-[75%] flex-col items-end">
          <div className="whitespace-pre-wrap rounded-2xl rounded-br-sm bg-brand-600 px-4 py-3 text-sm leading-relaxed text-white shadow-card">
            {message.content}
          </div>
          {time && (
            <span className="mt-1 text-xs text-zinc-400">{time}</span>
          )}
        </div>
        <div className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-200 text-zinc-600">
          <User className="h-4 w-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full justify-start gap-3 animate-fade-in">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50">
        <Shield className="w-4 h-4 text-brand-600" />
      </div>
      <div className="flex max-w-[75%] flex-col items-start">
        <div
          className={cn(
            'whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-surface-200 bg-white px-4 py-3 text-sm leading-relaxed text-zinc-700 shadow-card'
          )}
        >
          {message.content}
        </div>
        {time && <span className="mt-1 text-xs text-zinc-400">{time}</span>}
      </div>
    </div>
  )
}
