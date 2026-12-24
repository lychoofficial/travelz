'use client'

import { useState, useTransition } from 'react'
import { Bot, CircleDot, Save } from 'lucide-react'
import { toast } from 'sonner'

import { DataBadge } from '@/components/site/data-badge'
import { inputClass, textareaClass } from '@/components/ui/form-field'
import { Switch } from '@/components/ui/switch'
import { adminSaveAiSettingsAction } from '@/lib/auth/admin-actions'
import type { AdminAiSettings } from '@/lib/api/admin'

export function AiAssistantPanel({
  initialSettings,
  live,
}: {
  initialSettings: AdminAiSettings
  live: boolean
}) {
  const [isSaving, startSaving] = useTransition()
  const [systemPrompt, setSystemPrompt] = useState(initialSettings.systemPrompt)
  const [greeting, setGreeting] = useState(initialSettings.greeting)
  const [handoverOnNegative, setHandoverOnNegative] = useState(initialSettings.handoverOnNegative)
  const [offerWhatsapp, setOfferWhatsapp] = useState(initialSettings.offerWhatsapp)
  const [recommendPackages, setRecommendPackages] = useState(initialSettings.recommendPackages)
  const [autoAssign, setAutoAssign] = useState(initialSettings.autoAssign)

  const handleSave = () => {
    startSaving(async () => {
      const result = await adminSaveAiSettingsAction({
        systemPrompt,
        greeting,
        handoverOnNegative,
        offerWhatsapp,
        recommendPackages,
        autoAssign,
      })
      if (result.ok) {
        toast.success('Assistant settings saved.')
      } else if (result.code === 'unavailable') {
        toast.info('Demo console — assistant settings are not persisted without the API.')
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-5">
        <section className="rounded-[24px] border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Assistant instructions</h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                Sent as the system message to your FastAPI <code className="rounded bg-sage px-1 py-0.5">/ai/chat</code>{' '}
                endpoint once connected.
              </p>
            </div>
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-forest">
              <Bot className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="ai-prompt" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                System prompt
              </label>
              <textarea
                id="ai-prompt"
                rows={7}
                value={systemPrompt}
                onChange={(event) => setSystemPrompt(event.target.value)}
                className={textareaClass}
              />
              <p className="mt-1.5 text-[11.5px] text-muted-foreground">
                Keep guardrails explicit: the Concierge should never invent prices, availability or bookings.
              </p>
            </div>
            <div>
              <label htmlFor="ai-greeting" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Welcome message
              </label>
              <input
                id="ai-greeting"
                value={greeting}
                onChange={(event) => setGreeting(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-border bg-card p-5 sm:p-6">
          <h2 className="font-serif text-[1.45rem] tracking-tight text-deep">Handover & recommendations</h2>
          <ul className="mt-4 divide-y divide-border">
            {[
              {
                id: 'handover-negative',
                title: 'Hand over on frustration or payment questions',
                description: 'Escalate to the handover inbox when sentiment drops or a payment/refund topic appears.',
                checked: handoverOnNegative,
                onChange: setHandoverOnNegative,
              },
              {
                id: 'offer-whatsapp',
                title: 'Offer WhatsApp handover',
                description: 'Show a WhatsApp button so travellers can continue with a designer immediately.',
                checked: offerWhatsapp,
                onChange: setOfferWhatsapp,
              },
              {
                id: 'recommend-packages',
                title: 'Attach package recommendation cards',
                description: 'Return up to three package cards with each reply when relevant.',
                checked: recommendPackages,
                onChange: setRecommendPackages,
              },
              {
                id: 'auto-assign',
                title: 'Auto-assign handovers round-robin',
                description: 'Distribute new escalations evenly across online designers instead of leaving them unassigned.',
                checked: autoAssign,
                onChange: setAutoAssign,
              },
            ].map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-5 py-4 first:pt-1 last:pb-0">
                <div>
                  <label htmlFor={item.id} className="text-[13.5px] font-semibold text-deep">
                    {item.title}
                  </label>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
                <Switch id={item.id} checked={item.checked} onCheckedChange={item.onChange} aria-label={item.title} />
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Save className="size-4" aria-hidden="true" />
            {isSaving ? 'Saving…' : 'Save settings'}
          </button>
        </section>
      </div>

      <aside className="space-y-5">
        <section
          className={
            live
              ? 'rounded-[24px] border border-forest/20 bg-sage p-5'
              : 'rounded-[24px] border border-[#e6d9a8] bg-[#fbf5df] p-5'
          }
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-[1.35rem] tracking-tight text-deep">Connection status</h2>
            <DataBadge source={live ? 'live' : 'demo'} />
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-charcoal/85">
            {live
              ? 'The Concierge is connected to the Travel OS API. Concierge messages are forwarded from /api/concierge to the FastAPI /ai/chat endpoint.'
              : 'NEXT_PUBLIC_API_URL is not set or no staff session is active. The Concierge runs in demo mode: replies are matched from sample package data and clearly labelled — no AI model is called.'}
          </p>

          <dl className="mt-4 space-y-3 border-t border-black/10 pt-4 text-[12.5px]">
            <div>
              <dt className="font-semibold text-deep">Concierge request</dt>
              <dd className="mt-0.5 font-mono text-[11.5px] text-charcoal/75">POST /ai/chat</dd>
            </div>
            <div>
              <dt className="font-semibold text-deep">Expected response</dt>
              <dd className="mt-0.5 font-mono text-[11.5px] text-charcoal/75">
                {'{ reply, recommendations?: [{ slug }] }'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-deep">Frontend proxy</dt>
              <dd className="mt-0.5 font-mono text-[11.5px] text-charcoal/75">POST /api/concierge</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[24px] border border-border bg-card p-5">
          <h2 className="font-serif text-[1.35rem] tracking-tight text-deep">Guardrails in place</h2>
          <ul className="mt-4 space-y-3 text-[12.5px] leading-relaxed text-charcoal/85">
            {[
              'Demo responses are labelled in the chat window and never presented as AI output.',
              'The Concierge cannot confirm bookings, take payments or promise availability.',
              'Backend errors surface honestly to the traveller instead of falling back to demo text.',
              'Enquiries are always verified by a human designer before a booking is created.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CircleDot className="mt-0.5 size-3.5 shrink-0 text-forest" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  )
}
