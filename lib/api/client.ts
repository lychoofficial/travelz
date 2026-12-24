/*
 * Thin transport layer for the Travel OS FastAPI backend.
 * The frontend never calls FastAPI directly from the browser — every request
 * goes through this module (server components, server actions, route handlers).
 */

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '')

export function isBackendConfigured() {
  return API_BASE_URL.length > 0
}

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  token?: string | null
  body?: unknown
  query?: Record<string, string | number | boolean | undefined | null>
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!isBackendConfigured()) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not configured.', 503)
  }

  const { token, body, query, headers, ...init } = options
  const url = new URL(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      cache: init.cache ?? 'no-store',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    // Next.js aborts static prerendering when a `no-store` fetch is used during
    // build. Let that signal propagate so the route renders dynamically at
    // request time instead of failing the build.
    if ((error as { digest?: string } | null)?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw error
    }
    throw new ApiError('Could not reach the Travel OS API. Check that the backend is running.', 502)
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null)

  if (!response.ok) {
    const detail =
      payload && typeof payload === 'object'
        ? ((payload as Record<string, unknown>).detail ?? (payload as Record<string, unknown>).message)
        : null
    const message =
      typeof detail === 'string'
        ? detail
        : response.status === 401
          ? 'Your session has expired. Please sign in again.'
          : `The Travel OS API responded with ${response.status}.`
    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}

/** FastAPI endpoints may wrap collections as `{ items }`, `{ data }` or a bare array. */
export function extractList<T>(payload: unknown, keys: string[] = ['items', 'data', 'results']): T[] {
  if (Array.isArray(payload)) return payload as T[]
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    for (const key of keys) {
      if (Array.isArray(record[key])) return record[key] as T[]
    }
  }
  return []
}
