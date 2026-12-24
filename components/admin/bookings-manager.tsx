'use client'

import { useMemo, useState, useTransition } from 'react'
import { CheckCircle2, Clock3, Search, X } from 'lucide-react'
import { toast } from 'sonner'

import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { inputClass } from '@/components/ui/form-field'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatDate, formatDateTime, formatINR, titleCase } from '@/lib/format'
import { adminUpdateBookingAction } from '@/lib/auth/admin-actions'
import { BOOKING_STATUSES, type Booking, type BookingStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export function BookingsManager({ initialBookings }: { initialBookings: Booking[] }) {
  const [bookings, setBookings] = useState(initialBookings)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | BookingStatus>('all')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [nextStatus, setNextStatus] = useState<BookingStatus>('pending_review')
  const [note, setNote] = useState('')
  const [isSaving, startSaving] = useTransition()

  const active = bookings.find((booking) => booking.id === activeId) ?? null

  const stats = useMemo(() => {
    const confirmed = bookings.filter((booking) => booking.status === 'confirmed').length
    const awaitingPayment = bookings.filter((booking) =>
      ['payment_pending', 'payment_verification'].includes(booking.status),
    ).length
    const value = bookings
      .filter((booking) => !['cancelled', 'rejected', 'refunded'].includes(booking.status))
      .reduce((sum, booking) => sum + booking.totalAmount, 0)
    return { total: bookings.length, confirmed, awaitingPayment, value }
  }, [bookings])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return bookings.filter((booking) => {
      if (status !== 'all' && booking.status !== status) return false
      if (!needle) return true
      return `${booking.id} ${booking.customerName} ${booking.customerEmail} ${booking.packageName}`
        .toLowerCase()
        .includes(needle)
    })
  }, [bookings, query, status])

  function openBooking(booking: Booking) {
    setActiveId(booking.id)
    setNextStatus(booking.status)
    setNote('')
  }

  function applyUpdate() {
    if (!active) return
    startSaving(async () => {
      const result = await adminUpdateBookingAction(active.id, {
        status: nextStatus,
        note: note.trim() || null,
      })
      if (result.ok) {
        const updated = result.data as Booking
        setBookings((current) => current.map((booking) => (booking.id === updated.id ? updated : booking)))
        toast.success(`${active.id} updated to ${titleCase(nextStatus)}.`)
        setNote('')
      } else if (result.code === 'unavailable') {
        setBookings((current) =>
          current.map((booking) =>
            booking.id === active.id
              ? {
                  ...booking,
                  status: nextStatus,
                  timeline: [
                    ...booking.timeline,
                    {
                      status: nextStatus,
                      at: new Date().toISOString(),
                      note: note.trim() || `Status changed to ${titleCase(nextStatus)} by Aarav Sharma.`,
                      by: 'Aarav Sharma',
                    },
                  ],
                }
              : booking,
          ),
        )
        toast.info(`${active.id} updated for this session only — the admin API is not connected.`)
        setNote('')
      } else {
        toast.error(result.message)
      }
    })
  }

  function confirmSupplier() {
    if (!active) return
    startSaving(async () => {
      const result = await adminUpdateBookingAction(active.id, { supplierStatus: 'confirmed' })
      if (result.ok) {
        const updated = result.data as Booking
        setBookings((current) => current.map((booking) => (booking.id === updated.id ? updated : booking)))
        toast.success('Supplier status set to confirmed.')
      } else if (result.code === 'unavailable') {
        setBookings((current) =>
          current.map((booking) =>
            booking.id === active.id
              ? {
                  ...booking,
                  supplierStatus: 'confirmed',
                  timeline: [
                    ...booking.timeline,
                    {
                      status: 'note',
                      at: new Date().toISOString(),
                      note: 'All suppliers confirmed and vouchers queued for issue.',
                      by: 'Aarav Sharma',
                    },
                  ],
                }
              : booking,
          ),
        )
        toast.info('Supplier status updated for this session only — the admin API is not connected.')
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <div>
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Bookings in view', value: String(stats.total) },
          { label: 'Confirmed', value: String(stats.confirmed) },
          { label: 'Awaiting payment', value: String(stats.awaitingPayment) },
          { label: 'Active booking value', value: formatINR(stats.value, { compact: true }) },
        ].map((item) => (
          <div key={item.label} className="rounded-[20px] border border-border bg-card px-5 py-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {item.label}
            </p>
            <p className="mt-2 font-serif text-[1.75rem] leading-none text-deep">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-[24px] border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="booking-search" className="sr-only">
              Search bookings
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="booking-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by booking ID, customer or package…"
              className="h-10 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-[13px] text-charcoal placeholder:text-mist focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="booking-status-filter" className="text-[12px] font-medium text-muted-foreground">
              Status
            </label>
            <select
              id="booking-status-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'all' | BookingStatus)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-[13px] font-medium text-charcoal focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
            >
              <option value="all">All statuses</option>
              {BOOKING_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {titleCase(option)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-xl text-deep">No bookings match those filters</p>
            <p className="mt-2 text-[13px] text-muted-foreground">Try a different search or status.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-border bg-sage/40 text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-3">Booking</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Package</th>
                  <th scope="col" className="px-4 py-3">Travel date</th>
                  <th scope="col" className="px-4 py-3 text-right">Value</th>
                  <th scope="col" className="px-4 py-3">Payment</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((booking) => (
                  <tr key={booking.id} className="border-b border-border/70 last:border-b-0 hover:bg-sage/25">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-[12px] text-deep">{booking.id}</p>
                      <p className="mt-1 text-[11.5px] text-muted-foreground">{formatDate(booking.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[13px] font-semibold text-deep">{booking.customerName}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">{booking.travellers.length} travellers</p>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-charcoal">{booking.packageName}</td>
                    <td className="px-4 py-3.5 text-[13px] text-charcoal">{formatDate(booking.travelDate)}</td>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">
                      {formatINR(booking.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openBooking(booking)}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Sheet open={Boolean(active)} onOpenChange={(open) => !open && setActiveId(null)}>
        <SheetContent
          side="right"
          initialFocus={false}
          showCloseButton={false}
          className="w-full overflow-y-auto bg-cream p-0 sm:max-w-xl"
        >
          {active && (
            <>
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-cream/95 px-6 py-5 backdrop-blur-md">
                <div className="min-w-0">
                  <p className="font-mono text-[11.5px] text-muted-foreground">{active.id}</p>
                  <SheetTitle className="mt-1 font-serif text-[1.7rem] leading-tight tracking-tight text-deep">
                    {active.packageName}
                  </SheetTitle>
                  <SheetDescription className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px]">
                    <StatusBadge status={active.status} />
                    <span>
                      {active.customerName} · {formatDate(active.travelDate)}
                    </span>
                  </SheetDescription>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close booking details"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-charcoal/75 transition-colors hover:text-forest"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-6 px-6 py-6">
                <section className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <h3 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Customer
                    </h3>
                    <p className="mt-2 text-[14px] font-semibold text-deep">{active.customerName}</p>
                    <p className="mt-1 text-[12.5px] break-words text-muted-foreground">{active.customerEmail}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">{active.customerPhone}</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <h3 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Payment
                    </h3>
                    <dl className="mt-2 space-y-1.5 text-[12.5px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Total</dt>
                        <dd className="font-semibold text-deep">{formatINR(active.totalAmount)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Paid</dt>
                        <dd className="font-semibold text-deep">{formatINR(active.paidAmount)}</dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-border pt-1.5">
                        <dt className="text-muted-foreground">Balance</dt>
                        <dd className="font-semibold text-deep">
                          {formatINR(Math.max(active.totalAmount - active.paidAmount, 0))}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3">
                      <StatusBadge status={active.paymentStatus} />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        Supplier confirmation
                      </h3>
                      <div className="mt-2">
                        <StatusBadge
                          status={
                            active.supplierStatus === 'confirmed'
                              ? 'supplier_confirmed'
                              : active.supplierStatus === 'requested'
                                ? 'supplier_requested'
                                : 'not_requested'
                          }
                        />
                      </div>
                    </div>
                    {active.supplierStatus !== 'confirmed' && (
                      <button
                        type="button"
                        onClick={confirmSupplier}
                        disabled={isSaving}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest px-3 text-[12.5px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        Mark confirmed
                      </button>
                    )}
                  </div>
                  {active.notes && (
                    <p className="mt-4 rounded-xl bg-sage/60 px-3.5 py-3 text-[12.5px] leading-relaxed text-charcoal/85">
                      <span className="font-semibold text-deep">Notes: </span>
                      {active.notes}
                    </p>
                  )}
                </section>

                <section>
                  <h3 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Travellers ({active.travellers.length})
                  </h3>
                  <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
                    {active.travellers.map((traveller) => (
                      <li key={traveller.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div>
                          <p className="text-[13px] font-semibold text-deep">{traveller.name}</p>
                          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                            {titleCase(traveller.type)} · {traveller.age} years
                          </p>
                        </div>
                        <span className="text-[11.5px] text-muted-foreground">
                          {traveller.type === 'adult' ? 'Adult fare' : 'Child fare'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-2xl border border-forest/15 bg-sage/40 p-4">
                  <h3 className="font-serif text-[1.2rem] tracking-tight text-deep">Update status</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[0.9fr_1.1fr]">
                    <div>
                      <label htmlFor="booking-next-status" className="mb-1.5 block text-[12px] font-medium text-charcoal">
                        New status
                      </label>
                      <select
                        id="booking-next-status"
                        value={nextStatus}
                        onChange={(event) => setNextStatus(event.target.value as BookingStatus)}
                        className={cn(inputClass, 'h-10')}
                      >
                        {BOOKING_STATUSES.map((option) => (
                          <option key={option} value={option}>
                            {titleCase(option)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="booking-note" className="mb-1.5 block text-[12px] font-medium text-charcoal">
                        Note for the history
                      </label>
                      <input
                        id="booking-note"
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder="Optional — shown on the customer timeline"
                        className={cn(inputClass, 'h-10')}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={applyUpdate}
                    disabled={isSaving || (nextStatus === active.status && !note.trim())}
                    className="mt-3 inline-flex h-10 items-center rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSaving ? 'Saving…' : 'Apply update'}
                  </button>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    Status changes are recorded on the customer timeline by the admin API.
                  </p>
                </section>

                <section>
                  <h3 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Status history
                  </h3>
                  <ol className="mt-4">
                    {[...active.timeline].reverse().map((entry, index, list) => (
                      <li key={`${entry.at}-${index}`} className="grid grid-cols-[auto_1fr] gap-3 pb-5 last:pb-0">
                        <div className="flex flex-col items-center">
                          <span
                            className={cn(
                              'inline-flex size-7 items-center justify-center rounded-full',
                              index === 0 ? 'bg-forest text-cream' : 'bg-sage text-forest',
                            )}
                          >
                            {index === 0 ? (
                              <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            ) : (
                              <Clock3 className="size-3.5" aria-hidden="true" />
                            )}
                          </span>
                          {index < list.length - 1 && (
                            <span aria-hidden="true" className="mt-1 w-px flex-1 bg-border" />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {entry.status === 'note' ? (
                              <span className="text-[13px] font-semibold text-deep">Note</span>
                            ) : (
                              <StatusBadge status={entry.status} />
                            )}
                            <span className="text-[11.5px] text-muted-foreground">
                              {formatDateTime(entry.at)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-charcoal/85">{entry.note}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">by {entry.by}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
