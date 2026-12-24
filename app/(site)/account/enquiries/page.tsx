import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, MessageSquareText } from 'lucide-react'

import { StatusBadge } from '@/components/ui/status-badge'
import { getAccount } from '@/lib/api/account'
import { formatDate, formatINR } from '@/lib/format'

export const metadata: Metadata = {
  title: 'My Enquiries',
}

export default async function AccountEnquiriesPage() {
  const { enquiries } = await getAccount()

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
            My enquiries
          </p>
          <h1 className="display mt-3 text-[clamp(2.1rem,4vw,2.8rem)] text-deep">Enquiries you have sent</h1>
          <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            An enquiry is a request for a quotation — it does not confirm a booking. Your designer updates the
            status as the conversation progresses.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-forest px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-deep sm:self-auto"
        >
          New enquiry
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </header>

      {enquiries.length === 0 ? (
        <div className="flex flex-col items-center rounded-[28px] border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-sage text-forest">
            <MessageSquareText className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-serif text-2xl text-deep">No enquiries yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Find a package that speaks to you and send an enquiry — it takes about two minutes.
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-forest px-5 text-sm font-semibold text-cream"
          >
            Browse packages
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((enquiry) => (
            <li key={enquiry.id} className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    {enquiry.id} · submitted {formatDate(enquiry.createdAt)}
                  </p>
                  <h2 className="mt-1.5 font-serif text-[1.55rem] leading-tight tracking-tight text-deep">
                    {enquiry.packageName}
                  </h2>
                </div>
                <StatusBadge status={enquiry.status} />
              </div>

              <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Destination
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-medium text-charcoal">{enquiry.destination}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Travel date
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-medium text-charcoal">{formatDate(enquiry.travelDate)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Travellers
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-medium text-charcoal">{enquiry.travellers}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Budget
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-medium text-charcoal">
                    {enquiry.budget ? formatINR(enquiry.budget) : 'Not specified'}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 rounded-2xl bg-sage/60 px-4 py-3.5 text-[13.5px] leading-relaxed text-charcoal/85">
                {enquiry.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-muted-foreground">
                <p>
                  {enquiry.assignedTo
                    ? `Your designer: ${enquiry.assignedTo}`
                    : 'Awaiting assignment to a designer'}
                </p>
                {enquiry.packageSlug && (
                  <Link
                    href={`/packages/${enquiry.packageSlug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-forest underline-offset-4 hover:underline"
                  >
                    View package
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
