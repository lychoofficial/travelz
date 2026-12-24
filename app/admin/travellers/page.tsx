import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminBookings } from '@/lib/api/admin'
import { titleCase } from '@/lib/format'

export const metadata: Metadata = { title: 'Travellers' }

const columns = [
  { key: 'name', header: 'Traveller', type: 'primary' as const },
  { key: 'booking', header: 'Booking', type: 'mono' as const },
  { key: 'package', header: 'Package' },
  { key: 'type', header: 'Type' },
  { key: 'age', header: 'Age', type: 'number' as const, align: 'right' as const },
  { key: 'travelDate', header: 'Travel date', type: 'date' as const },
  { key: 'status', header: 'Booking status', type: 'status' as const },
]

export default async function AdminTravellersPage() {
  const { data: bookings } = await getAdminBookings()
  const rows = bookings.flatMap((booking) =>
    booking.travellers.map((traveller) => ({
      id: `${booking.id}-${traveller.id}`,
      name: traveller.name,
      booking: booking.id,
      package: booking.packageName,
      type: titleCase(traveller.type),
      age: traveller.age,
      travelDate: booking.travelDate,
      status: booking.status,
    })),
  )

  return (
    <TablePage
      title="Travellers"
      description="Every traveller on an active or completed booking, linked back to the booking they belong to."
      columns={columns}
      rows={rows}
      searchKeys={['name', 'booking', 'package']}
      statusKey="status"
      searchPlaceholder="Search by traveller name, booking ID or package…"
      pageSize={8}
      footnote="Passport and identity fields are only collected when a supplier or visa authority requires them, and are masked for most staff roles."
    />
  )
}
