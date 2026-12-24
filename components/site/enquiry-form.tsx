'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, CheckCircle2, Loader2, SendHorizontal } from 'lucide-react'

import { FormField, describedBy, inputClass, textareaClass } from '@/components/ui/form-field'
import { submitEnquiryAction } from '@/lib/auth/actions'
import { enquiryFormSchema, type EnquiryFormValues } from '@/lib/validation'
import { cn } from '@/lib/utils'

type EnquiryFormProps = {
  packageName?: string
  packageSlug?: string
  defaultTravellers?: string
  variant?: 'card' | 'wide'
  embedded?: boolean
  idPrefix?: string
  className?: string
}

export function EnquiryForm({
  packageName,
  packageSlug,
  defaultTravellers = '2',
  variant = 'card',
  embedded = false,
  idPrefix = 'enq',
  className,
}: EnquiryFormProps) {
  const [result, setResult] = useState<
    | { state: 'idle' }
    | { state: 'sent'; reference: string }
    | { state: 'demo'; message: string }
    | { state: 'error'; message: string }
  >({ state: 'idle' })

  const statusPanel = embedded
    ? 'flex h-full flex-col items-start justify-center'
    : 'flex h-full flex-col items-start justify-center rounded-[26px] border p-7'

  const fid = (name: string) => `${idPrefix}-${name}`
  const today = new Date().toISOString().slice(0, 10)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      travelDate: '',
      travellers: defaultTravellers,
      budget: '',
      message: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setResult({ state: 'idle' })
    const response = await submitEnquiryAction({
      ...values,
      travellers: Number(values.travellers),
      budget: values.budget.trim() === '' ? undefined : Number(values.budget),
      packageName,
      packageSlug,
    })

    if (response.ok) {
      setResult({ state: 'sent', reference: response.data?.reference ?? 'Received' })
      reset()
      return
    }

    if (response.code === 'backend_unavailable') {
      setResult({ state: 'demo', message: response.message })
      return
    }

    if (response.code === 'validation' && response.fieldErrors) {
      setResult({ state: 'error', message: 'Please correct the highlighted fields and try again.' })
      return
    }

    setResult({ state: 'error', message: response.message })
  })

  if (result.state === 'demo') {
    return (
      <div
        className={cn(
          statusPanel,
          embedded ? '' : 'border-[#e6d9a8] bg-[#fbf5df] p-7',
          'text-left',
          className,
        )}
        role="status"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#b98b0d]/15 text-[#7a5d0a]">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-serif text-2xl text-[#4a3a08]">Enquiry not sent — demo mode</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#6d5a24]">
          Your details passed validation, but the Travel OS API is not connected yet, so nothing was transmitted
          or stored. Once <code className="rounded bg-white/60 px-1 py-0.5 text-[12px]">NEXT_PUBLIC_API_URL</code>{' '}
          points to your FastAPI backend, this form submits real enquiries.
        </p>
        <button
          type="button"
          onClick={() => setResult({ state: 'idle' })}
          className="mt-6 inline-flex h-11 items-center rounded-full border border-[#b98b0d]/30 bg-white/70 px-5 text-sm font-medium text-[#4a3a08] transition-colors hover:bg-white"
        >
          Back to the form
        </button>
      </div>
    )
  }

  if (result.state === 'sent') {
    return (
      <div
        className={cn(statusPanel, embedded ? '' : 'border-forest/15 bg-card p-7', 'text-left', className)}
        role="status"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-lime text-deep">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-serif text-2xl text-deep">Enquiry received</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Thank you{packageName ? ` — your enquiry about ${packageName} is in` : ''}. Your reference is{' '}
          <span className="font-semibold text-forest">{result.reference}</span>. A Travel OS designer will reply
          within one working day. Your trip is not booked until availability and payment are confirmed.
        </p>
        <button
          type="button"
          onClick={() => setResult({ state: 'idle' })}
          className="mt-6 inline-flex h-11 items-center rounded-full border border-forest/20 px-5 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Send another enquiry
        </button>
      </div>
    )
  }

  const budgetHint = 'Helps us suggest suitable stays.'

  return (
    <form onSubmit={onSubmit} noValidate className={cn('flex flex-col gap-4', className)}>
      <div className={cn('grid gap-4', variant === 'wide' && 'sm:grid-cols-2')}>
        <FormField id={fid('name')} label="Full name" error={errors.name?.message}>
          <input
            id={fid('name')}
            autoComplete="name"
            placeholder="e.g. Ananya Mehta"
            className={inputClass}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy(fid('name'), errors.name?.message)}
            {...register('name')}
          />
        </FormField>

        <FormField id={fid('email')} label="Email address" error={errors.email?.message}>
          <input
            id={fid('email')}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy(fid('email'), errors.email?.message)}
            {...register('email')}
          />
        </FormField>

        <FormField id={fid('phone')} label="Phone / WhatsApp" error={errors.phone?.message}>
          <input
            id={fid('phone')}
            type="tel"
            autoComplete="tel"
            placeholder="+91 98200 11223"
            className={inputClass}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy(fid('phone'), errors.phone?.message)}
            {...register('phone')}
          />
        </FormField>

        <FormField id={fid('date')} label="Approximate travel date" error={errors.travelDate?.message}>
          <input
            id={fid('date')}
            type="date"
            min={today}
            className={inputClass}
            aria-invalid={Boolean(errors.travelDate)}
            aria-describedby={describedBy(fid('date'), errors.travelDate?.message)}
            {...register('travelDate')}
          />
        </FormField>

        <FormField id={fid('travellers')} label="Travellers" error={errors.travellers?.message}>
          <input
            id={fid('travellers')}
            type="number"
            min={1}
            max={30}
            inputMode="numeric"
            className={inputClass}
            aria-invalid={Boolean(errors.travellers)}
            aria-describedby={describedBy(fid('travellers'), errors.travellers?.message)}
            {...register('travellers')}
          />
        </FormField>

        <FormField
          id={fid('budget')}
          label="Budget per person (₹)"
          optional
          error={errors.budget?.message}
          hint={budgetHint}
        >
          <input
            id={fid('budget')}
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            placeholder="e.g. 60000"
            className={inputClass}
            aria-invalid={Boolean(errors.budget)}
            aria-describedby={describedBy(fid('budget'), errors.budget?.message, budgetHint)}
            {...register('budget')}
          />
        </FormField>
      </div>

      <FormField
        id={fid('message')}
        label={packageName ? 'Anything we should know?' : 'Tell us about your trip'}
        error={errors.message?.message}
      >
        <textarea
          id={fid('message')}
          rows={variant === 'wide' ? 5 : 4}
          placeholder={
            packageName
              ? 'Travel dates, occasion, room preferences, dietary needs…'
              : 'Where would you like to go, when, and who is travelling?'
          }
          className={textareaClass}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy(fid('message'), errors.message?.message)}
          {...register('message')}
        />
      </FormField>

      {result.state === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-[13px] leading-relaxed text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{result.message}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Sending enquiry…
          </>
        ) : (
          <>
            Send enquiry
            <SendHorizontal className="size-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        Submitting an enquiry does not confirm a booking and does not ask for payment. We only use these details
        to respond to your request.
      </p>
    </form>
  )
}
