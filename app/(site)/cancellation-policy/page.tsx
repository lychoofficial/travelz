import type { Metadata } from 'next'

import { LegalPage, type LegalSection } from '@/components/site/legal-page'

export const metadata: Metadata = {
  title: 'Cancellation Policy',
  description:
    'How cancellations, amendments and refunds work for Travel OS holiday packages booked through Lycho Solutions.',
}

const sections: LegalSection[] = [
  {
    id: 'summary',
    heading: 'The short version',
    paragraphs: [
      'The earlier you tell us, the more you get back. Cancellation charges depend on how far ahead of departure you cancel and on individual supplier rules — some components, such as non-refundable resort rates or visa fees, may have their own terms which will always be noted in your quotation.',
    ],
  },
  {
    id: 'refund-windows',
    heading: 'Refund windows',
    list: [
      'More than 30 days before departure: full refund of amounts paid, less a ₹1,500 per-person planning fee.',
      '15 to 30 days before departure: 75% of the package cost is refundable.',
      '7 to 14 days before departure: 50% of the package cost is refundable.',
      'Less than 7 days before departure: the booking is non-refundable, except for statutory or force-majeure cancellations.',
      'No-show on the departure date: treated as a last-minute cancellation and is non-refundable.',
    ],
  },
  {
    id: 'how-to-cancel',
    heading: 'How to cancel',
    paragraphs: [
      'Send a written cancellation request from the email address used for your booking to hello@travelos.example, or ask your travel designer to record the request. The time of receipt of that written request determines which refund window applies.',
      'We will acknowledge the cancellation within one working day and share a cancellation statement showing any supplier charges deducted.',
    ],
  },
  {
    id: 'refund-processing',
    heading: 'How refunds are processed',
    list: [
      'Refund requests are reviewed by our team and approved by a second staff member before processing.',
      'Approved refunds are returned to the original payment method — the same UPI account, card or bank account used for payment.',
      'Processing takes 10 working days from approval; banks may take a further 3–5 working days to reflect the credit.',
      'Cancellation charges, where applicable, are deducted before the refund is issued.',
    ],
  },
  {
    id: 'supplier-terms',
    heading: 'Supplier-specific terms',
    paragraphs: [
      'Some components — such as limited-release resort rates in the Maldives, honeymoon packages, special-event departures and consular fees — carry stricter cancellation terms. Where this applies, your quotation will highlight the specific term before you confirm.',
    ],
  },
  {
    id: 'amendments',
    heading: 'Changes instead of cancellation',
    paragraphs: [
      'If your plans move rather than disappear, tell us early. Date changes and traveller substitutions are often possible up to 15 days before departure, subject to supplier availability and any fare difference. An amendment fee of ₹1,000 per booking may apply.',
    ],
  },
  {
    id: 'force-majeure',
    heading: 'Force majeure',
    paragraphs: [
      'If travel is rendered impossible by circumstances beyond your control — natural disasters, government travel bans, airline route cancellations or civil unrest at the destination — we will work to offer a full refund of recoverable amounts, or a credit note valid for 12 months, whichever you prefer.',
    ],
  },
  {
    id: 'insurance',
    heading: 'Travel insurance',
    paragraphs: [
      'We strongly recommend comprehensive travel insurance for every trip, including domestic travel. Insurance can cover medical emergencies, lost baggage and cancellation for covered reasons, which this policy may not.',
    ],
  },
]

export default function CancellationPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cancellation Policy"
      updated="1 December 2026"
      intro="We understand that plans change. This policy sets out exactly how cancellations, amendments and refunds are handled, so you can plan with confidence."
      sections={sections}
    />
  )
}
