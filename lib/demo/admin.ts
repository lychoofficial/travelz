import { bookings, enquiries, payments, refunds } from '@/lib/demo/operations'
import { packages } from '@/lib/demo/catalog'
import type {
  AdminNotification,
  AdminPackage,
  BookingStatus,
  Customer,
  Departure,
  Lead,
  PricingRule,
  StaffMember,
  Supplier,
} from '@/lib/types'

/* Demo operations data. Replace with live API responses once the backend is connected. */

export const adminKpis = {
  totalCustomers: 1284,
  newEnquiries: 46,
  activeLeads: 312,
  bookingRequests: 28,
  confirmedBookings: 164,
  verifiedRevenue: 4826000,
  pendingPayments: 7,
  humanHandovers: 5,
}

export const revenueSeries = [
  { month: 'May', revenue: 412000, bookings: 21 },
  { month: 'Jun', revenue: 486000, bookings: 26 },
  { month: 'Jul', revenue: 438000, bookings: 22 },
  { month: 'Aug', revenue: 521000, bookings: 29 },
  { month: 'Sep', revenue: 604000, bookings: 33 },
  { month: 'Oct', revenue: 738000, bookings: 41 },
  { month: 'Nov', revenue: 812000, bookings: 44 },
  { month: 'Dec', revenue: 815000, bookings: 39 },
]

export const enquirySeries = [
  { month: 'May', enquiries: 182, converted: 38 },
  { month: 'Jun', enquiries: 214, converted: 46 },
  { month: 'Jul', enquiries: 196, converted: 41 },
  { month: 'Aug', enquiries: 241, converted: 55 },
  { month: 'Sep', enquiries: 268, converted: 61 },
  { month: 'Oct', enquiries: 312, converted: 74 },
  { month: 'Nov', enquiries: 348, converted: 81 },
  { month: 'Dec', enquiries: 296, converted: 63 },
]

export const bookingStatusBreakdown: { status: BookingStatus; label: string; count: number }[] = [
  { status: 'confirmed', label: 'Confirmed', count: 164 },
  { status: 'payment_verification', label: 'Payment verification', count: 6 },
  { status: 'payment_pending', label: 'Payment pending', count: 9 },
  { status: 'pending_review', label: 'Pending review', count: 7 },
  { status: 'requested', label: 'Requested', count: 6 },
  { status: 'cancelled', label: 'Cancelled', count: 11 },
  { status: 'refunded', label: 'Refunded', count: 4 },
  { status: 'rejected', label: 'Rejected', count: 2 },
]

export const adminPackages: AdminPackage[] = packages.map((pkg, index) => ({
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

export const customers: Customer[] = [
  { id: 'CUS-1042', name: 'Ananya Mehta', email: 'ananya.mehta@example.com', phone: '+91 98200 11223', city: 'Pune', trips: 3, lifetimeValue: 164997, lastActive: '2026-12-22', joinedAt: '2025-08-11' },
  { id: 'CUS-1039', name: 'Suresh Iyer', email: 'suresh.iyer@example.com', phone: '+91 98400 22114', city: 'Chennai', trips: 2, lifetimeValue: 114998, lastActive: '2026-12-21', joinedAt: '2025-11-02' },
  { id: 'CUS-1031', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 99000 45561', city: 'Bengaluru', trips: 2, lifetimeValue: 134998, lastActive: '2026-12-20', joinedAt: '2026-01-19' },
  { id: 'CUS-1024', name: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '+91 98110 77235', city: 'Delhi', trips: 1, lifetimeValue: 129991, lastActive: '2026-12-18', joinedAt: '2026-03-04' },
  { id: 'CUS-1018', name: 'Fatima Sheikh', email: 'fatima.sheikh@example.com', phone: '+91 98330 60041', city: 'Mumbai', trips: 1, lifetimeValue: 89999, lastActive: '2026-12-17', joinedAt: '2026-05-23' },
  { id: 'CUS-1007', name: 'Arjun Rao', email: 'arjun.rao@example.com', phone: '+91 90000 71129', city: 'Hyderabad', trips: 1, lifetimeValue: 54999, lastActive: '2026-12-14', joinedAt: '2026-06-30' },
  { id: 'CUS-0995', name: 'Meera Krishnan', email: 'meera.k@example.com', phone: '+91 98450 33412', city: 'Kochi', trips: 4, lifetimeValue: 187990, lastActive: '2026-12-12', joinedAt: '2024-12-15' },
  { id: 'CUS-0986', name: 'Daniel Fernandes', email: 'daniel.f@example.com', phone: '+91 98600 20017', city: 'Panaji', trips: 1, lifetimeValue: 28998, lastActive: '2026-12-08', joinedAt: '2026-09-01' },
]

export const leads: Lead[] = [
  { id: 'LD-2401', name: 'Neha Agarwal', email: 'neha.a@example.com', phone: '+91 98765 11220', interest: 'Bali Tropical Escape', stage: 'proposal', value: 219996, owner: 'Riya Kapoor', createdAt: '2026-12-20' },
  { id: 'LD-2402', name: 'Karthik Subramanian', email: 'karthik.s@example.com', phone: '+91 90031 55460', interest: 'Maldives Overwater Retreat', stage: 'negotiation', value: 179998, owner: 'Riya Kapoor', createdAt: '2026-12-19' },
  { id: 'LD-2403', name: 'Ishaan & Tanya', email: 'ishaan.t@example.com', phone: '+91 99887 41236', interest: 'Kashmir Paradise', stage: 'qualified', value: 59998, owner: 'Aarav Sharma', createdAt: '2026-12-18' },
  { id: 'LD-2404', name: 'Ritu Deshmukh', email: 'ritu.d@example.com', phone: '+91 98221 34012', interest: 'Rajasthan Royal Trail', stage: 'new', value: 139996, owner: 'Unassigned', createdAt: '2026-12-18' },
  { id: 'LD-2405', name: 'Sanjay Kulkarni', email: 'sanjay.k@example.com', phone: '+91 99230 11678', interest: 'Dubai Discovery', stage: 'won', value: 171996, owner: 'Aarav Sharma', createdAt: '2026-12-15' },
  { id: 'LD-2406', name: 'Farah Khan', email: 'farah.k@example.com', phone: '+91 98450 99012', interest: 'Singapore Explorer', stage: 'qualified', value: 149997, owner: 'Meghna Das', createdAt: '2026-12-14' },
  { id: 'LD-2407', name: 'Deepak Joshi', email: 'deepak.j@example.com', phone: '+91 99999 22140', interest: 'Kerala Backwater Escape', stage: 'lost', value: 75996, owner: 'Meghna Das', createdAt: '2026-12-11' },
  { id: 'LD-2408', name: 'Sneha Pillai', email: 'sneha.p@example.com', phone: '+91 97440 31288', interest: 'Ooty Hill Retreat', stage: 'proposal', value: 37996, owner: 'Riya Kapoor', createdAt: '2026-12-10' },
]

export const conversations = [
  {
    id: 'CNV-3041',
    customerName: 'Neha Agarwal',
    phone: '+91 98765 11220',
    channel: 'web' as const,
    subject: 'Bali honeymoon — villa upgrade question',
    status: 'needs_human' as const,
    assignedTo: null,
    waitingSince: '2026-12-24T09:12:00',
    messages: [
      { id: 'm1', from: 'customer' as const, text: 'Hi, we are planning a honeymoon in Bali for February. Do the Ubud pool villas have a private pool or is it shared?', at: '2026-12-24T09:04:00' },
      { id: 'm2', from: 'ai' as const, text: 'Welcome to Travel OS! Our Bali Tropical Escape includes 3 nights in a private pool villa in Ubud. A travel designer can confirm the exact villa options and availability for your dates.', at: '2026-12-24T09:05:00' },
      { id: 'm3', from: 'customer' as const, text: 'Could we upgrade to a villa with a valley view? Budget is around ₹75,000 per person.', at: '2026-12-24T09:11:00' },
    ],
  },
  {
    id: 'CNV-3038',
    customerName: 'Karthik Subramanian',
    phone: '+91 90031 55460',
    channel: 'whatsapp' as const,
    subject: 'Maldives seaplane timing for late flight',
    status: 'with_staff' as const,
    assignedTo: 'Meghna Das',
    waitingSince: '2026-12-24T08:40:00',
    messages: [
      { id: 'm1', from: 'customer' as const, text: 'Our flight lands in Malé at 4:30 PM. Will we still be able to take the seaplane the same day?', at: '2026-12-24T08:42:00' },
      { id: 'm2', from: 'staff' as const, text: 'Hi Karthik, seaplanes stop after 3:00 PM, so we would book a speedboat transfer or an overnight stop in Malé. Let me confirm both options and the cost difference for you.', at: '2026-12-24T08:51:00' },
      { id: 'm3', from: 'customer' as const, text: 'Speedboat sounds good. Please send the difference, and if possible a day room for the return leg.', at: '2026-12-24T09:02:00' },
    ],
  },
  {
    id: 'CNV-3035',
    customerName: 'Ritu Deshmukh',
    phone: '+91 98221 34012',
    channel: 'web' as const,
    subject: 'Rajasthan group of 6 — vegetarian meals',
    status: 'needs_human' as const,
    assignedTo: null,
    waitingSince: '2026-12-24T07:55:00',
    messages: [
      { id: 'm1', from: 'customer' as const, text: 'We are 6 adults travelling to Rajasthan in February. Can all hotels provide pure vegetarian meals?', at: '2026-12-24T07:52:00' },
      { id: 'm2', from: 'ai' as const, text: 'Most of our Rajasthan hotels offer vegetarian menus and can note the requirement during booking. I am handing this to a travel designer to confirm each property.', at: '2026-12-24T07:54:00' },
    ],
  },
  {
    id: 'CNV-3029',
    customerName: 'Suresh Iyer',
    phone: '+91 98400 22114',
    channel: 'web' as const,
    subject: 'Singapore visa documents',
    status: 'ai_handling' as const,
    assignedTo: null,
    waitingSince: '2026-12-24T07:22:00',
    messages: [
      { id: 'm1', from: 'customer' as const, text: 'What documents do we need for the Singapore visa?', at: '2026-12-24T07:18:00' },
      { id: 'm2', from: 'ai' as const, text: 'For Indian passport holders we usually need a valid passport, photographs, proof of funds and confirmed flights and stays. A designer can share the exact checklist once your dates are confirmed.', at: '2026-12-24T07:20:00' },
    ],
  },
  {
    id: 'CNV-3022',
    customerName: 'Arjun Rao',
    phone: '+91 90000 71129',
    channel: 'whatsapp' as const,
    subject: 'Bali — surfing lessons for beginners',
    status: 'resolved' as const,
    assignedTo: 'Meghna Das',
    waitingSince: '2026-12-23T15:10:00',
    messages: [
      { id: 'm1', from: 'customer' as const, text: 'Do you also book beginner surf lessons in Bali?', at: '2026-12-23T15:05:00' },
      { id: 'm2', from: 'staff' as const, text: 'Yes, we can add a lesson package for beginners in Canggu. I have emailed the pricing and it is ready to add to your itinerary.', at: '2026-12-23T15:22:00' },
      { id: 'm3', from: 'customer' as const, text: 'Perfect, thank you!', at: '2026-12-23T15:29:00' },
    ],
  },
]

export const departures: Departure[] = [
  { id: 'DEP-501', packageName: 'Kerala Backwater Escape', departureDate: '2027-01-09', seatsTotal: 16, seatsBooked: 16, status: 'sold_out', price: 18999 },
  { id: 'DEP-502', packageName: 'Kerala Backwater Escape', departureDate: '2027-01-23', seatsTotal: 16, seatsBooked: 11, status: 'filling_fast', price: 18999 },
  { id: 'DEP-503', packageName: 'Kashmir Paradise', departureDate: '2027-01-22', seatsTotal: 14, seatsBooked: 8, status: 'open', price: 29999 },
  { id: 'DEP-504', packageName: 'Dubai Discovery', departureDate: '2027-02-05', seatsTotal: 20, seatsBooked: 14, status: 'filling_fast', price: 42999 },
  { id: 'DEP-505', packageName: 'Bali Tropical Escape', departureDate: '2027-02-12', seatsTotal: 12, seatsBooked: 6, status: 'open', price: 54999 },
  { id: 'DEP-506', packageName: 'Ooty Hill Retreat', departureDate: '2027-01-16', seatsTotal: 18, seatsBooked: 5, status: 'open', price: 9499 },
  { id: 'DEP-507', packageName: 'Singapore Explorer', departureDate: '2027-02-18', seatsTotal: 20, seatsBooked: 20, status: 'sold_out', price: 49999 },
  { id: 'DEP-508', packageName: 'Rajasthan Royal Trail', departureDate: '2027-02-20', seatsTotal: 14, seatsBooked: 9, status: 'open', price: 34999 },
  { id: 'DEP-509', packageName: 'Maldives Overwater Retreat', departureDate: '2027-01-30', seatsTotal: 8, seatsBooked: 4, status: 'open', price: 89999 },
  { id: 'DEP-510', packageName: 'Goa Coastal Escape', departureDate: '2027-01-12', seatsTotal: 24, seatsBooked: 0, status: 'closed', price: 14499 },
]

export const suppliers: Supplier[] = [
  { id: 'SUP-01', name: 'Backwater Voyages', type: 'DMC', region: 'Kerala', contact: 'ops@backwatervoyages.example', confirmationsPending: 1, status: 'active' },
  { id: 'SUP-02', name: 'Himalaya Valley Stays', type: 'Hotel', region: 'Kashmir', contact: 'reservations@hvstays.example', confirmationsPending: 2, status: 'active' },
  { id: 'SUP-03', name: 'Gulf Incoming Travel', type: 'DMC', region: 'Dubai', contact: 'bookings@gulftravel.example', confirmationsPending: 1, status: 'active' },
  { id: 'SUP-04', name: 'Island Escapes DMC', type: 'DMC', region: 'Maldives', contact: 'desk@islandescapes.example', confirmationsPending: 1, status: 'active' },
  { id: 'SUP-05', name: 'Nilgiri Transfers', type: 'Transport', region: 'Tamil Nadu', contact: '+91 94400 22110', confirmationsPending: 0, status: 'active' },
  { id: 'SUP-06', name: 'Heritage Roads India', type: 'Transport', region: 'Rajasthan', contact: '+91 98290 41120', confirmationsPending: 1, status: 'paused' },
]

export const staff: StaffMember[] = [
  { id: 'STF-01', name: 'Aarav Sharma', role: 'Sales Manager', email: 'aarav@travelos.example', openItems: 6, status: 'online' },
  { id: 'STF-02', name: 'Riya Kapoor', role: 'Travel Designer', email: 'riya@travelos.example', openItems: 9, status: 'online' },
  { id: 'STF-03', name: 'Meghna Das', role: 'Support Executive', email: 'meghna@travelos.example', openItems: 4, status: 'away' },
  { id: 'STF-04', name: 'Rahul Verma', role: 'Operations', email: 'rahul@travelos.example', openItems: 7, status: 'online' },
  { id: 'STF-05', name: 'Lycho Admin', role: 'Administrator', email: 'admin@lychosolutions.example', openItems: 0, status: 'offline' },
]

export const notifications: AdminNotification[] = [
  { id: 'NTF-01', title: 'New enquiry assigned to you', body: 'Ritu Deshmukh — Rajasthan Royal Trail, 6 travellers, February 2027.', at: '2026-12-24T09:20:00', kind: 'enquiry', read: false },
  { id: 'NTF-02', title: 'Human handover requested', body: 'Neha Agarwal asked about a villa upgrade in Bali and is waiting for a designer.', at: '2026-12-24T09:12:00', kind: 'handover', read: false },
  { id: 'NTF-03', title: 'Payment proof uploaded', body: 'Karthik Subramanian uploaded a UPI screenshot for booking BK-24069.', at: '2026-12-24T08:55:00', kind: 'payment', read: false },
  { id: 'NTF-04', title: 'Supplier confirmation pending', body: 'Himalaya Valley Stays has two pending confirmations for January departures.', at: '2026-12-24T08:10:00', kind: 'booking', read: true },
  { id: 'NTF-05', title: 'Refund approved', body: 'Refund RF-302 for booking BK-24051 has been processed by accounts.', at: '2026-12-23T17:40:00', kind: 'payment', read: true },
  { id: 'NTF-06', title: 'Scheduled report ready', body: 'The weekly enquiry-to-booking report is ready to review in Reports.', at: '2026-12-23T09:00:00', kind: 'system', read: true },
]

export const pricingRules: PricingRule[] = [
  { id: 'PRC-01', name: 'Base planning margin', scope: 'All packages', adjustment: '+12%', active: true, note: 'Applied to supplier cost before taxes.' },
  { id: 'PRC-02', name: 'Peak season uplift', scope: 'Departed 20 Dec – 5 Jan', adjustment: '+18%', active: true, note: 'Overrides the base margin during festive travel dates.' },
  { id: 'PRC-03', name: 'Long-stay discount', scope: '7 nights or more', adjustment: '−5%', active: true, note: 'Applied after margin, before taxes.' },
  { id: 'PRC-04', name: 'Group booking discount', scope: '6+ travellers', adjustment: '−7%', active: true, note: 'One discount per booking.' },
  { id: 'PRC-05', name: 'Honeymoon bundle', scope: 'Honeymoon tagged packages', adjustment: '+₹4,500', active: false, note: 'Adds a curated décor and dinner bundle.' },
]

export { bookings, enquiries, payments, refunds }
