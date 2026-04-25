import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface BadgeProps {
  variant?: Variant
  children: ReactNode
  className?: string
}

const VARIANT_CLASSES: Record<Variant, string> = {
  success: 'badge-success',
  warning: 'badge-warn',
  danger: 'badge-danger',
  info: 'badge-info',
  neutral: 'badge-neutral',
}

export default function Badge({
  variant = 'neutral',
  children,
  className,
}: BadgeProps) {
  return (
    <span className={cn(VARIANT_CLASSES[variant], className)}>
      <span
        className="w-1.5 h-1.5 rounded-full bg-current opacity-70"
        aria-hidden="true"
      />
      {children}
    </span>
  )
}
