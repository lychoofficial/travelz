import Image from 'next/image'
import {
  ClipboardList,
  Compass,
  Headset,
  Receipt,
  Sparkles,
  UserRound,
} from 'lucide-react'

import { Reveal } from '@/components/site/reveal'

const features = [
  {
    icon: Compass,
    title: 'Curated travel packages',
    description: 'Small, considered itineraries — never a catalogue of every hotel on earth.',
  },
  {
    icon: Sparkles,
    title: 'Intelligent travel assistance',
    description: 'The Travel OS Concierge helps you narrow options before a designer steps in.',
  },
  {
    icon: Receipt,
    title: 'Transparent pricing',
    description: 'Inclusions, exclusions and cancellation terms are shown before you enquire.',
  },
  {
    icon: UserRound,
    title: 'Personalised recommendations',
    description: 'Suggestions based on pace, budget and who you are travelling with.',
  },
  {
    icon: Headset,
    title: 'Dedicated human support',
    description: 'One designer stays with your trip from first question to homecoming.',
  },
  {
    icon: ClipboardList,
    title: 'Hassle-free booking enquiries',
    description: 'One short form. A real reply. No payment until every detail is agreed.',
  },
]

export function WhyTravelOS() {
  return (
    <section className="py-24 lg:py-32" aria-labelledby="why-heading">
      <div className="shell grid items-center gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[34px] bg-sage">
            <Image
              src="/images/why-us.jpg"
              alt="A quiet infinity pool overlooking a misty forested valley at sunrise"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="absolute right-4 -bottom-6 w-[min(270px,78%)] rounded-[24px] bg-card p-4 shadow-[0_24px_60px_-30px_rgba(16,46,41,0.45)] sm:-right-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-lime text-deep">
                <Headset className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-deep">A designer on every trip</p>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                  Planning Mon–Sat · 9:30 AM – 7:00 PM IST
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow text-forest">
              <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
              Why Travel OS
            </p>
            <h2
              id="why-heading"
              className="display mt-5 text-[clamp(2.2rem,4.6vw,3.75rem)] text-deep"
            >
              More than a holiday.
              <br />
              <span className="italic text-forest">A better way to travel.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              We built Travel OS so planning a trip feels less like research and more like anticipation.
              Intelligent tools handle the groundwork; experienced designers make the judgement calls.
            </p>
          </Reveal>

          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {features.map((feature, index) => (
              <li key={feature.title}>
                <Reveal delay={index * 70}>
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-sage text-forest">
                    <feature.icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-sans text-[15px] font-semibold tracking-[-0.01em] text-deep">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
