# TenantLens

> AI-powered housing safety platform for CUNY students.
> Built for the BMCC AI Innovation Challenge 2026 — AI Software Track.

## Problem

CUNY students often rely on unverified platforms (Facebook groups, Craigslist)
to find housing, exposing them to scams, unsafe conditions, and hidden fees.

## Solution

TenantLens uses AI to evaluate rental listings BEFORE students apply,
pay, or sign anything — giving them safety scores, red flags, and next steps.

## Features

- **TenantLens Rating** — 0–100 safety score for any listing you paste
- **Scam detector** — rule-based red-flag engine + LLM explanation layer
- **NYC Housing Safety Checker** — borough-level complaint data and violation breakdowns
- **Tenant Rights Chatbot** — plain-English answers about NYC housing law
- **Student profile** — personalized affordability + commute analysis
- **Data visualization** — charts of NYC housing complaints and safety trends
- **Saved results** — review past analyses and conversations

## Tech stack

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS
- NextAuth v5 with Google OAuth
- OpenAI GPT-4o Mini (with a graceful mock fallback when no key is set)
- Recharts for data visualization
- Radix UI primitives (Dialog, Tabs)
- LocalStorage for profile + saved results

## Setup

1. Clone the repo.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in your keys.
4. Run `npm run dev`.
5. Visit http://localhost:3000.

## Environment variables

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXTAUTH_SECRET` | Random 32+ character secret |
| `NEXTAUTH_URL` | App URL (`http://localhost:3000` in dev) |
| `OPENAI_API_KEY` | OpenAI API key (optional; if set with `GEMINI_API_KEY`, OpenAI wins) |
| `GEMINI_API_KEY` | Google AI Studio (Gemini) key — [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Optional — default `gemini-1.5-flash` |

### Running without API keys

The app degrades gracefully:

- **No OpenAI key** → listing analyzer, safety checker, and chatbot use built-in
  heuristics and curated responses.
- **No Google OAuth** → NextAuth will fail to sign in. For demo purposes, set up
  a free Google OAuth app at [console.cloud.google.com](https://console.cloud.google.com)
  with `http://localhost:3000/api/auth/callback/google` as a redirect URI.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run start      # start production server
npm run lint       # run ESLint
npm run typecheck  # tsc --noEmit
```

## Deployment (Vercel)

1. Push to GitHub.
2. Import the repo in Vercel.
3. Add the environment variables in the Vercel dashboard.
4. Deploy — no config changes required.

## AI usage

AI is used for: listing analysis, scam explanation, safety summaries, tenant
rights guidance, and the chatbot. The app works fully offline with mock
responses if no API key is provided.

## Project structure

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # landing page
│   ├── (auth)/login/       # sign-in
│   ├── (protected)/        # authenticated routes
│   └── api/                # /api/analyze, /api/safety, /api/chat, /api/auth
├── components/
│   ├── layout/             # Navbar, Sidebar, Footer
│   ├── ui/                 # Button, Card, Badge, Input, Textarea, Modal, etc.
│   └── …                   # feature components
├── lib/
│   ├── auth.ts             # NextAuth config
│   ├── ai.ts               # OpenAI calls w/ fallbacks
│   ├── scoring.ts          # TenantLens Rating engine
│   ├── mockData.ts         # listings + complaint data
│   ├── storage.ts          # localStorage helpers
│   └── utils.ts            # cn, formatDate, color helpers
└── types/index.ts          # shared TypeScript types
```

## Future features

- Verified landlord system with reputation scores
- Live integrations with StreetEasy, Zillow, and HPD Online
- Roommate matching
- Multilingual support (Spanish, Mandarin, Bengali)
- CUNY counselor integration for flagged listings
- Native mobile apps

---

*This is not legal advice. TenantLens is an educational tool.*
