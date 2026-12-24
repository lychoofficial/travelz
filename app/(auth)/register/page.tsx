import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'
import { isBackendConfigured } from '@/lib/api/client'
import { getSession } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'Create an account',
  description:
    'Create a Travel OS account to keep your enquiries, quotations and bookings in one place and plan future journeys faster.',
}

export default async function RegisterPage() {
  const session = await getSession()
  if (session) redirect('/account')

  return (
    <AuthShell
      image="/images/bali.jpg"
      imageAlt="Emerald rice terraces in Bali with palms and misty hills behind"
      quote="Tell us where you dream of going. We will handle the rest — carefully, and in writing."
      attribution="Travel OS Customer Portal"
    >
      <RegisterForm backendConfigured={isBackendConfigured()} />
    </AuthShell>
  )
}
