import type { Metadata } from 'next'

import { ExportCsvButton } from '@/components/admin/export-csv-button'
import { TablePage } from '@/components/admin/table-page'
import { getAdminCustomers } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Customers' }

const columns = [
  { key: 'id', header: 'Customer ID', type: 'mono' as const },
  { key: 'name', header: 'Name', type: 'primary' as const },
  { key: 'email', header: 'Email', type: 'muted' as const },
  { key: 'city', header: 'City' },
  { key: 'trips', header: 'Trips', type: 'number' as const, align: 'right' as const },
  { key: 'lifetimeValue', header: 'Lifetime value', type: 'money' as const, align: 'right' as const },
  { key: 'lastActive', header: 'Last active', type: 'date' as const },
  { key: 'joinedAt', header: 'Joined', type: 'date' as const },
]

export default async function AdminCustomersPage() {
  const { data: customers } = await getAdminCustomers()

  return (
    <TablePage
      title="Customers"
      description="Every registered traveller, with lifetime value calculated from confirmed bookings only."
      columns={columns}
      rows={customers}
      searchKeys={['id', 'name', 'email', 'city']}
      searchPlaceholder="Search by name, email, city or ID…"
      pageSize={6}
      actions={
        <ExportCsvButton
          filename="travelos-customers.csv"
          rows={customers.map((customer) => ({
            id: customer.id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            city: customer.city,
            trips: customer.trips,
            lifetime_value_inr: customer.lifetimeValue,
            last_active: customer.lastActive,
            joined: customer.joinedAt,
          }))}
        />
      }
      footnote="Lifetime value excludes cancelled and refunded bookings."
    />
  )
}
