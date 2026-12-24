import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminStaff } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Staff' }

const columns = [
  { key: 'id', header: 'Staff ID', type: 'mono' as const },
  { key: 'name', header: 'Name', type: 'primary' as const },
  { key: 'role', header: 'Role' },
  { key: 'email', header: 'Email', type: 'muted' as const },
  { key: 'openItems', header: 'Open items', type: 'number' as const, align: 'right' as const },
  { key: 'status', header: 'Availability', type: 'status' as const },
]

export default async function AdminStaffPage() {
  const { data: staff } = await getAdminStaff()

  return (
    <TablePage
      title="Staff"
      description="Travel designers, operations and support colleagues — with their current workload and availability for handovers."
      columns={columns}
      rows={staff}
      searchKeys={['id', 'name', 'role', 'email']}
      statusKey="status"
      searchPlaceholder="Search staff…"
      pageSize={6}
      footnote="Open items include enquiries awaiting first response, handovers in progress and bookings with pending supplier confirmations."
    />
  )
}
