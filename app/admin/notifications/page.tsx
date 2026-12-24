import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Bell, Bot, CreditCard, Inbox, MessageSquare } from 'lucide-react'

import { PageHeader } from '@/components/admin/page-header'
import { getAdminNotifications } from '@/lib/api/admin'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Notifications' }

const kindMeta = {
  enquiry: { icon: Inbox, href: '/admin/enquiries', label: 'Enquiry' },
  payment: { icon: CreditCard, href: '/admin/payments', label: 'Payment' },
  handover: { icon: MessageSquare, href: '/admin/human-handover', label: 'Handover' },
  booking: { icon: Bell, href: '/admin/bookings', label: 'Booking' },
  system: { icon: Bot, href: '/admin/reports', label: 'System' },
} as const

export default async function AdminNotificationsPage() {
  const { data: notifications } = await getAdminNotifications()
  const unread = notifications.filter((item) => !item.read).length

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Operational alerts for the team — new enquiries, payment proofs, handover requests and supplier reminders."
      />

      <div className="rounded-[24px] border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <p className="text-[13px] font-semibold text-deep">
            {unread} unread {unread === 1 ? 'alert' : 'alerts'}
          </p>
        </div>

        <ul className="divide-y divide-border">
          {notifications.map((notification) => {
            const meta = kindMeta[notification.kind as keyof typeof kindMeta] ?? kindMeta.system
            return (
              <li key={notification.id}>
                <Link
                  href={meta.href}
                  className="group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-sage/30"
                >
                  <span
                    className={
                      notification.read
                        ? 'mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-forest'
                        : 'mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-lime text-deep'
                    }
                  >
                    <meta.icon className="size-[18px]" aria-hidden="true" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-deep">{notification.title}</span>
                      {!notification.read && (
                        <span className="rounded-full bg-[#fbeeec] px-2 py-0.5 text-[10.5px] font-semibold text-[#9b3527]">
                          New
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-muted-foreground">
                      {notification.body}
                    </span>
                    <span className="mt-1.5 block text-[11px] text-muted-foreground">
                      {formatDateTime(notification.at)}
                    </span>
                  </span>

                  <ArrowUpRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-forest"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
