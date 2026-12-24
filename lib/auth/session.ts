import 'server-only'

import { cookies } from 'next/headers'

import { isBackendConfigured } from '@/lib/api/client'

export const SESSION_COOKIE = 'travelos_session'

export type Session =
  | { mode: 'demo'; token: null }
  | { mode: 'live'; token: string }

/**
 * Reads the session cookie.
 * The `demo` marker is only honoured while no backend is configured — as soon
 * as NEXT_PUBLIC_API_URL exists, a demo cookie is treated as signed out.
 */
export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  const value = store.get(SESSION_COOKIE)?.value
  if (!value) return null

  if (value === 'demo') {
    return isBackendConfigured() ? null : { mode: 'demo', token: null }
  }

  return isBackendConfigured() ? { mode: 'live', token: value } : null
}

/** Cookie attributes that survive the v0 preview iframe and the deployed app. */
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'none' as const,
  secure: true,
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
}
