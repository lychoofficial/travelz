'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

import { FormField, describedBy, inputClass } from '@/components/ui/form-field'
import { updateProfileAction } from '@/lib/auth/actions'
import { profileSchema, type ProfileFormValues } from '@/lib/validation'

type Notice =
  | { tone: 'success'; message: string }
  | { tone: 'demo'; message: string }
  | { tone: 'error'; message: string }
  | null

export function ProfileForm({
  defaults,
}: {
  defaults: {
    name: string
    phone: string
    city: string
    dietary: string
    pace: string
    roomPreference: string
  }
}) {
  const [notice, setNotice] = useState<Notice>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaults,
  })

  const onSubmit = handleSubmit(async (values) => {
    setNotice(null)
    const response = await updateProfileAction(values)

    if (response.ok) {
      setNotice({ tone: 'success', message: 'Profile updated.' })
      return
    }

    if (response.code === 'backend_unavailable') {
      setNotice({ tone: 'demo', message: response.message })
      return
    }

    setNotice({
      tone: 'error',
      message: response.code === 'validation' ? 'Please correct the highlighted fields.' : response.message,
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="profile-name" label="Full name" error={errors.name?.message}>
          <input
            id="profile-name"
            autoComplete="name"
            className={inputClass}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('profile-name', errors.name?.message)}
            {...register('name')}
          />
        </FormField>
        <FormField id="profile-phone" label="Phone / WhatsApp" error={errors.phone?.message}>
          <input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            className={inputClass}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('profile-phone', errors.phone?.message)}
            {...register('phone')}
          />
        </FormField>
        <FormField id="profile-city" label="City" optional error={errors.city?.message}>
          <input
            id="profile-city"
            autoComplete="address-level2"
            className={inputClass}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={describedBy('profile-city', errors.city?.message)}
            {...register('city')}
          />
        </FormField>
        <FormField id="profile-dietary" label="Dietary preference" optional error={errors.dietary?.message}>
          <input
            id="profile-dietary"
            placeholder="e.g. Vegetarian, Jain, no seafood"
            className={inputClass}
            aria-invalid={Boolean(errors.dietary)}
            aria-describedby={describedBy('profile-dietary', errors.dietary?.message)}
            {...register('dietary')}
          />
        </FormField>
        <FormField id="profile-pace" label="Preferred travel pace" optional error={errors.pace?.message}>
          <input
            id="profile-pace"
            placeholder="e.g. Relaxed, balanced, packed"
            className={inputClass}
            aria-invalid={Boolean(errors.pace)}
            aria-describedby={describedBy('profile-pace', errors.pace?.message)}
            {...register('pace')}
          />
        </FormField>
        <FormField
          id="profile-room"
          label="Room preferences"
          optional
          error={errors.roomPreference?.message}
        >
          <input
            id="profile-room"
            placeholder="e.g. Quiet side, high floor"
            className={inputClass}
            aria-invalid={Boolean(errors.roomPreference)}
            aria-describedby={describedBy('profile-room', errors.roomPreference?.message)}
            {...register('roomPreference')}
          />
        </FormField>
      </div>

      {notice && (
        <div
          role={notice.tone === 'success' ? 'status' : 'alert'}
          className={
            notice.tone === 'success'
              ? 'flex items-start gap-2.5 rounded-2xl border border-forest/20 bg-sage px-4 py-3 text-[13px] leading-relaxed text-forest'
              : notice.tone === 'demo'
                ? 'flex items-start gap-2.5 rounded-2xl border border-[#e6d9a8] bg-[#fbf5df] px-4 py-3 text-[13px] leading-relaxed text-[#6d5a24]'
                : 'flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-[13px] leading-relaxed text-destructive'
          }
        >
          {notice.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          )}
          <p>
            {notice.tone === 'demo' && (
              <span className="font-semibold text-[#4a3a08]">Demo mode — not saved. </span>
            )}
            {notice.message}
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-deep disabled:opacity-70"
      >
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Save changes
      </button>
    </form>
  )
}
