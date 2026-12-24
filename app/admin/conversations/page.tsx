import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminConversations } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Conversations' }

const columns = [
  { key: 'id', header: 'Conversation', type: 'mono' as const },
  { key: 'customerName', header: 'Customer', type: 'primary' as const },
  { key: 'channel', header: 'Channel' },
  { key: 'subject', header: 'Topic' },
  { key: 'status', header: 'Status', type: 'status' as const },
  { key: 'assignedTo', header: 'Assigned' },
  { key: 'waitingSince', header: 'Waiting since', type: 'date' as const },
]

export default async function AdminConversationsPage() {
  const { data: conversations } = await getAdminConversations()
  const rows = conversations.map((conversation) => ({
    id: conversation.id,
    customerName: conversation.customerName,
    channel: conversation.channel === 'whatsapp' ? 'WhatsApp' : 'Website chat',
    subject: conversation.subject,
    status: conversation.status,
    assignedTo: conversation.assignedTo ?? 'Unassigned',
    waitingSince: conversation.waitingSince,
  }))

  return (
    <TablePage
      title="Conversations"
      description="All Concierge and WhatsApp threads, including those handled automatically. Conversations that need a person are worked from Human Handover."
      columns={columns}
      rows={rows}
      searchKeys={['id', 'customerName', 'subject', 'assignedTo']}
      statusKey="status"
      searchPlaceholder="Search conversations…"
      pageSize={6}
      footnote="'Concierge handling' means no human has been needed yet. Nothing is escalated without a clear reason shown in the thread."
    />
  )
}
