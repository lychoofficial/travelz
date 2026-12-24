import type { Metadata } from 'next'

import { EnquiryChart, RevenueChart } from '@/components/admin/charts'
import { ExportCsvButton } from '@/components/admin/export-csv-button'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminReports } from '@/lib/api/admin'
import { formatINR } from '@/lib/format'

export const metadata: Metadata = { title: 'Reports' }

export default async function AdminReportsPage() {
  const { source, data: report } = await getAdminReports()
  const { revenueSeries, enquirySeries, bookings } = report

  const totalRevenue = revenueSeries.reduce((sum, month) => sum + month.revenue, 0)
  const totalBookings = revenueSeries.reduce((sum, month) => sum + month.bookings, 0)
  const totalEnquiries = enquirySeries.reduce((sum, month) => sum + month.enquiries, 0)
  const totalConverted = enquirySeries.reduce((sum, month) => sum + month.converted, 0)
  const conversionRate = totalEnquiries > 0 ? (totalConverted / totalEnquiries) * 100 : 0
  const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0

  const monthly = revenueSeries.map((month, index) => {
    const enquiryMonth = enquirySeries[index]
    return {
      month: month.month,
      revenue: month.revenue,
      bookings: month.bookings,
      enquiries: enquiryMonth?.enquiries ?? 0,
      converted: enquiryMonth?.converted ?? 0,
      conversion: enquiryMonth && enquiryMonth.enquiries > 0
        ? `${((enquiryMonth.converted / enquiryMonth.enquiries) * 100).toFixed(1)}%`
        : '—',
      average: month.bookings > 0 ? Math.round(month.revenue / month.bookings) : 0,
    }
  })

  const byDestination = Object.entries(
    bookings
      .filter((booking) => !['cancelled', 'rejected', 'refunded'].includes(booking.status))
      .reduce<Record<string, { value: number; count: number }>>((accumulator, booking) => {
        const entry = accumulator[booking.destination] ?? { value: 0, count: 0 }
        accumulator[booking.destination] = {
          value: entry.value + booking.totalAmount,
          count: entry.count + 1,
        }
        return accumulator
      }, {}),
  ).sort((a, b) => b[1].value - a[1].value)

  const topValue = byDestination[0]?.[1].value ?? 1

  return (
    <>
      <PageHeader
        source={source}
        title="Reports"
        description="Revenue, conversion and destination performance for the last eight months."
        actions={
          <ExportCsvButton
            filename="travelos-monthly-report.csv"
            label="Export monthly CSV"
            rows={monthly.map((row) => ({
              month: row.month,
              verified_revenue_inr: row.revenue,
              confirmed_bookings: row.bookings,
              new_enquiries: row.enquiries,
              converted: row.converted,
              conversion_rate: row.conversion,
              average_booking_value_inr: row.average,
            }))}
          />
        }
      />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Verified revenue', value: formatINR(totalRevenue, { compact: true }) },
          { label: 'Confirmed bookings', value: totalBookings.toLocaleString('en-IN') },
          { label: 'Enquiry conversion', value: `${conversionRate.toFixed(1)}%` },
          { label: 'Average booking value', value: formatINR(averageBookingValue) },
        ].map((item) => (
          <div key={item.label} className="rounded-[20px] border border-border bg-card px-5 py-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {item.label}
            </p>
            <p className="mt-2 font-serif text-[1.9rem] leading-none text-deep">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-[24px] border border-border bg-card p-5">
          <h2 className="font-serif text-[1.4rem] tracking-tight text-deep">Verified revenue by month</h2>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Only payments verified by finance are counted.
          </p>
          <div className="mt-5">
            <RevenueChart data={revenueSeries} />
          </div>
        </section>

        <section className="rounded-[24px] border border-border bg-card p-5">
          <h2 className="font-serif text-[1.4rem] tracking-tight text-deep">Enquiries vs conversions</h2>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            How many enquiries became confirmed bookings in the same month.
          </p>
          <div className="mt-5">
            <EnquiryChart data={enquirySeries} />
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[24px] border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-serif text-[1.4rem] tracking-tight text-deep">Monthly summary</h2>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">
              Figures in INR. Export the table as CSV using the button above.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-border bg-sage/40 text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-3">Month</th>
                  <th scope="col" className="px-4 py-3 text-right">Revenue</th>
                  <th scope="col" className="px-4 py-3 text-right">Bookings</th>
                  <th scope="col" className="px-4 py-3 text-right">Enquiries</th>
                  <th scope="col" className="px-4 py-3 text-right">Converted</th>
                  <th scope="col" className="px-4 py-3 text-right">Conversion</th>
                  <th scope="col" className="px-5 py-3 text-right">Avg. booking</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((row) => (
                  <tr key={row.month} className="border-b border-border/70 last:border-b-0 hover:bg-sage/25">
                    <th scope="row" className="px-5 py-3.5 text-[13px] font-semibold text-deep">
                      2026 · {row.month}
                    </th>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">
                      {formatINR(row.revenue)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">{row.bookings}</td>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">{row.enquiries}</td>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">{row.converted}</td>
                    <td className="px-4 py-3.5 text-right text-[13px] tabular-nums text-charcoal">{row.conversion}</td>
                    <td className="px-5 py-3.5 text-right text-[13px] tabular-nums text-charcoal">
                      {formatINR(row.average)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-[24px] border border-border bg-card p-5">
          <h2 className="font-serif text-[1.4rem] tracking-tight text-deep">Destination performance</h2>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Active booking value by destination in the current dataset.
          </p>
          <ul className="mt-5 space-y-4">
            {byDestination.map(([destination, data]) => (
              <li key={destination}>
                <div className="flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="font-medium text-charcoal">{destination}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {formatINR(data.value)} · {data.count} {data.count === 1 ? 'booking' : 'bookings'}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sage">
                  <span
                    className="block h-full rounded-full bg-forest"
                    style={{ width: `${Math.max(8, Math.round((data.value / topValue) * 100))}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
