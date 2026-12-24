'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, MessageCircle, Phone, SendHorizontal, X } from 'lucide-react'

import { LogoMark } from '@/components/site/logo'
import { formatINR } from '@/lib/format'
import { cn } from '@/lib/utils'

type Recommendation = {
  slug: string
  name: string
  destination: string
  duration: string
  price: number
  image: string
}

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  demo?: boolean
  recommendations?: Recommendation[]
  isError?: boolean
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hello! Welcome to Travel OS. Where would you love to travel next?',
}

const SUGGESTIONS = [
  'Find a family holiday.',
  'Explore international packages.',
  'Plan a honeymoon.',
  'Find trips under ₹30,000.',
]

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export function Concierge() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const demoMode = messages.some((message) => message.demo)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 200)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, sending, open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim()
      if (!text || sending) return

      const userMessage: Message = { id: newId(), role: 'user', content: text }
      const nextMessages = [...messages, userMessage]
      setMessages(nextMessages)
      setInput('')
      setSending(true)

      try {
        const response = await fetch('/api/concierge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextMessages
              .filter((message) => !message.isError)
              .map((message) => ({ role: message.role, content: message.content })),
          }),
        })

        const payload = (await response.json().catch(() => null)) as
          | {
              reply?: string
              recommendations?: Recommendation[]
              demo?: boolean
              notice?: string
              error?: string
            }
          | null

        if (!response.ok || !payload?.reply) {
          setMessages((current) => [
            ...current,
            {
              id: newId(),
              role: 'assistant',
              isError: true,
              content:
                payload?.error ??
                'The concierge service could not be reached. Please try again, or message a designer on WhatsApp.',
            },
          ])
          return
        }

        setMessages((current) => [
          ...current,
          {
            id: newId(),
            role: 'assistant',
            content: payload.reply as string,
            demo: payload.demo,
            recommendations: payload.recommendations ?? [],
          },
        ])
      } catch {
        setMessages((current) => [
          ...current,
          {
            id: newId(),
            role: 'assistant',
            isError: true,
            content:
              'The concierge service could not be reached. Please check your connection and try again.',
          },
        ])
      } finally {
        setSending(false)
      }
    },
    [messages, sending],
  )

  const showSuggestions = messages.length === 1 && !sending

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="concierge-panel"
        aria-label={open ? 'Close Travel OS Concierge' : 'Open Travel OS Concierge'}
        className={cn(
          'fixed right-4 bottom-4 z-[65] inline-flex size-14 items-center justify-center rounded-full bg-forest text-cream shadow-[0_18px_40px_-12px_rgba(16,46,41,0.65)] transition-all duration-300 hover:bg-deep focus-visible:outline-cream sm:right-6 sm:bottom-6',
          open && 'pointer-events-none scale-90 opacity-0',
        )}
      >
        <MessageCircle className="size-6" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute top-0 right-0.5 size-3.5 rounded-full border-2 border-cream bg-lime"
        />
      </button>

      <section
        id="concierge-panel"
        role="dialog"
        aria-modal="false"
        aria-label="Travel OS Concierge"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'fixed inset-x-3 top-[72px] bottom-3 z-[66] flex flex-col overflow-hidden rounded-[28px] border border-border/70 bg-cream shadow-[0_40px_100px_-30px_rgba(16,46,41,0.6)] transition-all duration-300 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-24 sm:h-[640px] sm:w-[404px] sm:max-h-[calc(100dvh-8rem)]',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-4 scale-[0.97] opacity-0',
        )}
      >
        <header className="flex items-center gap-3 bg-deep px-5 py-4 text-cream">
          <LogoMark className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold tracking-tight">Travel OS Concierge</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-cream/60">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
              Guided trip planning · replies in moments
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close Travel OS Concierge"
            className="inline-flex size-9 items-center justify-center rounded-full bg-cream/10 text-cream transition-colors hover:bg-cream/20"
          >
            <X className="size-4.5" aria-hidden="true" />
          </button>
        </header>

        {demoMode && (
          <p className="border-b border-[#e6d9a8] bg-[#fbf5df] px-5 py-2 text-[11px] leading-relaxed font-medium text-[#7a5d0a]">
            Demo mode — replies are matched from sample package data, not an AI model.
          </p>
        )}

        <div
          ref={scrollRef}
          className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-5"
          aria-live="polite"
          aria-atomic="false"
        >
          {messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-forest px-4 py-2.5 text-[13.5px] leading-relaxed text-cream">
                  {message.content}
                </p>
              </div>
            ) : (
              <div key={message.id} className="flex gap-2.5">
                <LogoMark className="mt-0.5 size-8 shrink-0" />
                <div className="min-w-0 max-w-[86%]">
                  <div
                    className={cn(
                      'rounded-2xl rounded-tl-md border px-4 py-3 text-[13.5px] leading-relaxed',
                      message.isError
                        ? 'border-destructive/25 bg-destructive/5 text-destructive'
                        : 'border-border bg-card text-charcoal',
                    )}
                  >
                    <p>{message.content}</p>
                  </div>

                  {message.demo && (
                    <p className="mt-1.5 px-1 text-[10.5px] font-medium tracking-wide text-[#8a6a0d]">
                      Demo response · not generated by an AI model
                    </p>
                  )}

                  {message.recommendations && message.recommendations.length > 0 && (
                    <ul className="mt-2.5 space-y-2">
                      {message.recommendations.map((pkg) => (
                        <li key={pkg.slug}>
                          <Link
                            href={`/packages/${pkg.slug}`}
                            onClick={() => setOpen(false)}
                            className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-2 transition-colors hover:border-forest/40 hover:bg-sage/60"
                          >
                            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sage">
                              <Image src={pkg.image} alt="" fill sizes="56px" className="object-cover" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-semibold text-deep">
                                {pkg.name}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                                {pkg.destination} · {pkg.duration}
                              </span>
                              <span className="mt-0.5 block text-[12px] font-semibold text-forest">
                                {formatINR(pkg.price)} <span className="font-normal text-muted-foreground">/ person</span>
                              </span>
                            </span>
                            <ArrowUpRight className="mr-1 size-4 shrink-0 text-mist transition-colors group-hover:text-forest" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ),
          )}

          {sending && (
            <div className="flex gap-2.5">
              <LogoMark className="mt-0.5 size-8 shrink-0" />
              <div
                className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3.5"
                role="status"
                aria-label="Concierge is typing"
              >
                {[0, 160, 320].map((delay) => (
                  <span
                    key={delay}
                    aria-hidden="true"
                    className="size-1.5 animate-dot rounded-full bg-forest/70"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border bg-cream/90 px-4 pt-3 pb-4">
          {showSuggestions && (
            <ul className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((prompt) => (
                <li key={prompt}>
                  <button
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-forest/15 bg-card px-3 py-1.5 text-[12px] font-medium text-forest transition-colors hover:border-forest/40 hover:bg-sage"
                  >
                    {prompt}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault()
              void sendMessage(input)
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="concierge-input" className="sr-only">
              Message Travel OS Concierge
            </label>
            <input
              ref={inputRef}
              id="concierge-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about destinations, dates or budgets…"
              autoComplete="off"
              maxLength={600}
              className="h-12 min-w-0 flex-1 rounded-2xl border border-input bg-card px-4 text-[13.5px] text-charcoal placeholder:text-mist focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-cream transition-colors hover:bg-deep disabled:opacity-40"
            >
              <SendHorizontal className="size-5" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
            <p className="text-[10.5px] text-muted-foreground">
              Enquiries are verified by a human designer before booking.
            </p>
            <span
              aria-disabled="true"
              className="inline-flex shrink-0 cursor-not-allowed items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              WhatsApp
            </span>
          </div>
        </div>
      </section>
    </>
  )
}
