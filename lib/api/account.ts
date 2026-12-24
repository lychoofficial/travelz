import 'server-only'

import { redirect } from 'next/navigation'
import { cache } from 'react'

import { apiRequest, extractList, isBackendConfigured } from '@/lib/api/client'
import { getSession, type Session } from '@/lib/auth/session'
import { demoCustomer, demoCustomerBookings, demoCustomerEnquiries } from '@/lib/demo/operations'
import type { Booking, Enquiry } from '@/lib/types'

export type AccountProfile = {
  name: string
  email: string
  phone: string
  city: string
  joinedAt: string
  preferences: {
    dietary: string
    pace: string
    roomPreference: string
    communications: string
  }
}

export type AccountData = {
  source: 'demo' | 'live'
  profile: AccountProfile
  enquiries: Enquiry[]
  bookings: Booking[]
}

/**
 * Loads the signed-in customer's own records.
 * Demo sessions only exist while no backend is configured, so demo data can
 * never be shown in place of real account data on a connected deployment.
 */
export async function getAccountData(session: Session): Promise<AccountData> {
  if (session.mode === 'demo') {
    if (isBackendConfigured()) {
      throw new Error('Demo sessions are disabled while the Travel OS API is connected.')
    }
    return {
      source: 'demo',
      profile: demoCustomer,
      enquiries: demoCustomerEnquiries,
      bookings: demoCustomerBookings,
    }
  }

  const [profile, enquiryPayload, bookingPayload] = await Promise.all([
    apiRequest<AccountProfile>('/customers/me', { token: session.token }),
    apiRequest<unknown>('/customers/me/enquiries', { token: session.token }),
    apiRequest<unknown>('/customers/me/bookings', { token: session.token }),
  ])

  return {
    source: 'live',
    profile,
    enquiries: extractList<Enquiry>(enquiryPayload),
    bookings: extractList<Booking>(bookingPayload),
  }
}

/** Request-scoped loader shared by the account layout and its pages. */
export const getAccount = cache(async (): Promise<AccountData> => {
  const session = await getSession()
  if (!session) redirect('/login')
  return getAccountData(session)
})
