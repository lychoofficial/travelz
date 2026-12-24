import { DataTable, type AdminColumn, type AdminRow } from '@/components/admin/data-table'
import { PageHeader } from '@/components/admin/page-header'

export function TablePage({
  title,
  description,
  columns,
  rows,
  searchKeys,
  statusKey,
  searchPlaceholder,
  pageSize,
  actions,
  initialQuery,
  footnote,
}: {
  title: string
  description?: string
  columns: AdminColumn[]
  rows: readonly object[]
  searchKeys?: string[]
  statusKey?: string
  searchPlaceholder?: string
  pageSize?: number
  actions?: React.ReactNode
  initialQuery?: string
  footnote?: string
}) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      <DataTable
        rows={rows as AdminRow[]}
        columns={columns}
        searchKeys={searchKeys}
        statusKey={statusKey}
        searchPlaceholder={searchPlaceholder}
        pageSize={pageSize}
        initialQuery={initialQuery}
      />
      {footnote && <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">{footnote}</p>}
    </>
  )
}
