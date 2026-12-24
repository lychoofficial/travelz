import 'server-only'

import { cookies } from 'next/headers'

import { isBackendConfigured } from '@/lib/api/client'

export const ADMIN_SESSION_COOKIE = 'travelos_admin_session'

export type AdminSession = {
  token: string
  name: string
  role: 'staff' | 'admin'
}

type StoredAdminSession = { t: string; n: string; r: 'staff' | 'admin' }

/**
 * Reads the staff session cookie. Only honoured while the backend is
 * configured — the admin API itself enforces the staff role on every call,
 * so a forged cookie can never grant access, only a wrong display name.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isBackendConfigured()) return null
  const store = await cookies()
  const raw = store.get(ADMIN_SESSION_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredAdminSession
    if (!parsed.t || (parsed.r !== 'staff' && parsed.r !== 'admin')) return null
    return { token: parsed.t, name: parsed.n ?? 'Staff', role: parsed.r }
  } catch {
    return null
  }
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
}
