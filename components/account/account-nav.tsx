'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  CalendarCheck,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  LogOut,
  MessageSquareText,
  UserRound,
} from 'lucide-react'

import { signOutAction } from '@/lib/auth/actions'
import { cn } from '@/lib/utils'

const items = [
  { href: '/account', label: 'Overview', icon: LayoutDashboard },
  { href: '/account/bookings', label: 'My Bookings', icon: CalendarCheck },
  { href: '/account/enquiries', label: 'My Enquiries', icon: MessageSquareText },
  { href: '/account/profile', label: 'Profile', icon: UserRound },
  { href: '/account/support', label: 'Support', icon: LifeBuoy },
]

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function AccountNav({ name, email, isDemo }: { name: string; email: string; isDemo: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const isActive = (href: string) =>
    href === '/account' ? pathname === '/account' : pathname === href || pathname.startsWith(`${href}/`)

  async function handleSignOut() {
    setSigningOut(true)
    await signOutAction()
    router.replace('/')
    router.refresh()
  }

  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="rounded-[26px] border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-forest font-serif text-[15px] text-cream"
          >
            {initials(name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-deep">{name}</p>
            <p className="truncate text-[11.5px] text-muted-foreground">{email}</p>
          </div>
        </div>

        <nav aria-label="Customer portal" className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {items.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors',
                  active ? 'bg-forest text-cream' : 'text-charcoal/75 hover:bg-sage hover:text-forest',
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-5 border-t border-border pt-4">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {isDemo
              ? 'Demo session — sign out to return to the public website.'
              : 'Signed in to your Travel OS account.'}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border text-[13px] font-medium text-charcoal/80 transition-colors hover:border-forest/30 hover:text-forest disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}
