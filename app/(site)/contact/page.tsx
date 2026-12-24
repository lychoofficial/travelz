import type { Metadata } from 'next'
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'

import { ContactForm } from '@/components/site/contact-form'
import { Reveal } from '@/components/site/reveal'
import { siteConfig, whatsappLink } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Talk to a Travel OS designer about your next trip. Call, WhatsApp or email us — or send a message and we will reply within one working day.',
}

export default function ContactPage() {
  const whatsapp = whatsappLink('Hi Travel OS, I would like help planning a trip.')

  return (
    <>
      <section className="grain relative overflow-hidden bg-deep pt-36 pb-16 text-cream lg:pt-44 lg:pb-20">
        <div className="shell relative z-10">
          <p className="eyebrow text-lime">
            <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
            Contact Travel OS
          </p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="display max-w-[16ch] text-[clamp(2.6rem,5.8vw,4.5rem)] text-cream">
              Tell us where you&apos;d like to <span className="italic text-lime">go</span>.
            </h1>
            <p className="max-w-md text-[14.5px] leading-relaxed text-cream/70 lg:pb-1">
              One short message is enough to start. A designer will come back with ideas, honest pricing and
              no obligation to book.
            </p>
          </div>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <h2 className="font-serif text-[clamp(1.9rem,3.4vw,2.6rem)] leading-tight tracking-tight text-deep">
              We are easier to reach than you think.
            </h2>
            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-muted-foreground">
              Prefer to talk it through? Call or message us during planning hours and ask for a travel
              designer — you will not be passed around a call centre.
            </p>

            <ul className="mt-9 space-y-3">
              <li>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="group flex items-start gap-4 rounded-[22px] border border-border bg-card p-5 transition-colors hover:border-forest/40"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
                    <Phone className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Call us
                    </span>
                    <span className="mt-1 block text-[15px] font-semibold text-deep">
                      {siteConfig.contact.phone}
                    </span>
                    <span className="mt-1 block text-[12.5px] text-muted-foreground">
                      {siteConfig.contact.hours}
                    </span>
                  </span>
                </a>
              </li>

              <li>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-start gap-4 rounded-[22px] border border-border bg-card p-5 transition-colors hover:border-forest/40"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
                    <MessageCircle className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      WhatsApp
                    </span>
                    <span className="mt-1 block text-[15px] font-semibold text-deep">
                      Message a designer
                    </span>
                    <span className="mt-1 block text-[12.5px] text-muted-foreground">
                      Share dates and screenshots — usually replies within minutes
                    </span>
                  </span>
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="group flex items-start gap-4 rounded-[22px] border border-border bg-card p-5 transition-colors hover:border-forest/40"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
                    <Mail className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Email
                    </span>
                    <span className="mt-1 block text-[15px] font-semibold text-deep">
                      {siteConfig.contact.email}
                    </span>
                    <span className="mt-1 block text-[12.5px] text-muted-foreground">
                      Replies within one working day
                    </span>
                  </span>
                </a>
              </li>
            </ul>

            <div className="mt-6 flex items-start gap-4 rounded-[22px] bg-sage/60 p-5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-forest">
                <MapPin className="size-[18px]" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Office
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-charcoal/85">{siteConfig.contact.address}</p>
                <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  Visits by appointment
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-[30px] border border-border bg-card p-6 sm:p-9">
              <h2 className="font-serif text-[1.9rem] leading-tight tracking-tight text-deep">
                Plan your trip
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                Share a few details and we will take it from there. No payment is requested at this stage.
              </p>
              <div className="mt-7">
                <ContactForm defaultSubject="Planning a trip" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
