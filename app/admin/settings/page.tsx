import type { Metadata } from 'next'

import { PageHeader } from '@/components/admin/page-header'
import { SettingsPanel } from '@/components/admin/settings-panel'
import { getAdminSettings } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Settings' }

export default async function AdminSettingsPage() {
  const { source, data: settings } = await getAdminSettings()

  return (
    <>
      <PageHeader
        source={source}
        title="Settings"
        description="Organisation details, notification preferences and booking defaults for the Travel OS admin console."
      />
      <SettingsPanel initialSettings={settings} />
    </>
  )
}
