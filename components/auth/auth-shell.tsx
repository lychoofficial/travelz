import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { LogoMark } from '@/components/site/logo'

export function AuthShell({
  image,
  imageAlt,
  quote,
  attribution,
  children,
}: {
  image: string
  imageAlt: string
  quote: string
  attribution: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-deep text-cream lg:flex lg:flex-col lg:justify-between">
        <Image src={image} alt={imageAlt} fill priority sizes="45vw" className="object-cover" />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,46,41,0.82) 0%, rgba(16,46,41,0.35) 45%, rgba(16,46,41,0.92) 100%)',
          }}
        />

        <div className="relative z-10 flex items-center gap-2.5 p-10">
          <LogoMark className="size-10" />
          <div>
            <p className="font-serif text-[1.35rem] leading-none tracking-tight">Travel OS</p>
            <p className="mt-1 text-[8.5px] font-semibold tracking-[0.22em] text-cream/55 uppercase">
              By Lycho Solutions
            </p>
          </div>
        </div>

        <div className="relative z-10 p-10 xl:p-14">
          <p className="font-serif text-[clamp(1.9rem,2.9vw,2.7rem)] leading-[1.18] tracking-[-0.02em] text-cream">
            “{quote}”
          </p>
          <p className="mt-6 text-[12px] font-semibold tracking-[0.18em] text-lime uppercase">{attribution}</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-10 lg:px-14">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-forest"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to website
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <LogoMark className="size-8" />
            <span className="font-serif text-lg tracking-tight text-deep">Travel OS</span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <p className="px-5 pb-6 text-center text-[11.5px] text-muted-foreground sm:px-10">
          © 2026 Travel OS · A product by Lycho Solutions
        </p>
      </div>
    </div>
  )
}
