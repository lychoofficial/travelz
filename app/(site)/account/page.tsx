import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, MessageSquareText, Users, Wallet } from 'lucide-react'

import { StatusBadge } from '@/components/ui/status-badge'
import { getAccount } from '@/lib/api/account'
import { formatDate, formatINR } from '@/lib/format'
import { whatsappLink } from '@/lib/site'

const INACTIVE_BOOKING_STATUSES = ['cancelled', 'refunded', 'rejected']

export default async function AccountOverviewPage() {
  const { profile, bookings, enquiries } = await getAccount()

  const firstName = profile.name.split(' ')[0]
  const today = new Date()
  const upcoming = [...bookings]
    .filter((booking) => !INACTIVE_BOOKING_STATUSES.includes(booking.status) && new Date(booking.travelDate) >= today)
    .sort((a, b) => new Date(a.travelDate).getTime() - new Date(b.travelDate).getTime())
  const nextTrip = upcoming[0]

  const openEnquiries = enquiries.filter((enquiry) => !['converted', 'closed'].includes(enquiry.status))
  const amountDue = bookings
    .filter((booking) => !INACTIVE_BOOKING_STATUSES.includes(booking.status))
    .reduce((total, booking) => total + Math.max(booking.totalAmount - booking.paidAmount, 0), 0)
  const totalBooked = bookings
    .filter((booking) => !['cancelled', 'rejected'].includes(booking.status))
    .reduce((total, booking) => total + booking.totalAmount, 0)

  const stats = [
    { label: 'Upcoming trips', value: String(upcoming.length), icon: CalendarDays },
    { label: 'Open enquiries', value: String(openEnquiries.length), icon: MessageSquareText },
    { label: 'Balance due', value: formatINR(amountDue), icon: Wallet },
    { label: 'Total booked', value: formatINR(totalBooked), icon: Users },
  ]

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow text-forest">
          <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
          Overview
        </p>
        <h1 className="display mt-3 text-[clamp(2.2rem,4.2vw,3rem)] text-deep">Welcome back, {firstName}.</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
          Here is where your journeys stand today — and what needs your attention next.
        </p>
      </header>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-[22px] border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {stat.label}
              </p>
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-sage text-forest">
                <stat.icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-serif text-[1.9rem] leading-none tracking-tight text-deep">{stat.value}</p>
          </div>
        ))}
      </div>

      {nextTrip ? (
        <section aria-labelledby="next-trip-heading">
          <h2 id="next-trip-heading" className="font-serif text-[1.5rem] tracking-tight text-deep">
            Your next journey
          </h2>
          <div className="mt-4 overflow-hidden rounded-[28px] border border-border bg-card">
            <div className="grid md:grid-cols-[0.95fr_1.05fr]">
              <div className="relative min-h-[220px] bg-sage">
                <Image
                  src={nextTrip.image}
                  alt={nextTrip.packageName}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4">
                  <StatusBadge status={nextTrip.status} className="bg-cream/95 backdrop-blur-md" />
                </span>
              </div>

              <div className="flex flex-col p-6 lg:p-7">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-forest" aria-hidden="true" />
                    {nextTrip.destination}
                  </span>
                  <span aria-hidden="true" className="text-mist">
                    ·
                  </span>
                  <span>{nextTrip.id}</span>
                </p>
                <h3 className="mt-2 font-serif text-[1.8rem] leading-tight tracking-tight text-deep">
                  {nextTrip.packageName}
                </h3>

                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 text-[13px]">
                  <div>
                    <dt className="text-muted-foreground">Travel date</dt>
                    <dd className="mt-1 font-semibold text-deep">{formatDate(nextTrip.travelDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Travellers</dt>
                    <dd className="mt-1 font-semibold text-deep">
                      {nextTrip.travellers.length} {nextTrip.travellers.length === 1 ? 'person' : 'people'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Total</dt>
                    <dd className="mt-1 font-semibold text-deep">{formatINR(nextTrip.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Payment</dt>
                    <dd className="mt-1">
                      <StatusBadge status={nextTrip.paymentStatus} />
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link
                    href={`/account/bookings/${nextTrip.id}`}
                    className="group inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-deep"
                  >
                    View booking
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                  <a
                    href={whatsappLink(`Hi Travel OS, I have a question about booking ${nextTrip.id}.`)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex h-11 items-center rounded-full border border-forest/20 px-5 text-[13.5px] font-medium text-forest transition-colors hover:bg-sage"
                  >
                    Ask a designer
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-border bg-card p-8 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-sage text-forest">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-serif text-2xl text-deep">No upcoming trips yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            When you send an enquiry and confirm a booking, your itinerary, payments and traveller details will
            appear here.
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-deep"
          >
            Browse packages
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[26px] border border-border bg-card p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Recent enquiries</h2>
            <Link
              href="/account/enquiries"
              className="text-[12.5px] font-semibold text-forest underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>

          {enquiries.length > 0 ? (
            <ul className="mt-5 divide-y divide-border">
              {enquiries.slice(0, 3).map((enquiry) => (
                <li key={enquiry.id} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-deep">{enquiry.packageName}</p>
                    <p className="mt-1 text-[12.5px] text-muted-foreground">
                      {enquiry.destination} · {enquiry.travellers}{' '}
                      {enquiry.travellers === 1 ? 'traveller' : 'travellers'} · {formatDate(enquiry.travelDate)}
                    </p>
                  </div>
                  <StatusBadge status={enquiry.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              You have not sent an enquiry yet. Pick a journey and tell us what you have in mind.
            </p>
          )}
        </section>

        <section className="grain relative overflow-hidden rounded-[26px] bg-deep p-6 text-cream lg:p-7">
          <p className="eyebrow text-lime">Plan something new</p>
          <h2 className="mt-4 font-serif text-[1.7rem] leading-tight tracking-tight text-cream">
            Where would you like to go next?
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-cream/65">
            Browse curated packages or send a short note — a designer usually replies the same day.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/packages"
              className="inline-flex h-11 items-center justify-between rounded-full bg-lime px-5 text-[13.5px] font-semibold text-deep transition-colors hover:bg-lime/85"
            >
              Explore packages
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-between rounded-full border border-cream/25 px-5 text-[13.5px] font-medium text-cream transition-colors hover:bg-cream/10"
            >
              Talk to a designer
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
