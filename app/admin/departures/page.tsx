import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminDepartures } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Departures' }

const columns = [
  { key: 'id', header: 'Departure', type: 'mono' as const },
  { key: 'packageName', header: 'Package', type: 'primary' as const },
  { key: 'departureDate', header: 'Date', type: 'date' as const },
  { key: 'seats', header: 'Seats booked', align: 'right' as const },
  { key: 'occupancy', header: 'Occupancy', align: 'right' as const },
  { key: 'price', header: 'Price', type: 'money' as const, align: 'right' as const },
  { key: 'status', header: 'Status', type: 'status' as const },
]

export default async function AdminDeparturesPage() {
  const { data: departures } = await getAdminDepartures()
  const rows = departures.map((departure) => ({
    id: departure.id,
    packageName: departure.packageName,
    departureDate: departure.departureDate,
    seats: `${departure.seatsBooked} / ${departure.seatsTotal}`,
    occupancy: `${Math.round((departure.seatsBooked / departure.seatsTotal) * 100)}%`,
    status: departure.status,
    price: departure.price,
  }))

  return (
    <TablePage
      title="Departures"
      description="Fixed-date departures, seat inventory and occupancy. Sold-out departures are hidden from enquiry forms automatically."
      columns={columns}
      rows={rows}
      searchKeys={['id', 'packageName']}
      statusKey="status"
      searchPlaceholder="Search departures…"
      pageSize={6}
      footnote="Seat counts are updated when a booking is confirmed. Closing a departure prevents new enquiries for that date."
    />
  )
}
