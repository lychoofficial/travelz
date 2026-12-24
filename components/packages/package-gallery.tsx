'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Expand } from 'lucide-react'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export function PackageGallery({ images, name }: { images: string[]; name: string }) {
  const gallery = images.length ? images : ['/images/hero.jpg']
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)

  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-[1.65fr_1fr] sm:grid-rows-2">
        <div className="relative aspect-[16/11] overflow-hidden rounded-[26px] bg-sage sm:row-span-2 sm:aspect-auto sm:min-h-[380px]">
          <Image
            key={gallery[active]}
            src={gallery[active]}
            alt={`${name} — view ${active + 1} of ${gallery.length}`}
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="animate-fade-in object-cover"
          />
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="absolute right-4 bottom-4 inline-flex h-10 items-center gap-2 rounded-full bg-deep/70 px-4 text-[12.5px] font-medium text-cream backdrop-blur-md transition-colors hover:bg-deep"
          >
            <Expand className="size-4" aria-hidden="true" />
            View gallery
          </button>
        </div>

        {gallery.slice(1, 3).map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActive(index + 1)}
            aria-label={`Show image ${index + 2} of ${gallery.length}`}
            className={cn(
              'group relative hidden overflow-hidden rounded-[22px] bg-sage sm:block',
              active === index + 1 && 'ring-2 ring-forest ring-offset-2 ring-offset-background',
            )}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="30vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {index === 1 && gallery.length > 3 && (
              <span className="absolute inset-0 flex items-center justify-center bg-deep/50 text-sm font-semibold text-cream">
                +{gallery.length - 3} more
              </span>
            )}
          </button>
        ))}
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto sm:hidden">
          {gallery.map((image, index) => (
            <button
              key={`${image}-thumb-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${gallery.length}`}
              aria-current={active === index}
              className={cn(
                'relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-sage',
                active === index && 'ring-2 ring-forest',
              )}
            >
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="max-w-5xl border-none bg-deep/95 p-3 text-cream sm:p-4">
          <DialogTitle className="sr-only">{name} gallery</DialogTitle>
          <div className="space-y-3">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-deep">
              <Image
                src={gallery[active]}
                alt={`${name} — view ${active + 1} of ${gallery.length}`}
                fill
                sizes="90vw"
                className="object-cover"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto px-1 pb-1">
              {gallery.map((image, index) => (
                <button
                  key={`${image}-lightbox-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show image ${index + 1} of ${gallery.length}`}
                  aria-current={active === index}
                  className={cn(
                    'relative h-16 w-24 shrink-0 overflow-hidden rounded-xl',
                    active === index ? 'ring-2 ring-lime' : 'opacity-60 hover:opacity-100',
                  )}
                >
                  <Image src={image} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
