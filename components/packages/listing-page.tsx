import Link from 'next/link'

import { PackageExplorer, type ExplorerFilters } from '@/components/packages/package-explorer'
import { DataBadge } from '@/components/site/data-badge'
import { getDestinations, getPackages } from '@/lib/api/travel-os'
import { cn } from '@/lib/utils'

type SearchParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const styleLinks = [
  { label: 'Family holidays', value: 'family' },
  { label: 'Honeymoon', value: 'honeymoon' },
  { label: 'Beach escapes', value: 'beach' },
  { label: 'Mountain retreats', value: 'mountain' },
  { label: 'Heritage & culture', value: 'heritage' },
  { label: 'Group tours', value: 'group' },
]

export async function PackagesListing({
  lockedCategory,
  searchParams,
  eyebrow,
  title,
  description,
}: {
  lockedCategory?: 'domestic' | 'international'
  searchParams: SearchParams
  eyebrow: string
  title: React.ReactNode
  description: string
}) {
  const [packagesResult, destinationsResult] = await Promise.all([getPackages(), getDestinations()])

  const allPackages = packagesResult.data
  const allDestinations = destinationsResult.data
  const source = packagesResult.source

  const packages = lockedCategory
    ? allPackages.filter((pkg) => pkg.category === lockedCategory)
    : allPackages
  const destinations = lockedCategory
    ? allDestinations.filter((destination) => destination.category === lockedCategory)
    : allDestinations

  const requestedCategory = first(searchParams.category)
  const initialCategory: ExplorerFilters['category'] =
    lockedCategory ?? (requestedCategory === 'domestic' || requestedCategory === 'international' ? requestedCategory : 'all')

  const initialFilters: Partial<ExplorerFilters> = {
    category: initialCategory,
    destination: first(searchParams.destination) ?? '',
    style: first(searchParams.style) ?? '',
    query: first(searchParams.q) ?? '',
  }

  const searchContext = {
    from: first(searchParams.from),
    date: first(searchParams.date),
    travellers: first(searchParams.travellers),
  }

  return (
    <>
      <section className="grain relative overflow-hidden bg-deep pt-36 pb-14 text-cream lg:pt-44 lg:pb-16">
        <div className="shell relative z-10">
          <p className="eyebrow text-lime">
            <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
            {eyebrow}
          </p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="display max-w-[16ch] text-[clamp(2.6rem,5.8vw,4.5rem)] text-cream">{title}</h1>
            <div className="max-w-md lg:pb-1">
              <p className="text-[14.5px] leading-relaxed text-cream/70">{description}</p>
              <DataBadge source={source} className="mt-4" />
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-10 lg:py-14">
        {!lockedCategory && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Popular
            </span>
            {styleLinks.map((style) => {
              const active = initialFilters.style === style.value
              return (
                <Link
                  key={style.value}
                  href={`/packages?style=${style.value}`}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors',
                    active
                      ? 'border-forest bg-forest text-cream'
                      : 'border-border bg-card text-charcoal/75 hover:border-forest/40 hover:text-forest',
                  )}
                >
                  {style.label}
                </Link>
              )
            })}
          </div>
        )}

        <PackageExplorer
          key={`${initialFilters.category}-${initialFilters.destination}-${initialFilters.style}-${initialFilters.query}`}
          packages={packages}
          destinations={destinations.map(({ slug, name }) => ({ slug, name }))}
          initialFilters={initialFilters}
          lockCategory={Boolean(lockedCategory)}
          searchContext={searchContext}
        />
      </section>
    </>
  )
}
