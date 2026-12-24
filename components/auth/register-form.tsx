'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'

import { FormField, describedBy, inputClass } from '@/components/ui/form-field'
import { registerAction } from '@/lib/auth/actions'
import { registerSchema, type RegisterFormValues } from '@/lib/validation'

export function RegisterForm({ backendConfigured }: { backendConfigured: boolean }) {
  const [formError, setFormError] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState<string | null>(null)
  const [created, setCreated] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: undefined,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    setUnavailable(null)
    const response = await registerAction(values)

    if (response.ok) {
      setCreated(true)
      return
    }

    if (response.code === 'backend_unavailable') {
      setUnavailable(response.message)
      return
    }

    setFormError(
      response.code === 'validation' ? 'Please correct the highlighted fields.' : response.message,
    )
  })

  if (created) {
    return (
      <div className="rounded-[28px] border border-forest/15 bg-card p-8" role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-lime text-deep">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-serif text-3xl tracking-tight text-deep">Account created</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Welcome to Travel OS. Sign in with your new email and password to view your enquiries and start
          planning your first journey.
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep"
        >
          Continue to sign in
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div>
      <p className="eyebrow text-forest">
        <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
        Create your account
      </p>
      <h1 className="display mt-4 text-[clamp(2.3rem,4.4vw,3.1rem)] text-deep">Start your journey.</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
        One account keeps your enquiries, quotations and bookings together — and makes future trips quicker to
        plan.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-4">
        <FormField id="register-name" label="Full name" error={errors.name?.message}>
          <input
            id="register-name"
            autoComplete="name"
            placeholder="e.g. Ananya Mehta"
            className={inputClass}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('register-name', errors.name?.message)}
            {...register('name')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="register-email" label="Email address" error={errors.email?.message}>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy('register-email', errors.email?.message)}
              {...register('email')}
            />
          </FormField>

          <FormField id="register-phone" label="Phone / WhatsApp" error={errors.phone?.message}>
            <input
              id="register-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98200 11223"
              className={inputClass}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={describedBy('register-phone', errors.phone?.message)}
              {...register('phone')}
            />
          </FormField>
        </div>

        <FormField
          id="register-password"
          label="Password"
          error={errors.password?.message}
          hint="At least 8 characters with a letter and a number."
        >
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={`${inputClass} pr-12`}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={describedBy('register-password', errors.password?.message, 'At least 8 characters with a letter and a number.')}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sage hover:text-forest"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </FormField>

        <FormField id="register-confirm" label="Confirm password" error={errors.confirmPassword?.message}>
          <input
            id="register-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            className={inputClass}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={describedBy('register-confirm', errors.confirmPassword?.message)}
            {...register('confirmPassword')}
          />
        </FormField>

        <div>
          <label className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            <input
              type="checkbox"
              className="mt-0.5 size-4 rounded border-input accent-[var(--forest)]"
              aria-invalid={Boolean(errors.acceptTerms)}
              aria-describedby={describedBy('register-terms', errors.acceptTerms?.message)}
              {...register('acceptTerms')}
            />
            <span id="register-terms">
              I agree to the{' '}
              <Link href="/terms" className="font-medium text-forest underline underline-offset-4">
                Terms &amp; Conditions
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="font-medium text-forest underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms?.message && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-[13px] leading-relaxed text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        {unavailable && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-[#e6d9a8] bg-[#fbf5df] px-4 py-3 text-[13px] leading-relaxed text-[#6d5a24]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#7a5d0a]" aria-hidden="true" />
            <p>
              <span className="font-semibold text-[#4a3a08]">Demo mode — account not created.</span>{' '}
              {unavailable} You can still{' '}
              <Link href="/login" className="font-semibold underline underline-offset-4">
                enter the demo customer portal
              </Link>
              .
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating your account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {!backendConfigured && !unavailable && (
        <p className="mt-5 rounded-2xl bg-sage/70 px-4 py-3 text-[12px] leading-relaxed text-muted-foreground">
          Demo mode: the Travel OS API is not connected yet, so registration cannot create a real account.
          Submitting will explain this on screen.
        </p>
      )}

      <p className="mt-7 text-[13.5px] text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-forest underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
