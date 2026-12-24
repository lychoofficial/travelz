import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  Info,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react'

import { PackageGallery } from '@/components/packages/package-gallery'
import { DataBadge } from '@/components/site/data-badge'
import { EnquiryForm } from '@/components/site/enquiry-form'
import { PackageCard } from '@/components/site/package-card'
import { getPackage, getPackages } from '@/lib/api/travel-os'
import { durationLabel, formatINR } from '@/lib/format'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { data: pkg } = await getPackage(slug)
  if (!pkg) return { title: 'Package not found' }

  return {
    title: pkg.name,
    description: pkg.shortDescription,
    openGraph: {
      title: `${pkg.name} — ${durationLabel(pkg.durationDays, pkg.durationNights)}`,
      description: pkg.shortDescription,
      images: [{ url: pkg.image, alt: pkg.name }],
    },
  }
}

function Section({
  id,
  title,
  children,
}: {
  id?: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-border pt-9 first:border-t-0 first:pt-0">
      <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.05rem)] leading-tight tracking-tight text-deep">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default async function PackageDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [packageResult, packagesResult] = await Promise.all([getPackage(slug), getPackages()])
  const pkg = packageResult.data

  if (!pkg) notFound()

  const source = packageResult.source
  const related = packagesResult.data
    .filter((item) => item.slug !== pkg.slug && item.category === pkg.category)
    .slice(0, 3)

  return (
    <div className="pb-24 lg:pb-32">
      {/* Title block */}
      <div className="shell pt-28 lg:pt-36">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-forest">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link
            href={pkg.category === 'domestic' ? '/domestic-packages' : '/international-packages'}
            className="transition-colors hover:text-forest"
          >
            {pkg.category === 'domestic' ? 'Domestic packages' : 'International packages'}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="text-charcoal" aria-current="page">
            {pkg.name}
          </span>
        </nav>

        <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow text-forest">
                <MapPin className="size-4" aria-hidden="true" />
                {pkg.destination} · {pkg.region}
              </p>
              <DataBadge source={source} />
            </div>
            <h1 className="display mt-5 text-[clamp(2.5rem,5.6vw,4.5rem)] text-deep">{pkg.name}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13.5px] text-charcoal/80">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="size-4 text-forest" aria-hidden="true" />
                {durationLabel(pkg.durationDays, pkg.durationNights)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Star className="size-4 fill-forest text-forest" aria-hidden="true" />
                {pkg.rating.toFixed(1)}{' '}
                <span className="text-muted-foreground">({pkg.reviewCount} sample reviews)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="size-4 text-forest" aria-hidden="true" />
                {pkg.styleLabel}
              </span>
            </div>
          </div>

          <div className="shrink-0 lg:text-right">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Starting from
            </p>
            <p className="mt-1 font-serif text-[2.75rem] leading-none tracking-tight text-deep">
              {formatINR(pkg.price)}
            </p>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">per person · twin sharing</p>
          </div>
        </div>

        <div className="mt-10">
          <PackageGallery images={pkg.gallery} name={pkg.name} />
        </div>
      </div>

      {/* Body */}
      <div className="shell mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <article className="space-y-10">
          <Section title="The journey">
            <p className="mt-4 text-[15px] leading-[1.75] text-charcoal/85">{pkg.description}</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {pkg.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-charcoal/85">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-lime text-deep">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Day by day">
            <ol className="mt-7">
              {pkg.itinerary.map((day, index) => (
                <li key={day.day} className="grid grid-cols-[auto_1fr] gap-5 pb-8 last:pb-0">
                  <div className="flex flex-col items-center">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-forest font-serif text-[15px] text-cream">
                      {String(day.day).padStart(2, '0')}
                    </span>
                    {index < pkg.itinerary.length - 1 && (
                      <span aria-hidden="true" className="mt-2 w-px flex-1 bg-border" />
                    )}
                  </div>
                  <div className="pt-1">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Day {day.day}
                    </p>
                    <h3 className="mt-1 font-serif text-[1.35rem] leading-snug tracking-tight text-deep">
                      {day.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{day.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="What's included">
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="font-sans text-[12px] font-semibold tracking-[0.16em] text-forest uppercase">
                  Inclusions
                </h3>
                <ul className="mt-4 space-y-3">
                  {pkg.inclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-charcoal/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-sans text-[12px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Exclusions
                </h3>
                <ul className="mt-4 space-y-3">
                  {pkg.exclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
                      <X className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          <Section title="Stay & transport">
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] bg-sage/60 p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-card text-forest">
                  <BedDouble className="size-[18px]" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-sans text-[14px] font-semibold text-deep">Accommodation</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{pkg.accommodation}</p>
              </div>
              <div className="rounded-[22px] bg-sage/60 p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-card text-forest">
                  <Car className="size-[18px]" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-sans text-[14px] font-semibold text-deep">Transport</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{pkg.transport}</p>
              </div>
            </div>
          </Section>

          <Section title="Important information">
            <ul className="mt-5 space-y-3">
              {pkg.importantInfo.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-charcoal/85">
                  <Info className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Cancellation policy">
            <ul className="mt-5 space-y-3">
              {pkg.cancellationPolicy.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-charcoal/85">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[12.5px] text-muted-foreground">
              This summary is indicative. The full{' '}
              <Link href="/cancellation-policy" className="font-medium text-forest underline underline-offset-4">
                cancellation policy
              </Link>{' '}
              always governs your booking.
            </p>
          </Section>

          {/* Mobile enquiry form */}
          <section id="enquiry" className="scroll-mt-24 rounded-[28px] border border-border bg-card p-5 lg:hidden">
            <h2 className="font-serif text-2xl text-deep">Enquire about this journey</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              No payment now. A designer confirms live availability, pricing and every inclusion before you commit.
            </p>
            <EnquiryForm
              packageName={pkg.name}
              packageSlug={pkg.slug}
              embedded
              idPrefix="enq-mobile"
              className="mt-6"
            />
          </section>
        </article>

        {/* Sticky enquiry card */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[28px] border border-border bg-card p-6 shadow-[0_24px_70px_-45px_rgba(16,46,41,0.5)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  From
                </p>
                <p className="mt-1 font-serif text-[2rem] leading-none text-deep">
                  {formatINR(pkg.price)}
                </p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">per person · twin sharing</p>
              </div>
              <span className="rounded-full bg-sage px-3 py-1.5 text-[11.5px] font-semibold text-forest">
                {pkg.durationDays}D / {pkg.durationNights}N
              </span>
            </div>

            <div className="my-5 h-px bg-border" />

            <h2 className="font-serif text-[1.55rem] leading-tight text-deep">Enquire about this journey</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              Share a few details and a designer will reply with live availability and pricing.
            </p>

            <EnquiryForm
              packageName={pkg.name}
              packageSlug={pkg.slug}
              embedded
              idPrefix="enq-sidebar"
              className="mt-5"
            />
          </div>
        </aside>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="shell mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-forest">
                <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
                More like this
              </p>
              <h2 className="display mt-4 text-[clamp(1.9rem,3.6vw,2.75rem)] text-deep">
                You might also <span className="italic text-forest">love</span>
              </h2>
            </div>
            <Link
              href={pkg.category === 'domestic' ? '/domestic-packages' : '/international-packages'}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-forest"
            >
              View all {pkg.category === 'domestic' ? 'domestic' : 'international'} packages
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PackageCard key={item.slug} pkg={item} className="h-full" />
            ))}
          </div>
        </section>
      )}

      {/* Mobile bottom enquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-cream/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3 pr-[4.5rem]">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">From</p>
            <p className="truncate font-serif text-xl leading-tight text-deep">
              {formatINR(pkg.price)}
              <span className="ml-1 font-sans text-[11px] font-normal text-muted-foreground">/ person</span>
            </p>
          </div>
          <a
            href="#enquiry"
            className="inline-flex h-11 shrink-0 items-center rounded-full bg-forest px-5 text-[13px] font-semibold text-cream"
          >
            Enquire now
          </a>
        </div>
      </div>
    </div>
  )
}
