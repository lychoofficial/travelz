import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  ChartColumn,
  Inbox,
  IndianRupee,
  MessageSquare,
  Users,
  Wallet,
} from 'lucide-react'

import { EnquiryChart, RevenueChart } from '@/components/admin/charts'
import { PageHeader } from '@/components/admin/page-header'
import { DataBadge } from '@/components/site/data-badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { getAdminOverview } from '@/lib/api/admin'
import { formatDate, formatINR } from '@/lib/format'

export const metadata: Metadata = { title: 'Overview' }

export default async function AdminOverviewPage() {
  const { source, data: overview } = await getAdminOverview()
  const { kpis: kpiData, revenueSeries, enquirySeries, bookingStatusBreakdown, queue, latestEnquiries } =
    overview

  const kpis = [
    { label: 'Total customers', value: kpiData.totalCustomers.toLocaleString('en-IN'), icon: Users, hint: 'Registered accounts' },
    { label: 'New enquiries', value: String(kpiData.newEnquiries), icon: Inbox, hint: 'Awaiting first response' },
    { label: 'Active leads', value: String(kpiData.activeLeads), icon: ChartColumn, hint: 'Open pipeline' },
    { label: 'Booking requests', value: String(kpiData.bookingRequests), icon: CalendarClock, hint: 'In review this week' },
    { label: 'Confirmed bookings', value: String(kpiData.confirmedBookings), icon: CalendarCheck, hint: 'This financial year' },
    { label: 'Verified revenue', value: formatINR(kpiData.verifiedRevenue, { compact: true }), icon: IndianRupee, hint: 'Payments verified by finance' },
    { label: 'Pending payments', value: String(kpiData.pendingPayments), icon: Wallet, hint: 'Awaiting verification' },
    { label: 'Human handovers', value: String(kpiData.humanHandovers), icon: MessageSquare, hint: 'Concierge escalations' },
  ]

  const maxStatusCount = Math.max(...bookingStatusBreakdown.map((item) => item.count), 1)
  const totalRevenue = revenueSeries.reduce((sum, month) => sum + month.revenue, 0)

  return (
    <>
      <PageHeader
        source={source}
        title="Overview"
        description="A live view of enquiries, bookings, revenue and concierge escalations."
        actions={
          <>
            <Link
              href="/admin/reports"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-[13px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
            >
              View reports
            </Link>
            <Link
              href="/admin/bookings"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep"
            >
              Manage bookings
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </>
        }
      />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[22px] border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {kpi.label}
              </p>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
                <kpi.icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-serif text-[2.1rem] leading-none tracking-tight text-deep">{kpi.value}</p>
            <p className="mt-2 text-[12px] text-muted-foreground">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <section className="rounded-[24px] border border-border bg-card p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[1.4rem] leading-none tracking-tight text-deep">
                Verified revenue
              </h2>
              <p className="mt-2 text-[12.5px] text-muted-foreground">
                Payments verified by finance, last 8 months
              </p>
            </div>
            <div className="text-right">
              <p className="font-serif text-[1.6rem] leading-none text-deep">
                {formatINR(totalRevenue, { compact: true })}
              </p>
              <p className="mt-1 text-[11.5px] text-muted-foreground">8-month total</p>
            </div>
          </div>
          <div className="mt-5">
            <RevenueChart data={revenueSeries} />
          </div>
        </section>

        <section className="grain relative overflow-hidden rounded-[24px] bg-deep p-5 text-cream">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[1.4rem] leading-none tracking-tight text-cream">
                Bookings by status
              </h2>
              <p className="mt-2 text-[12.5px] text-cream/55">Current pipeline distribution</p>
            </div>
            <DataBadge
              source={source}
              className="border-none bg-cream/10 text-cream/80"
              label={source === 'live' ? 'Live' : 'Demo'}
            />
          </div>

          <ul className="relative z-10 mt-6 space-y-4">
            {bookingStatusBreakdown.map((item) => (
              <li key={item.status}>
                <div className="flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="text-cream/75">{item.label}</span>
                  <span className="font-semibold tabular-nums text-cream">{item.count}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream/12">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${Math.max(6, Math.round((item.count / maxStatusCount) * 100))}%`,
                      background: item.status === 'confirmed' ? '#d9ef9b' : 'rgba(247,247,241,0.55)',
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <section className="rounded-[24px] border border-border bg-card p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[1.4rem] leading-none tracking-tight text-deep">
                Enquiries and conversions
              </h2>
              <p className="mt-2 text-[12.5px] text-muted-foreground">
                New enquiries compared with bookings confirmed, per month
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#b9c9bc]" />
                Enquiries
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-forest" />
                Converted
              </span>
            </div>
          </div>
          <div className="mt-5">
            <EnquiryChart data={enquirySeries} />
          </div>
        </section>

        <section className="flex flex-col rounded-[24px] border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[1.4rem] leading-none tracking-tight text-deep">
                Handover queue
              </h2>
              <p className="mt-2 text-[12.5px] text-muted-foreground">
                Conversations waiting for a human designer
              </p>
            </div>
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-[#fbeeec] text-[#9b3527]">
              <MessageSquare className="size-4" aria-hidden="true" />
            </span>
          </div>

          <ul className="mt-5 flex-1 space-y-3">
            {queue.map((conversation) => (
              <li key={conversation.id} className="rounded-2xl bg-sage/50 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-semibold text-deep">{conversation.customerName}</p>
                  <StatusBadge status={conversation.status} />
                </div>
                <p className="mt-1 line-clamp-1 text-[12px] text-muted-foreground">{conversation.subject}</p>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Waiting since {formatDate(conversation.waitingSince, { hour: 'numeric', minute: '2-digit' })}
                </p>
              </li>
            ))}
          </ul>

          <Link
            href="/admin/human-handover"
            className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-deep px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-forest"
          >
            Open handover inbox
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <section className="mt-5 rounded-[24px] border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-serif text-[1.4rem] leading-none tracking-tight text-deep">Latest enquiries</h2>
            <p className="mt-2 text-[12.5px] text-muted-foreground">The five most recent requests from travellers</p>
          </div>
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-forest underline-offset-4 hover:underline"
          >
            View all enquiries
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-border bg-sage/40 text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                <th scope="col" className="px-5 py-3">Enquiry</th>
                <th scope="col" className="px-4 py-3">Package</th>
                <th scope="col" className="px-4 py-3">Travellers</th>
                <th scope="col" className="px-4 py-3">Travel date</th>
                <th scope="col" className="px-4 py-3">Received</th>
                <th scope="col" className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {latestEnquiries.map((enquiry) => (
                <tr key={enquiry.id} className="border-b border-border/70 last:border-b-0 hover:bg-sage/25">
                  <td className="px-5 py-3.5">
                    <p className="text-[13px] font-semibold text-deep">{enquiry.customerName}</p>
                    <p className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{enquiry.id}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-charcoal">{enquiry.packageName}</td>
                  <td className="px-4 py-3.5 text-[13px] tabular-nums text-charcoal">{enquiry.travellers}</td>
                  <td className="px-4 py-3.5 text-[13px] text-charcoal">{formatDate(enquiry.travelDate)}</td>
                  <td className="px-4 py-3.5 text-[13px] text-muted-foreground">{formatDate(enquiry.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={enquiry.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
