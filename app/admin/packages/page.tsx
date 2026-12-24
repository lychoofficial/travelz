import type { Metadata } from 'next'

import { PackagesManager } from '@/components/admin/packages-manager'
import { PageHeader } from '@/components/admin/page-header'
import { getAdminPackageImages, getAdminPackages } from '@/lib/api/admin'

export const metadata: Metadata = { title: 'Packages' }

export default async function AdminPackagesPage() {
  const [{ source, data: packages }, images] = await Promise.all([
    getAdminPackages(),
    Promise.resolve(getAdminPackageImages()),
  ])

  return (
    <>
      <PageHeader
        source={source}
        title="Packages"
        description="Create, edit, publish and archive travel packages. Published packages appear on the public website immediately."
      />
      <PackagesManager initialPackages={packages} images={images} />
    </>
  )
}
