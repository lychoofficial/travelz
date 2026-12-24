import type { Metadata } from 'next'

import { PackagesListing } from '@/components/packages/listing-page'

export const metadata: Metadata = {
  title: 'Holiday Packages',
  description:
    'Browse every Travel OS holiday package — domestic escapes across India and international journeys to Dubai, Bali, Singapore and the Maldives. Filter by destination, budget and duration.',
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  return (
    <PackagesListing
      searchParams={params}
      eyebrow="Travel packages"
      title={
        <>
          Find the journey that fits <span className="italic text-lime">you</span>.
        </>
      }
      description="Every package below is planned per person with stays, transfers and experiences laid out transparently. Filter by region, destination, budget or trip length to narrow the list."
    />
  )
}
