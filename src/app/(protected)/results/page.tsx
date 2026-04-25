import Link from 'next/link'
import { ArrowRight, FileSearch, Bookmark } from 'lucide-react'

export default function ResultsPage() {
  return (
    <div className="animate-fade-in mx-auto max-w-2xl text-center">
      <div className="card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <FileSearch className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-zinc-900">
          Results live with their tools
        </h1>
        <p className="mt-2 text-sm text-zinc-500 leading-relaxed max-w-md mx-auto">
          Analyzer results appear on the Analyze page. Safety results appear on
          the Safety page. Everything you save is viewable on the Saved page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/analyze" className="btn-md btn-primary">
            Go to analyzer <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/saved" className="btn-md btn-secondary">
            <Bookmark className="h-4 w-4" /> View saved results
          </Link>
        </div>
      </div>
    </div>
  )
}
