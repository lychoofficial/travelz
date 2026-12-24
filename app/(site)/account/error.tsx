'use client'

import { useEffect } from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function AccountError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.log('[v0] Account portal error:', error.message)
  }, [error])

  return (
    <div className="flex flex-col items-start rounded-[28px] border border-destructive/20 bg-card p-8">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-serif text-3xl tracking-tight text-deep">We couldn&apos;t load your account</h1>
      <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
        The Travel OS API did not respond with your account details. This usually means the backend is
        temporarily unreachable or your session has expired. Nothing has been changed.
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-deep"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <a
          href="/login"
          className="inline-flex h-11 items-center rounded-full border border-forest/20 px-5 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Sign in again
        </a>
      </div>
    </div>
  )
}
