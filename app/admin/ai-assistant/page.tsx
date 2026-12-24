import type { Metadata } from 'next'

import { AiAssistantPanel } from '@/components/admin/ai-assistant-panel'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminAiSettings } from '@/lib/api/admin'
import { getAdminSession } from '@/lib/auth/admin-session'
import { isBackendConfigured } from '@/lib/api/client'

export const metadata: Metadata = { title: 'AI Assistant' }

export default async function AdminAiAssistantPage() {
  const [{ source, data: aiSettings }] = await Promise.all([getAdminAiSettings()])
  const live = isBackendConfigured() && Boolean(await getAdminSession())

  return (
    <>
      <PageHeader
        source={source}
        title="AI Assistant"
        description="Tune how the Travel OS Concierge introduces itself, recommends packages and when it hands a conversation to a human designer."
      />
      <AiAssistantPanel initialSettings={aiSettings} live={live} />
    </>
  )
}
