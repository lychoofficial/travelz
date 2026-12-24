import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarCheck, CalendarDays, Users } from 'lucide-react'

import { StatusBadge } from '@/components/ui/status-badge'
import { getAccount } from '@/lib/api/account'
import { formatDate, formatINR } from '@/lib/format'

export const metadata: Metadata = {
  title: 'My Bookings',
}

export default async function AccountBookingsPage() {
  const { bookings } = await getAccount()

  const sorted = [...bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  return (
    <div className="space-y-7">
      <header>
        <p className="eyebrow text-forest">
          <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
          My bookings
        </p>
        <h1 className="display mt-3 text-[clamp(2.1rem,4vw,2.8rem)] text-deep">Your journeys with Travel OS</h1>
        <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          Payment status, traveller details and the full status history for every booking.
        </p>
      </header>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center rounded-[28px] border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-sage text-forest">
            <CalendarCheck className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-serif text-2xl text-deep">No bookings yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Once you confirm a quotation, your booking appears here with live payment and confirmation status.
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-forest px-5 text-sm font-semibold text-cream"
          >
            Browse packages
          </Link>
        </div>
      ) : (
        <ul className="grid gap-5 xl:grid-cols-2">
          {sorted.map((booking) => {
            const balance = Math.max(booking.totalAmount - booking.paidAmount, 0)
            const paidPercent = Math.min(
              100,
              Math.round((booking.paidAmount / Math.max(booking.totalAmount, 1)) * 100),
            )

            return (
              <li key={booking.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-[26px] border border-border bg-card">
                  <div className="relative h-40 bg-sage">
                    <Image
                      src={booking.image}
                      alt={booking.packageName}
                      fill
                      sizes="(min-width: 1280px) 30vw, 100vw"
                      className="object-cover"
                    />
                    <div aria-hidden="true" className="absolute inset-0 photo-scrim" />
                    <span className="absolute top-4 left-4">
                      <StatusBadge status={booking.status} className="bg-cream/95 backdrop-blur-md" />
                    </span>
                    <p className="absolute bottom-4 left-5 text-[11px] font-semibold tracking-[0.16em] text-cream/80 uppercase">
                      {booking.id}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-serif text-[1.55rem] leading-tight tracking-tight text-deep">
                      {booking.packageName}
                    </h2>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-forest" aria-hidden="true" />
                        {formatDate(booking.travelDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5 text-forest" aria-hidden="true" />
                        {booking.travellers.length}{' '}
                        {booking.travellers.length === 1 ? 'traveller' : 'travellers'}
                      </span>
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-muted-foreground">
                          Paid {formatINR(booking.paidAmount)} of {formatINR(booking.totalAmount)}
                        </span>
                        <span className="font-semibold text-deep">{paidPercent}%</span>
                      </div>
                      <div
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-sage"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={paidPercent}
                        aria-label="Payment progress"
                      >
                        <span
                          className="block h-full rounded-full bg-forest"
                          style={{ width: `${paidPercent}%` }}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-[12.5px] text-muted-foreground">
                          {balance > 0 ? (
                            <>
                              Balance <span className="font-semibold text-deep">{formatINR(balance)}</span>
                            </>
                          ) : (
                            'Fully paid'
                          )}
                        </p>
                        <StatusBadge status={booking.paymentStatus} />
                      </div>
                    </div>

                    <Link
                      href={`/account/bookings/${booking.id}`}
                      className="group mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-deep"
                    >
                      View booking details
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
