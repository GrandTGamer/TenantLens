import Link from 'next/link'
import { ExternalLink, Link2, Building2, GraduationCap, Wifi, Scale } from 'lucide-react'
import { cn } from '@/lib/utils'

const ITEMS: {
  href: string
  label: string
  sub: string
  icon: typeof Link2
}[] = [
  {
    href: 'https://housingconnect.nyc.gov/',
    label: 'NYC Housing Connect',
    sub: 'City-run affordable housing lotteries',
    icon: Link2,
  },
  {
    href: 'https://www.nyc.gov/site/nycha/index.page',
    label: 'NYCHA',
    sub: 'Public housing & Section 8 information',
    icon: Building2,
  },
  {
    href: 'https://www2.cuny.edu/student-life/housing/',
    label: 'CUNY student support',
    sub: 'Housing, childcare & campus life resources',
    icon: GraduationCap,
  },
  {
    href: 'https://www.nyc.gov/site/getonline/index.page',
    label: 'Big Apple Connect',
    sub: 'NYC’s affordable high-speed home internet',
    icon: Wifi,
  },
  {
    href: 'https://www.nyc.gov/site/dca/tenants/tenant-rights.page',
    label: 'Tenant rights help (NYC)',
    sub: 'Your rights, repairs, and where to get help',
    icon: Scale,
  },
]

export default function NycHousingResourcesPanel() {
  return (
    <aside
      className={cn(
        'rounded-2xl border border-surface-200 bg-white p-5 shadow-sm',
        'dark:border-zinc-800 dark:bg-zinc-900/50'
      )}
    >
      <h2 className="text-sm font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
        NYC housing resources
      </h2>
      <p className="mt-1 text-xs text-zinc-500">
        Official tools — not affiliated with this demo
      </p>
      <ul className="mt-4 space-y-2.5">
        {ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/80 dark:hover:border-brand-800 dark:hover:bg-brand-950/30"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-100 text-brand-600 group-hover:bg-white dark:bg-zinc-800 dark:text-brand-400">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.label}
                    <ExternalLink className="h-3 w-3 shrink-0 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-zinc-500">
                    {item.sub}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
