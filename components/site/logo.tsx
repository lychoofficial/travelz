import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'

type LogoProps = {
  tone?: 'onLight' | 'onDark'
  className?: string
  href?: string
  compact?: boolean
  markSrc?: string
}

export function LogoMark({ className, src = '/browser-tab.png' }: { className?: string; src?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[11px]',
        className,
      )}
    >
      <Image src={src} alt="" fill sizes="48px" className="object-cover" />
    </span>
  )
}

export function Logo({ tone = 'onLight', className, href = '/', compact = false, markSrc }: LogoProps) {
  const onDark = tone === 'onDark'

  return (
    <Link
      href={href}
      aria-label="Travel OS — home"
      className={cn('group inline-flex items-center gap-2.5 rounded-xl', className)}
    >
      <LogoMark src={markSrc} className="size-10 transition-transform duration-500 group-hover:scale-105" />
      {!compact && (
        <span
          className={cn(
            'font-serif text-[1.35rem] font-medium tracking-[-0.03em]',
            onDark ? 'text-cream' : 'text-deep',
          )}
        >
          Travel OS
        </span>
      )}
    </Link>
  )
}
