import { AlertTriangle, CheckCircle2 } from 'lucide-react'

export interface RedFlagListProps {
  items: string[]
  title?: string
  emptyLabel?: string
}

export default function RedFlagList({
  items,
  title = 'Red Flags',
  emptyLabel = 'No red flags detected.',
}: RedFlagListProps) {
  if (items.length === 0) {
    return (
      <div className="alert-success">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{emptyLabel}</span>
      </div>
    )
  }

  return (
    <div>
      <h4 className="text-sm font-semibold text-zinc-900">{title}</h4>
      <ul className="mt-2 space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-light px-3 py-2 text-sm text-danger-dark"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
