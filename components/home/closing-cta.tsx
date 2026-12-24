import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Phone } from 'lucide-react'

import { Reveal } from '@/components/site/reveal'
import { siteConfig } from '@/lib/site'

export function ClosingCta() {
  return (
    <section className="pb-24 lg:pb-32" aria-labelledby="cta-heading">
      <div className="shell">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[36px] bg-deep text-cream">
            <Image
              src="/images/about.jpg"
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-cover object-[70%_50%] opacity-60"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg, rgba(16,46,41,0.97) 0%, rgba(16,46,41,0.9) 42%, rgba(16,46,41,0.35) 78%, rgba(16,46,41,0.5) 100%)',
              }}
            />

            <div className="relative z-10 max-w-2xl px-7 py-16 sm:px-12 lg:px-16 lg:py-24">
              <p className="eyebrow text-lime">
                <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
                Start planning
              </p>
              <h2
                id="cta-heading"
                className="display mt-6 text-[clamp(2.3rem,5vw,4.1rem)] text-cream"
              >
                Your next unforgettable journey <span className="italic text-lime">starts here.</span>
              </h2>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cream/70">
                Tell us a little about the trip you have in mind. A Travel OS designer will reply with
                honest ideas, clear pricing and no pressure to book.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-deep transition-colors hover:bg-lime/85"
                >
                  Plan My Trip
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <span
                  aria-disabled="true"
                  className="inline-flex h-12 cursor-not-allowed items-center gap-2 rounded-full border border-cream/25 bg-cream/10 px-6 text-sm font-medium text-cream/50 backdrop-blur-md"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {siteConfig.contact.phone}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
