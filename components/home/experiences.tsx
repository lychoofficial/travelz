import Link from 'next/link'
import {
  ArrowUpRight,
  HeartHandshake,
  Mountain,
  Palmtree,
  TentTree,
  Users,
  Waves,
} from 'lucide-react'

import { Reveal } from '@/components/site/reveal'

const experiences = [
  {
    icon: Users,
    title: 'Family Holidays',
    blurb: 'Room to breathe, easy pacing and stays that genuinely welcome children.',
    query: 'family',
  },
  {
    icon: HeartHandshake,
    title: 'Honeymoon',
    blurb: 'Privacy, quiet luxury and a few thoughtful details you did not have to ask for.',
    query: 'honeymoon',
  },
  {
    icon: TentTree,
    title: 'Adventure',
    blurb: 'Trails, water, altitude — days that feel earned and stories that last.',
    query: 'adventure',
  },
  {
    icon: Waves,
    title: 'Beach Escapes',
    blurb: 'Warm water, slow mornings and the good kind of nothing to do.',
    query: 'beach',
  },
  {
    icon: Mountain,
    title: 'Mountain Retreats',
    blurb: 'Cool air, wide views and hill-town days without the rush.',
    query: 'mountain',
  },
  {
    icon: Palmtree,
    title: 'Group Tours',
    blurb: 'Shared itineraries for friends, milestones and teams — one plan, no chaos.',
    query: 'group',
  },
]

export function Experiences() {
  return (
    <section className="grain relative overflow-hidden bg-deep py-24 text-cream lg:py-28" aria-labelledby="experiences-heading">
      <div className="shell relative z-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <Reveal>
            <p className="eyebrow text-lime">
              <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
              Travel experiences
            </p>
            <h2
              id="experiences-heading"
              className="display mt-5 max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.5rem)] text-cream"
            >
              However you travel, there is a <span className="italic text-lime">way</span> here.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-md text-sm leading-relaxed text-cream/65 lg:justify-self-end">
              Tell us who is coming and what the trip is for. We shape the itinerary around that — not the
              other way round.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((item, index) => (
            <li key={item.title} className="group border-t border-cream/15 pt-6 transition-colors hover:border-lime/70">
              <Reveal delay={(index % 3) * 80}>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-cream/8 text-lime">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <Link
                    href={`/packages?style=${item.query}`}
                    aria-label={`Explore ${item.title} packages`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-cream/20 text-cream/70 transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-deep"
                  >
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <h3 className="mt-5 font-serif text-[1.7rem] leading-tight tracking-tight text-cream">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-[34ch] text-[13.5px] leading-relaxed text-cream/60">{item.blurb}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
