import 'server-only'

import { apiRequest, isBackendConfigured } from '@/lib/api/client'
import { getAdminSession } from '@/lib/auth/admin-session'
import {
  adminKpis,
  bookingStatusBreakdown,
  conversations as demoConversations,
  customers as demoCustomers,
  departures as demoDepartures,
  enquirySeries as demoEnquirySeries,
  enquiries as demoEnquiries,
  leads as demoLeads,
  notifications as demoNotifications,
  payments as demoPayments,
  pricingRules as demoPricingRules,
  refunds as demoRefunds,
  revenueSeries as demoRevenueSeries,
  staff as demoStaff,
  suppliers as demoSuppliers,
} from '@/lib/demo/admin'
import { bookings as demoBookings } from '@/lib/demo/operations'
import { destinations as demoDestinations, packages as demoPackages } from '@/lib/demo/catalog'
import type {
  AdminNotification,
  AdminPackage,
  Booking,
  Conversation,
  Customer,
  Departure,
  Destination,
  Enquiry,
  Lead,
  Payment,
  PricingRule,
  Refund,
  StaffMember,
  Supplier,
  TravelPackage,
} from '@/lib/types'

export type AdminSource = 'live' | 'demo'
export type AdminResult<T> = { source: AdminSource; data: T }

const demoAdminPackages: AdminPackage[] = demoPackages.map((pkg, index) => ({
  id: pkg.id,
  slug: pkg.slug,
  name: pkg.name,
  destination: pkg.destination,
  category: pkg.category,
  durationDays: pkg.durationDays,
  durationNights: pkg.durationNights,
  price: pkg.price,
  status: index === 2 ? 'draft' : index === 8 ? 'archived' : 'published',
  nextDeparture:
    index === 8
      ? null
      : ['2027-01-14', '2027-01-22', '2027-02-05', '2027-01-18', '2027-01-09', '2027-02-12', '2027-02-20', '2027-01-26'][index] ??
        '2027-02-08',
  updatedAt: ['2026-12-18', '2026-12-16', '2026-12-21', '2026-12-12', '2026-12-09', '2026-12-19', '2026-12-04', '2026-12-22', '2026-11-27'][index],
}))

async function adminGet<T>(path: string): Promise<T | null> {
  if (!isBackendConfigured()) return null
  const session = await getAdminSession()
  if (!session) return null
  return apiRequest<T>(path, { token: session.token })
}

async function sourced<T>(path: string, demo: T): Promise<AdminResult<T>> {
  const live = await adminGet<T>(path)
  return live === null ? { source: 'demo', data: demo } : { source: 'live', data: live }
}

/* --------------------------------- Reads ----------------------------------- */

export type AdminOverview = {
  kpis: typeof adminKpis
  revenueSeries: typeof demoRevenueSeries
  enquirySeries: typeof demoEnquirySeries
  bookingStatusBreakdown: typeof bookingStatusBreakdown
  queue: Conversation[]
  latestEnquiries: Enquiry[]
}

const demoOverview: AdminOverview = {
  kpis: adminKpis,
  revenueSeries: demoRevenueSeries,
  enquirySeries: demoEnquirySeries,
  bookingStatusBreakdown,
  queue: demoConversations.filter(
    (conversation) => conversation.status === 'needs_human' || conversation.status === 'with_staff',
  ),
  latestEnquiries: demoEnquiries.slice(0, 5),
}

export function getAdminOverview() {
  return sourced<AdminOverview>('/admin/overview', demoOverview)
}

export function getAdminPackages() {
  return sourced<AdminPackage[]>('/admin/packages', demoAdminPackages)
}

export function getAdminPackageImages() {
  return Object.fromEntries(demoPackages.map((pkg) => [pkg.slug, pkg.image]))
}

export function getAdminEnquiries(initialQuery = '') {
  return sourced<Enquiry[]>('/admin/enquiries', demoEnquiries)
}

export function getAdminBookings() {
  return sourced<Booking[]>('/admin/bookings', demoBookings)
}

export function getAdminCustomers() {
  return sourced<Customer[]>('/admin/customers', demoCustomers)
}

export function getAdminLeads() {
  return sourced<Lead[]>('/admin/leads', demoLeads)
}

export function getAdminConversations() {
  return sourced<Conversation[]>('/admin/conversations', demoConversations)
}

export function getAdminDepartures() {
  return sourced<Departure[]>('/admin/departures', demoDepartures)
}

export function getAdminPayments() {
  return sourced<Payment[]>('/admin/payments', demoPayments)
}

export function getAdminRefunds() {
  return sourced<Refund[]>('/admin/refunds', demoRefunds)
}

export function getAdminSuppliers() {
  return sourced<Supplier[]>('/admin/suppliers', demoSuppliers)
}

export function getAdminStaff() {
  return sourced<StaffMember[]>('/admin/staff', demoStaff)
}

export function getAdminNotifications() {
  return sourced<AdminNotification[]>('/admin/notifications', demoNotifications)
}

export function getAdminPricingRules() {
  return sourced<PricingRule[]>('/admin/pricing', demoPricingRules)
}

export function getAdminDestinations() {
  return sourced<Destination[]>('/destinations', demoDestinations)
}

export type AdminReports = {
  revenueSeries: typeof demoRevenueSeries
  enquirySeries: typeof demoEnquirySeries
  bookings: { destination: string; totalAmount: number; status: string }[]
}

const demoReports: AdminReports = {
  revenueSeries: demoRevenueSeries,
  enquirySeries: demoEnquirySeries,
  bookings: demoBookings.map((booking) => ({
    destination: booking.destination,
    totalAmount: booking.totalAmount,
    status: booking.status,
  })),
}

export function getAdminReports() {
  return sourced<AdminReports>('/admin/reports', demoReports)
}

export type AdminSettings = {
  organisation: {
    brand: string
    legal: string
    email: string
    phone: string
    currency: string
    gstin: string
  }
  notifications: {
    newEnquiry: boolean
    paymentProof: boolean
    handover: boolean
    dailyDigest: boolean
    supplierConfirmations: boolean
  }
  booking: {
    advancePercent: string
    balanceDaysBefore: string
    holdMinutes: string
    autoArchive: boolean
  }
}

const demoSettings: AdminSettings = {
  organisation: {
    brand: 'Travel OS',
    legal: 'Lycho Solutions',
    email: 'hello@travelos.example',
    phone: '+91 90000 12345',
    currency: 'INR',
    gstin: '',
  },
  notifications: {
    newEnquiry: true,
    paymentProof: true,
    handover: true,
    dailyDigest: false,
    supplierConfirmations: true,
  },
  booking: {
    advancePercent: '25',
    balanceDaysBefore: '10',
    holdMinutes: '30',
    autoArchive: false,
  },
}

export function getAdminSettings() {
  return sourced<AdminSettings>('/admin/settings', demoSettings)
}

export type AdminAiSettings = {
  systemPrompt: string
  greeting: string
  handoverOnNegative: boolean
  offerWhatsapp: boolean
  recommendPackages: boolean
  autoAssign: boolean
}

const demoAiSettings: AdminAiSettings = {
  systemPrompt:
    'You are the Travel OS Concierge. Help travellers explore destinations, travel styles and budgets using only the packages in the Travel OS catalogue. Never confirm availability or promise a price. Recommend at most three packages per reply and offer a handover to a human designer whenever a question needs judgement.',
  greeting: 'Hello! Welcome to Travel OS. Where would you love to travel next?',
  handoverOnNegative: true,
  offerWhatsapp: true,
  recommendPackages: true,
  autoAssign: false,
}

export function getAdminAiSettings() {
  return sourced<AdminAiSettings>('/admin/ai-settings', demoAiSettings)
}

export { type TravelPackage }
