import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AdminShell } from '@/components/admin/admin-shell'
import { isBackendConfigured } from '@/lib/api/client'
import { getAdminSession } from '@/lib/auth/admin-session'

export const metadata: Metadata = {
  title: {
    default: 'Overview',
    template: '%s · Travel OS Admin',
  },
  description: 'Travel OS Admin — operations console for enquiries, bookings, payments and suppliers.',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // With a backend connected, /admin requires a staff session. Without one the
  // console stays available in clearly-labelled demo mode.
  const session = isBackendConfigured() ? await getAdminSession() : null
  if (isBackendConfigured() && !session) {
    redirect('/admin-login')
  }

  return (
    <AdminShell
      live={Boolean(session)}
      adminName={session?.name ?? 'Demo Admin'}
      adminRole={session?.role === 'admin' ? 'Administrator' : session ? 'Staff' : 'Demo console'}
    >
      {children}
    </AdminShell>
  )
}
