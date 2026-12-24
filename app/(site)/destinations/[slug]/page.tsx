import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, Check, Clock3, MapPin } from 'lucide-react'

import { DataBadge } from '@/components/site/data-badge'
import { EnquiryForm } from '@/components/site/enquiry-form'
import { PackageCard } from '@/components/site/package-card'
import { getDestination, getPackages } from '@/lib/api/travel-os'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { data: destination } = await getDestination(slug)
  if (!destination) return { title: 'Destination not found' }
  return {
    title: `${destination.name} travel packages`,
    description: destination.description,
    openGraph: { images: [{ url: destination.image, alt: destination.name }] },
  }
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [destinationResult, packagesResult] = await Promise.all([getDestination(slug), getPackages()])
  const destination = destinationResult.data

  if (!destination) notFound()

  const packages = packagesResult.data.filter((pkg) => pkg.destinationSlug === destination.slug)
  const source = destinationResult.source

  return (
    <div className="pb-24 lg:pb-32">
      <section className="relative isolate flex min-h-[68svh] items-end overflow-hidden bg-deep pt-32 text-cream">
        <Image
          src={destination.image}
          alt={`${destination.name} — ${destination.tagline}`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 photo-scrim-strong" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-deep to-transparent"
        />

        <div className="shell relative z-10 pb-12 lg:pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-cream/70">
            <Link href="/destinations" className="transition-colors hover:text-lime">
              Destinations
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-cream">{destination.name}</span>
          </nav>

          <p className="eyebrow mt-6 text-lime">
            <MapPin className="size-4" aria-hidden="true" />
            {destination.region} · {destination.category === 'domestic' ? 'India' : 'International'}
          </p>
          <h1 className="display mt-4 text-[clamp(3rem,7vw,5.5rem)] text-cream">{destination.name}</h1>
          <p className="mt-5 max-w-xl font-serif text-[1.35rem] leading-snug text-cream/85 italic">
            {destination.tagline}
          </p>
        </div>
      </section>

      <div className="shell mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <div className="space-y-10">
          <section>
            <div className="flex flex-wrap items-center gap-3">
              <DataBadge source={source} />
            </div>
            <p className="mt-5 text-[15.5px] leading-[1.8] text-charcoal/85">{destination.description}</p>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] bg-sage/60 p-5">
                <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-forest uppercase">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Best time to visit
                </dt>
                <dd className="mt-2 font-serif text-[1.35rem] text-deep">{destination.bestTime}</dd>
              </div>
              <div className="rounded-[22px] bg-sage/60 p-5">
                <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-forest uppercase">
                  <Clock3 className="size-4" aria-hidden="true" />
                  Ideal duration
                </dt>
                <dd className="mt-2 font-serif text-[1.35rem] text-deep">{destination.idealDuration}</dd>
              </div>
            </dl>
          </section>

          <section className="border-t border-border pt-9">
            <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.05rem)] tracking-tight text-deep">
              Don&apos;t miss
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {destination.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-charcoal/85">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-lime text-deep">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-border pt-9">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.05rem)] tracking-tight text-deep">
                {destination.name} packages
              </h2>
              <Link
                href={`/packages?destination=${destination.slug}`}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-forest"
              >
                Open in package search
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>

            {packages.length > 0 ? (
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {packages.map((pkg) => (
                  <PackageCard key={pkg.slug} pkg={pkg} className="h-full" />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[24px] border border-dashed border-border bg-card p-8 text-center">
                <p className="font-serif text-xl text-deep">No published packages for {destination.name} yet</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Our designers can still build a custom journey for this destination. Send an enquiry and we
                  will come back with a tailored plan.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[28px] border border-border bg-card p-6 shadow-[0_24px_70px_-45px_rgba(16,46,41,0.5)]">
            <h2 className="font-serif text-[1.55rem] leading-tight text-deep">
              Planning {destination.name}?
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              Tell us your dates and travel style. We will suggest the right route, stays and season.
            </p>
            <EnquiryForm embedded className="mt-5" />
          </div>
        </aside>
      </div>
    </div>
  )
}
