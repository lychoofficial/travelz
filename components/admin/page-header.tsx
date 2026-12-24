import { DataBadge } from '@/components/site/data-badge'

export function PageHeader({
  title,
  description,
  actions,
  source = 'demo',
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  source?: 'live' | 'demo'
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:mb-7 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-[clamp(1.9rem,3.2vw,2.5rem)] leading-none tracking-[-0.02em] text-deep">
            {title}
          </h1>
          <DataBadge source={source} />
        </div>
        {description && (
          <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
