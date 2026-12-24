import type { Metadata } from 'next'

import { HandoverInbox } from '@/components/admin/handover-inbox'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminConversations } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Human Handover' }

export default async function AdminHumanHandoverPage() {
  const { source, data: conversations } = await getAdminConversations()

  return (
    <>
      <PageHeader
        source={source}
        title="Human Handover"
        description="An inbox for conversations the Concierge escalated to a person. Read the full thread, assign an owner, reply and resolve."
      />
      <HandoverInbox initialConversations={conversations} />
    </>
  )
}
