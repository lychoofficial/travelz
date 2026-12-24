'use client'

import Image from 'next/image'
import { useMemo, useState, useTransition } from 'react'
import { Archive, ImagePlus, Pencil, Plus, Search } from 'lucide-react'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { inputClass } from '@/components/ui/form-field'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatDate, formatINR } from '@/lib/format'
import {
  adminSavePackageAction,
  adminUpdatePackageAction,
} from '@/lib/auth/admin-actions'
import type { AdminPackage, PackageStatus, TripCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

type Draft = {
  id: string | null
  name: string
  destination: string
  category: TripCategory
  durationDays: string
  durationNights: string
  price: string
  status: PackageStatus
}

const emptyDraft: Draft = {
  id: null,
  name: '',
  destination: '',
  category: 'domestic',
  durationDays: '5',
  durationNights: '4',
  price: '',
  status: 'draft',
}

const filters: { value: 'all' | PackageStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
  { value: 'archived', label: 'Archived' },
]

export function PackagesManager({
  initialPackages,
  images,
}: {
  initialPackages: AdminPackage[]
  images: Record<string, string>
}) {
  const [packages, setPackages] = useState(initialPackages)
  const [filter, setFilter] = useState<'all' | PackageStatus>('all')
  const [query, setQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, startSaving] = useTransition()

  const counts = useMemo(
    () => ({
      all: packages.length,
      published: packages.filter((item) => item.status === 'published').length,
      draft: packages.filter((item) => item.status === 'draft').length,
      archived: packages.filter((item) => item.status === 'archived').length,
    }),
    [packages],
  )

  const visible = packages.filter((pkg) => {
    if (filter !== 'all' && pkg.status !== filter) return false
    const needle = query.trim().toLowerCase()
    if (!needle) return true
    return `${pkg.name} ${pkg.destination} ${pkg.slug}`.toLowerCase().includes(needle)
  })

  function openCreate() {
    setDraft(emptyDraft)
    setError(null)
    setDialogOpen(true)
  }

  function openEdit(pkg: AdminPackage) {
    setDraft({
      id: pkg.id,
      name: pkg.name,
      destination: pkg.destination,
      category: pkg.category,
      durationDays: String(pkg.durationDays),
      durationNights: String(pkg.durationNights),
      price: String(pkg.price),
      status: pkg.status,
    })
    setError(null)
    setDialogOpen(true)
  }

  function saveDraft() {
    const days = Number(draft.durationDays)
    const nights = Number(draft.durationNights)
    const price = Number(draft.price)

    if (draft.name.trim().length < 3) return setError('Enter a package name of at least 3 characters.')
    if (!draft.destination.trim()) return setError('Enter a destination.')
    if (!Number.isInteger(days) || days < 1) return setError('Duration must be at least 1 day.')
    if (!Number.isInteger(nights) || nights < 0) return setError('Nights cannot be negative.')
    if (nights >= days) return setError('Nights must be fewer than days.')
    if (!Number.isFinite(price) || price <= 0) return setError('Enter a valid starting price in INR.')

    const payload = {
      name: draft.name.trim(),
      destination: draft.destination.trim(),
      category: draft.category,
      durationDays: days,
      durationNights: nights,
      price,
      status: draft.status,
    }

    startSaving(async () => {
      const result = draft.id
        ? await adminUpdatePackageAction(draft.id, payload)
        : await adminSavePackageAction(payload)

      if (result.ok) {
        const saved = result.data as AdminPackage
        setPackages((current) =>
          draft.id
            ? current.map((pkg) => (pkg.id === saved.id ? saved : pkg))
            : [saved, ...current],
        )
        toast.success(draft.id ? 'Package updated.' : 'Package created.')
        setDialogOpen(false)
        return
      }

      if (result.code === 'unavailable') {
        if (draft.id) {
          setPackages((current) =>
            current.map((pkg) =>
              pkg.id === draft.id
                ? {
                    ...pkg,
                    name: payload.name,
                    destination: payload.destination,
                    category: payload.category,
                    durationDays: days,
                    durationNights: nights,
                    price,
                    status: draft.status,
                    updatedAt: new Date().toISOString().slice(0, 10),
                  }
                : pkg,
            ),
          )
          toast.info('Package updated for this session only — the admin API is not connected.')
        } else {
          const created: AdminPackage = {
            id: `pkg-${Date.now()}`,
            slug: payload.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, ''),
            name: payload.name,
            destination: payload.destination,
            category: payload.category,
            durationDays: days,
            durationNights: nights,
            price,
            status: draft.status,
            nextDeparture: null,
            updatedAt: new Date().toISOString().slice(0, 10),
          }
          setPackages((current) => [created, ...current])
          toast.info('Package created for this session only — the admin API is not connected.')
        }
        setDialogOpen(false)
        return
      }

      setError(result.message)
    })
  }

  function setStatus(pkg: AdminPackage, status: PackageStatus) {
    void (async () => {
      const result = await adminUpdatePackageAction(pkg.id, { status })
      if (result.ok) {
        const saved = result.data as AdminPackage
        setPackages((current) => current.map((item) => (item.id === saved.id ? saved : item)))
        toast.success(
          status === 'published'
            ? `${pkg.name} published.`
            : status === 'archived'
              ? `${pkg.name} archived.`
              : `${pkg.name} moved to drafts.`,
        )
      } else if (result.code === 'unavailable') {
        setPackages((current) =>
          current.map((item) =>
            item.id === pkg.id
              ? { ...item, status, updatedAt: new Date().toISOString().slice(0, 10) }
              : item,
          ),
        )
        toast.info(`${pkg.name} status changed for this session only — the admin API is not connected.`)
      } else {
        toast.error(result.message)
      }
    })()
  }

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-xl bg-sage p-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                'rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-colors',
                filter === item.value ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:text-forest',
              )}
            >
              {item.label}
              <span className="ml-1.5 tabular-nums opacity-60">{counts[item.value]}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <label htmlFor="package-admin-search" className="sr-only">
              Search packages
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="package-admin-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search packages…"
              className="h-11 w-full rounded-xl border border-border bg-card pr-3 pl-10 text-[13px] text-charcoal placeholder:text-mist focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none sm:w-64"
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add package
          </button>
        </div>
      </div>

      <p className="mt-4 text-[12px] text-muted-foreground">
        Catalogue changes are saved to the admin API when connected; otherwise they apply to this session only.
      </p>

      {visible.length === 0 ? (
        <div className="mt-5 rounded-[24px] border border-dashed border-border bg-card px-6 py-14 text-center">
          <p className="font-serif text-xl text-deep">No packages match those filters</p>
          <p className="mt-2 text-[13px] text-muted-foreground">Clear the search or pick another tab.</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {visible.map((pkg) => (
            <li
              key={pkg.id}
              className="flex flex-col gap-4 rounded-[22px] border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-sage sm:h-20 sm:w-32">
                {images[pkg.slug] ? (
                  <Image src={images[pkg.slug]} alt="" fill sizes="128px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-mist">
                    <ImagePlus className="size-5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-[1.25rem] leading-tight tracking-tight text-deep">{pkg.name}</h2>
                  <StatusBadge status={pkg.status} />
                </div>
                <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
                  <span>{pkg.destination}</span>
                  <span className="capitalize">{pkg.category === 'domestic' ? 'Domestic' : 'International'}</span>
                  <span>
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </span>
                  <span>
                    {pkg.nextDeparture ? `Next departure ${formatDate(pkg.nextDeparture)}` : 'No departure scheduled'}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-4 sm:flex-col sm:items-end sm:gap-2.5">
                <p className="font-serif text-[1.3rem] leading-none text-deep">{formatINR(pkg.price)}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  {pkg.status === 'published' ? (
                    <button
                      type="button"
                      onClick={() => setStatus(pkg, 'archived')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
                    >
                      <Archive className="size-3.5" aria-hidden="true" />
                      Archive
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStatus(pkg, 'published')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest px-3 text-[12.5px] font-semibold text-cream transition-colors hover:bg-deep"
                    >
                      Publish
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg rounded-[24px] border-border bg-card p-0">
          <DialogHeader className="border-b border-border px-6 py-5">
            <DialogTitle className="font-serif text-[1.5rem] tracking-tight text-deep">
              {draft.id ? 'Edit package' : 'Add package'}
            </DialogTitle>
            <DialogDescription className="text-[12.5px]">
              Core catalogue fields. Full itineraries and galleries are managed by the catalogue API.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60dvh] space-y-4 overflow-y-auto px-6 py-5">
            <div>
              <label htmlFor="pkg-name" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Package name
              </label>
              <input
                id="pkg-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="e.g. Meghalaya Cloud Trails"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pkg-destination" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Destination
                </label>
                <input
                  id="pkg-destination"
                  value={draft.destination}
                  onChange={(event) => setDraft({ ...draft, destination: event.target.value })}
                  placeholder="e.g. Meghalaya"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pkg-category" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Region
                </label>
                <select
                  id="pkg-category"
                  value={draft.category}
                  onChange={(event) => setDraft({ ...draft, category: event.target.value as TripCategory })}
                  className={inputClass}
                >
                  <option value="domestic">Domestic (India)</option>
                  <option value="international">International</option>
                </select>
              </div>
              <div>
                <label htmlFor="pkg-days" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Days
                </label>
                <input
                  id="pkg-days"
                  type="number"
                  min={1}
                  value={draft.durationDays}
                  onChange={(event) => setDraft({ ...draft, durationDays: event.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pkg-nights" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Nights
                </label>
                <input
                  id="pkg-nights"
                  type="number"
                  min={0}
                  value={draft.durationNights}
                  onChange={(event) => setDraft({ ...draft, durationNights: event.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pkg-price" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Starting price (₹ per person)
                </label>
                <input
                  id="pkg-price"
                  type="number"
                  min={0}
                  step={500}
                  value={draft.price}
                  onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                  placeholder="24999"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pkg-status" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Status
                </label>
                <select
                  id="pkg-status"
                  value={draft.status}
                  onChange={(event) => setDraft({ ...draft, status: event.target.value as PackageStatus })}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <p className="rounded-2xl bg-sage/60 px-4 py-3 text-[12px] leading-relaxed text-muted-foreground">
              Itineraries, inclusions, exclusions, galleries and departure dates are managed from the package
              catalogue API. This form covers the core catalogue fields.
            </p>

            {error && (
              <p role="alert" className="text-[12.5px] font-medium text-destructive">
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="border-border bg-background/60 px-6 py-4">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-[13px] font-medium text-charcoal"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveDraft}
              disabled={isSaving}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? 'Saving…' : draft.id ? 'Save changes' : 'Create package'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
