import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Users,
  Wallet,
} from 'lucide-react'

import { StatusBadge } from '@/components/ui/status-badge'
import { getAccount } from '@/lib/api/account'
import { formatDate, formatDateTime, formatINR, titleCase } from '@/lib/format'
import { whatsappLink } from '@/lib/site'
import { statusMeta } from '@/lib/status'

type PageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Booking ${id}` }
}

export default async function BookingDetailPage({ params }: PageProps) {
  const { id } = await params
  const { bookings } = await getAccount()
  const booking = bookings.find((item) => item.id === id)

  if (!booking) notFound()

  const balance = Math.max(booking.totalAmount - booking.paidAmount, 0)
  const paidPercent = Math.min(100, Math.round((booking.paidAmount / Math.max(booking.totalAmount, 1)) * 100))
  const history = [...booking.timeline].reverse()

  return (
    <div className="space-y-7">
      <Link
        href="/account/bookings"
        className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-forest"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All bookings
      </Link>

      <header className="overflow-hidden rounded-[28px] border border-border bg-card">
        <div className="relative h-52 sm:h-60">
          <Image
            src={booking.image}
            alt={booking.packageName}
            fill
            priority
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 photo-scrim" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
            <StatusBadge status={booking.status} className="bg-cream/95 backdrop-blur-md" />
            <h1 className="display mt-3 text-[clamp(2rem,4vw,2.9rem)] text-cream">{booking.packageName}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-cream/80">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-lime" aria-hidden="true" />
                {booking.destination}
              </span>
              <span>Booking {booking.id}</span>
              <span>Requested {formatDate(booking.createdAt)}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <section className="rounded-[26px] border border-border bg-card p-6">
            <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Trip summary</h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                  <CalendarDays className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Travel date
                  </dt>
                  <dd className="mt-1 text-[14px] font-semibold text-deep">{formatDate(booking.travelDate)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Travellers
                  </dt>
                  <dd className="mt-1 text-[14px] font-semibold text-deep">
                    {booking.travellers.length} {booking.travellers.length === 1 ? 'person' : 'people'}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                  <BedDouble className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Supplier confirmation
                  </dt>
                  <dd className="mt-1">
                    <StatusBadge
                      status={
                        booking.supplierStatus === 'confirmed'
                          ? 'supplier_confirmed'
                          : booking.supplierStatus === 'requested'
                            ? 'supplier_requested'
                            : 'not_requested'
                      }
                    />
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                  <Wallet className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Package
                  </dt>
                  <dd className="mt-1 text-[14px] font-semibold">
                    <Link
                      href={`/packages/${booking.packageSlug}`}
                      className="inline-flex items-center gap-1.5 text-forest underline-offset-4 hover:underline"
                    >
                      View itinerary
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </dd>
                </div>
              </div>
            </dl>

            {booking.notes && (
              <p className="mt-6 rounded-2xl bg-sage/60 px-4 py-3.5 text-[13.5px] leading-relaxed text-charcoal/85">
                <span className="font-semibold text-deep">Notes: </span>
                {booking.notes}
              </p>
            )}
          </section>

          <section className="rounded-[26px] border border-border bg-card p-6">
            <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Travellers</h2>
            <ul className="mt-5 divide-y divide-border">
              {booking.travellers.map((traveller) => (
                <li key={traveller.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-9 items-center justify-center rounded-full bg-sage font-serif text-[13px] text-forest"
                    >
                      {traveller.name
                        .split(' ')
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join('')}
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-deep">{traveller.name}</p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {titleCase(traveller.type)} · {traveller.age} years
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-border px-3 py-1 text-[11.5px] font-medium text-muted-foreground">
                    {titleCase(traveller.type)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
              To change a traveller name or add a passport detail, message your designer. Name changes may be
              subject to supplier rules after tickets or permits are issued.
            </p>
          </section>

          <section className="rounded-[26px] border border-border bg-card p-6">
            <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Booking status history</h2>
            <ol className="mt-6">
              {history.map((entry, index) => (
                <li key={`${entry.status}-${entry.at}`} className="grid grid-cols-[auto_1fr] gap-4 pb-7 last:pb-0">
                  <div className="flex flex-col items-center">
                    <span
                      className={`inline-flex size-8 items-center justify-center rounded-full ${
                        index === 0 ? 'bg-forest text-cream' : 'bg-sage text-forest'
                      }`}
                    >
                      {index === 0 ? (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      ) : (
                        <Clock3 className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    {index < history.length - 1 && <span aria-hidden="true" className="mt-1.5 w-px flex-1 bg-border" />}
                  </div>
                  <div className="pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {entry.status === 'note' ? (
                        <span className="text-[14px] font-semibold text-deep">Note</span>
                      ) : (
                        <StatusBadge status={entry.status} />
                      )}
                      <span className="text-[12px] text-muted-foreground">{formatDateTime(entry.at)}</span>
                    </div>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-charcoal/85">{entry.note}</p>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">Updated by {entry.by}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <section className="rounded-[26px] border border-border bg-card p-6">
            <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Payment</h2>

            <dl className="mt-5 space-y-3 text-[14px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Package total</dt>
                <dd className="font-semibold text-deep">{formatINR(booking.totalAmount)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Amount paid</dt>
                <dd className="font-semibold text-deep">{formatINR(booking.paidAmount)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="font-medium text-charcoal">Balance due</dt>
                <dd className="font-serif text-[1.35rem] text-deep">{formatINR(balance)}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-sage"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={paidPercent}
                aria-label="Payment progress"
              >
                <span className="block h-full rounded-full bg-forest" style={{ width: `${paidPercent}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12.5px] text-muted-foreground">{paidPercent}% of total paid</span>
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </div>

            <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
              Payment links are shared by your designer after the quotation is confirmed. We never ask for
              payments over a phone call or to a personal account.
            </p>
          </section>

          <section className="rounded-[26px] bg-deep p-6 text-cream">
            <p className="eyebrow text-lime">Need help?</p>
            <h2 className="mt-3 font-serif text-[1.5rem] leading-tight tracking-tight text-cream">
              Your designer is one message away.
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-cream/65">
              Booking {booking.id} is currently{' '}
              <span className="font-semibold text-cream">{statusMeta(booking.status).label.toLowerCase()}</span>.
              Ask about payments, dates or documents anytime.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={whatsappLink(`Hi Travel OS, I have a question about booking ${booking.id}.`)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center justify-center rounded-full bg-lime px-5 text-[13.5px] font-semibold text-deep transition-colors hover:bg-lime/85"
              >
                Message on WhatsApp
              </a>
              <Link
                href="/cancellation-policy"
                className="inline-flex h-11 items-center justify-center rounded-full border border-cream/25 px-5 text-[13.5px] font-medium text-cream transition-colors hover:bg-cream/10"
              >
                Read cancellation policy
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
