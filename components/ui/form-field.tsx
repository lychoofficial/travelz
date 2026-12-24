import { cn } from '@/lib/utils'

export const inputClass =
  'h-11 w-full min-w-0 rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-none transition-colors placeholder:text-mist/90 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15 disabled:cursor-not-allowed disabled:opacity-60'

export const selectClass = cn(inputClass, 'select-chevron cursor-pointer appearance-none pr-10')

export const textareaClass =
  'w-full min-w-0 rounded-xl border border-input bg-card px-3.5 py-3 text-sm leading-relaxed text-foreground shadow-none transition-colors placeholder:text-mist/90 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15 disabled:cursor-not-allowed disabled:opacity-60'

export function FormField({
  id,
  label,
  error,
  hint,
  optional,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  optional?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-[13px] font-medium text-charcoal">
        <span>{label}</span>
        {optional && <span className="text-[11px] font-normal text-muted-foreground">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}
