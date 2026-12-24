import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminSuppliers } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Suppliers' }

const columns = [
  { key: 'id', header: 'Supplier', type: 'mono' as const },
  { key: 'name', header: 'Name', type: 'primary' as const },
  { key: 'type', header: 'Type' },
  { key: 'region', header: 'Region' },
  { key: 'contact', header: 'Contact', type: 'muted' as const },
  { key: 'confirmationsPending', header: 'Pending confirmations', type: 'number' as const, align: 'right' as const },
  { key: 'status', header: 'Status', type: 'status' as const },
]

export default async function AdminSuppliersPage() {
  const { data: suppliers } = await getAdminSuppliers()

  return (
    <TablePage
      title="Suppliers"
      description="Hotels, destination management companies, transport partners and activity providers used across confirmed itineraries."
      columns={columns}
      rows={suppliers}
      searchKeys={['id', 'name', 'region', 'type']}
      statusKey="status"
      searchPlaceholder="Search suppliers…"
      pageSize={6}
      footnote="A paused supplier cannot be attached to new quotations. Existing bookings continue to be honoured."
    />
  )
}
