import type { Metadata } from 'next'

import { LegalPage, type LegalSection } from '@/components/site/legal-page'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Travel OS by Lycho Solutions collects, uses and protects the personal information you share while planning a trip.',
}

const sections: LegalSection[] = [
  {
    id: 'overview',
    heading: 'Overview',
    paragraphs: [
      'Travel OS is a product of Lycho Solutions. This policy explains what information we collect when you browse our website, use the Travel OS Concierge, submit an enquiry or create a customer account — and how that information is used.',
      'We collect only what we need to plan and deliver your trip. We do not sell personal information to anyone.',
    ],
  },
  {
    id: 'information-we-collect',
    heading: 'Information we collect',
    list: [
      'Contact details you provide — name, email address, phone number and city.',
      'Trip details you share — destinations, travel dates, traveller counts, budgets, preferences and requirements you include in an enquiry or message.',
      'Traveller information needed for a confirmed booking — names, ages and document details such as passport numbers where required by airlines, hotels or visa authorities.',
      'Account information — your email address and a securely hashed password. We never store passwords in plain text.',
      'Technical information — basic request logs such as IP address, browser type and pages visited, used for security and reliability.',
    ],
  },
  {
    id: 'how-we-use-it',
    heading: 'How we use your information',
    paragraphs: ['Your information is used to:'],
    list: [
      'Respond to enquiries and prepare quotations or itineraries you have asked for.',
      'Make and manage bookings with hotels, transport providers, destination management companies and airlines only where needed for your trip.',
      'Maintain your customer account so you can view your enquiries, bookings and payment status.',
      'Send service messages about your trip, including confirmations, reminders and support updates.',
      'Improve our packages and website experience using aggregated, non-identifying analytics.',
    ],
  },
  {
    id: 'concierge',
    heading: 'Travel OS Concierge',
    paragraphs: [
      'Messages you send to the Travel OS Concierge are processed to generate a response and may be reviewed by a travel designer when your conversation is handed over for human assistance.',
      'When the Concierge is running in demo mode on this website, your messages are matched against the sample package catalogue and are not used for any other purpose. Do not share sensitive personal information such as passport or payment details in any chat.',
    ],
  },
  {
    id: 'sharing',
    heading: 'When we share information',
    list: [
      'With suppliers (hotels, transport, DMCs, airlines and activity providers) only to the extent required to deliver the trip you have requested or booked.',
      'With service providers that host our platform, send email or process payments under written agreements.',
      'Where required by law, regulation or a valid legal request.',
    ],
  },
  {
    id: 'retention',
    heading: 'How long we keep information',
    paragraphs: [
      'Enquiries that do not lead to a booking are kept for up to 24 months so that we can pick up the conversation where it left off. Booking and payment records are retained for as long as required by Indian tax and accounting law.',
      'You may ask us to delete your account and associated personal data at any time, subject to these legal obligations.',
    ],
  },
  {
    id: 'your-rights',
    heading: 'Your choices and rights',
    list: [
      'Access the personal information we hold about you.',
      'Ask for corrections to inaccurate information.',
      'Request deletion of your information where we are not legally required to retain it.',
      'Withdraw consent for marketing messages at any time — every marketing message includes an unsubscribe link.',
    ],
  },
  {
    id: 'security',
    heading: 'Security',
    paragraphs: [
      'We use industry-standard safeguards including encrypted connections, hashed passwords, role-based access for staff and audit logging of access to customer records. No system is completely secure, so please use a unique password for your Travel OS account.',
    ],
  },
  {
    id: 'contact',
    heading: 'Contact us about privacy',
    paragraphs: [
      'Lycho Solutions is the data controller for Travel OS. Write to hello@travelos.example with the subject “Privacy request” and we will respond within 30 days.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="1 December 2026"
      intro="Your trust is the foundation of every trip we plan. This page explains, in plain language, what we collect, why we collect it and the control you have over it."
      sections={sections}
    />
  )
}
