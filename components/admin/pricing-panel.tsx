'use client'

import { useState, useTransition } from 'react'
import { Plus } from 'lucide-react'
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
import { Switch } from '@/components/ui/switch'
import {
  adminCreatePricingRuleAction,
  adminUpdatePricingRuleAction,
} from '@/lib/auth/admin-actions'
import type { PricingRule } from '@/lib/types'

export function PricingPanel({ initialRules }: { initialRules: PricingRule[] }) {
  const [rules, setRules] = useState(initialRules)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [scope, setScope] = useState('')
  const [adjustment, setAdjustment] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, startSaving] = useTransition()

  function toggleRule(id: string, active: boolean) {
    void (async () => {
      const result = await adminUpdatePricingRuleAction(id, { active })
      if (result.ok) {
        const saved = result.data as PricingRule
        setRules((current) => current.map((rule) => (rule.id === saved.id ? saved : rule)))
        toast.success(`${saved.name} ${active ? 'enabled' : 'disabled'}.`)
      } else if (result.code === 'unavailable') {
        setRules((current) => current.map((rule) => (rule.id === id ? { ...rule, active } : rule)))
        toast.info('Rule updated for this session only — the admin API is not connected.')
      } else {
        toast.error(result.message)
      }
    })()
  }

  function addRule() {
    if (name.trim().length < 3) return setError('Enter a rule name.')
    if (!scope.trim()) return setError('Describe where this rule applies.')
    if (!adjustment.trim()) return setError('Enter an adjustment, e.g. +10% or +₹2,000.')

    startSaving(async () => {
      const result = await adminCreatePricingRuleAction({
        name: name.trim(),
        scope: scope.trim(),
        adjustment: adjustment.trim(),
        note: note.trim() || null,
      })
      if (result.ok) {
        const created = result.data as PricingRule
        setRules((current) => [created, ...current])
        toast.success('Pricing rule added.')
        setName('')
        setScope('')
        setAdjustment('')
        setNote('')
        setError(null)
        setOpen(false)
        return
      }
      if (result.code === 'unavailable') {
        setRules((current) => [
          {
            id: `PRC-${String(current.length + 1).padStart(2, '0')}`,
            name: name.trim(),
            scope: scope.trim(),
            adjustment: adjustment.trim(),
            active: true,
            note: note.trim() || 'Created in the demo console.',
          },
          ...current,
        ])
        toast.info('Rule added for this session only — the admin API is not connected.')
        setName('')
        setScope('')
        setAdjustment('')
        setNote('')
        setError(null)
        setOpen(false)
        return
      }
      setError(result.message)
    })
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          Rules are applied to supplier cost in the order shown, before taxes. Changes are saved to the
          pricing API when connected.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add rule
        </button>
      </div>

      <ul className="mt-5 space-y-3">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className="flex flex-col gap-4 rounded-[22px] border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-serif text-[1.25rem] leading-tight tracking-tight text-deep">{rule.name}</h2>
                <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-forest">
                  {rule.adjustment}
                </span>
              </div>
              <p className="mt-1.5 text-[12.5px] text-charcoal/80">{rule.scope}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">{rule.note}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-[12px] font-medium text-muted-foreground">
                {rule.active ? 'Active' : 'Inactive'}
              </span>
              <Switch
                checked={rule.active}
                onCheckedChange={(checked) => toggleRule(rule.id, checked)}
                aria-label={`${rule.name} — ${rule.active ? 'active' : 'inactive'}`}
              />
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg rounded-[24px] border-border bg-card p-0">
          <DialogHeader className="border-b border-border px-6 py-5">
            <DialogTitle className="font-serif text-[1.5rem] tracking-tight text-deep">Add pricing rule</DialogTitle>
            <DialogDescription className="text-[12.5px]">
              Saved to the pricing API when connected.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            <div>
              <label htmlFor="rule-name" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Rule name
              </label>
              <input
                id="rule-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Festive departure uplift"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="rule-scope" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                Applies to
              </label>
              <input
                id="rule-scope"
                value={scope}
                onChange={(event) => setScope(event.target.value)}
                placeholder="e.g. Departures 20 Dec – 5 Jan"
                className={inputClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="rule-adjustment" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Adjustment
                </label>
                <input
                  id="rule-adjustment"
                  value={adjustment}
                  onChange={(event) => setAdjustment(event.target.value)}
                  placeholder="+12% or −₹2,000"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="rule-note" className="mb-1.5 block text-[12.5px] font-medium text-charcoal">
                  Note (optional)
                </label>
                <input
                  id="rule-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Shown to the team"
                  className={inputClass}
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-[12.5px] font-medium text-destructive">
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="border-border bg-background/60 px-6 py-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-[13px] font-medium text-charcoal"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addRule}
              disabled={isSaving}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? 'Saving…' : 'Add rule'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
