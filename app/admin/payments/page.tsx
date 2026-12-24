import type { Metadata } from 'next'

import { ExportCsvButton } from '@/components/admin/export-csv-button'
import { TablePage } from '@/components/admin/table-page'
import { getAdminPayments } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Payments' }

const columns = [
  { key: 'id', header: 'Payment', type: 'mono' as const },
  { key: 'bookingId', header: 'Booking', type: 'mono' as const },
  { key: 'customerName', header: 'Customer', type: 'primary' as const },
  { key: 'amount', header: 'Amount', type: 'money' as const, align: 'right' as const },
  { key: 'method', header: 'Method' },
  { key: 'reference', header: 'Reference', type: 'mono' as const },
  { key: 'status', header: 'Status', type: 'status' as const },
  { key: 'receivedAt', header: 'Received', type: 'date' as const },
]

export default async function AdminPaymentsPage() {
  const { data: payments } = await getAdminPayments()
  const rows = payments.map((payment) => ({
    id: payment.id,
    bookingId: payment.bookingId,
    customerName: payment.customerName,
    amount: payment.amount,
    method: payment.method.replace(/_/g, ' '),
    reference: payment.reference,
    status: payment.status,
    receivedAt: payment.receivedAt,
  }))

  return (
    <TablePage
      title="Payments"
      description="Payment proofs and receipts waiting for verification, alongside verified history. Verified revenue is only counted after a second staff member approves a payment."
      columns={columns}
      rows={rows}
      searchKeys={['id', 'bookingId', 'customerName', 'reference']}
      statusKey="status"
      searchPlaceholder="Search by payment, booking or reference…"
      pageSize={6}
      actions={
        <ExportCsvButton
          filename="travelos-payments.csv"
          rows={rows.map((row) => ({
            payment_id: row.id,
            booking_id: row.bookingId,
            customer: row.customerName,
            amount_inr: row.amount,
            method: row.method,
            reference: row.reference,
            status: row.status,
            received_at: row.receivedAt,
          }))}
        />
      }
      footnote="Failed card attempts are flagged for follow-up. Never confirm a booking from a screenshot alone — verify against the bank or gateway statement."
    />
  )
}
