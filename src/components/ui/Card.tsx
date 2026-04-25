import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
}

export default function Card({
  title,
  description,
  children,
  className,
  ...rest
}: CardProps) {
  return (
    <div className={cn('card animate-fade-in', className)} {...rest}>
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="section-title">{title}</h3>}
          {description && <p className="section-sub">{description}</p>}
        </div>
      )}
      {children}
    </div>
  )
}
