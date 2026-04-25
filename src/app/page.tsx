import Link from 'next/link'
import {
  ShieldCheck,
  Search,
  MessageCircle,
  BarChart3,
  Home,
  FileCheck,
  AlertTriangle,
  ArrowRight,
  Trophy,
  Sparkles,
  MapPin,
} from 'lucide-react'
import Footer from '@/components/layout/Footer'
import ThemeToggle from '@/components/ThemeToggle'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <header className="sticky top-0 z-50 w-full border-b border-surface-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-brand">
              <Home className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              TenantLens
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <Link
              href="/analyze"
              className="btn-sm btn-ghost hidden sm:inline-flex dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              Sample analysis
            </Link>
            <ThemeToggle />
            <Link href="/login" className="btn-md btn-primary">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-hero dark:bg-[linear-gradient(135deg,#0c0518_0%,#1a0a2e_45%,#2d1b4e_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-72 h-72 bg-purple-800/30 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-mesh-brand opacity-40"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 md:py-40 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
              <Trophy className="h-3.5 w-3.5" />
              BMCC AI Innovation Challenge 2026
            </span>
            <h1 className="mt-6 text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1]">
              Housing Safety for Every{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-purple-200">
                CUNY Student
              </span>
            </h1>
            <p className="text-lg text-white/70 max-w-xl mx-auto mt-6 leading-relaxed">
              Paste any rental listing. TenantLens uses AI to detect scams, flag
              missing details, and break down what's safe — before you apply, pay,
              or sign anything.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-brand-700 shadow-lg hover:shadow-xl transition-all px-8 py-4 font-semibold text-base hover:-translate-y-0.5"
              >
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/analyze"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 text-white border border-white/25 hover:bg-white/15 backdrop-blur-sm transition-all px-8 py-4 font-semibold text-base"
              >
                View Sample Analysis
              </Link>
            </div>
            <p className="text-sm text-white/50 mt-6">
              Free for all CUNY students · No credit card · Works instantly
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-surface-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 divide-y divide-surface-200 dark:divide-zinc-800 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
            {[
              { value: '12', label: 'CUNY Campuses Covered' },
              { value: '5', label: 'NYC Boroughs' },
              { value: 'AI', label: 'Powered Analysis' },
            ].map((s) => (
              <div key={s.label} className="text-center sm:px-6 pt-8 first:pt-0 sm:pt-0">
                <div className="text-4xl font-bold tracking-tight text-brand-600 dark:text-brand-400">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge-brand dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
            <Sparkles className="h-3 w-3" />
            How It Works
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            How TenantLens Works
          </h2>
          <p className="mt-3 text-zinc-500 dark:text-zinc-400">
            Three steps to protect yourself from rental scams.
          </p>
        </div>
        <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: FileCheck,
              title: 'Paste a listing',
              desc: "From Craigslist, Facebook, StreetEasy, or Zillow — paste any listing you're considering.",
            },
            {
              icon: Search,
              title: 'AI analyzes it',
              desc: 'Our scoring engine + GPT-4o review the listing for scams, red flags, and missing details.',
            },
            {
              icon: ShieldCheck,
              title: 'Get your safety score',
              desc: 'Receive a 0–100 TenantLens score with clear next steps and suggested questions.',
            },
          ].map((step, i) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="card-hover text-center relative dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-brand-500"
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-lg shadow-brand">
                  {i + 1}
                </div>
                <Icon className="mx-auto mt-4 h-8 w-8 text-brand-500 dark:text-brand-400" />
                <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {step.desc}
                </p>
                {i < 2 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:absolute md:-right-4 md:top-1/2 md:z-10 md:flex md:h-8 md:w-8 md:-translate-y-1/2 md:items-center md:justify-center md:rounded-full md:border md:border-surface-200 md:bg-white md:text-brand-500 md:shadow-card dark:md:border-zinc-600 dark:md:bg-zinc-800 dark:md:text-brand-300"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section className="bg-surface-50 py-20 dark:bg-zinc-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              Everything you need to rent safely
            </h2>
            <p className="mt-3 text-zinc-500 dark:text-zinc-400">
              Built with public interest technology values for CUNY students.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'TenantLens Rating',
                desc: '0–100 safety score for any listing you paste.',
              },
              {
                icon: AlertTriangle,
                title: 'Scam Detector',
                desc: 'Flags wire-transfer requests, fake urgency, and missing info.',
              },
              {
                icon: MapPin,
                title: 'Borough Safety',
                desc: 'Complaint data for Manhattan, Brooklyn, Queens, Bronx, Staten Island.',
              },
              {
                icon: MessageCircle,
                title: 'Tenant Rights Chatbot',
                desc: 'Ask NYC housing questions in plain English, anytime.',
              },
              {
                icon: BarChart3,
                title: 'Data Visualization',
                desc: 'Charts of NYC housing complaints and safety trends by borough.',
              },
              {
                icon: Search,
                title: 'Personalized Analysis',
                desc: 'Results factor in your budget, campus, and commute.',
              },
            ].map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="card-hover dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-brand-500"
                >
                  <div className="w-fit rounded-xl bg-brand-50 p-2.5 dark:bg-brand-950/60">
                    <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {f.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-12 text-center text-white shadow-card-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-64 h-64 bg-brand-950/40 rounded-full blur-3xl"
          />

          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Protect yourself before you sign
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/80">
              Join CUNY students using TenantLens to stay safe from housing scams.
              Free forever.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-brand-700 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/analyze"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/15 transition-all"
              >
                Try a sample
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
