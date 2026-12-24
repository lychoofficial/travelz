'use client'

import { Download } from 'lucide-react'
import { toast } from 'sonner'

function escapeCell(value: unknown) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

export function ExportCsvButton({
  rows,
  filename,
  label = 'Export CSV',
}: {
  rows: Record<string, string | number>[]
  filename: string
  label?: string
}) {
  function handleExport() {
    if (rows.length === 0) {
      toast.error('There is nothing to export.')
      return
    }

    const headers = Object.keys(rows[0])
    const csv = [headers.map(escapeCell).join(','), ...rows.map((row) => headers.map((key) => escapeCell(row[key])).join(','))].join(
      '\r\n',
    )

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success(`${filename} downloaded (demo data)`)
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-[13px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
    >
      <Download className="size-4" aria-hidden="true" />
      {label}
    </button>
  )
}
