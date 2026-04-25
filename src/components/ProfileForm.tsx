'use client'

import { useEffect, useState } from 'react'
import { Check, DollarSign, MapPin, Clock, Home } from 'lucide-react'
import type { CUNYCampus, StudentProfile } from '@/types'
import { getProfile, saveProfile } from '@/lib/storage'
import Button from './ui/Button'
import Input from './ui/Input'
import Skeleton from './ui/Skeleton'

const CAMPUSES: CUNYCampus[] = [
  'BMCC',
  'City College',
  'Brooklyn College',
  'Queens College',
  'Lehman College',
  'Baruch College',
  'Hunter College',
  'John Jay',
  'Medgar Evers',
  'York College',
  'Other',
]

const HOUSING_NEEDS = [
  'Laundry',
  'Pet-friendly',
  'Private room',
  'No broker fee',
  'Wheelchair accessible',
]

const DEFAULT_PROFILE: StudentProfile = {
  name: '',
  campus: 'BMCC',
  budget: 1500,
  maxCommuteMinutes: 45,
  housingNeeds: [],
  studentStatus: 'Full-time',
}

export default function ProfileForm() {
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE)
  const [saved, setSaved] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const existing = getProfile()
    if (existing) setProfile(existing)
    setLoaded(true)
  }, [])

  if (!loaded) {
    return (
      <div className="card">
        <Skeleton variant="text" className="w-40" />
        <Skeleton variant="card" className="mt-4 h-64" />
      </div>
    )
  }

  function toggleNeed(need: string) {
    setProfile((p) => ({
      ...p,
      housingNeeds: p.housingNeeds.includes(need)
        ? p.housingNeeds.filter((n) => n !== need)
        : [...p.housingNeeds, need],
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    saveProfile(profile)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-0 animate-fade-in">
      <section className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
              1
            </span>
            Basic Info
          </h3>
          <p className="mt-1 pl-8 text-xs text-zinc-500">
            Who you are and where you study.
          </p>
        </div>

        <Input
          label="Your name"
          value={profile.name}
          onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
          placeholder="e.g. Jordan Rivera"
          required
        />

        <div className="input-group">
          <label htmlFor="campus" className="label">
            CUNY campus
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <select
              id="campus"
              value={profile.campus}
              onChange={(e) =>
                setProfile((p) => ({ ...p, campus: e.target.value as CUNYCampus }))
              }
              className="select pl-10"
            >
              {CAMPUSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <p className="label">Student status</p>
          <div className="flex gap-2">
            {(['Full-time', 'Part-time'] as const).map((status) => {
              const active = profile.studentStatus === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, studentStatus: status }))
                  }
                  className={`flex-1 rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-card'
                      : 'border-surface-200 bg-white text-zinc-700 hover:bg-surface-50'
                  }`}
                >
                  {status}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <div className="divider" />

      <section className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
              2
            </span>
            Budget & Commute
          </h3>
          <p className="mt-1 pl-8 text-xs text-zinc-500">
            Helps us flag overpriced or far-away listings.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="budget"
              className="flex items-center gap-1.5 text-sm font-medium text-zinc-700"
            >
              <DollarSign className="h-4 w-4 text-zinc-400" />
              Monthly budget
            </label>
            <span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700 tabular-nums">
              Up to ${profile.budget.toLocaleString()}/mo
            </span>
          </div>
          <input
            id="budget"
            type="range"
            min={500}
            max={5000}
            step={50}
            value={profile.budget}
            onChange={(e) =>
              setProfile((p) => ({ ...p, budget: Number(e.target.value) }))
            }
            className="mt-3 w-full accent-brand-600"
          />
          <div className="flex justify-between text-xs text-zinc-400 tabular-nums">
            <span>$500</span>
            <span>$5,000</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="commute"
              className="flex items-center gap-1.5 text-sm font-medium text-zinc-700"
            >
              <Clock className="h-4 w-4 text-zinc-400" />
              Max commute
            </label>
            <span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700 tabular-nums">
              {profile.maxCommuteMinutes} min
            </span>
          </div>
          <input
            id="commute"
            type="range"
            min={15}
            max={90}
            step={5}
            value={profile.maxCommuteMinutes}
            onChange={(e) =>
              setProfile((p) => ({
                ...p,
                maxCommuteMinutes: Number(e.target.value),
              }))
            }
            className="mt-3 w-full accent-brand-600"
          />
          <div className="flex justify-between text-xs text-zinc-400 tabular-nums">
            <span>15 min</span>
            <span>90 min</span>
          </div>
        </div>
      </section>

      <div className="divider" />

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
              3
            </span>
            Housing Preferences
          </h3>
          <p className="mt-1 pl-8 text-xs text-zinc-500">
            Select any that apply — we'll flag listings missing these features.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {HOUSING_NEEDS.map((need) => {
            const selected = profile.housingNeeds.includes(need)
            return (
              <button
                key={need}
                type="button"
                onClick={() => toggleNeed(need)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                  selected
                    ? 'border-brand-500 bg-brand-600 text-white shadow-brand'
                    : 'border-surface-200 bg-white text-zinc-700 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {selected ? <Check className="h-4 w-4" /> : <Home className="h-4 w-4 text-zinc-400" />}
                {need}
              </button>
            )
          })}
        </div>
      </section>

      <div className="divider" />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-zinc-500">
          Profile is saved locally in your browser only.
        </p>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-safe-dark animate-fade-in">
              <Check className="h-4 w-4" /> Profile saved!
            </span>
          )}
          <Button type="submit" size="lg">
            Save profile
          </Button>
        </div>
      </div>
    </form>
  )
}
