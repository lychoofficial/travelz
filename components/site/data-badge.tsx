import { cn } from '@/lib/utils'

export function DataBadge({
  source,
  className,
  label,
}: {
  source: 'demo' | 'live'
  className?: string
  label?: string
}) {
  const isDemo = source === 'demo'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide',
        isDemo
          ? 'border-[#c9a227]/30 bg-[#fbf5df] text-[#7a5d0a]'
          : 'border-forest/20 bg-sage text-forest',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', isDemo ? 'bg-[#b98b0d]' : 'bg-forest')}
      />
      {label ?? (isDemo ? 'Demo data' : 'Live data')}
    </span>
  )
}
