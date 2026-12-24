'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Compass, Search, SlidersHorizontal, X } from 'lucide-react'

import { PackageCard } from '@/components/site/package-card'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { inputClass, selectClass } from '@/components/ui/form-field'
import type { TravelPackage } from '@/lib/types'
import { cn } from '@/lib/utils'

type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'duration-asc' | 'rating'

const priceBands = [
  { value: 'any', label: 'Any budget' },
  { value: 'under-15000', label: 'Under ₹15,000' },
  { value: '15000-30000', label: '₹15,000 – ₹30,000' },
  { value: '30000-50000', label: '₹30,000 – ₹50,000' },
  { value: '50000-100000', label: '₹50,000 – ₹1,00,000' },
  { value: 'above-100000', label: 'Above ₹1,00,000' },
]

const durationBands = [
  { value: 'any', label: 'Any duration' },
  { value: 'short', label: 'Up to 3 days' },
  { value: 'medium', label: '4 – 5 days' },
  { value: 'long', label: '6 days or more' },
]

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'duration-asc', label: 'Duration: shortest first' },
  { value: 'rating', label: 'Highest rated' },
]

export type ExplorerFilters = {
  query: string
  category: 'all' | 'domestic' | 'international'
  destination: string
  price: string
  duration: string
  sort: SortKey
  style: string
}

function matchesPrice(price: number, band: string) {
  switch (band) {
    case 'under-15000':
      return price < 15000
    case '15000-30000':
      return price >= 15000 && price < 30000
    case '30000-50000':
      return price >= 30000 && price < 50000
    case '50000-100000':
      return price >= 50000 && price < 100000
    case 'above-100000':
      return price >= 100000
    default:
      return true
  }
}

function matchesDuration(days: number, band: string) {
  switch (band) {
    case 'short':
      return days <= 3
    case 'medium':
      return days >= 4 && days <= 5
    case 'long':
      return days >= 6
    default:
      return true
  }
}

function applyFilters(packages: TravelPackage[], filters: ExplorerFilters) {
  const query = filters.query.trim().toLowerCase()

  const filtered = packages.filter((pkg) => {
    if (filters.category !== 'all' && pkg.category !== filters.category) return false
    if (filters.destination && pkg.destinationSlug !== filters.destination) return false
    if (filters.style && !pkg.styles.includes(filters.style as never)) return false
    if (!matchesPrice(pkg.price, filters.price)) return false
    if (!matchesDuration(pkg.durationDays, filters.duration)) return false
    if (query) {
      const haystack = `${pkg.name} ${pkg.destination} ${pkg.styleLabel} ${pkg.shortDescription} ${pkg.styles.join(' ')}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })

  switch (filters.sort) {
    case 'price-asc':
      return [...filtered].sort((a, b) => a.price - b.price)
    case 'price-desc':
      return [...filtered].sort((a, b) => b.price - a.price)
    case 'duration-asc':
      return [...filtered].sort((a, b) => a.durationDays - b.durationDays)
    case 'rating':
      return [...filtered].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    default:
      return filtered
  }
}

const defaultFilters: ExplorerFilters = {
  query: '',
  category: 'all',
  destination: '',
  price: 'any',
  duration: 'any',
  sort: 'recommended',
  style: '',
}

export function PackageExplorer({
  packages,
  destinations,
  initialFilters,
  lockCategory = false,
  searchContext,
}: {
  packages: TravelPackage[]
  destinations: { slug: string; name: string }[]
  initialFilters?: Partial<ExplorerFilters>
  lockCategory?: boolean
  searchContext?: { from?: string; date?: string; travellers?: string }
}) {
  const [filters, setFilters] = useState<ExplorerFilters>({ ...defaultFilters, ...initialFilters })
  const [sheetOpen, setSheetOpen] = useState(false)

  const { data: results = [], isFetching } = useQuery({
    queryKey: ['package-search', filters, packages.length],
    queryFn: async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 140))
      return applyFilters(packages, filters)
    },
    placeholderData: keepPreviousData,
  })

  const update = <K extends keyof ExplorerFilters>(key: K, value: ExplorerFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }))

  const activeChips = useMemo(() => {
    const chips: { key: keyof ExplorerFilters; label: string }[] = []
    if (filters.query.trim()) chips.push({ key: 'query', label: `“${filters.query.trim()}”` })
    if (!lockCategory && filters.category !== 'all') {
      chips.push({ key: 'category', label: filters.category === 'domestic' ? 'India' : 'International' })
    }
    if (filters.style) chips.push({ key: 'style', label: `${filters.style.charAt(0).toUpperCase()}${filters.style.slice(1)} trips` })
    if (filters.destination) {
      const name = destinations.find((item) => item.slug === filters.destination)?.name ?? filters.destination
      chips.push({ key: 'destination', label: name })
    }
    if (filters.price !== 'any') {
      chips.push({ key: 'price', label: priceBands.find((band) => band.value === filters.price)?.label ?? '' })
    }
    if (filters.duration !== 'any') {
      chips.push({ key: 'duration', label: durationBands.find((band) => band.value === filters.duration)?.label ?? '' })
    }
    return chips
  }, [filters, destinations, lockCategory])

  const resetFilter = (key: keyof ExplorerFilters) => {
    if (key === 'query') update('query', '')
    else if (key === 'category') update('category', 'all')
    else update(key, defaultFilters[key] as never)
  }

  const resetAll = () =>
    setFilters({ ...defaultFilters, category: lockCategory ? (initialFilters?.category ?? 'all') : 'all' })

  const controls = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-none">
      {!lockCategory && (
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Region
          </span>
          <div className="inline-flex h-11 w-full rounded-xl bg-sage p-1" role="group" aria-label="Filter by region">
            {(['all', 'domestic', 'international'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filters.category === option}
                onClick={() => update('category', option)}
                className={cn(
                  'flex-1 rounded-lg px-3 text-[12.5px] font-semibold transition-colors',
                  filters.category === option ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:text-forest',
                )}
              >
                {option === 'all' ? 'All' : option === 'domestic' ? 'India' : 'International'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="filter-destination" className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Destination
        </label>
        <select
          id="filter-destination"
          value={filters.destination}
          onChange={(event) => update('destination', event.target.value)}
          className={selectClass}
        >
          <option value="">All destinations</option>
          {destinations.map((destination) => (
            <option key={destination.slug} value={destination.slug}>
              {destination.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-price" className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Budget
        </label>
        <select
          id="filter-price"
          value={filters.price}
          onChange={(event) => update('price', event.target.value)}
          className={selectClass}
        >
          {priceBands.map((band) => (
            <option key={band.value} value={band.value}>
              {band.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-duration" className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Duration
        </label>
        <select
          id="filter-duration"
          value={filters.duration}
          onChange={(event) => update('duration', event.target.value)}
          className={selectClass}
        >
          {durationBands.map((band) => (
            <option key={band.value} value={band.value}>
              {band.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <div>
      {/* Search + sort toolbar */}
      <div className="flex flex-col gap-3 rounded-[24px] border border-border bg-card p-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="package-search" className="sr-only">
            Search packages
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="package-search"
            type="search"
            value={filters.query}
            onChange={(event) => update('query', event.target.value)}
            placeholder="Search by destination, style or package name…"
            className={cn(inputClass, 'h-12 border-transparent bg-sage/50 pl-11 focus:border-forest focus:bg-card')}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
            {activeChips.length > 0 && (
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-lime text-[11px] font-bold text-deep">
                {activeChips.length}
              </span>
            )}
          </button>

          <div className="flex flex-1 items-center gap-2 sm:flex-none">
            <label htmlFor="filter-sort" className="sr-only">
              Sort packages
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(event) => update('sort', event.target.value as SortKey)}
              className={cn(selectClass, 'h-12 w-full border-transparent bg-sage/50 sm:w-[220px]')}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-9 lg:grid-cols-[248px_1fr] lg:gap-10">
        {/* Desktop filters */}
        <aside className="hidden lg:block" aria-label="Package filters">
          <div className="sticky top-28 space-y-5 rounded-[24px] border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="font-serif text-lg text-deep">Refine</p>
              <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            {controls}
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="text-[12.5px] font-semibold text-forest underline-offset-4 hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              {isFetching ? 'Updating results…' : (
                <>
                  Showing <span className="font-semibold text-deep">{results.length}</span> of {packages.length}{' '}
                  packages
                  {searchContext?.travellers ? ` · ${searchContext.travellers} travellers` : ''}
                  {searchContext?.from ? ` · from ${searchContext.from}` : ''}
                </>
              )}
            </p>
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => resetFilter(chip.key)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[12px] font-medium text-forest transition-colors hover:bg-sage/70"
                  >
                    {chip.label}
                    <X className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">Remove filter</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {results.length > 0 ? (
            <div
              className={cn(
                'mt-6 grid gap-5 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3',
                isFetching && 'opacity-60',
              )}
            >
              {results.map((pkg) => (
                <PackageCard key={pkg.slug} pkg={pkg} className="h-full" />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center justify-center rounded-[28px] border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-sage text-forest">
                <Compass className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-serif text-2xl text-deep">No packages match those filters</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Try widening your budget or duration, or clear the filters to see every journey we currently
                offer.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-6 inline-flex h-11 items-center rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-deep"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[86dvh] overflow-y-auto rounded-t-[28px] border-border bg-cream p-0"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <SheetTitle className="font-serif text-xl text-deep">Refine your search</SheetTitle>
          </div>
          <div className="space-y-5 px-5 py-5">{controls}</div>
          <div className="sticky bottom-0 flex gap-2.5 border-t border-border bg-cream px-5 py-4">
            <button
              type="button"
              onClick={() => {
                resetAll()
                setSheetOpen(false)
              }}
              className="h-12 flex-1 rounded-full border border-forest/20 bg-card text-sm font-medium text-forest"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="h-12 flex-[1.6] rounded-full bg-forest text-sm font-semibold text-cream"
            >
              Show {results.length} {results.length === 1 ? 'package' : 'packages'}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
