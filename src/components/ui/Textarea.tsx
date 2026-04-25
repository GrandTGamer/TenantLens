import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, rows = 6, ...rest },
  ref
) {
  const textareaId = id ?? rest.name
  const characterCount =
    typeof rest.value === 'string' ? rest.value.length : undefined
  return (
    <div className="input-group w-full">
      {label && (
        <label htmlFor={textareaId} className="label">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(
          'textarea',
          error &&
            'border-danger/40 focus:ring-danger/50 focus:border-transparent',
          className
        )}
        {...rest}
      />
      <div className="mt-1 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {hint && !error && (
            <p className="text-xs text-zinc-500">{hint}</p>
          )}
          {error && <p className="text-xs text-danger-dark">{error}</p>}
        </div>
        {characterCount !== undefined && (
          <p
            className="text-xs text-zinc-400 tabular-nums shrink-0"
            aria-label="Character count"
          >
            {characterCount} chars
          </p>
        )}
      </div>
    </div>
  )
})

export default Textarea
