import type { Metadata } from 'next'

import { EnquiriesManager } from '@/components/admin/enquiries-manager'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminEnquiries } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Enquiries' }

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const q = Array.isArray(params.q) ? params.q[0] : params.q
  const { source, data: enquiries } = await getAdminEnquiries(q ?? '')

  return (
    <>
      <PageHeader
        source={source}
        title="Enquiries"
        description="Every request from the website, the Travel OS Concierge and WhatsApp. Open an enquiry to triage it, assign an owner and record a follow-up."
      />
      <EnquiriesManager initialEnquiries={enquiries} initialQuery={q ?? ''} />
    </>
  )
}
