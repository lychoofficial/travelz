'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'

import { FormField, describedBy, inputClass } from '@/components/ui/form-field'
import { adminSignInAction } from '@/lib/auth/admin-actions'
import { loginSchema, type LoginFormValues } from '@/lib/validation'

export function AdminLoginForm({ backendConfigured }: { backendConfigured: boolean }) {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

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
    const response = await adminSignInAction(values)
    if (response.ok) {
      router.replace('/admin')
      router.refresh()
      return
    }
    setFormError(
      response.code === 'validation'
        ? 'Please check your email and password format.'
        : response.message,
    )
  })

  return (
    <div>
      <p className="eyebrow text-forest">
        <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
        Staff access
      </p>
      <h1 className="display mt-4 text-[clamp(2.3rem,4.4vw,3.1rem)] text-deep">Admin console.</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
        Sign in with a staff or administrator account to manage enquiries, bookings, payments and the
        package catalogue.
      </p>

      {!backendConfigured && (
        <div className="mt-6 rounded-[22px] border border-[#e6d9a8] bg-[#fbf5df] p-5">
          <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-[#7a5d0a] uppercase">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Demo console
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#6d5a24]">
            The Travel OS API is not connected, so staff sign-in is unavailable. You can still open the
            demo admin console — its data is sample content and changes are not saved.
          </p>
          <a
            href="/admin"
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#4a3a08] px-5 text-[13px] font-semibold text-[#fbf5df] transition-colors hover:bg-[#3a2d06]"
          >
            Open demo admin console
          </a>
        </div>
      )}

      {backendConfigured && (
        <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-4">
          <FormField id="admin-email" label="Work email" error={errors.email?.message}>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              placeholder="you@travelos.example"
              className={inputClass}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy('admin-email', errors.email?.message)}
              {...register('email')}
            />
          </FormField>

          <FormField id="admin-password" label="Password" error={errors.password?.message}>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Your staff password"
              className={inputClass}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={describedBy('admin-password', errors.password?.message)}
              {...register('password')}
            />
          </FormField>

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
                Sign in to admin
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  )
}
