import { cn } from '@/lib/utils'

export interface ProgressProps {
  value: number
  max?: number
  className?: string
  barClassName?: string
}

export default function Progress({
  value,
  max = 100,
  className,
  barClassName,
}: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div
      className={cn(
        'w-full h-2 bg-surface-100 rounded-full overflow-hidden',
        className
      )}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn(
          'h-2 bg-gradient-brand rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(124,58,237,0.4)]',
          barClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
