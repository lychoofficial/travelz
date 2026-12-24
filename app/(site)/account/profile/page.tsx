import type { Metadata } from 'next'

import { ProfileForm } from '@/components/account/profile-form'
import { StatusBadge } from '@/components/ui/status-badge'
import { getAccount } from '@/lib/api/account'
import { formatDate } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Profile',
}

export default async function AccountProfilePage() {
  const { profile, source } = await getAccount()

  return (
    <div className="space-y-7">
      <header>
        <p className="eyebrow text-forest">
          <span aria-hidden="true" className="h-px w-6 bg-forest/40" />
          Profile
        </p>
        <h1 className="display mt-3 text-[clamp(2.1rem,4vw,2.8rem)] text-deep">Your details and preferences</h1>
        <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          Sharing dietary needs, pace and room preferences once means every future quotation starts closer to
          right.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[26px] border border-border bg-card p-6 sm:p-7">
          <h2 className="font-serif text-[1.5rem] tracking-tight text-deep">Personal information</h2>
          <div className="mt-6">
            <ProfileForm
              defaults={{
                name: profile.name,
                phone: profile.phone,
                city: profile.city,
                dietary: profile.preferences?.dietary ?? '',
                pace: profile.preferences?.pace ?? '',
                roomPreference: profile.preferences?.roomPreference ?? '',
              }}
            />
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-[26px] border border-border bg-card p-6">
            <h2 className="font-serif text-[1.4rem] tracking-tight text-deep">Account</h2>
            <dl className="mt-5 space-y-4 text-[13.5px]">
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Email
                </dt>
                <dd className="mt-1 font-medium break-all text-deep">{profile.email}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Member since
                </dt>
                <dd className="mt-1 font-medium text-deep">{formatDate(profile.joinedAt)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Preferred contact
                </dt>
                <dd className="mt-1 font-medium text-deep">
                  {profile.preferences?.communications || 'Email'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Data source
                </dt>
                <dd className="mt-1.5">
                  <StatusBadge
                    status={source === 'demo' ? undefined : 'verified'}
                    label={source === 'demo' ? 'Demo data' : 'Live account'}
                  />
                </dd>
              </div>
            </dl>
            <p className="mt-5 border-t border-border pt-4 text-[12px] leading-relaxed text-muted-foreground">
              To change your email address or password, contact your designer so we can verify your identity
              first.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
