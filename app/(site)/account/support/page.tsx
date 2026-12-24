import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock3, Mail, MessageCircle, Phone } from 'lucide-react'

import { siteConfig, whatsappLink } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Support',
}

const faqs = [
  {
    question: 'How long does it take to receive a quotation?',
    answer:
      'Most enquiries are answered within one working day. If your dates are close (inside 7 days) or the trip is complex, a designer may call you to confirm details first.',
  },
  {
    question: 'When do I need to pay?',
    answer:
      'Only after you accept a written quotation. The payment schedule — usually a deposit to confirm suppliers, with the balance due before departure — is stated in the quotation.',
  },
  {
    question: 'Can I change a traveller name after booking?',
    answer:
      'Often yes, subject to supplier rules. Airlines and permit-based destinations (such as certain Kashmir routes) restrict name changes, so tell us as early as possible.',
  },
  {
    question: 'How do refunds work?',
    answer:
      'Approved refunds go back to the original payment method within 10 working days. The amount depends on when you cancel — our cancellation policy explains every window.',
  },
]

export default function AccountSupportPage() {
  return (
    <div className="space-y-7">
      <header>
        <p className="eyebrow text-forest">
          <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
          Support
        </p>
        <h1 className="display mt-3 text-[clamp(2.1rem,4vw,2.8rem)] text-deep">We are here while you travel</h1>
        <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          Planning hours are Monday to Saturday, 9:30 AM – 7:00 PM IST. If you are on-trip, your designer’s
          direct number is on your booking confirmation.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={siteConfig.contact.phoneHref}
          className="group rounded-[24px] border border-border bg-card p-6 transition-colors hover:border-forest/40"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
            <Phone className="size-[18px]" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-sans text-[15px] font-semibold text-deep">Call us</h2>
          <p className="mt-1 text-[13.5px] text-forest">{siteConfig.contact.phone}</p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{siteConfig.contact.hours}</p>
        </a>

        <a
          href={whatsappLink('Hi Travel OS, I need help with my booking.')}
          target="_blank"
          rel="noreferrer noopener"
          className="group rounded-[24px] border border-border bg-card p-6 transition-colors hover:border-forest/40"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
            <MessageCircle className="size-[18px]" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-sans text-[15px] font-semibold text-deep">WhatsApp</h2>
          <p className="mt-1 text-[13.5px] text-forest">Fastest for quick questions</p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Send your booking ID with your question
          </p>
        </a>

        <a
          href={`mailto:${siteConfig.contact.email}`}
          className="group rounded-[24px] border border-border bg-card p-6 transition-colors hover:border-forest/40"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
            <Mail className="size-[18px]" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-sans text-[15px] font-semibold text-deep">Email</h2>
          <p className="mt-1 text-[13.5px] text-forest">{siteConfig.contact.email}</p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">Best for documents and invoices</p>
        </a>

        <div className="rounded-[24px] bg-sage/60 p-6">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-card text-forest">
            <Clock3 className="size-[18px]" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-sans text-[15px] font-semibold text-deep">On-trip emergencies</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Each confirmed booking includes an out-of-hours number for urgent travel issues. It is printed on
            your booking confirmation.
          </p>
        </div>
      </div>

      <section className="rounded-[26px] border border-border bg-card p-6 sm:p-7">
        <h2 className="font-serif text-[1.5rem] tracking-tight text-deep">Common questions</h2>
        <div className="mt-4 divide-y divide-border">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-4 first:pt-2 last:pb-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[14.5px] font-semibold text-deep">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[18px] leading-none text-forest transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3 text-[13px]">
        <Link
          href="/cancellation-policy"
          className="rounded-full border border-border bg-card px-4 py-2 font-medium text-forest transition-colors hover:border-forest/40"
        >
          Cancellation policy
        </Link>
        <Link
          href="/terms"
          className="rounded-full border border-border bg-card px-4 py-2 font-medium text-forest transition-colors hover:border-forest/40"
        >
          Terms &amp; Conditions
        </Link>
        <Link
          href="/privacy"
          className="rounded-full border border-border bg-card px-4 py-2 font-medium text-forest transition-colors hover:border-forest/40"
        >
          Privacy Policy
        </Link>
      </div>
    </div>
  )
}
