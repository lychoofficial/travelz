import type { Metadata } from 'next'

import { ClosingCta } from '@/components/home/closing-cta'
import { DestinationsShowcase } from '@/components/home/destinations-showcase'
import { Experiences } from '@/components/home/experiences'
import { Hero } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { PackageShowcase } from '@/components/home/package-showcase'
import { SearchPanel } from '@/components/home/search-panel'
import { TestimonialsSection } from '@/components/home/testimonials-section'
import { WhyTravelOS } from '@/components/home/why-travel-os'
import { getDemoTestimonials, getDestinations, getPackages } from '@/lib/api/travel-os'

export const metadata: Metadata = {
  description:
    'Travel OS by Lycho Solutions — discover curated domestic and international holiday packages, get intelligent trip guidance from the Travel OS Concierge and plan with dedicated travel designers.',
}

export default async function HomePage() {
  const [destinationsResult, packagesResult] = await Promise.all([getDestinations(), getPackages()])
  const destinations = destinationsResult.data
  const packages = packagesResult.data
  const source = destinationsResult.source === 'live' && packagesResult.source === 'live' ? 'live' : 'demo'

  return (
    <>
      <Hero />
      <SearchPanel destinations={destinations.map(({ slug, name }) => ({ slug, name }))} />
      <DestinationsShowcase destinations={destinations} />
      <PackageShowcase packages={packages} source={source} />
      <WhyTravelOS />
      <Experiences />
      <HowItWorks />
      <TestimonialsSection testimonials={getDemoTestimonials()} />
      <ClosingCta />
    </>
  )
}
