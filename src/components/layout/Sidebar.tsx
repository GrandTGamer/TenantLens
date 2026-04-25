'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import {
  LayoutDashboard,
  Search,
  MessageCircle,
  BarChart3,
  MapPinned,
  Bookmark,
  Info,
  User,
  Home,
  LogOut,
  HandCoins,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type LinkItem = {
  href: string
  label: string
  icon: typeof LayoutDashboard
}

type Section = {
  label?: string
  items: LinkItem[]
}

const SECTIONS: Section[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/analyze', label: 'Analyze', icon: Search },
      { href: '/affordable-housing', label: 'Affordable Housing', icon: HandCoins },
      { href: '/chatbot', label: 'Chatbot', icon: MessageCircle },
    ],
  },
  {
    label: 'Library',
    items: [
      { href: '/data', label: 'Data & Stats', icon: BarChart3 },
      { href: '/map-search', label: 'Map Search', icon: MapPinned },
      { href: '/saved', label: 'Saved', icon: Bookmark },
    ],
  },
  {
    label: 'Account',
    items: [
      { href: '/profile', label: 'Profile', icon: User },
      { href: '/about', label: 'About', icon: Info },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 shrink-0 flex-col border-r border-surface-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:flex">
      <div className="flex h-16 items-center gap-2 border-b border-surface-100 px-5 dark:border-zinc-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-brand">
          <Home className="h-4 w-4" />
        </div>
        <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          TenantLens
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        {SECTIONS.map((section, idx) => (
          <div key={idx} className={cn(idx > 0 && 'mt-2')}>
            {section.label && (
              <p className="px-5 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                {section.label}
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {section.items.map((l) => {
                const Icon = l.icon
                const active =
                  pathname === l.href || pathname?.startsWith(l.href + '/')
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      'group relative mx-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                      active
                        ? 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-950/50 dark:text-brand-300 dark:hover:bg-brand-950/70'
                        : 'text-zinc-600 hover:bg-surface-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
                    )}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-brand-500"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={cn(
                        'w-4 h-4 transition-colors',
                        active
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                      )}
                    />
                    <span>{l.label}</span>
                  </Link>
                )
              })}
            </div>
            {idx < SECTIONS.length - 1 && (
              <div className="mx-4 my-2 border-t border-surface-100 dark:border-zinc-800" />
            )}
          </div>
        ))}
      </nav>

      {session?.user && (
        <div className="border-t border-surface-100 p-3 dark:border-zinc-800">
          <div className="flex items-center gap-3 rounded-xl bg-surface-50 p-3 dark:bg-zinc-900">
            {session.user.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={session.user.image}
                alt={session.user.name ?? 'User'}
                className="h-9 w-9 rounded-full"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {session.user.name?.[0] ?? 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                {session.user.name ?? 'CUNY student'}
              </p>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              >
                <LogOut className="h-3 w-3" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
