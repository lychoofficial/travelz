import { apiRequest, extractList, isBackendConfigured } from '@/lib/api/client'
import {
  destinations as demoDestinations,
  packages as demoPackages,
  testimonials,
} from '@/lib/demo/catalog'
import type { Destination, TravelPackage } from '@/lib/types'

/**
 * Every catalogue read tells the UI where its data came from.
 * `live` → response from the FastAPI backend. `demo` → bundled sample data.
 * When a backend IS configured we never fall back to demo data silently: the
 * request error propagates so the page can show an honest error state.
 */
export type Sourced<T> = { data: T; source: 'live' | 'demo' }

export async function getPackages(): Promise<Sourced<TravelPackage[]>> {
  if (!isBackendConfigured()) {
    return { data: demoPackages, source: 'demo' }
  }
  const payload = await apiRequest<unknown>('/packages')
  return { data: extractList<TravelPackage>(payload), source: 'live' }
}

export async function getPackage(slug: string): Promise<Sourced<TravelPackage | null>> {
  if (!isBackendConfigured()) {
    return { data: demoPackages.find((pkg) => pkg.slug === slug) ?? null, source: 'demo' }
  }
  const payload = await apiRequest<TravelPackage>(`/packages/${encodeURIComponent(slug)}`)
  return { data: payload ?? null, source: 'live' }
}

export async function getDestinations(): Promise<Sourced<Destination[]>> {
  if (!isBackendConfigured()) {
    return { data: demoDestinations, source: 'demo' }
  }
  const payload = await apiRequest<unknown>('/destinations')
  return { data: extractList<Destination>(payload), source: 'live' }
}

export async function getDestination(slug: string): Promise<Sourced<Destination | null>> {
  if (!isBackendConfigured()) {
    return { data: demoDestinations.find((d) => d.slug === slug) ?? null, source: 'demo' }
  }
  const payload = await apiRequest<Destination>(`/destinations/${encodeURIComponent(slug)}`)
  return { data: payload ?? null, source: 'live' }
}

export function getDemoTestimonials() {
  return testimonials
}
