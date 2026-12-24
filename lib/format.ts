export function formatINR(value: number, opts: { compact?: boolean } = {}) {
  if (opts.compact && value >= 100000) {
    return `₹${(value / 100000).toLocaleString('en-IN', {
      maximumFractionDigits: value >= 10000000 ? 2 : 1,
    })} L`
  }
  return `₹${Math.round(value).toLocaleString('en-IN')}`
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = {}) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...opts,
  })
}

export function formatDateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · ${d.toLocaleTimeString(
    'en-IN',
    { hour: 'numeric', minute: '2-digit' },
  )}`
}

export function durationLabel(days: number, nights: number) {
  return `${days} Days / ${nights} Nights`
}

export function titleCase(value: string) {
  return value
    .split(/[_\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
