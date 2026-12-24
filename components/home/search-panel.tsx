'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search } from 'lucide-react'

const departureCities = [
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Kolkata',
  'Kochi',
  'Ahmedabad',
]

const fieldLabel = 'block text-[10.5px] font-semibold tracking-[0.18em] text-muted-foreground uppercase'
const fieldControl =
  'mt-1.5 w-full cursor-pointer appearance-none bg-transparent text-sm font-medium text-deep focus:outline-none'

export function SearchPanel({ destinations }: { destinations: { slug: string; name: string }[] }) {
  const router = useRouter()
  const today = new Date().toISOString().slice(0, 10)
  const [destination, setDestination] = useState('')
  const [from, setFrom] = useState('')
  const [date, setDate] = useState('')
  const [travellers, setTravellers] = useState('2')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (destination) params.set('destination', destination)
    if (from) params.set('from', from)
    if (date) params.set('date', date)
    params.set('travellers', travellers)
    router.push(`/packages?${params.toString()}`)
  }

  return (
    <section aria-label="Search holidays" className="relative z-20 -mt-24 lg:-mt-20">
      <div className="shell">
        <form
          onSubmit={handleSubmit}
          className="grid gap-1.5 rounded-[28px] border border-border/70 bg-card p-2.5 shadow-[0_30px_80px_-40px_rgba(16,46,41,0.45)] sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_0.7fr_auto] lg:items-stretch lg:gap-0 lg:rounded-[30px]"
        >
          <div className="rounded-2xl bg-sage/50 px-4 py-3.5 lg:rounded-none lg:bg-transparent lg:px-6">
            <label htmlFor="search-destination" className={fieldLabel}>
              Destination
            </label>
            <select
              id="search-destination"
              name="destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              className={fieldControl}
            >
              <option value="">Anywhere inspiring</option>
              {destinations.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-sage/50 px-4 py-3.5 lg:rounded-none lg:border-l lg:border-border lg:bg-transparent lg:px-6">
            <label htmlFor="search-from" className={fieldLabel}>
              Departure city
            </label>
            <select
              id="search-from"
              name="from"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className={fieldControl}
            >
              <option value="">Select city</option>
              {departureCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-sage/50 px-4 py-3.5 lg:rounded-none lg:border-l lg:border-border lg:bg-transparent lg:px-6">
            <label htmlFor="search-date" className={fieldLabel}>
              Travel date
            </label>
            <input
              id="search-date"
              name="date"
              type="date"
              min={today}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={`${fieldControl} uppercase`}
            />
          </div>

          <div className="rounded-2xl bg-sage/50 px-4 py-3.5 lg:rounded-none lg:border-l lg:border-border lg:bg-transparent lg:px-6">
            <label htmlFor="search-travellers" className={fieldLabel}>
              Travellers
            </label>
            <select
              id="search-travellers"
              name="travellers"
              value={travellers}
              onChange={(event) => setTravellers(event.target.value)}
              className={fieldControl}
            >
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((count) => (
                <option key={count} value={count}>
                  {count} {count === '1' ? 'traveller' : 'travellers'}
                </option>
              ))}
              <option value="10">10+ travellers</option>
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-forest px-7 text-sm font-semibold text-cream transition-colors hover:bg-deep lg:my-1.5 lg:mr-1.5 lg:rounded-[20px]"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </form>
      </div>
    </section>
  )
}
