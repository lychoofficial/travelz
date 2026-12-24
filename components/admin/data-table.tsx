'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react'

import { StatusBadge } from '@/components/ui/status-badge'
import { formatDate, formatINR, titleCase } from '@/lib/format'
import { statusMeta } from '@/lib/status'
import { cn } from '@/lib/utils'

export type ColumnType = 'text' | 'primary' | 'muted' | 'mono' | 'money' | 'date' | 'status' | 'number'

export type AdminColumn = {
  key: string
  header: string
  type?: ColumnType
  align?: 'left' | 'right'
  sortable?: boolean
  className?: string
}

export type AdminRow = Record<string, string | number | boolean | null | undefined>

type SortState = { key: string; dir: 'asc' | 'desc' } | null

function cellValue(value: AdminRow[string]) {
  if (value === null || value === undefined || value === '') return '—'
  return value
}

export function DataTable({
  rows,
  columns,
  searchKeys,
  statusKey,
  searchPlaceholder = 'Search…',
  pageSize = 8,
  emptyTitle = 'Nothing to show yet',
  emptyDescription = 'Records will appear here once they exist in the Travel OS database.',
  initialQuery = '',
}: {
  rows: AdminRow[]
  columns: AdminColumn[]
  searchKeys?: string[]
  statusKey?: string
  searchPlaceholder?: string
  pageSize?: number
  emptyTitle?: string
  emptyDescription?: string
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState<SortState>(null)
  const [page, setPage] = useState(1)

  const statusOptions = useMemo(() => {
    if (!statusKey) return []
    return Array.from(new Set(rows.map((row) => String(row[statusKey] ?? '')).filter(Boolean)))
  }, [rows, statusKey])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const keys = searchKeys ?? Object.keys(rows[0] ?? {})

    let result = rows.filter((row) => {
      if (statusKey && status !== 'all' && String(row[statusKey]) !== status) return false
      if (!needle) return true
      return keys.some((key) => String(row[key] ?? '').toLowerCase().includes(needle))
    })

    if (sort) {
      const sample = rows[0]?.[sort.key]
      result = [...result].sort((a, b) => {
        const left = a[sort.key]
        const right = b[sort.key]
        let comparison: number
        if (typeof sample === 'number') {
          comparison = Number(left ?? 0) - Number(right ?? 0)
        } else {
          comparison = String(left ?? '').localeCompare(String(right ?? ''))
        }
        return sort.dir === 'asc' ? comparison : -comparison
      })
    }

    return result
  }, [rows, query, status, statusKey, searchKeys, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function toggleSort(key: string) {
    setPage(1)
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: 'asc' }
      if (current.dir === 'asc') return { key, dir: 'desc' }
      return null
    })
  }

  const isSortable = (column: AdminColumn) =>
    column.sortable ?? ['text', 'primary', 'money', 'date', 'number', 'mono'].includes(column.type ?? 'text')

  return (
    <div className="rounded-[24px] border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <label htmlFor="admin-table-search" className="sr-only">
            {searchPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="admin-table-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-[13px] text-charcoal placeholder:text-mist focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          {statusKey && statusOptions.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="admin-table-status" className="text-[12px] font-medium text-muted-foreground">
                Status
              </label>
              <select
                id="admin-table-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value)
                  setPage(1)
                }}
                className="h-10 rounded-xl border border-border bg-background px-3 text-[13px] font-medium text-charcoal focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
              >
                <option value="all">All</option>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {statusMeta(option).label ?? titleCase(option)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <p className="hidden text-[12.5px] whitespace-nowrap text-muted-foreground sm:block" role="status">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </p>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <p className="font-serif text-xl text-deep">{query || status !== 'all' ? 'No matching records' : emptyTitle}</p>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            {query || status !== 'all'
              ? 'Try a different search term or clear the status filter.'
              : emptyDescription}
          </p>
          {(query || status !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStatus('all')
                setPage(1)
              }}
              className="mt-5 inline-flex h-10 items-center rounded-full bg-forest px-4 text-[13px] font-semibold text-cream"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-sage/40">
                {columns.map((column) => {
                  const active = sort?.key === column.key
                  const sortable = isSortable(column)
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      className={cn(
                        'px-4 py-3 text-[10.5px] font-semibold tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase first:pl-5 last:pr-5',
                        column.align === 'right' && 'text-right',
                        column.className,
                      )}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column.key)}
                          aria-label={`Sort by ${column.header}`}
                          className={cn(
                            'inline-flex items-center gap-1 transition-colors hover:text-forest',
                            column.align === 'right' && 'flex-row-reverse',
                            active && 'text-forest',
                          )}
                        >
                          {column.header}
                          {active ? (
                            sort?.dir === 'asc' ? (
                              <ArrowUp className="size-3" aria-hidden="true" />
                            ) : (
                              <ArrowDown className="size-3" aria-hidden="true" />
                            )
                          ) : null}
                        </button>
                      ) : (
                        column.header
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, rowIndex) => (
                <tr
                  key={String(row.id ?? rowIndex)}
                  className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-sage/25"
                >
                  {columns.map((column) => {
                    const value = cellValue(row[column.key])
                    return (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3.5 align-middle text-[13px] text-charcoal first:pl-5 last:pr-5',
                          column.align === 'right' && 'text-right',
                          column.type === 'muted' && 'text-muted-foreground',
                          column.type === 'mono' && 'font-mono text-[12px] text-muted-foreground',
                          column.type === 'number' && 'tabular-nums',
                          column.className,
                        )}
                      >
                        {column.type === 'status' ? (
                          <StatusBadge status={String(value)} />
                        ) : column.type === 'money' && typeof value === 'number' ? (
                          formatINR(value)
                        ) : column.type === 'date' && typeof value === 'string' && value !== '—' ? (
                          formatDate(value)
                        ) : column.type === 'primary' ? (
                          <span className="font-semibold text-deep">{value}</span>
                        ) : (
                          value
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
          <p className="text-[12.5px] text-muted-foreground">
            Showing <span className="font-semibold text-charcoal">{(currentPage - 1) * pageSize + 1}</span>–
            <span className="font-semibold text-charcoal">{Math.min(currentPage * pageSize, filtered.length)}</span>{' '}
            of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage <= 1}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </button>
            <span className="px-1 text-[12.5px] tabular-nums text-muted-foreground">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={currentPage >= totalPages}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border px-3 text-[12.5px] font-medium text-charcoal transition-colors hover:border-forest/30 hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
