import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { PackageCard } from '@/components/site/package-card'
import { DataBadge } from '@/components/site/data-badge'
import { Reveal } from '@/components/site/reveal'
import type { TravelPackage } from '@/lib/types'

const FEATURED_ORDER = [
  'kerala-backwater-escape',
  'kashmir-paradise',
  'dubai-discovery',
  'bali-tropical-escape',
  'ooty-hill-retreat',
  'singapore-explorer',
]

export function PackageShowcase({
  packages,
  source,
}: {
  packages: TravelPackage[]
  source: 'demo' | 'live'
}) {
  const ordered = FEATURED_ORDER.map((slug) => packages.find((pkg) => pkg.slug === slug)).filter(
    (pkg): pkg is TravelPackage => Boolean(pkg),
  )
  const fallback = packages.filter((pkg) => !FEATURED_ORDER.includes(pkg.slug))
  const featured = [...ordered, ...fallback].slice(0, 6)

  return (
    <section className="bg-sage/45 py-24 lg:py-32" aria-labelledby="packages-heading">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow text-forest">
                <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
                Popular packages
              </p>
              <DataBadge source={source} />
            </div>
            <h2
              id="packages-heading"
              className="display mt-5 max-w-[20ch] text-[clamp(2.2rem,4.6vw,3.75rem)] text-deep"
            >
              Journeys our travellers <span className="italic text-forest">love</span> right now.
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Every package is priced per person on twin sharing, with stays, transfers and experiences
              mapped out day by day. Prices below are sample figures until live rates are published.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((pkg, index) => (
            <Reveal key={pkg.slug} delay={(index % 3) * 90} className="h-full">
              <PackageCard pkg={pkg} className="h-full" />
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/packages"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-deep px-6 text-sm font-semibold text-cream transition-colors hover:bg-forest"
          >
            Browse all packages
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}
