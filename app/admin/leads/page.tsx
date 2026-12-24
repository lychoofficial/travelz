import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminLeads } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Leads' }

const columns = [
  { key: 'id', header: 'Lead', type: 'mono' as const },
  { key: 'name', header: 'Name', type: 'primary' as const },
  { key: 'interest', header: 'Interest' },
  { key: 'stage', header: 'Stage', type: 'status' as const },
  { key: 'value', header: 'Pipeline value', type: 'money' as const, align: 'right' as const },
  { key: 'owner', header: 'Owner' },
  { key: 'createdAt', header: 'Created', type: 'date' as const },
]

export default async function AdminLeadsPage() {
  const { data: leads } = await getAdminLeads()

  return (
    <TablePage
      title="Leads"
      description="Qualified interest that has not yet become a booking request. Move a lead through stages as conversations progress."
      columns={columns}
      rows={leads}
      searchKeys={['id', 'name', 'interest', 'owner']}
      statusKey="stage"
      searchPlaceholder="Search by name, interest or owner…"
      pageSize={6}
      footnote="Pipeline value is the estimated total for all travellers on the lead."
    />
  )
}
