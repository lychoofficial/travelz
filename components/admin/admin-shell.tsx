'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bot,
  BriefcaseBusiness,
  CreditCard,
  FileText,
  Handshake,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PlaneTakeoff,
  Receipt,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

import { DataBadge } from '@/components/site/data-badge'
import { adminSignOutAction } from '@/lib/auth/admin-actions'
import { cn } from '@/lib/utils'

const navGroups: { label: string; items: { href: string; label: string; icon: LucideIcon }[] }[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/enquiries', label: 'Enquiries', icon: FileText },
      { href: '/admin/bookings', label: 'Bookings', icon: BriefcaseBusiness },
      { href: '/admin/customers', label: 'Customers', icon: Users },
    ],
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/conversations', label: 'Handover inbox', icon: MessageSquare },
      { href: '/admin/departures', label: 'Departures', icon: PlaneTakeoff },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
      { href: '/admin/refunds', label: 'Refunds', icon: Wallet },
    ],
  },
  {
    label: 'Manage',
    items: [
      { href: '/admin/packages', label: 'Packages', icon: Package },
      { href: '/admin/pricing', label: 'Pricing rules', icon: Receipt },
      { href: '/admin/suppliers', label: 'Suppliers', icon: Handshake },
      { href: '/admin/staff', label: 'Staff', icon: Users },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/ai-assistant', label: 'AI assistant', icon: Bot },
      { href: '/admin/reports', label: 'Reports', icon: FileText },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export function AdminShell({
  children,
  live,
  adminName,
  adminRole,
}: {
  children: React.ReactNode
  live: boolean
  adminName: string
  adminRole: string
}) {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

  const handleSignOut = async () => {
    await adminSignOutAction()
    router.push('/admin-login')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <span className="flex size-8 items-center justify-center rounded-[10px] bg-forest text-cream">
            <LayoutDashboard className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-serif text-[15px] leading-none tracking-tight text-deep">Travel OS</p>
            <p className="mt-1 text-[9px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Admin console
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-2 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                {group.label}
              </p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = isActive(href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors',
                          active
                            ? 'bg-forest/10 text-forest'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-cream">
              {adminName
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-foreground">{adminName}</p>
              <p className="truncate text-[11px] text-muted-foreground">{adminRole}</p>
            </div>
            {live && (
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <Link
            href="/"
            className="mt-3 block px-1 text-[12px] font-medium text-muted-foreground transition-colors hover:text-forest"
          >
            ← Back to website
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-forest text-cream">
            <LayoutDashboard className="size-3.5" aria-hidden="true" />
          </span>
          <span className="font-serif text-[15px] tracking-tight text-deep">Travel OS Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <DataBadge source={live ? 'live' : 'demo'} label={live ? 'Live data' : 'Demo data'} />
          {live && (
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Sign out"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-card/95 px-2 py-1.5 backdrop-blur lg:hidden"
        aria-label="Admin quick navigation"
      >
        {navGroups.flatMap((group) => group.items).slice(0, 5).map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium',
                active ? 'text-forest' : 'text-muted-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label.split(' ')[0]}
            </Link>
          )
        })}
      </nav>

      <main className="pb-20 lg:pb-0 lg:pl-64">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
