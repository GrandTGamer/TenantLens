'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Send,
  AlertTriangle,
  BookmarkPlus,
  Scale,
  Shield,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import ChatMessage from '@/components/ChatMessage'
import { addSavedResult } from '@/lib/storage'
import { generateId } from '@/lib/utils'
import type { ChatMessage as ChatMessageType } from '@/types'

const SUGGESTED = [
  'Can my landlord evict me without notice?',
  "What do I do if there's no heat?",
  'Is my deposit refundable?',
  'What is rent stabilization?',
]

const INITIAL: ChatMessageType[] = [
  {
    id: 'welcome',
    role: 'assistant',
    content:
      "Hi! I'm your tenant rights assistant. Ask me anything about NYC housing — eviction, repairs, deposits, rent stabilization, and more.\n\n⚠️ This is not legal advice. For legal help, contact the Legal Aid Society.",
    timestamp: new Date().toISOString(),
  },
]

export default function ChatbotPage() {
  const [messages, setMessages] = useState<ChatMessageType[]>(INITIAL)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, loading])

  async function send(text: string) {
    const content = text.trim()
    if (!content || loading) return

    const userMsg: ChatMessageType = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, message: content }),
      })
      const data = (await res.json()) as { reply?: string; error?: string }
      const reply = data.reply ?? data.error ?? 'Sorry, something went wrong.'
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: 'I ran into a problem. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function saveConversation() {
    if (messages.length === 0) return
    addSavedResult({
      id: generateId(),
      type: 'chat',
      title: `Chat · ${new Date().toLocaleDateString()}`,
      data: messages,
      savedAt: new Date().toISOString(),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  const isEmpty = messages.length <= 1

  return (
    <div className="animate-fade-in flex h-[calc(100vh-8rem)] flex-col space-y-4">
      <div className="page-header">
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-zinc-900">
          <Scale className="h-6 w-6 text-brand-500" />
          Tenant Rights Chatbot
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Plain-English answers about NYC housing laws and your rights.
        </p>
      </div>

      <div className="alert-warn">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="flex-1">
          This is <strong>not legal advice</strong>. For legal help, call{' '}
          <a
            className="underline font-semibold"
            href="tel:+12125773300"
            aria-label="Call Legal Aid"
          >
            Legal Aid: (212) 577-3300
          </a>{' '}
          or visit{' '}
          <a
            className="underline font-semibold"
            href="https://legalaidnyc.org"
            target="_blank"
            rel="noreferrer"
          >
            legalaidnyc.org
          </a>
          .
        </div>
      </div>

      <div
        ref={scrollRef}
        className="scroll-area flex-1 min-h-[320px] overflow-y-auto rounded-2xl border border-surface-200 bg-white shadow-card"
      >
        {isEmpty ? (
          <div className="flex min-h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-brand">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-zinc-900">
              Ask me anything about NYC tenant rights
            </h2>
            <p className="mt-1 text-sm text-zinc-500 max-w-sm">
              I'm trained on NYC housing law. Try one of these to get started:
            </p>
            <div className="mt-6 grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTED.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  disabled={loading}
                  className="btn-sm btn-secondary w-full text-left justify-start"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-4 py-6 space-y-4">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} />
            ))}
            {loading && (
              <div className="flex w-full justify-start gap-3 animate-fade-in">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50">
                  <Shield className="h-4 w-4 text-brand-600" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-surface-200 bg-white px-4 py-3 shadow-card">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-brand-400 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-brand-400 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-brand-400" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border-t border-surface-200 bg-white p-4 shadow-card">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="flex gap-3 mx-auto max-w-3xl"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about NYC tenant rights…"
            disabled={loading}
            className="input"
            aria-label="Message"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 shrink-0 rounded-xl bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center transition-all shadow-brand disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97]"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-zinc-400">
          {saved && (
            <span className="inline-flex items-center gap-1 font-medium text-safe-dark">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved
            </span>
          )}
          <button
            onClick={saveConversation}
            disabled={messages.length <= 1}
            className="inline-flex items-center gap-1 font-medium hover:text-zinc-700 transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            <BookmarkPlus className="h-3.5 w-3.5" /> Save Conversation
          </button>
        </div>
      </div>
    </div>
  )
}
