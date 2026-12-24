import Link from 'next/link'
import { ArrowUpRight, Compass } from 'lucide-react'

export default function SiteNotFound() {
  return (
    <section className="shell flex min-h-[70svh] flex-col items-start justify-center pt-32 pb-24">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-sage text-forest">
        <Compass className="size-6" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-7 text-forest">
        <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
        Page not found
      </p>
      <h1 className="display mt-5 max-w-[16ch] text-[clamp(2.4rem,5vw,4rem)] text-deep">
        This route isn&apos;t on our map.
      </h1>
      <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
        The page may have moved, or the package you were looking for is no longer published. Our designers can
        still help you plan something similar.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/packages"
          className="group inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep"
        >
          Browse packages
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full border border-forest/20 px-6 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Back to home
        </Link>
      </div>
    </section>
  )
}
