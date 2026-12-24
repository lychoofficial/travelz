import type { Metadata } from 'next'

import { LegalPage, type LegalSection } from '@/components/site/legal-page'

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'The terms that govern the use of the Travel OS website, the Travel OS Concierge and the travel services provided by Lycho Solutions.',
}

const sections: LegalSection[] = [
  {
    id: 'agreement',
    heading: '1. Agreement',
    paragraphs: [
      'These Terms & Conditions govern your use of the Travel OS website and services, operated by Lycho Solutions (“Travel OS”, “we”, “us”). By browsing the website, submitting an enquiry or creating an account you accept these terms.',
    ],
  },
  {
    id: 'enquiries',
    heading: '2. Enquiries are not bookings',
    paragraphs: [
      'Submitting an enquiry — through a package page, the contact form or the Travel OS Concierge — does not create a booking and does not require payment. A trip is only booked once we confirm availability, share a written quotation, receive the agreed payment and issue a booking confirmation.',
      'Prices shown on package pages are indicative starting prices per person on twin sharing unless stated otherwise. The price for your specific dates, room type and traveller mix is confirmed in your written quotation.',
    ],
  },
  {
    id: 'pricing',
    heading: '3. Pricing and payments',
    list: [
      'All prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise.',
      'A deposit or full payment may be required to confirm your booking; the schedule is shown in your quotation.',
      'Payments made against a booking are applied only to that booking and are verified before services are confirmed with suppliers.',
      'We reserve the right to correct typographical or system errors in pricing before a booking is confirmed.',
    ],
  },
  {
    id: 'traveller-responsibilities',
    heading: '4. Traveller responsibilities',
    list: [
      'Provide accurate traveller names, ages and document details exactly as they appear on official identification.',
      'Hold valid travel documents, including visas and permits where required, and meet any health or vaccination requirements.',
      'Comply with local laws and with the rules of hotels, airlines and activities.',
      'Inform us of medical conditions, accessibility needs or dietary requirements at the time of enquiry so we can check suitability with suppliers.',
    ],
  },
  {
    id: 'changes',
    heading: '5. Changes and cancellations',
    paragraphs: [
      'Any change requested after confirmation is subject to availability and to the amendment or cancellation policies of the suppliers involved. Cancellation and refund terms are described in our Cancellation Policy and in your quotation, which will prevail in case of conflict.',
    ],
  },
  {
    id: 'concierge',
    heading: '6. Travel OS Concierge',
    paragraphs: [
      'The Concierge is a planning aid. It may make mistakes, may not have access to live availability or pricing, and does not provide legally binding quotations. Always rely on the written confirmation from your travel designer before making payments or booking flights.',
      'When the Concierge runs in demo mode, responses are generated from sample data and labelled as such.',
    ],
  },
  {
    id: 'liability',
    heading: '7. Liability',
    paragraphs: [
      'Travel OS acts as an agent for hotels, transport providers, destination management companies, airlines and activity operators. We select suppliers carefully, but we are not liable for loss, injury or damage caused by circumstances beyond our reasonable control, including weather, strikes, civil unrest or failures of third-party providers.',
      'Our total liability for any claim arising from a confirmed booking is limited to the amount of the package cost paid to us for that booking.',
    ],
  },
  {
    id: 'ip',
    heading: '8. Intellectual property',
    paragraphs: [
      'The Travel OS name, logo, website design, written itineraries and original illustrations belong to Lycho Solutions. You may not copy or reproduce them for commercial use without written permission. Destination photography is used for editorial illustration of sample packages.',
    ],
  },
  {
    id: 'law',
    heading: '9. Governing law',
    paragraphs: [
      'These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts of Bengaluru, Karnataka.',
    ],
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="1 December 2026"
      intro="Clear terms make for better trips. These conditions explain how our website, assistant and booking services work, and what you can expect from us at every stage."
      sections={sections}
    />
  )
}
