import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

import { Reveal } from '@/components/site/reveal'
import { formatINR } from '@/lib/format'
import type { Destination } from '@/lib/types'
import { cn } from '@/lib/utils'

const layout = [
  'col-span-2 h-[300px] sm:h-[380px] lg:row-span-2 lg:h-auto',
  'col-span-1 h-[240px] lg:h-auto',
  'col-span-1 h-[240px] lg:h-auto',
  'col-span-2 h-[220px] lg:h-auto',
  'col-span-1 h-[220px] lg:h-auto',
  'col-span-1 h-[220px] lg:h-auto',
  'col-span-1 h-[220px] lg:h-auto',
  'col-span-1 h-[220px] lg:h-auto',
]

export function DestinationsShowcase({ destinations }: { destinations: Destination[] }) {
  const featured = destinations.slice(0, 8)

  return (
    <section className="shell py-24 lg:py-32" aria-labelledby="destinations-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <Reveal>
          <p className="eyebrow text-forest">
            <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
            Where to next
          </p>
          <h2
            id="destinations-heading"
            className="display mt-5 max-w-[18ch] text-[clamp(2.2rem,4.6vw,3.75rem)] text-deep"
          >
            Places our travellers keep <span className="italic text-forest">returning</span> to.
          </h2>
        </Reveal>

        <Reveal delay={120}>
          <Link
            href="/destinations"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-forest transition-colors hover:text-deep"
          >
            View all destinations
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-sage transition-colors group-hover:bg-forest group-hover:text-cream">
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </Reveal>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-3.5 lg:auto-rows-[215px] lg:grid-cols-4 lg:gap-4">
        {featured.map((destination, index) => (
          <Reveal key={destination.slug} delay={index * 60} className={cn('min-w-0', layout[index])}>
            <Link
              href={`/destinations/${destination.slug}`}
              className="group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-[26px] bg-deep p-5 text-cream"
            >
              <Image
                src={destination.image}
                alt={`${destination.name} — ${destination.tagline}`}
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
              />
              <div aria-hidden="true" className="absolute inset-0 photo-scrim" />
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: 'linear-gradient(180deg, rgba(16,46,41,0) 30%, rgba(16,46,41,0.85) 100%)' }}
              />

              <span className="absolute top-4 right-4 rounded-full bg-cream/15 px-3 py-1 text-[11px] font-semibold text-cream backdrop-blur-md">
                from {formatINR(destination.startingPrice)}
              </span>

              <div className="relative">
                <p className="text-[10.5px] font-semibold tracking-[0.2em] text-lime uppercase">
                  {destination.category === 'domestic' ? 'India' : 'International'} · {destination.region}
                </p>
                <div className="mt-1.5 flex items-end justify-between gap-4">
                  <h3 className="font-serif text-[clamp(1.6rem,2.3vw,2.15rem)] leading-none tracking-tight">
                    {destination.name}
                  </h3>
                  <span className="mb-0.5 inline-flex size-8 shrink-0 translate-y-1 items-center justify-center rounded-full bg-lime text-deep opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 max-w-[34ch] text-[12.5px] leading-relaxed text-cream/75">
                  {destination.tagline}
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
