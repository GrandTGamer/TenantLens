'use client'

import { Moon, Sun } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'tenantlens-theme'

export default function ThemeToggle() {
  const [dark, setDark] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    const isDark = stored === 'dark'
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
    setReady(true)
  }, [])

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
      return next
    })
  }, [])

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!ready}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#faf8f5] text-zinc-900 shadow-sm transition-colors hover:bg-[#f0ede8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60 dark:border-zinc-200 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-zinc-800 dark:focus-visible:ring-offset-zinc-950"
    >
      {dark ? (
        <Sun className="h-4 w-4" strokeWidth={2.25} aria-hidden />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={2.25} aria-hidden />
      )}
    </button>
  )
}
