'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import {
  Home,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import ThemeToggle from '@/components/ThemeToggle'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-white dark:bg-zinc-950">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-hero p-12 text-white dark:bg-[linear-gradient(135deg,#0c0518_0%,#1a0a2e_45%,#2d1b4e_100%)] lg:flex lg:w-[45%]">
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

        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">TenantLens</span>
          </div>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Housing safety for every{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-purple-100">
              CUNY student.
            </span>
          </h2>
          <ul className="mt-8 space-y-3 text-white/90">
            {[
              'AI-powered scam detection for any NYC listing',
              'Borough-level safety data & violation breakdowns',
              'Tenant rights chatbot trained on NYC housing law',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-200" />
                <span className="text-sm leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-violet-300/50 bg-white/5">
                <span className="text-2xl font-bold">74</span>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-white/60">
                  Sample result
                </p>
                <p className="mt-0.5 text-sm font-semibold">TenantLens Rating</p>
                <p className="mt-1 text-xs text-white/70">
                  2 red flags detected · Medium risk
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col bg-surface-50 dark:bg-zinc-950">
        <div className="flex items-center justify-between gap-3 p-4 sm:p-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="badge-brand">
              <Sparkles className="h-3 w-3" />
              Free for CUNY
            </span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md">
            <div className="card animate-fade-in">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-brand">
                  <Home className="h-5 w-5" />
                </div>
                <h1 className="mt-5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Sign in to your account
                </h1>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  Protect your NYC housing search with AI-powered safety checks.
                </p>
              </div>

              <div className="mt-8">
                <Button
                  onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                  className="w-full"
                  variant="secondary"
                  size="lg"
                  leftIcon={<GoogleIcon />}
                >
                  Continue with Google
                </Button>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-surface-200 dark:bg-zinc-700" />
                <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
                  Secure sign-in via Google
                </span>
                <div className="h-px flex-1 bg-surface-200 dark:bg-zinc-700" />
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-surface-50 p-3 text-xs text-zinc-600 dark:bg-zinc-900/80 dark:text-zinc-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-safe dark:text-emerald-400" />
                <p className="leading-relaxed">
                  For CUNY students only. We only use your name and email — no
                  data is sold or shared.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
              By signing in, you agree to TenantLens's educational-use policy. This
              tool is not legal advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
        fill="#EA4335"
      />
    </svg>
  )
}
