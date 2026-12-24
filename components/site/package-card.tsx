import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MapPin } from 'lucide-react'

import { durationLabel, formatINR } from '@/lib/format'
import type { TravelPackage } from '@/lib/types'
import { cn } from '@/lib/utils'

export function PackageCard({
  pkg,
  className,
  priority = false,
}: {
  pkg: TravelPackage
  className?: string
  priority?: boolean
}) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col rounded-[26px] bg-card p-2.5 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-32px_rgba(16,46,41,0.35)]',
        className,
      )}
    >
      <Link
        href={`/packages/${pkg.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/3] overflow-hidden rounded-[19px] bg-sage"
      >
        <Image
          src={pkg.image}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-deep/70 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.14em] text-cream uppercase backdrop-blur-md">
          {pkg.category === 'domestic' ? 'India' : 'International'}
        </span>
        <span className="absolute right-3 bottom-3 rounded-full bg-cream/92 px-3 py-1 text-[11px] font-semibold text-deep backdrop-blur-md">
          {pkg.styleLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-forest" aria-hidden="true" />
            {pkg.destination}
          </span>
          <span aria-hidden="true" className="text-mist">
            ·
          </span>
          <span>{durationLabel(pkg.durationDays, pkg.durationNights)}</span>
        </p>

        <h3 className="mt-2.5 text-[1.45rem] leading-[1.1] tracking-[-0.02em]">
          <Link href={`/packages/${pkg.slug}`} className="text-deep transition-colors hover:text-forest">
            {pkg.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {pkg.shortDescription}
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-border/80 pt-4">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              From
            </p>
            <p className="mt-0.5 font-serif text-[1.6rem] leading-none tracking-tight text-deep">
              {formatINR(pkg.price)}
              <span className="ml-1.5 font-sans text-[11.5px] font-medium text-muted-foreground">
                / person
              </span>
            </p>
          </div>
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-cream">
            <ArrowUpRight className="size-4.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  )
}
