import Link from 'next/link'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'

import { Logo } from '@/components/site/logo'
import { siteConfig } from '@/lib/site'

const supportLinks = [
  { label: 'Contact us', href: '/contact' },
  { label: 'Customer sign in', href: '/login' },
  { label: 'My enquiries', href: '/account/enquiries' },
  { label: 'My bookings', href: '/account/bookings' },
]

const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'X', href: 'https://x.com' },
]

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Cancellation Policy', href: '/cancellation-policy' },
]

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-deep text-cream">
      <div className="shell pt-16 pb-10 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr_1fr_1.1fr]">
          <div>
            <Logo tone="onDark" markSrc="/lycho-mark.png" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">
              Extraordinary destinations, thoughtfully curated holidays and intelligent travel planning — from
              enquiry to homecoming.
            </p>
            <div className="mt-6 flex items-center gap-4 text-[13px] text-cream/40">
              {socialLinks.map((social) => (
                <span
                  key={social.label}
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-1"
                >
                  {social.label}
                  <ArrowUpRight className="size-3.5" />
                </span>
              ))}
            </div>
          </div>

          <FooterColumn title="Destinations">
            {siteConfig.footer.destinations.map((name) => (
              <FooterLink key={name} href={`/destinations/${name.toLowerCase()}`}>
                {name}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Travel categories">
            {siteConfig.footer.experiences.map((name) => (
              <li key={name}>
                <Link
                  href={`/packages?style=${encodeURIComponent(name.toLowerCase().split(' ')[0])}`}
                  className="text-[13.5px] text-cream/65 transition-colors hover:text-lime"
                >
                  {name}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <div className="space-y-8">
            <FooterColumn title="Customer support">
              {supportLinks.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </FooterColumn>

            <div className="space-y-2.5 text-[13px] text-cream/40">
              <span className="flex cursor-not-allowed items-center gap-2.5" aria-disabled="true">
                <Phone className="size-4 text-lime" aria-hidden="true" />
                {siteConfig.contact.phone}
              </span>
              <span className="flex cursor-not-allowed items-center gap-2.5" aria-disabled="true">
                <Mail className="size-4 text-lime" aria-hidden="true" />
                {siteConfig.contact.email}
              </span>
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
                {siteConfig.contact.address}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-cream/12 pt-7">
          <div className="flex flex-col gap-4 text-[12.5px] text-cream/55 md:flex-row md:items-center md:justify-between">
            <p>© 2026 Travel OS. Developed by Lycho Solutions.</p>
            <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {legalLinks.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-lime">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] text-cream/45 uppercase">{title}</h3>
      <ul className="mt-5 space-y-2.5">{children}</ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[13.5px] text-cream/65 transition-colors hover:text-lime">
        {children}
      </Link>
    </li>
  )
}
