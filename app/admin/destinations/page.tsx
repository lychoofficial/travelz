import type { Metadata } from 'next'

import { TablePage } from '@/components/admin/table-page'
import { getAdminDestinations } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Destinations' }

const columns = [
  { key: 'slug', header: 'Slug', type: 'mono' as const },
  { key: 'name', header: 'Destination', type: 'primary' as const },
  { key: 'region', header: 'Region' },
  { key: 'category', header: 'Region type' },
  { key: 'bestTime', header: 'Best time' },
  { key: 'idealDuration', header: 'Ideal duration' },
  { key: 'startingPrice', header: 'From', type: 'money' as const, align: 'right' as const },
]

export default async function AdminDestinationsPage() {
  const { data: destinations } = await getAdminDestinations()
  const rows = destinations.map((destination) => ({
    slug: destination.slug,
    name: destination.name,
    region: destination.region,
    category: destination.category === 'domestic' ? 'India' : 'International',
    bestTime: destination.bestTime,
    idealDuration: destination.idealDuration,
    startingPrice: destination.startingPrice,
  }))

  return (
    <TablePage
      title="Destinations"
      description="The destination pages that power the public site, including best-time guidance and the starting price shown on cards."
      columns={columns}
      rows={rows}
      searchKeys={['slug', 'name', 'region']}
      searchPlaceholder="Search destinations…"
      pageSize={8}
      footnote="Destination content is used by the website's destination index and filter lists."
    />
  )
}
