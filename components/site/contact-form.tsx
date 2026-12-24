'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, CheckCircle2, Loader2, SendHorizontal } from 'lucide-react'

import { FormField, describedBy, inputClass, textareaClass } from '@/components/ui/form-field'
import { submitContactMessageAction } from '@/lib/auth/actions'
import { contactSchema, type ContactFormValues } from '@/lib/validation'

type State =
  | { state: 'idle' }
  | { state: 'sent' }
  | { state: 'demo'; message: string }
  | { state: 'error'; message: string }

export function ContactForm({ defaultSubject = '' }: { defaultSubject?: string }) {
  const [result, setResult] = useState<State>({ state: 'idle' })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', subject: defaultSubject, message: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setResult({ state: 'idle' })
    const response = await submitContactMessageAction(values)

    if (response.ok) {
      setResult({ state: 'sent' })
      reset({ name: '', email: '', phone: '', subject: defaultSubject, message: '' })
      return
    }

    if (response.code === 'backend_unavailable') {
      setResult({ state: 'demo', message: response.message })
      return
    }

    setResult({
      state: 'error',
      message:
        response.code === 'validation'
          ? 'Please correct the highlighted fields and try again.'
          : response.message,
    })
  })

  if (result.state === 'sent') {
    return (
      <div className="flex flex-col items-start rounded-[28px] border border-forest/15 bg-card p-8" role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-lime text-deep">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-serif text-2xl text-deep">Message sent</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Thank you for writing to Travel OS. A member of the team will reply within one working day, Monday to
          Saturday.
        </p>
        <button
          type="button"
          onClick={() => setResult({ state: 'idle' })}
          className="mt-6 inline-flex h-11 items-center rounded-full border border-forest/20 px-5 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="contact-name" label="Full name" error={errors.name?.message}>
          <input
            id="contact-name"
            autoComplete="name"
            className={inputClass}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('contact-name', errors.name?.message)}
            {...register('name')}
          />
        </FormField>
        <FormField id="contact-email" label="Email address" error={errors.email?.message}>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            className={inputClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('contact-email', errors.email?.message)}
            {...register('email')}
          />
        </FormField>
        <FormField id="contact-phone" label="Phone / WhatsApp" error={errors.phone?.message}>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98200 11223"
            className={inputClass}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('contact-phone', errors.phone?.message)}
            {...register('phone')}
          />
        </FormField>
        <FormField id="contact-subject" label="Subject" error={errors.subject?.message}>
          <input
            id="contact-subject"
            placeholder="Planning a trip, existing booking…"
            className={inputClass}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={describedBy('contact-subject', errors.subject?.message)}
            {...register('subject')}
          />
        </FormField>
      </div>

      <FormField id="contact-message" label="How can we help?" error={errors.message?.message}>
        <textarea
          id="contact-message"
          rows={6}
          placeholder="Where you would like to go, when, and who is travelling…"
          className={textareaClass}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy('contact-message', errors.message?.message)}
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

      {result.state === 'demo' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#e6d9a8] bg-[#fbf5df] px-4 py-3 text-[13px] leading-relaxed text-[#6d5a24]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#7a5d0a]" aria-hidden="true" />
          <p>
            <span className="font-semibold text-[#4a3a08]">Demo mode — not sent.</span> Your message passed
            validation, but the Travel OS API is not connected so nothing was transmitted. Call or WhatsApp us
            using the details on this page, or connect the backend to enable this form.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-forest px-7 text-sm font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send message
            <SendHorizontal className="size-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        By sending this message you agree to our{' '}
        <a href="/privacy" className="font-medium text-forest underline underline-offset-4">
          privacy policy
        </a>
        . We never share your details with third parties for marketing.
      </p>
    </form>
  )
}
