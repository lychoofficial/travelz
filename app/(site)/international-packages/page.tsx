import type { Metadata } from 'next'

import { PackagesListing } from '@/components/packages/listing-page'

export const metadata: Metadata = {
  title: 'International Packages',
  description:
    'Explore Travel OS international holiday packages — Dubai, Bali, Singapore and the Maldives — with visa guidance, transfers and stays included.',
}

export default async function InternationalPackagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  return (
    <PackagesListing
      lockedCategory="international"
      searchParams={params}
      eyebrow="Beyond borders, without the friction"
      title={
        <>
          International journeys, <span className="italic text-lime">simplified</span>.
        </>
      }
      description="Visa guidance, airport transfers and stays that have been checked by our team — so the first-time international traveller and the frequent flyer get the same confident experience."
    />
  )
}
