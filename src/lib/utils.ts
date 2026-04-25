import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { RiskLevel } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function getRiskColor(risk: RiskLevel) {
  switch (risk) {
    case 'Low':
      return 'text-green-700 bg-green-50 border-green-200'
    case 'Medium':
      return 'text-yellow-700 bg-yellow-50 border-yellow-200'
    case 'High':
      return 'text-orange-700 bg-orange-50 border-orange-200'
    case 'Critical':
      return 'text-red-700 bg-red-50 border-red-200'
  }
}

export function getScoreColor(score: number) {
  if (score >= 75) return 'text-green-600'
  if (score >= 50) return 'text-yellow-600'
  if (score >= 25) return 'text-orange-600'
  return 'text-red-600'
}

export function getScoreStrokeColor(score: number) {
  if (score >= 75) return '#16a34a'
  if (score >= 50) return '#ca8a04'
  if (score >= 25) return '#ea580c'
  return '#dc2626'
}

export function generateId() {
  return Math.random().toString(36).slice(2, 11)
}

export function truncate(text: string, max: number) {
  if (text.length <= max) return text
  return text.slice(0, max).trimEnd() + '…'
}
