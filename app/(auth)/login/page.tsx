import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { isBackendConfigured } from '@/lib/api/client'
import { getSession } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Sign in to your Travel OS customer portal to view enquiries, bookings and payment status.',
}

export default async function LoginPage() {
  const session = await getSession()
  if (session) redirect('/account')

  return (
    <AuthShell
      image="/images/maldives.jpg"
      imageAlt="Overwater villas curving around a turquoise lagoon in the Maldives"
      quote="One login for every enquiry, every quotation and every journey you have taken with us."
      attribution="Travel OS Customer Portal"
    >
      <LoginForm backendConfigured={isBackendConfigured()} />
    </AuthShell>
  )
}
