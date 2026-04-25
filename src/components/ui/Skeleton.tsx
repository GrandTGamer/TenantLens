import { cn } from '@/lib/utils'

type Variant = 'text' | 'card' | 'circle'

export interface SkeletonProps {
  variant?: Variant
  className?: string
  count?: number
}

const VARIANT_CLASSES: Record<Variant, string> = {
  text: 'h-4 rounded',
  card: 'h-32 rounded-2xl',
  circle: 'w-12 h-12 rounded-full',
}

export default function Skeleton({
  variant = 'text',
  className,
  count = 1,
}: SkeletonProps) {
  const items = Array.from({ length: count })
  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={cn(
            'bg-surface-200 animate-pulse',
            VARIANT_CLASSES[variant],
            count > 1 && i !== 0 && 'mt-2',
            className
          )}
        />
      ))}
    </>
  )
}
