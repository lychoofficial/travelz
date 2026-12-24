import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Compass, HeartHandshake, Layers } from 'lucide-react'

import { Reveal } from '@/components/site/reveal'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Travel OS is a product by Lycho Solutions — an AI-powered travel agency and travel management platform built for thoughtful, transparent holiday planning.',
}

const principles = [
  {
    icon: Compass,
    title: 'Clarity before commitment',
    body: 'Inclusions, exclusions, cancellation terms and per-person pricing are shown on every package page. You should never have to ask what is missing.',
  },
  {
    icon: Layers,
    title: 'Craft over catalogue',
    body: 'We publish fewer journeys, and we know each one. Every listed package has been assembled by a designer, not imported in bulk.',
  },
  {
    icon: HeartHandshake,
    title: 'Care after booking',
    body: 'The designer who plans your trip stays reachable while you travel. One point of contact, from the first message to the flight home.',
  },
]

export default function AboutPage() {
  return (
    <div className="pb-24 lg:pb-32">
      <section className="shell pt-32 lg:pt-40">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="eyebrow text-forest">
              <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
              About Travel OS
            </p>
            <h1 className="display mt-6 text-[clamp(2.6rem,5.6vw,4.6rem)] text-deep">
              We are building a <span className="italic text-forest">better way</span> to plan travel.
            </h1>
            <p className="mt-7 max-w-xl text-[15.5px] leading-[1.8] text-charcoal/85">
              Travel OS is an AI-powered travel agency and travel management platform developed by Lycho
              Solutions. It brings intelligent trip guidance together with experienced human designers, so
              planning a holiday feels less like research and more like anticipation.
            </p>
            <p className="mt-4 max-w-xl text-[15.5px] leading-[1.8] text-charcoal/85">
              Our focus is international quality with an Indian market sensibility — transparent pricing in
              rupees, honest advice about seasons, and real people who pick up the phone.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep"
              >
                Talk to a designer
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/packages"
                className="inline-flex h-12 items-center rounded-full border border-forest/20 px-6 text-sm font-medium text-forest transition-colors hover:bg-sage"
              >
                Explore packages
              </Link>
            </div>
          </div>

          <Reveal className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[34px] bg-sage">
              <Image
                src="/images/about.jpg"
                alt="A winding coastal road at golden hour, seen from above"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 rounded-[20px] bg-deep px-5 py-4 text-cream shadow-[0_20px_50px_-25px_rgba(16,46,41,0.6)] sm:left-8">
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-lime uppercase">
                A product by
              </p>
              <p className="mt-1 font-serif text-[1.35rem] leading-none tracking-tight">Lycho Solutions</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mt-28 bg-sage/45 py-20 lg:mt-32 lg:py-24" aria-labelledby="principles-heading">
        <div className="shell">
          <Reveal>
            <p className="eyebrow text-forest">
              <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
              What we stand for
            </p>
            <h2
              id="principles-heading"
              className="display mt-5 max-w-[20ch] text-[clamp(2.2rem,4.4vw,3.5rem)] text-deep"
            >
              Three principles, <span className="italic text-forest">no exceptions</span>.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] bg-border md:grid-cols-3">
            {principles.map((principle, index) => (
              <Reveal key={principle.title} delay={index * 100} className="h-full">
                <div className="flex h-full flex-col bg-card p-7 lg:p-8">
                  <span className="inline-flex size-12 items-center justify-center rounded-full bg-sage text-forest">
                    <principle.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-serif text-[1.5rem] leading-tight tracking-tight text-deep">
                    {principle.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{principle.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="shell mt-24 lg:mt-32">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow text-forest">
              <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
              Where we are headed
            </p>
            <h2 className="display mt-5 text-[clamp(2.2rem,4.2vw,3.25rem)] text-deep">
              One intelligent journey, <span className="italic text-forest">end to end</span>.
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <div className="space-y-8">
              <div className="border-t border-border pt-6">
                <h3 className="font-serif text-[1.5rem] tracking-tight text-deep">Travel OS Concierge</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  A planning assistant that helps travellers narrow destinations, styles and budgets before a
                  designer takes over. It is designed to recommend, never to pressure — and it hands over to a
                  human the moment a question needs judgement.
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-serif text-[1.5rem] tracking-tight text-deep">A workspace for every trip</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  Enquiries, quotations, traveller details, payments and supplier confirmations live in one
                  place — so nothing gets lost between the first message and the final voucher.
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-serif text-[1.5rem] tracking-tight text-deep">
                  Built by Lycho Solutions
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  Lycho Solutions designs and develops software products. Travel OS is its travel platform —
                  engineered in-house, informed by the realities of how Indian travellers actually plan trips.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="shell mt-24 lg:mt-32">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[36px] bg-deep px-7 py-14 text-cream sm:px-12 lg:px-16 lg:py-20">
            <p className="eyebrow text-lime">
              <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
              Our promise
            </p>
            <blockquote className="mt-6 max-w-3xl font-serif text-[clamp(1.8rem,3.6vw,3rem)] leading-[1.2] tracking-[-0.02em] text-cream">
              “A holiday should feel like a holiday from the moment you start planning it — not just once
              you board the flight.”
            </blockquote>
            <p className="mt-6 text-[13px] font-semibold tracking-[0.16em] text-cream/55 uppercase">
              The Travel OS team · Lycho Solutions
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
