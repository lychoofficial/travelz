/* Domain types shared by the public site, customer portal and admin dashboard. */

export type TripCategory = 'domestic' | 'international'

export type TravelStyle =
  | 'family'
  | 'honeymoon'
  | 'adventure'
  | 'beach'
  | 'mountain'
  | 'group'
  | 'heritage'

export const TRAVEL_STYLES: { id: TravelStyle; label: string; blurb: string }[] = [
  { id: 'family', label: 'Family Holidays', blurb: 'Easy pacing, roomy stays and something for every age.' },
  { id: 'honeymoon', label: 'Honeymoon', blurb: 'Private moments, quiet luxury and thoughtful little surprises.' },
  { id: 'adventure', label: 'Adventure', blurb: 'Trails, water, altitude — days that feel earned.' },
  { id: 'beach', label: 'Beach Escapes', blurb: 'Slow mornings and warm water, with the details handled.' },
  { id: 'mountain', label: 'Mountain Retreats', blurb: 'Cool air, wide views and unhurried hill-town days.' },
  { id: 'group', label: 'Group Tours', blurb: 'Shared itineraries for friends, milestones and teams.' },
]

export interface ItineraryDay {
  day: number
  title: string
  summary: string
}

export interface TravelPackage {
  id: string
  slug: string
  name: string
  destination: string
  destinationSlug: string
  region: string
  category: TripCategory
  styles: TravelStyle[]
  styleLabel: string
  durationDays: number
  durationNights: number
  price: number
  currency: 'INR'
  shortDescription: string
  description: string
  image: string
  gallery: string[]
  highlights: string[]
  itinerary: ItineraryDay[]
  inclusions: string[]
  exclusions: string[]
  accommodation: string
  transport: string
  importantInfo: string[]
  cancellationPolicy: string[]
  rating: number
  reviewCount: number
}

export interface Destination {
  slug: string
  name: string
  region: string
  country: string
  category: TripCategory
  tagline: string
  description: string
  image: string
  bestTime: string
  idealDuration: string
  highlights: string[]
  startingPrice: number
}

export interface Testimonial {
  quote: string
  author: string
  location: string
  trip: string
}

/* ----------------------------- Customer portal ---------------------------- */

export type EnquiryStatus = 'new' | 'contacted' | 'quoted' | 'converted' | 'closed'
export type EnquirySource = 'website' | 'concierge' | 'whatsapp' | 'phone'

export interface Enquiry {
  id: string
  customerName: string
  email: string
  phone: string
  packageName: string
  packageSlug?: string
  destination: string
  travellers: number
  travelDate: string
  budget?: number
  message: string
  status: EnquiryStatus
  createdAt: string
  source: EnquirySource
  assignedTo?: string
}

export const BOOKING_STATUSES = [
  'requested',
  'pending_review',
  'payment_pending',
  'payment_verification',
  'confirmed',
  'rejected',
  'cancelled',
  'refunded',
] as const

export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export interface Traveller {
  id: string
  name: string
  type: 'adult' | 'child' | 'infant'
  age: number
  passport?: string
}

export interface BookingTimelineEntry {
  status: BookingStatus | 'note'
  at: string
  note: string
  by: string
}

export interface Booking {
  id: string
  packageName: string
  packageSlug: string
  destination: string
  image: string
  customerName: string
  customerEmail: string
  customerPhone: string
  travelDate: string
  createdAt: string
  status: BookingStatus
  travellers: Traveller[]
  totalAmount: number
  paidAmount: number
  paymentStatus: 'unpaid' | 'advance_paid' | 'paid' | 'refund_due'
  supplierStatus: 'not_requested' | 'requested' | 'confirmed'
  timeline: BookingTimelineEntry[]
  notes?: string
}

/* --------------------------------- Admin --------------------------------- */

export type PackageStatus = 'published' | 'draft' | 'archived'

export interface AdminPackage {
  id: string
  slug: string
  name: string
  destination: string
  category: TripCategory
  durationDays: number
  durationNights: number
  price: number
  status: PackageStatus
  nextDeparture: string | null
  updatedAt: string
}

export type LeadStage = 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  interest: string
  stage: LeadStage
  value: number
  owner: string
  createdAt: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  city: string
  trips: number
  lifetimeValue: number
  lastActive: string
  joinedAt: string
}

export type ConversationStatus = 'ai_handling' | 'needs_human' | 'with_staff' | 'resolved'

export interface ChatMessage {
  id: string
  from: 'customer' | 'ai' | 'staff'
  text: string
  at: string
}

export interface Conversation {
  id: string
  customerName: string
  phone: string
  channel: 'web' | 'whatsapp'
  subject: string
  status: ConversationStatus
  assignedTo: string | null
  waitingSince: string
  messages: ChatMessage[]
}

export interface Departure {
  id: string
  packageName: string
  departureDate: string
  seatsTotal: number
  seatsBooked: number
  status: 'open' | 'filling_fast' | 'sold_out' | 'closed'
  price: number
}

export interface Payment {
  id: string
  bookingId: string
  customerName: string
  amount: number
  method: 'upi' | 'card' | 'netbanking' | 'bank_transfer'
  reference: string
  status: 'pending' | 'verified' | 'failed'
  receivedAt: string
}

export interface Refund {
  id: string
  bookingId: string
  customerName: string
  amount: number
  reason: string
  status: 'requested' | 'approved' | 'processed' | 'rejected'
  requestedAt: string
}

export interface Supplier {
  id: string
  name: string
  type: 'Hotel' | 'Transport' | 'DMC' | 'Airline' | 'Activity'
  region: string
  contact: string
  confirmationsPending: number
  status: 'active' | 'paused'
}

export interface StaffMember {
  id: string
  name: string
  role: 'Travel Designer' | 'Support Executive' | 'Sales Manager' | 'Operations' | 'Administrator'
  email: string
  openItems: number
  status: 'online' | 'away' | 'offline'
}

export interface AdminNotification {
  id: string
  title: string
  body: string
  at: string
  kind: 'enquiry' | 'payment' | 'handover' | 'booking' | 'system'
  read: boolean
}

export interface PricingRule {
  id: string
  name: string
  scope: string
  adjustment: string
  active: boolean
  note: string
}

export interface EnquiryInput {
  name: string
  email: string
  phone: string
  packageSlug?: string
  packageName?: string
  travelDate: string
  travellers: number
  budget?: number
  message: string
}
