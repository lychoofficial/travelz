export const siteConfig = {
  name: 'Travel OS',
  legalName: 'Lycho Solutions',
  slogan: 'Your World. One Intelligent Journey.',
  description:
    'Travel OS is an AI-powered travel agency and travel management platform by Lycho Solutions. Discover curated domestic and international holidays, get intelligent trip guidance and plan with real people.',
  url: 'https://travelos.example.com',
  contact: {
    phone: '1234567890',
    phoneHref: 'tel:1234567890',
    email: 'yourcompany@travelos.in',
    whatsapp: '911234567890',
    hours: 'Mon – Sat, 9:30 AM – 7:00 PM IST',
    address: 'Lycho Solutions',
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Domestic', href: '/domestic-packages' },
    { label: 'International', href: '/international-packages' },
    { label: 'Destinations', href: '/destinations' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  footer: {
    destinations: ['Kerala', 'Kashmir', 'Rajasthan', 'Maldives', 'Dubai', 'Bali'],
    experiences: ['Family Holidays', 'Honeymoon', 'Beach Escapes', 'Mountain Retreats', 'Heritage & Culture', 'Group Tours'],
  },
} as const

export function whatsappLink(message: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || siteConfig.contact.whatsapp
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
