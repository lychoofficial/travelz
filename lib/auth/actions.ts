'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

import { ApiError, apiRequest, isBackendConfigured } from '@/lib/api/client'
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth/session'
import {
  contactSchema,
  enquirySchema,
  loginSchema,
  profileSchema,
  registerSchema,
} from '@/lib/validation'

type FieldErrors = Record<string, string[]>

export type ActionResult<T = undefined> =
  | { ok: true; mode: 'live' | 'demo'; stored: boolean; data?: T }
  | {
      ok: false
      code: 'validation' | 'auth' | 'api' | 'backend_unavailable'
      message: string
      fieldErrors?: FieldErrors
    }

function issueMap(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message]
  }
  return fieldErrors
}

async function setSessionCookie(value: string) {
  const store = await cookies()
  store.set(SESSION_COOKIE, value, sessionCookieOptions)
}

/* --------------------------------- Auth ---------------------------------- */

export async function signInAction(input: { email: string; password: string }) {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, code: 'validation' as const, message: 'Check the highlighted fields.', fieldErrors: issueMap(parsed.error) }
  }

  if (!isBackendConfigured()) {
    return {
      ok: false as const,
      code: 'backend_unavailable' as const,
      message: 'Live sign-in needs the Travel OS API. You can explore the demo portal instead — no real account is created.',
    }
  }

  try {
    const response = await apiRequest<{ access_token?: string; token?: string }>('/auth/login', {
      method: 'POST',
      body: { email: parsed.data.email, password: parsed.data.password },
    })
    const token = response.access_token ?? response.token
    if (!token) {
      return { ok: false as const, code: 'api' as const, message: 'The API did not return a session token. Please contact support.' }
    }
    await setSessionCookie(token)
    return { ok: true as const, mode: 'live' as const, stored: true }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.'
    return { ok: false as const, code: 'auth' as const, message }
  }
}

export async function registerAction(input: {
  name: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, code: 'validation', message: 'Check the highlighted fields.', fieldErrors: issueMap(parsed.error) }
  }

  if (!isBackendConfigured()) {
    return {
      ok: false,
      code: 'backend_unavailable',
      message: 'Registration needs the Travel OS API. Once NEXT_PUBLIC_API_URL is connected, accounts are created on your FastAPI backend.',
    }
  }

  try {
    const { confirmPassword: _confirmPassword, acceptTerms: _acceptTerms, ...payload } = parsed.data
    await apiRequest('/customers', { method: 'POST', body: payload })
    return { ok: true, mode: 'live', stored: true }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Registration failed. Please try again.'
    return { ok: false, code: 'api', message }
  }
}

/**
 * Demo portal entry. Deliberately refused when a backend is configured so the
 * demo marker can never be used as a substitute for real authentication.
 */
export async function enterDemoAction(): Promise<ActionResult> {
  if (isBackendConfigured()) {
    return { ok: false, code: 'api', message: 'Demo mode is disabled because the Travel OS API is connected.' }
  }
  await setSessionCookie('demo')
  revalidatePath('/account')
  return { ok: true, mode: 'demo', stored: false }
}

export async function signOutAction() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
  revalidatePath('/', 'layout')
  return { ok: true as const }
}

/* ------------------------------- Enquiries -------------------------------- */

export async function submitEnquiryAction(
  input: Record<string, unknown>,
): Promise<ActionResult<{ reference: string }>> {
  const parsed = enquirySchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, code: 'validation', message: 'Check the highlighted fields.', fieldErrors: issueMap(parsed.error) }
  }

  if (!isBackendConfigured()) {
    return {
      ok: false,
      code: 'backend_unavailable',
      message: 'Your enquiry was not sent because the Travel OS API is not connected yet.',
    }
  }

  try {
    const store = await cookies()
    const token = store.get(SESSION_COOKIE)?.value
    const response = await apiRequest<{ id?: string; reference?: string }>('/enquiries', {
      method: 'POST',
      body: parsed.data,
      token: token && token !== 'demo' ? token : null,
    })
    return {
      ok: true,
      mode: 'live',
      stored: true,
      data: { reference: response.reference ?? response.id ?? 'Received' },
    }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'We could not send your enquiry. Please try again.'
    return { ok: false, code: 'api', message }
  }
}

export async function submitContactMessageAction(input: Record<string, unknown>): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, code: 'validation', message: 'Check the highlighted fields.', fieldErrors: issueMap(parsed.error) }
  }

  if (!isBackendConfigured()) {
    return {
      ok: false,
      code: 'backend_unavailable',
      message: 'Your message was not sent because the Travel OS API is not connected yet.',
    }
  }

  try {
    await apiRequest('/contact', { method: 'POST', body: parsed.data })
    return { ok: true, mode: 'live', stored: true }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'We could not send your message. Please try again.'
    return { ok: false, code: 'api', message }
  }
}

/* --------------------------------- Profile -------------------------------- */

export async function updateProfileAction(input: Record<string, unknown>): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, code: 'validation', message: 'Check the highlighted fields.', fieldErrors: issueMap(parsed.error) }
  }

  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) {
    return { ok: false, code: 'auth', message: 'Please sign in again.' }
  }

  if (!isBackendConfigured() || token === 'demo') {
    return { ok: false, code: 'backend_unavailable', message: 'Profile changes need a connected Travel OS API account.' }
  }

  try {
    await apiRequest('/customers/me', { method: 'PATCH', body: parsed.data, token })
    return { ok: true, mode: 'live', stored: true }
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'We could not update your profile.'
    return { ok: false, code: 'api', message }
  }
}
