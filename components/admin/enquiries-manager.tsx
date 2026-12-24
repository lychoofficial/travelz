'use client'

import { useMemo, useState, useTransition } from 'react'
import { Mail, MessageSquareText, Phone, Search, X } from 'lucide-react'
import { toast } from 'sonner'

import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { inputClass, textareaClass } from '@/components/ui/form-field'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatDate, formatINR, titleCase } from '@/lib/format'
import { adminUpdateEnquiryAction } from '@/lib/auth/admin-actions'
import type { Enquiry, EnquiryStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const ENQUIRY_STATUSES: EnquiryStatus[] = ['new', 'contacted', 'quoted', 'converted', 'closed']
const DESIGNERS = ['Unassigned', 'Aarav Sharma', 'Riya Kapoor', 'Meghna Das', 'Rahul Verma']

export function EnquiriesManager({
  initialEnquiries,
  initialQuery = '',
}: {
  initialEnquiries: Enquiry[]
  initialQuery?: string
}) {
  const [enquiries, setEnquiries] = useState(initialEnquiries)
  const [query, setQuery] = useState(initialQuery)
  const [status, setStatus] = useState<'all' | EnquiryStatus>('all')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [draftStatus, setDraftStatus] = useState<EnquiryStatus>('new')
  const [draftOwner, setDraftOwner] = useState('Unassigned')
  const [draftNote, setDraftNote] = useState('')
  const [isSaving, startSaving] = useTransition()

  const active = enquiries.find((enquiry) => enquiry.id === activeId) ?? null

  const counts = useMemo(
    () => ({
      all: enquiries.length,
      open: enquiries.filter((enquiry) => enquiry.status === 'new').length,
      quoted: enquiries.filter((enquiry) => enquiry.status === 'quoted').length,
      converted: enquiries.filter((enquiry) => enquiry.status === 'converted').length,
    }),
    [enquiries],
  )

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return enquiries.filter((enquiry) => {
      if (status !== 'all' && enquiry.status !== status) return false
      if (!needle) return true
      return `${enquiry.id} ${enquiry.customerName} ${enquiry.email} ${enquiry.packageName} ${enquiry.destination} ${enquiry.source}`
        .toLowerCase()
        .includes(needle)
    })
  }, [enquiries, query, status])

  function openEnquiry(enquiry: Enquiry) {
    setActiveId(enquiry.id)
    setDraftStatus(enquiry.status)
    setDraftOwner(enquiry.assignedTo ?? 'Unassigned')
    setDraftNote('')
  }

  function saveEnquiry() {
    if (!active) return
    startSaving(async () => {
      const result = await adminUpdateEnquiryAction(active.id, {
        status: draftStatus,
        assignedTo: draftOwner === 'Unassigned' ? null : draftOwner,
        note: draftNote || null,
      })
      if (result.ok) {
        setEnquiries((current) =>
          current.map((enquiry) =>
            enquiry.id === active.id
              ? {
                  ...enquiry,
                  status: draftStatus,
                  assignedTo: draftOwner === 'Unassigned' ? undefined : draftOwner,
                }
              : enquiry,
          ),
        )
        toast.success(`${active.id} updated.`)
        setActiveId(null)
      } else if (result.code === 'unavailable') {
        setEnquiries((current) =>
          current.map((enquiry) =>
            enquiry.id === active.id
              ? {
                  ...enquiry,
                  status: draftStatus,
                  assignedTo: draftOwner === 'Unassigned' ? undefined : draftOwner,
                }
              : enquiry,
          ),
        )
        toast.info(`${active.id} updated for this session only — the admin API is not connected.`)
        setActiveId(null)
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <div>
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'All enquiries', value: counts.all },
          { label: 'New — needs response', value: counts.open },
          { label: 'Quotation sent', value: counts.quoted },
          { label: 'Converted to booking', value: counts.converted },
        ].map((item) => (
          <div key={item.label} className="rounded-[20px] border border-border bg-card px-5 py-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {item.label}
            </p>
            <p className="mt-2 font-serif text-[1.75rem] leading-none text-deep">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-[24px] border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="enquiry-search" className="sr-only">
              Search enquiries
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="enquiry-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search enquiries…"
              className="h-10 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-[13px] text-charcoal placeholder:text-mist focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="enquiry-status-filter" className="text-[12px] font-medium text-muted-foreground">
              Status
            </label>
            <select
              id="enquiry-status-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'all' | EnquiryStatus)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-[13px] font-medium text-charcoal focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
            >
              <option value="all">All statuses</option>
              {ENQUIRY_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {titleCase(option)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-xl text-deep">No enquiries match those filters</p>
            <p className="mt-2 text-[13px] text-muted-foreground">Try a different search term or status.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left">
              <thead>
                <tr className="border-b border-border bg-sage/40 text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-3">Enquiry</th>
                  <th scope="col" className="px-4 py-3">Package</th>
                  <th scope="col" className="px-4 py-3">Travellers</th>
                  <th scope="col" className="px-4 py-3">Travel date</th>
                  <th scope="col" className="px-4 py-3">Source</th>
                  <th scope="col" className="px-4 py-3">Owner</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((enquiry) => (
                  <tr key={enquiry.id} className="border-b border-border/70 last:border-b-0 hover:bg-sage/25">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-deep">{enquiry.customerName}</p>
                      <p className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{enquiry.id}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[13px] text-charcoal">{enquiry.packageName}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">{enquiry.destination}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] tabular-nums text-charcoal">{enquiry.travellers}</td>
                    <td className="px-4 py-3.5 text-[13px] text-charcoal">{formatDate(enquiry.travelDate)}</td>
                    <td className="px-4 py-3.5 text-[13px] text-charcoal capitalize">{enquiry.source}</td>
                    <td className="px-4 py-3.5 text-[13px] text-charcoal">{enquiry.assignedTo ?? '—'}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={enquiry.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEnquiry(enquiry)}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Sheet open={Boolean(active)} onOpenChange={(open) => !open && setActiveId(null)}>
        <SheetContent
          side="right"
          initialFocus={false}
          showCloseButton={false}
          className="w-full overflow-y-auto bg-cream p-0 sm:max-w-lg"
        >
          {active && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
                <div className="min-w-0">
                  <p className="font-mono text-[11.5px] text-muted-foreground">{active.id}</p>
                  <SheetTitle className="mt-1 font-serif text-[1.7rem] leading-tight tracking-tight text-deep">
                    {active.customerName}
                  </SheetTitle>
                  <SheetDescription className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px]">
                    <StatusBadge status={active.status} />
                    <span>
                      {active.packageName} · {formatDate(active.travelDate)}
                    </span>
                  </SheetDescription>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close enquiry details"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-charcoal/75 transition-colors hover:text-forest"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-6 px-6 py-6">
                <section className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={`mailto:${active.email}`}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-forest/30"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-sage text-forest">
                      <Mail className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] tracking-[0.12em] text-muted-foreground uppercase">Email</span>
                      <span className="mt-0.5 block truncate text-[13px] font-medium text-deep">{active.email}</span>
                    </span>
                  </a>
                  <a
                    href={`tel:${active.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-forest/30"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-sage text-forest">
                      <Phone className="size-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[11px] tracking-[0.12em] text-muted-foreground uppercase">Phone</span>
                      <span className="mt-0.5 block text-[13px] font-medium text-deep">{active.phone}</span>
                    </span>
                  </a>
                </section>

                <section className="rounded-2xl border border-border bg-card p-4">
                  <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    <MessageSquareText className="size-4" aria-hidden="true" />
                    Traveller message
                  </h3>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-charcoal/85">{active.message}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-[12.5px] sm:grid-cols-4">
                    <div>
                      <dt className="text-muted-foreground">Travellers</dt>
                      <dd className="mt-0.5 font-semibold text-deep">{active.travellers}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Budget</dt>
                      <dd className="mt-0.5 font-semibold text-deep">
                        {active.budget ? formatINR(active.budget) : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Source</dt>
                      <dd className="mt-0.5 font-semibold text-deep capitalize">{active.source}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Received</dt>
                      <dd className="mt-0.5 font-semibold text-deep">{formatDate(active.createdAt)}</dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-forest/15 bg-sage/40 p-4">
                  <h3 className="font-serif text-[1.2rem] tracking-tight text-deep">Triage</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-draft-status" className="mb-1.5 block text-[12px] font-medium text-charcoal">
                        Status
                      </label>
                      <select
                        id="enquiry-draft-status"
                        value={draftStatus}
                        onChange={(event) => setDraftStatus(event.target.value as EnquiryStatus)}
                        className={cn(inputClass, 'h-10')}
                      >
                        {ENQUIRY_STATUSES.map((option) => (
                          <option key={option} value={option}>
                            {titleCase(option)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="enquiry-draft-owner" className="mb-1.5 block text-[12px] font-medium text-charcoal">
                        Assign to
                      </label>
                      <select
                        id="enquiry-draft-owner"
                        value={draftOwner}
                        onChange={(event) => setDraftOwner(event.target.value)}
                        className={cn(inputClass, 'h-10')}
                      >
                        {DESIGNERS.map((designer) => (
                          <option key={designer} value={designer}>
                            {designer}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mt-3">
                    <label htmlFor="enquiry-draft-note" className="mb-1.5 block text-[12px] font-medium text-charcoal">
                      Follow-up note
                    </label>
                    <textarea
                      id="enquiry-draft-note"
                      rows={3}
                      value={draftNote}
                      onChange={(event) => setDraftNote(event.target.value)}
                      placeholder="e.g. Called customer, sharing Kerala quote for 4 travellers by tomorrow."
                      className={cn(textareaClass, 'text-[13px]')}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={saveEnquiry}
                    disabled={isSaving}
                    className="mt-3 inline-flex h-10 items-center rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSaving ? 'Saving…' : 'Save changes'}
                  </button>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    Status, assignment and follow-up notes are saved to the admin API when connected.
                  </p>
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
