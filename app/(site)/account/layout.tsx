import type { Metadata } from 'next'

import { AccountNav } from '@/components/account/account-nav'
import { DataBadge } from '@/components/site/data-badge'
import { getAccount } from '@/lib/api/account'

export const metadata: Metadata = {
  title: 'My Travel OS',
  description: 'Your Travel OS customer portal — enquiries, bookings, payments and traveller details.',
  robots: { index: false, follow: false },
}

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const account = await getAccount()
  const isDemo = account.source === 'demo'

  return (
    <div className="shell pt-28 pb-24 lg:pt-36 lg:pb-32">
      {isDemo && (
        <div
          role="status"
          className="mb-8 flex flex-col gap-3 rounded-[22px] border border-[#e6d9a8] bg-[#fbf5df] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-[#7a5d0a] uppercase">
              Demo portal
              <DataBadge source="demo" label="Sample data" />
            </p>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#6d5a24]">
              You are exploring the customer portal with sample records for {account.profile.name}. No real
              account exists and changes are not saved to a server.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
        <AccountNav name={account.profile.name} email={account.profile.email} isDemo={isDemo} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
