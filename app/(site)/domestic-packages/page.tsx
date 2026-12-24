import type { Metadata } from 'next'

import { PackagesListing } from '@/components/packages/listing-page'

export const metadata: Metadata = {
  title: 'Domestic Packages',
  description:
    'Discover Travel OS domestic holiday packages across India — Kerala backwaters, Kashmir valleys, Rajasthan heritage trails, Goa beaches and the Nilgiris.',
}

export default async function DomesticPackagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  return (
    <PackagesListing
      lockedCategory="domestic"
      searchParams={params}
      eyebrow="India, thoughtfully mapped"
      title={
        <>
          Domestic packages for every kind of <span className="italic text-lime">traveller</span>.
        </>
      }
      description="Backwaters, mountains, desert forts and quiet coasts — domestic journeys designed around comfortable pacing, reliable stays and local hosts who know their region."
    />
  )
}
