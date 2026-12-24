'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

import { Logo } from '@/components/site/logo'
import { cn } from '@/lib/utils'
import { siteConfig } from '@/lib/site'

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const isHome = pathname === '/'
  const overlay = isHome && !scrolled

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[padding,background-color,border-color,box-shadow] duration-500',
          overlay
            ? 'border-b border-transparent bg-transparent py-5 text-cream'
            : 'glass border-b border-border/70 py-3 text-foreground shadow-[0_1px_24px_rgba(16,46,41,0.06)]',
        )}
      >
        <div className="shell flex items-center justify-between gap-6">
          <Logo
            tone={overlay ? 'onDark' : 'onLight'}
            markSrc={overlay ? '/lycho-mark.png' : '/browser-tab.png'}
            className="shrink-0"
          />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {siteConfig.nav.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors',
                    overlay
                      ? active
                        ? 'text-cream'
                        : 'text-cream/75 hover:text-cream'
                      : active
                        ? 'text-forest'
                        : 'text-charcoal/70 hover:text-forest',
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full transition-opacity',
                      overlay ? 'bg-lime' : 'bg-forest',
                      active ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              href="/login"
              className={cn(
                'inline-flex h-11 items-center rounded-full px-4 text-[13.5px] font-medium transition-colors',
                overlay ? 'text-cream/85 hover:bg-cream/10 hover:text-cream' : 'text-forest hover:bg-sage',
              )}
            >
              Login
            </Link>
            <Link
              href="/contact"
              className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-lime px-5 text-[13.5px] font-semibold text-deep transition-colors hover:bg-lime/85"
            >
              Plan Your Trip
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
            className={cn(
              'inline-flex size-11 items-center justify-center rounded-full border transition-colors lg:hidden',
              overlay
                ? 'border-cream/25 bg-cream/10 text-cream backdrop-blur-md'
                : 'border-border bg-card text-forest',
            )}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Mobile navigation sheet */}
      <div
        className={cn(
          'fixed inset-0 z-[70] lg:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className={cn(
            'absolute inset-0 bg-deep/50 backdrop-blur-sm transition-opacity duration-300',
            open ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={cn(
            'absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-cream shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
            open ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-6 py-5">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-forest"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-4">
            <ul className="divide-y divide-border/80">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between py-4 font-serif text-[1.6rem] leading-none tracking-tight',
                      isActive(item.href) ? 'text-forest' : 'text-charcoal/85',
                    )}
                  >
                    {item.label}
                    <ArrowUpRight className="size-5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid gap-2.5 border-t border-border px-6 py-6">
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-full bg-lime text-sm font-semibold text-deep"
            >
              Plan Your Trip
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-full border border-forest/20 bg-card text-sm font-medium text-forest"
            >
              Login
            </Link>
            <p className="pt-2 text-center text-[11px] tracking-wide text-muted-foreground">
              Travel OS
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
