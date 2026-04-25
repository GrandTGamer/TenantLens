import type { SavedResult, StudentProfile } from '@/types'
import { getSavedListingSummary } from '@/lib/savedListingSummary'

const KEYS = {
  profile: 'tenantlens_profile',
  saved: 'tenantlens_saved',
}

function uniqueSavedResults(results: SavedResult[]) {
  const seen = new Set<string>()
  return results.filter((result) => {
    if (seen.has(result.id)) return false
    seen.add(result.id)
    return true
  })
}

export function getProfile(): StudentProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(KEYS.profile)
    return raw ? (JSON.parse(raw) as StudentProfile) : null
  } catch {
    return null
  }
}

export function saveProfile(profile: StudentProfile) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEYS.profile, JSON.stringify(profile))
}

export function clearProfile() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(KEYS.profile)
}

export function getSavedResults(): SavedResult[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEYS.saved)
    if (!raw) return []

    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed)
      ? uniqueSavedResults(parsed as SavedResult[])
      : []
  } catch {
    return []
  }
}

export function addSavedResult(result: SavedResult) {
  if (typeof window === 'undefined') return
  const existing = getSavedResults()
  const normalized =
    result.type === 'listing'
      ? { ...result, listing: getSavedListingSummary(result) ?? result.listing }
      : result
  const updated = [
    normalized,
    ...existing.filter((saved) => saved.id !== normalized.id),
  ].slice(0, 50)
  localStorage.setItem(KEYS.saved, JSON.stringify(updated))
}

export function removeSavedResult(id: string) {
  if (typeof window === 'undefined') return
  const existing = getSavedResults()
  localStorage.setItem(KEYS.saved, JSON.stringify(existing.filter((r) => r.id !== id)))
}

export function clearSavedResults() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(KEYS.saved)
}
