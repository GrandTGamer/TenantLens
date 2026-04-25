import Link from 'next/link'
import { Home } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-zinc-900 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-brand text-white shadow-brand">
                <Home className="h-4 w-4" />
              </div>
              <span className="text-white font-semibold">TenantLens</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">
              AI-powered housing safety platform for CUNY students. Built for the
              BMCC AI Innovation Challenge 2026.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className="text-sm font-semibold text-white">Product</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/analyze" className="hover:text-white transition-colors">
                    Analyze
                  </Link>
                </li>
                <li>
                  <Link href="/data" className="hover:text-white transition-colors">
                    Data & Stats
                  </Link>
                </li>
                <li>
                  <Link href="/chatbot" className="hover:text-white transition-colors">
                    Chatbot
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Resources</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href="https://hpdonline.hpd.nyc.gov"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    HPD Online
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.nyc.gov/tenant-rights"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    NYC Tenant Rights
                  </a>
                </li>
                <li>
                  <a
                    href="https://legalaidnyc.org"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Legal Aid Society
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Disclaimer</h4>
            <p className="mt-3 text-sm leading-relaxed">
              TenantLens is an educational tool and does not provide legal advice.
              For urgent housing or legal issues, contact the{' '}
              <a
                href="https://legalaidnyc.org"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:underline"
              >
                Legal Aid Society
              </a>{' '}
              or call 311.
            </p>
          </div>
        </div>

        <div className="border-t border-zinc-800 mt-8 pt-6 text-center text-xs text-zinc-500">
          © {new Date().getFullYear()} TenantLens. Not legal advice.
          Educational tool only.
        </div>
      </div>
    </footer>
  )
}
