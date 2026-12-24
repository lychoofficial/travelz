import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { apiRequest, API_BASE_URL, isBackendConfigured } from '@/lib/api/client'
import { packages } from '@/lib/demo/catalog'

type ChatTurn = { role: 'user' | 'assistant'; content: string }

type RecommendationCard = {
  slug: string
  name: string
  destination: string
  duration: string
  price: number
  image: string
}

/*
 * Bridges the Concierge UI to the FastAPI AI endpoint (`POST /ai/chat`).
 * With no backend configured it returns clearly-labelled keyword-matched demo
 * guidance built from the sample catalogue — never a simulated AI answer.
 */

function parseTurn(value: unknown): ChatTurn | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const role = record.role === 'assistant' ? 'assistant' : record.role === 'user' ? 'user' : null
  const content = typeof record.content === 'string' ? record.content.slice(0, 2000) : null
  if (!role || !content) return null
  return { role, content }
}

function toCard(slug: string): RecommendationCard | null {
  const pkg = packages.find((item) => item.slug === slug)
  if (!pkg) return null
  return {
    slug: pkg.slug,
    name: pkg.name,
    destination: pkg.destination,
    duration: `${pkg.durationDays}D / ${pkg.durationNights}N`,
    price: pkg.price,
    image: pkg.image,
  }
}

function matchPackages(text: string) {
  const query = text.toLowerCase()
  const budgetMatch = query.match(/(?:under|below|less than|within|upto|up to|max)\s*(?:₹|rs\.?\s*)?(\d[\d,]*)/)
  const budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : null

  let shortlist = [...packages]

  const destinationKeywords: [string, string][] = [
    ['kerala', 'kerala'],
    ['backwater', 'kerala'],
    ['kashmir', 'kashmir'],
    ['srinagar', 'kashmir'],
    ['gulmarg', 'kashmir'],
    ['rajasthan', 'rajasthan'],
    ['udaipur', 'rajasthan'],
    ['jaipur', 'rajasthan'],
    ['goa', 'goa'],
    ['maldives', 'maldives'],
    ['dubai', 'dubai'],
    ['bali', 'bali'],
    ['singapore', 'singapore'],
    ['ooty', 'ooty'],
    ['nilgiri', 'ooty'],
  ]

  const destination = destinationKeywords.find(([keyword]) => query.includes(keyword))?.[1]
  if (destination) shortlist = shortlist.filter((pkg) => pkg.destinationSlug === destination)

  if (query.includes('international') || query.includes('abroad') || query.includes('overseas')) {
    shortlist = shortlist.filter((pkg) => pkg.category === 'international')
  } else if (query.includes('domestic') || query.includes('india')) {
    shortlist = shortlist.filter((pkg) => pkg.category === 'domestic')
  }

  const styleRules: [RegExp, string][] = [
    [/\b(family|kids|children|parents)\b/, 'family'],
    [/\b(honeymoon|romantic|couple)\b/, 'honeymoon'],
    [/\b(beach|sea|island|coast)\b/, 'beach'],
    [/\b(mountain|hill|hills|snow|cool)\b/, 'mountain'],
    [/\b(adventure|trek|hike|rafting)\b/, 'adventure'],
    [/\b(group|friends|team|batch)\b/, 'group'],
    [/\b(heritage|culture|fort|palace|history)\b/, 'heritage'],
  ]
  const style = styleRules.find(([pattern]) => pattern.test(query))?.[1]
  if (style) shortlist = shortlist.filter((pkg) => pkg.styles.includes(style as never))

  if (budget && Number.isFinite(budget)) {
    const within = shortlist.filter((pkg) => pkg.price <= budget)
    if (within.length) shortlist = within
  }

  if (!shortlist.length) {
    shortlist = [...packages].sort((a, b) => a.price - b.price).slice(0, 3)
  }

  return { shortlist: shortlist.slice(0, 3), budget }
}

function buildDemoReply(text: string) {
  const trimmed = text.trim()
  const query = trimmed.toLowerCase()

  if (/^(hi|hello|hey|namaste|good (morning|evening|afternoon))/.test(query)) {
    return {
      reply:
        'Hello! In demo mode I can only point you to sample packages from the catalogue. Tell me a destination, a travel style such as family or honeymoon, or a budget — or hand this chat to a Travel OS designer on WhatsApp.',
      slugs: [] as string[],
    }
  }

  const { shortlist, budget } = matchPackages(trimmed)
  const names = shortlist.map((pkg) => pkg.name).join(', ')
  const budgetLine = budget ? ` capped at ₹${budget.toLocaleString('en-IN')}` : ''

  return {
    reply: `From the sample catalogue, ${shortlist.length === 1 ? 'this package is' : 'these packages are'} the closest match${budgetLine}: ${names}. Each card opens the full itinerary, inclusions and an enquiry form so a designer can confirm live pricing and availability.`,
    slugs: shortlist.map((pkg) => pkg.slug),
  }
}

export async function POST(request: Request) {
  let body: { messages?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }

  const turns = (Array.isArray(body.messages) ? body.messages : [])
    .map(parseTurn)
    .filter((turn): turn is ChatTurn => turn !== null)
    .slice(-16)

  if (!turns.length || turns[turns.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'A user message is required.' }, { status: 400 })
  }

  if (isBackendConfigured()) {
    try {
      const store = await cookies()
      const conversationId = store.get('travelos_conversation_id')?.value ?? null

      const upstream = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          messages: turns,
          conversation_id: conversationId,
        }),
        cache: 'no-store',
      })

      if (!upstream.ok) {
        return NextResponse.json(
          { error: `The AI backend responded with ${upstream.status}.` },
          { status: 502 },
        )
      }

      const payload = (await upstream.json()) as Record<string, unknown>
      const reply = payload.reply ?? payload.message ?? payload.response ?? payload.content
      if (typeof reply !== 'string' || !reply.trim()) {
        return NextResponse.json(
          { error: 'The AI backend returned an unexpected response shape.' },
          { status: 502 },
        )
      }

      if (typeof payload.conversation_id === 'string' && payload.conversation_id) {
        store.set('travelos_conversation_id', payload.conversation_id, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 60 * 60 * 24 * 30,
        })
      }

      const rawRecommendations = Array.isArray(payload.recommendations) ? payload.recommendations : []
      const slugs = rawRecommendations
        .map((item) => {
          if (typeof item === 'string') return item
          if (item && typeof item === 'object' && typeof (item as { slug?: unknown }).slug === 'string') {
            return (item as { slug: string }).slug
          }
          return null
        })
        .filter((slug): slug is string => typeof slug === 'string')

      // Resolve cards from the live catalogue so newly published packages work too.
      const recommendations = (
        await Promise.all(
          slugs.slice(0, 3).map(async (slug) => {
            try {
              const pkg = await apiRequest<{
                slug: string
                name: string
                destination: string
                durationDays: number
                durationNights: number
                price: number
                image: string
              }>(`/packages/${encodeURIComponent(slug)}`)
              return {
                slug: pkg.slug,
                name: pkg.name,
                destination: pkg.destination,
                duration: `${pkg.durationDays}D / ${pkg.durationNights}N`,
                price: pkg.price,
                image: pkg.image,
              }
            } catch {
              return toCard(slug)
            }
          }),
        )
      ).filter((card): card is RecommendationCard => card !== null)

      return NextResponse.json({
        reply,
        recommendations,
        demo: false,
        escalated: payload.escalated === true,
      })
    } catch {
      return NextResponse.json({ error: 'Could not reach the AI backend.' }, { status: 502 })
    }
  }

  const demo = buildDemoReply(turns[turns.length - 1].content)
  const recommendations = demo.slugs
    .map(toCard)
    .filter((card): card is RecommendationCard => card !== null)

  return NextResponse.json({
    reply: demo.reply,
    recommendations,
    demo: true,
    notice: 'Demo response — matched from sample package data. No AI model is connected.',
  })
}
