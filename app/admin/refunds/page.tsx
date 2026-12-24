import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminRefunds } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Refunds' }

const columns = [
  { key: 'id', header: 'Refund', type: 'mono' as const },
  { key: 'bookingId', header: 'Booking', type: 'mono' as const },
  { key: 'customerName', header: 'Customer', type: 'primary' as const },
  { key: 'amount', header: 'Amount', type: 'money' as const, align: 'right' as const },
  { key: 'reason', header: 'Reason', type: 'muted' as const, sortable: false },
  { key: 'status', header: 'Status', type: 'status' as const },
  { key: 'requestedAt', header: 'Requested', type: 'date' as const },
]

export default async function AdminRefundsPage() {
  const { data: refunds } = await getAdminRefunds()
  const rows = refunds.map((refund) => ({
    id: refund.id,
    bookingId: refund.bookingId,
    customerName: refund.customerName,
    amount: refund.amount,
    reason: refund.reason,
    status: refund.status,
    requestedAt: refund.requestedAt,
  }))

  return (
    <TablePage
      title="Refunds"
      description="Refund requests, their approval state and the reason recorded by the designer. Approved refunds are returned to the original payment method."
      columns={columns}
      rows={rows}
      searchKeys={['id', 'bookingId', 'customerName', 'reason']}
      statusKey="status"
      searchPlaceholder="Search refunds…"
      pageSize={6}
      footnote="Processing takes up to 10 working days from approval. Refunds are never issued to a different account than the one that paid."
    />
  )
}
