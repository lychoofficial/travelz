import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Compass } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-deep text-cream">
      <Image
        src="/images/hero.jpg"
        alt="A traditional houseboat drifting through palm-lined Kerala backwaters at dawn"
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns object-cover object-[58%_55%]"
      />
      <div aria-hidden="true" className="absolute inset-0 photo-scrim-strong" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-deep/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-deep via-deep/55 to-transparent"
      />

      <div className="shell relative z-10 pt-40 pb-36 lg:pb-44">
        <p className="eyebrow animate-fade-up text-lime">
          <Compass className="size-4" aria-hidden="true" />
          Curated journeys · Intelligent planning
        </p>

        <h1
          className="display mt-7 max-w-[15ch] text-[clamp(2.9rem,7.4vw,6.25rem)] text-cream animate-fade-up"
          style={{ animationDelay: '120ms' }}
        >
          Your World.
          <br />
          <span className="italic text-lime">One Intelligent</span> Journey.
        </h1>

        <p
          className="mt-7 max-w-xl text-[15px] leading-relaxed text-cream/80 animate-fade-up sm:text-base"
          style={{ animationDelay: '240ms' }}
        >
          Discover extraordinary destinations and thoughtfully curated holidays. From relaxing escapes to
          unforgettable adventures, Travel OS makes every journey easier.
        </p>

        <div
          className="mt-9 flex flex-wrap items-center gap-3 animate-fade-up"
          style={{ animationDelay: '360ms' }}
        >
          <Link
            href="/packages"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-deep transition-colors hover:bg-lime/85"
          >
            Explore Packages
            <ArrowUpRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-full border border-cream/25 bg-cream/10 px-6 text-sm font-medium text-cream backdrop-blur-md transition-colors hover:bg-cream/20"
          >
            Plan Your Trip
          </Link>
        </div>
      </div>
    </section>
  )
}
