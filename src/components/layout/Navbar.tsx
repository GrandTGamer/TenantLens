'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { Home, Menu, X, LogOut, User, Bookmark, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import ThemeToggle from '@/components/ThemeToggle'

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/analyze', label: 'Analyze' },
  { href: '/data', label: 'Data & Stats' },
  { href: '/chatbot', label: 'Chatbot' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-surface-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 group"
          aria-label="TenantLens home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-brand transition-transform group-hover:scale-105">
            <Home className="h-4 w-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            TenantLens
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => {
            const active = pathname?.startsWith(l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                    : 'text-zinc-500 hover:bg-surface-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
                )}
              >
                {l.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session?.user && (
            <div className="relative hidden md:block">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-surface-200 bg-white py-1 pl-1 pr-3 shadow-card transition hover:bg-surface-50 hover:ring-2 hover:ring-brand-200 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:hover:ring-brand-900"
                aria-label="Open user menu"
              >
                {session.user.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={session.user.image}
                    alt={session.user.name ?? 'User'}
                    className="h-8 w-8 rounded-full"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                    {session.user.name?.[0] ?? 'U'}
                  </div>
                )}
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                  {session.user.name?.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-card-lg animate-fade-in dark:border-zinc-700 dark:bg-zinc-900"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <div className="border-b border-surface-100 px-4 py-3 dark:border-zinc-800">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {session.user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {session.user.email}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-surface-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    <User className="h-4 w-4 text-zinc-400 dark:text-zinc-500" /> Profile
                  </Link>
                  <Link
                    href="/saved"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-surface-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Bookmark className="h-4 w-4 text-zinc-400 dark:text-zinc-500" /> Saved
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex w-full items-center gap-2 border-t border-surface-100 px-4 py-2.5 text-sm text-zinc-700 hover:bg-surface-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <LogOut className="h-4 w-4 text-zinc-400 dark:text-zinc-500" /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="btn-ghost inline-flex h-9 w-9 items-center justify-center rounded-lg md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-surface-200 bg-white animate-fade-in dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((l) => {
              const active = pathname?.startsWith(l.href)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium',
                    active
                      ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                      : 'text-zinc-700 hover:bg-surface-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  {l.label}
                </Link>
              )
            })}
            <div className="my-2 border-t border-surface-100 dark:border-zinc-800" />
            <Link
              href="/profile"
              className="rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-surface-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              onClick={() => setMobileOpen(false)}
            >
              Profile
            </Link>
            <Link
              href="/saved"
              className="rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-surface-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              onClick={() => setMobileOpen(false)}
            >
              Saved
            </Link>
            {session?.user && (
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="rounded-lg px-3 py-2 text-left text-sm text-zinc-700 hover:bg-surface-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
