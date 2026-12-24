export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'muted'

export type StatusMeta = { label: string; tone: StatusTone }

const meta: Record<string, StatusMeta> = {
  // Booking lifecycle
  requested: { label: 'Requested', tone: 'info' },
  pending_review: { label: 'Pending review', tone: 'warning' },
  payment_pending: { label: 'Payment pending', tone: 'warning' },
  payment_verification: { label: 'Payment verification', tone: 'info' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
  refunded: { label: 'Refunded', tone: 'neutral' },

  // Enquiries
  new: { label: 'New', tone: 'info' },
  contacted: { label: 'Contacted', tone: 'warning' },
  quoted: { label: 'Quoted', tone: 'info' },
  converted: { label: 'Converted', tone: 'success' },
  closed: { label: 'Closed', tone: 'muted' },

  // Packages
  published: { label: 'Published', tone: 'success' },
  draft: { label: 'Draft', tone: 'warning' },
  archived: { label: 'Archived', tone: 'muted' },

  // Leads
  qualified: { label: 'Qualified', tone: 'info' },
  proposal: { label: 'Proposal sent', tone: 'warning' },
  negotiation: { label: 'Negotiation', tone: 'warning' },
  won: { label: 'Won', tone: 'success' },
  lost: { label: 'Lost', tone: 'muted' },

  // Payments / refunds
  pending: { label: 'Pending', tone: 'warning' },
  verified: { label: 'Verified', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  approved: { label: 'Approved', tone: 'info' },
  processed: { label: 'Processed', tone: 'success' },

  // Booking payment + supplier flags
  unpaid: { label: 'Unpaid', tone: 'warning' },
  advance_paid: { label: 'Advance paid', tone: 'info' },
  paid: { label: 'Paid', tone: 'success' },
  refund_due: { label: 'Refund due', tone: 'danger' },
  not_requested: { label: 'Not requested', tone: 'muted' },
  supplier_requested: { label: 'Requested', tone: 'warning' },
  supplier_confirmed: { label: 'Confirmed', tone: 'success' },

  // Conversations
  ai_handling: { label: 'Concierge handling', tone: 'info' },
  needs_human: { label: 'Needs human', tone: 'danger' },
  with_staff: { label: 'With staff', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },

  // Departures
  open: { label: 'Open', tone: 'success' },
  filling_fast: { label: 'Filling fast', tone: 'warning' },
  sold_out: { label: 'Sold out', tone: 'danger' },

  // Staff / suppliers
  active: { label: 'Active', tone: 'success' },
  paused: { label: 'Paused', tone: 'muted' },
  online: { label: 'Online', tone: 'success' },
  away: { label: 'Away', tone: 'warning' },
  offline: { label: 'Offline', tone: 'muted' },
}

const fallback: StatusMeta = { label: 'Unknown', tone: 'neutral' }

export function statusMeta(key: string): StatusMeta {
  return meta[key] ?? { ...fallback, label: key.replace(/_/g, ' ') }
}

export const bookingStatusOrder = [
  'requested',
  'pending_review',
  'payment_pending',
  'payment_verification',
  'confirmed',
] as const
