'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react'

import { FormField, describedBy, inputClass } from '@/components/ui/form-field'
import { enterDemoAction, signInAction } from '@/lib/auth/actions'
import { loginSchema, type LoginFormValues } from '@/lib/validation'

export function LoginForm({ backendConfigured }: { backendConfigured: boolean }) {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [demoNotice, setDemoNotice] = useState<string | null>(null)
  const [demoPending, startDemo] = useTransition()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    setDemoNotice(null)
    const response = await signInAction(values)

    if (response.ok) {
      router.replace('/account')
      router.refresh()
      return
    }

    if (response.code === 'backend_unavailable') {
      setDemoNotice(response.message)
      return
    }

    setFormError(
      response.code === 'validation'
        ? 'Please check your email and password format.'
        : response.message,
    )
  })

  const enterDemo = () => {
    startDemo(async () => {
      const response = await enterDemoAction()
      if (response.ok) {
        router.replace('/account')
        router.refresh()
      } else {
        setFormError(response.message)
      }
    })
  }

  return (
    <div>
      <p className="eyebrow text-forest">
        <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
        Customer portal
      </p>
      <h1 className="display mt-4 text-[clamp(2.3rem,4.4vw,3.1rem)] text-deep">Welcome back.</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
        Sign in to view your enquiries, bookings, payment status and traveller details.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-4">
        <FormField id="login-email" label="Email address" error={errors.email?.message}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('login-email', errors.email?.message)}
            {...register('email')}
          />
        </FormField>

        <FormField id="login-password" label="Password" error={errors.password?.message}>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="At least 8 characters"
              className={`${inputClass} pr-12`}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={describedBy('login-password', errors.password?.message)}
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

        <div className="flex items-center justify-between gap-3 text-[12.5px]">
          <label className="inline-flex items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 rounded border-input accent-[var(--forest)]"
              {...register('remember')}
            />
            Keep me signed in
          </label>
          <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">
            Forgot password?
          </Link>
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {!backendConfigured && (
        <div className="mt-6 rounded-[22px] border border-[#e6d9a8] bg-[#fbf5df] p-5">
          <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-[#7a5d0a] uppercase">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Demo access
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#6d5a24]">
            {demoNotice ??
              'The Travel OS API is not connected, so live sign-in is unavailable. You can explore the customer portal with clearly-labelled demo data — no real account is created.'}
          </p>
          <button
            type="button"
            onClick={enterDemo}
            disabled={demoPending}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#4a3a08] px-5 text-[13px] font-semibold text-[#fbf5df] transition-colors hover:bg-[#3a2d06] disabled:opacity-60"
          >
            {demoPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Enter demo customer portal
          </button>
          <p className="mt-3 text-[11.5px] leading-relaxed text-[#8a7434]">
            Demo mode is automatically disabled once <code className="rounded bg-white/60 px-1 py-0.5">NEXT_PUBLIC_API_URL</code>{' '}
            is configured.
          </p>
        </div>
      )}

      <p className="mt-7 text-[13.5px] text-muted-foreground">
        New to Travel OS?{' '}
        <Link href="/register" className="font-semibold text-forest underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
