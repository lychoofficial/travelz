'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function SiteError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.log('[v0] Site page error:', error.message)
  }, [error])

  return (
    <section className="shell flex min-h-[70svh] flex-col items-start justify-center pt-32 pb-24">
      <p className="eyebrow text-forest">
        <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
        Something went wrong
      </p>
      <h1 className="display mt-5 max-w-[16ch] text-[clamp(2.4rem,5vw,4rem)] text-deep">
        We couldn&apos;t load this page.
      </h1>
      <p className="mt-5 flex max-w-xl items-start gap-3 text-[15px] leading-relaxed text-muted-foreground">
        <AlertCircle className="mt-1 size-5 shrink-0 text-forest" aria-hidden="true" />
        <span>
          The Travel OS API may be temporarily unreachable. Nothing was changed or booked. Try again, or
          browse packages that are already published.
        </span>
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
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
