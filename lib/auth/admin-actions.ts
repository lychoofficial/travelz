'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

import { ApiError, apiRequest, isBackendConfigured } from '@/lib/api/client'
import {
  ADMIN_SESSION_COOKIE,
  adminCookieOptions,
  getAdminSession,
} from '@/lib/auth/admin-session'
import { loginSchema } from '@/lib/validation'

export type AdminActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; code: 'validation' | 'auth' | 'api' | 'unavailable'; message: string }

function issueMap(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fieldErrors: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message]
  }
  return fieldErrors
}

/* --------------------------------- Sign in --------------------------------- */

export async function adminSignInAction(input: { email: string; password: string }) {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false as const,
      code: 'validation' as const,
      message: 'Check the highlighted fields.',
      fieldErrors: issueMap(parsed.error),
    }
  }

  if (!isBackendConfigured()) {
    return {
      ok: false as const,
      code: 'unavailable' as const,
      message: 'Staff sign-in needs the Travel OS API. The demo console is available without one.',
    }
  }

  try {
    const response = await apiRequest<{
      access_token?: string
      token?: string
      role?: string
      name?: string
      email?: string
    }>('/auth/login', {
      method: 'POST',
      body: { email: parsed.data.email, password: parsed.data.password },
    })
    const token = response.access_token ?? response.token
    if (!token) {
      return { ok: false as const, code: 'api' as const, message: 'The API did not return a session token.' }
    }
    if (response.role !== 'staff' && response.role !== 'admin') {
      return {
        ok: false as const,
        code: 'auth' as const,
        message: 'This account does not have staff access to the admin console.',
      }
    }
    const store = await cookies()
    store.set(
      ADMIN_SESSION_COOKIE,
      JSON.stringify({ t: token, n: response.name ?? 'Staff', r: response.role }),
      adminCookieOptions,
    )
    revalidatePath('/admin', 'layout')
    return { ok: true as const }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.'
    return { ok: false as const, code: 'auth' as const, message }
  }
}

export async function adminSignOutAction() {
  const store = await cookies()
  store.delete(ADMIN_SESSION_COOKIE)
  revalidatePath('/', 'layout')
  return { ok: true as const }
}

/* ------------------------------ Admin mutations ----------------------------- */

async function adminToken(): Promise<{ token: string } | { unavailable: true }> {
  if (!isBackendConfigured()) return { unavailable: true }
  const session = await getAdminSession()
  if (!session) return { unavailable: true }
  return { token: session.token }
}

async function callAdmin<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<AdminActionResult<T>> {
  const auth = await adminToken()
  if ('unavailable' in auth) {
    return { ok: false, code: 'unavailable', message: 'The admin API is not connected.' }
  }
  try {
    const data = await apiRequest<T>(path, { ...init, token: auth.token })
    revalidatePath('/admin', 'layout')
    return { ok: true, data }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'The admin API request failed.'
    return { ok: false, code: 'api', message }
  }
}

export async function adminSavePackageAction(payload: Record<string, unknown>) {
  return callAdmin('/admin/packages', { method: 'POST', body: payload })
}

export async function adminUpdatePackageAction(id: string, payload: Record<string, unknown>) {
  return callAdmin(`/admin/packages/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export async function adminUpdateEnquiryAction(id: string, payload: Record<string, unknown>) {
  return callAdmin(`/admin/enquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export async function adminUpdateBookingAction(id: string, payload: Record<string, unknown>) {
  return callAdmin(`/admin/bookings/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export async function adminUpdateConversationAction(id: string, payload: Record<string, unknown>) {
  return callAdmin(`/admin/conversations/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export async function adminPostConversationMessageAction(id: string, text: string) {
  return callAdmin(`/admin/conversations/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: { text },
  })
}

export async function adminCreatePricingRuleAction(payload: Record<string, unknown>) {
  return callAdmin('/admin/pricing', { method: 'POST', body: payload })
}

export async function adminUpdatePricingRuleAction(id: string, payload: Record<string, unknown>) {
  return callAdmin(`/admin/pricing/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export async function adminSaveSettingsAction(payload: Record<string, unknown>) {
  return callAdmin('/admin/settings', { method: 'PUT', body: payload })
}

export async function adminSaveAiSettingsAction(payload: Record<string, unknown>) {
  return callAdmin('/admin/ai-settings', { method: 'PUT', body: payload })
}
