import type { Metadata } from 'next'

import { BookingsManager } from '@/components/admin/bookings-manager'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminBookings } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Bookings' }

export default async function AdminBookingsPage() {
  const { source, data: bookings } = await getAdminBookings()

  return (
    <>
      <PageHeader
        source={source}
        title="Bookings"
        description="Follow every booking from request to confirmation. Open a booking to verify payments, confirm suppliers, review travellers and update its status history."
      />
      <BookingsManager initialBookings={bookings} />
    </>
  )
}
