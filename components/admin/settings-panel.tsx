'use client'

import { useState, useTransition } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'sonner'

import { inputClass } from '@/components/ui/form-field'
import { Switch } from '@/components/ui/switch'
import { adminSaveSettingsAction } from '@/lib/auth/admin-actions'
import type { AdminSettings } from '@/lib/api/admin'
import { cn } from '@/lib/utils'

const tabs = [
  { id: 'organisation', label: 'Organisation' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'booking', label: 'Booking defaults' },
] as const

type TabId = (typeof tabs)[number]['id']

export function SettingsPanel({ initialSettings }: { initialSettings: AdminSettings }) {
  const [tab, setTab] = useState<TabId>('organisation')
  const [isSaving, startSaving] = useTransition()

  const [organisation, setOrganisation] = useState(initialSettings.organisation)
  const [notifications, setNotifications] = useState(initialSettings.notifications)
  const [booking, setBooking] = useState(initialSettings.booking)

  const handleSave = () => {
    startSaving(async () => {
      const result = await adminSaveSettingsAction({ organisation, notifications, booking })
      if (result.ok) {
        toast.success('Settings saved.')
      } else if (result.code === 'unavailable') {
        toast.info('Demo console — settings are not persisted without the API.')
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
      <section className="rounded-[24px] border border-border bg-card p-5 sm:p-6">
        <div className="inline-flex flex-wrap rounded-xl bg-sage p-1" role="tablist" aria-label="Settings sections">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                'rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-colors',
                tab === item.id ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:text-forest',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'organisation' && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-brand" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Product name
              </label>
              <input
                id="set-brand"
                value={organisation.brand}
                onChange={(event) => setOrganisation({ ...organisation, brand: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-legal" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Legal entity
              </label>
              <input
                id="set-legal"
                value={organisation.legal}
                onChange={(event) => setOrganisation({ ...organisation, legal: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-email" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Support email
              </label>
              <input
                id="set-email"
                type="email"
                value={organisation.email}
                onChange={(event) => setOrganisation({ ...organisation, email: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-phone" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Support phone
              </label>
              <input
                id="set-phone"
                value={organisation.phone}
                onChange={(event) => setOrganisation({ ...organisation, phone: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-currency" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Reporting currency
              </label>
              <select
                id="set-currency"
                value={organisation.currency}
                onChange={(event) => setOrganisation({ ...organisation, currency: event.target.value })}
                className={inputClass}
              >
                <option value="INR">INR — Indian Rupee</option>
                <option value="USD">USD — US Dollar</option>
                <option value="AED">AED — UAE Dirham</option>
              </select>
            </div>
            <div>
              <label htmlFor="set-gstin" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                GSTIN
              </label>
              <input
                id="set-gstin"
                value={organisation.gstin}
                onChange={(event) => setOrganisation({ ...organisation, gstin: event.target.value })}
                placeholder="29ABCDE1234F1Z5"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <ul className="mt-6 divide-y divide-border">
            {(
              [
                ['newEnquiry', 'New enquiry received', 'Alert the assigned designer and team inbox.'],
                ['paymentProof', 'Payment proof uploaded', 'Notify finance so verification is not delayed.'],
                ['handover', 'Human handover requested', 'Ping the support channel when the Concierge escalates.'],
                ['dailyDigest', 'Daily email digest', 'A 9:00 AM summary of the previous day’s activity.'],
                ['supplierConfirmations', 'Supplier confirmation pending', 'Remind operations when suppliers have not confirmed within 24 hours.'],
              ] as const
            ).map(([key, title, description]) => (
              <li key={key} className="flex items-start justify-between gap-5 py-4 first:pt-1 last:pb-0">
                <div>
                  <p className="text-[13.5px] font-semibold text-deep">{title}</p>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">{description}</p>
                </div>
                <Switch
                  checked={notifications[key]}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, [key]: checked })}
                  aria-label={title}
                />
              </li>
            ))}
          </ul>
        )}

        {tab === 'booking' && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-advance" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Advance payment (%)
              </label>
              <input
                id="set-advance"
                type="number"
                min={0}
                max={100}
                value={booking.advancePercent}
                onChange={(event) => setBooking({ ...booking, advancePercent: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-balance" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Balance due before travel (days)
              </label>
              <input
                id="set-balance"
                type="number"
                min={0}
                value={booking.balanceDaysBefore}
                onChange={(event) => setBooking({ ...booking, balanceDaysBefore: event.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="set-hold" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Supplier hold window (minutes)
              </label>
              <input
                id="set-hold"
                type="number"
                min={5}
                value={booking.holdMinutes}
                onChange={(event) => setBooking({ ...booking, holdMinutes: event.target.value })}
                className={inputClass}
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-3 text-[13px] font-medium text-charcoal">
                <Switch
                  checked={booking.autoArchive}
                  onCheckedChange={(checked) => setBooking({ ...booking, autoArchive: checked })}
                  aria-label="Auto-archive cancelled bookings after 30 days"
                />
                Auto-archive cancelled bookings after 30 days
              </label>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Save className="size-4" aria-hidden="true" />
          {isSaving ? 'Saving…' : 'Save settings'}
        </button>
      </section>

      <aside className="space-y-4">
        <section className="rounded-[24px] border border-border bg-card p-5">
          <h2 className="font-serif text-[1.35rem] tracking-tight text-deep">Environment</h2>
          <dl className="mt-4 space-y-3 text-[12.5px]">
            <div>
              <dt className="text-muted-foreground">API base URL</dt>
              <dd className="mt-0.5 font-mono text-[11.5px] break-all text-charcoal">
                {process.env.NEXT_PUBLIC_API_URL || 'Not configured — demo mode'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Admin authentication</dt>
              <dd className="mt-0.5 text-charcoal">
                Staff sign-in is required at /admin-login when the API is connected.
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[24px] bg-deep p-5 text-cream">
          <h2 className="font-serif text-[1.35rem] tracking-tight text-cream">Before going live</h2>
          <ul className="mt-4 space-y-2.5 text-[12.5px] leading-relaxed text-cream/70">
            <li>1. Point NEXT_PUBLIC_API_URL at the FastAPI backend.</li>
            <li>2. Restrict /admin behind staff authentication.</li>
            <li>3. Load real packages, customers and bookings from the API.</li>
            <li>4. Connect the AI Concierge to /ai/chat and review guardrails.</li>
          </ul>
        </section>
      </aside>
    </div>
  )
}
