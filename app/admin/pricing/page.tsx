import type { Metadata } from 'next'

import { PageHeader } from '@/components/admin/page-header'
import { PricingPanel } from '@/components/admin/pricing-panel'
import { getAdminPricingRules } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Pricing' }

export default async function AdminPricingPage() {
  const { source, data: pricingRules } = await getAdminPricingRules()

  return (
    <>
      <PageHeader
        source={source}
        title="Pricing"
        description="Margin, seasonal and group rules that shape quotations. Enable or disable a rule to see how quoting behaviour changes."
      />
      <PricingPanel initialRules={pricingRules} />
    </>
  )
}
