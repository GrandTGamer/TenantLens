import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { Providers } from '@/components/Providers'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'TenantLens | Housing Safety for Students',
  description:
    'AI-powered housing safety platform for CUNY students. Evaluate rental listings, detect scams, and learn your tenant rights before you sign.',
  keywords: ['CUNY', 'housing', 'NYC', 'student housing', 'rental scam', 'tenant rights'],
  authors: [{ name: 'BMCC AI Innovation Challenge 2026' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#7c3aed',
}

const themeInitScript = `(function(){try{var t=localStorage.getItem('tenantlens-theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-surface-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <Script id="tenantlens-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <Providers>{children}</Providers>
        {/* Toaster placeholder — mount real toast provider here if added later */}
        <div id="toaster-root" />
      </body>
    </html>
  )
}
