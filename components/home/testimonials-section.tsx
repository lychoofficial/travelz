'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react'

import { DataBadge } from '@/components/site/data-badge'
import type { Testimonial } from '@/lib/types'
import { cn } from '@/lib/utils'

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0)
  const total = testimonials.length
  const active = testimonials[index]

  const go = (direction: 1 | -1) => setIndex((current) => (current + direction + total) % total)

  return (
    <section className="pb-24 lg:pb-32" aria-labelledby="testimonials-heading">
      <div className="shell">
        <div className="relative overflow-hidden rounded-[36px] bg-sage px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
          <Quote
            className="pointer-events-none absolute -top-4 right-6 size-40 text-forest/[0.06] lg:size-56"
            aria-hidden="true"
          />

          <div className="relative max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow text-forest">
                <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
                Traveller stories
              </p>
              <DataBadge source="demo" label="Sample reviews" />
            </div>

            <h2 id="testimonials-heading" className="sr-only">
              What travellers say about Travel OS
            </h2>

            <div aria-live="polite" className="min-h-[13rem] sm:min-h-[11rem]">
              <blockquote key={index} className="mt-8 animate-fade-in">
                <p className="font-serif text-[clamp(1.45rem,2.9vw,2.35rem)] leading-[1.28] tracking-[-0.02em] text-deep text-pretty">
                  “{active.quote}”
                </p>
                <footer className="mt-8 flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 items-center justify-center rounded-full bg-forest font-serif text-lg text-cream"
                  >
                    {active.author.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-deep">{active.author}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                      {active.location} · {active.trip}
                    </p>
                  </div>
                </footer>
              </blockquote>
            </div>

            <div className="mt-10 flex items-center justify-between gap-6">
              <div className="flex items-center gap-2" role="tablist" aria-label="Choose a review">
                {testimonials.map((item, dotIndex) => (
                  <button
                    key={item.author}
                    type="button"
                    role="tab"
                    aria-selected={dotIndex === index}
                    aria-label={`Review ${dotIndex + 1} of ${total} — ${item.author}`}
                    onClick={() => setIndex(dotIndex)}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      dotIndex === index ? 'w-8 bg-forest' : 'w-3 bg-forest/20 hover:bg-forest/40',
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous review"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-forest/15 bg-cream text-forest transition-colors hover:bg-forest hover:text-cream"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next review"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-forest/15 bg-cream text-forest transition-colors hover:bg-forest hover:text-cream"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
