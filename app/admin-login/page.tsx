import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { AdminLoginForm } from '@/components/auth/admin-login-form'
import { isBackendConfigured } from '@/lib/api/client'
import { getAdminSession } from '@/lib/auth/admin-session'

export const metadata: Metadata = {
  title: 'Admin sign in',
  description: 'Staff sign-in for the Travel OS admin console.',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  if (isBackendConfigured() && (await getAdminSession())) {
    redirect('/admin')
  }

  return (
    <AuthShell
      image="/images/kashmir.jpg"
      imageAlt="A shikara on Dal Lake with the Himalayas behind it"
      quote="The console where enquiries become journeys — every booking, payment and handover in one place."
      attribution="Travel OS Admin Console"
    >
      <AdminLoginForm backendConfigured={isBackendConfigured()} />
    </AuthShell>
  )
}
