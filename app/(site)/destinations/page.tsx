import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, CalendarDays, Clock3, MapPin } from 'lucide-react'

import { DataBadge } from '@/components/site/data-badge'
import { Reveal } from '@/components/site/reveal'
import { getDestinations } from '@/lib/api/travel-os'
import { formatINR } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Destination } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Destinations',
  description:
    'Explore the destinations Travel OS curates — Kerala, Kashmir, Rajasthan, Goa and Ooty in India, plus the Maldives, Dubai, Bali and Singapore internationally.',
}

function DestinationRow({ destination, index }: { destination: Destination; index: number }) {
  return (
    <article className="grid items-center gap-8 border-t border-border pt-12 first:border-t-0 first:pt-0 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
      <Reveal className={cn('relative', index % 2 === 1 && 'lg:order-2')}>
        <Link
          href={`/destinations/${destination.slug}`}
          className="group relative block aspect-[16/11] overflow-hidden rounded-[30px] bg-sage"
          aria-label={`Explore ${destination.name}`}
        >
          <Image
            src={destination.image}
            alt={`${destination.name} — ${destination.tagline}`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />
          <span className="absolute top-4 left-4 rounded-full bg-deep/65 px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase backdrop-blur-md">
            {destination.category === 'domestic' ? 'India' : 'International'}
          </span>
        </Link>
      </Reveal>

      <Reveal delay={100} className={cn(index % 2 === 1 && 'lg:order-1')}>
        <p className="eyebrow text-forest">
          <MapPin className="size-4" aria-hidden="true" />
          {destination.region}
        </p>
        <h2 className="display mt-4 text-[clamp(2.2rem,4vw,3.2rem)] text-deep">{destination.name}</h2>
        <p className="mt-3 font-serif text-[1.25rem] leading-snug text-forest italic">{destination.tagline}</p>
        <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          {destination.description}
        </p>

        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[13px]">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-forest" aria-hidden="true" />
            <dt className="sr-only">Best time to visit</dt>
            <dd className="text-charcoal/80">{destination.bestTime}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-forest" aria-hidden="true" />
            <dt className="sr-only">Ideal duration</dt>
            <dd className="text-charcoal/80">{destination.idealDuration}</dd>
          </div>
        </dl>

        <ul className="mt-5 flex flex-wrap gap-2">
          {destination.highlights.map((highlight) => (
            <li
              key={highlight}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-charcoal/80"
            >
              {highlight}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href={`/destinations/${destination.slug}`}
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-deep"
          >
            Explore {destination.name}
            <ArrowUpRight
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
          <p className="text-[13px] text-muted-foreground">
            Packages from <span className="font-semibold text-forest">{formatINR(destination.startingPrice)}</span>
          </p>
        </div>
      </Reveal>
    </article>
  )
}

export default async function DestinationsPage() {
  const { data: destinations, source } = await getDestinations()
  const domestic = destinations.filter((destination) => destination.category === 'domestic')
  const international = destinations.filter((destination) => destination.category === 'international')

  return (
    <>
      <section className="grain relative overflow-hidden bg-deep pt-36 pb-16 text-cream lg:pt-44 lg:pb-20">
        <div className="shell relative z-10">
          <p className="eyebrow text-lime">
            <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
            Destinations
          </p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="display max-w-[15ch] text-[clamp(2.6rem,5.8vw,4.5rem)] text-cream">
              Places we know <span className="italic text-lime">personally</span>.
            </h1>
            <div className="max-w-md lg:pb-1">
              <p className="text-[14.5px] leading-relaxed text-cream/70">
                We do not list every destination on earth. We list the ones our designers can plan with
                confidence — where we know the stays, the drivers and the best month to go.
              </p>
              <DataBadge source={source} className="mt-4" />
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-16 lg:py-24" aria-labelledby="domestic-heading">
        <h2 id="domestic-heading" className="font-serif text-[1.9rem] tracking-tight text-deep">
          In India
        </h2>
        <div className="mt-10 space-y-14 lg:space-y-20">
          {domestic.map((destination, index) => (
            <DestinationRow key={destination.slug} destination={destination} index={index} />
          ))}
        </div>
      </section>

      <section className="bg-sage/45 py-16 lg:py-24" aria-labelledby="international-heading">
        <div className="shell">
          <h2 id="international-heading" className="font-serif text-[1.9rem] tracking-tight text-deep">
            Beyond India
          </h2>
          <div className="mt-10 space-y-14 lg:space-y-20">
            {international.map((destination, index) => (
              <DestinationRow key={destination.slug} destination={destination} index={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
