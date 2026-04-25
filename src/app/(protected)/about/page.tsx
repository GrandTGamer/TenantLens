import Link from 'next/link'
import {
  ShieldCheck,
  Cpu,
  HeartHandshake,
  Rocket,
  Github,
  Mail,
  Sparkles,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Trophy,
  Lock,
} from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-brand p-10 text-white shadow-card-lg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-brand-950/40 blur-3xl"
        />
        <div className="relative">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Trophy className="h-3 w-3" />
              BMCC 2026
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              AI Software Track
            </span>
          </div>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
            Housing safety is a civic good.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85 leading-relaxed">
            TenantLens is a free, AI-powered housing safety platform built for
            CUNY students. We level the playing field against housing scams
            targeting first-generation and working-class New Yorkers.
          </p>
        </div>
      </section>

      <div className="card border-l-4 border-danger">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-light text-danger">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="section-title text-lg">The Problem</h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              CUNY enrolls over <strong>230,000 students</strong>, many
              first-generation and working-class New Yorkers. Finding housing in
              NYC is already brutal — add unverified Facebook groups,
              bait-and-switch Craigslist posts, and predatory brokers, and
              students lose <strong>thousands of dollars</strong> (and sometimes
              their semester) to housing fraud.
            </p>
          </div>
        </div>
      </div>

      <div className="card border-l-4 border-safe">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-safe-light text-safe">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="section-title text-lg">The Solution</h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              TenantLens evaluates any rental listing with a rule-based scam
              detector plus an LLM explanation layer, producing a
              student-friendly safety score. It pairs listing analysis with
              borough-level complaint data and a tenant rights chatbot — all in
              one place.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title text-lg">Tech Stack</h2>
        <p className="section-sub">
          Modern, accessible, and open-source throughout.
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Next.js 14 App Router', icon: Cpu },
            { name: 'TypeScript', icon: BookOpen },
            { name: 'Tailwind CSS', icon: Sparkles },
            { name: 'NextAuth + Google OAuth', icon: ShieldCheck },
            { name: 'OpenAI GPT-4o Mini', icon: Cpu },
            { name: 'Recharts + Radix UI', icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon
            return (
              <div
                key={t.name}
                className="flex items-center gap-3 rounded-lg bg-surface-100 px-3 py-2 text-sm font-medium text-zinc-700"
              >
                <Icon className="h-4 w-4 text-brand-500" />
                {t.name}
              </div>
            )
          })}
        </div>
      </div>

      <div className="card-brand">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-brand">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="section-title text-lg">How we use AI</h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-700">
              {[
                'Deterministic scam heuristics: regex-based red-flag detection, missing-info checks, budget comparison',
                'LLM-powered explanations: affordability analysis, next steps, tenant rights guidance in plain English',
                'Graceful degradation: when no API key is available, TenantLens falls back to its built-in heuristic engine',
                'Privacy-first: profile data stays in the browser; no tracking, no selling',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-brand-500" />
          <h2 className="section-title text-lg">Public Interest Technology</h2>
        </div>
        <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
          TenantLens is free, open, and designed with student privacy at its
          core. We store profile data only in the user's browser. We never sell
          data. We treat housing safety as a civic good — because it is.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-safe-light px-3 py-1.5 text-xs font-semibold text-safe-dark">
          <Lock className="h-3.5 w-3.5" /> No data sold. No tracking. Ever.
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-brand-500" />
          <h2 className="section-title text-lg">Future Roadmap</h2>
        </div>
        <ol className="mt-4 space-y-3">
          {[
            'Verified landlord system with reputation scores',
            'Live integrations with StreetEasy, Zillow, and HPD Online',
            'Roommate matching by campus and commute',
            'Multilingual support (Spanish, Mandarin, Bengali)',
            'CUNY counselor integration for flagged listings',
            'Native iOS and Android apps',
          ].map((item, i) => (
            <li
              key={item}
              className="flex items-start gap-3 text-sm text-zinc-700"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {i + 1}
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="card text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-brand">
          <Trophy className="h-5 w-5" />
        </div>
        <h2 className="mt-4 section-title text-lg">
          Built for BMCC AI Innovation Challenge 2026
        </h2>
        <p className="mt-2 text-sm text-zinc-500 max-w-xl mx-auto leading-relaxed">
          Theme: AI for Housing & Urban Communities. Built by a CUNY student
          team committed to public interest technology.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <span className="badge-brand">BMCC 2026</span>
          <span className="badge-info">AI Software Track</span>
          <span className="badge-success">Public Interest Tech</span>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="btn-md btn-secondary"
          >
            <Github className="h-4 w-4" /> GitHub
          </a>
          <a
            href="mailto:team@tenantlens.app"
            className="btn-md btn-secondary"
          >
            <Mail className="h-4 w-4" /> Contact
          </a>
          <Link href="/dashboard" className="btn-md btn-primary">
            Open the app
          </Link>
        </div>
      </div>

      <div className="alert-warn">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          <strong>Disclaimer:</strong> TenantLens is an educational tool and does
          not provide legal advice. Always consult licensed professionals for
          legal or housing disputes.
        </p>
      </div>
    </div>
  )
}
