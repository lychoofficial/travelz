import { statusMeta, type StatusTone } from '@/lib/status'
import { cn } from '@/lib/utils'

const toneClass: Record<StatusTone, string> = {
  success: 'border-forest/15 bg-sage text-forest',
  info: 'border-[#b7cbd8]/40 bg-[#eaf2f7] text-[#255468]',
  warning: 'border-[#e2cf9c]/60 bg-[#fbf5df] text-[#7a5d0a]',
  danger: 'border-[#e3b7af]/50 bg-[#fbeeec] text-[#9b3527]',
  muted: 'border-border bg-muted text-muted-foreground',
  neutral: 'border-border bg-background text-charcoal/75',
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status?: string
  label?: string
  className?: string
}) {
  const meta = status ? statusMeta(status) : { label: label ?? '', tone: 'neutral' as StatusTone }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap',
        toneClass[meta.tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-70" />
      {label ?? meta.label}
    </span>
  )
}
