import {
  Bot,
  Building2,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  CreditCard,
  FileBarChart,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  MapPinned,
  MessageSquare,
  MessageSquareText,
  Package,
  RotateCcw,
  Settings,
  UserCog,
  Users,
  Bell,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type AdminNavItem = { href: string; label: string; icon: LucideIcon }
export type AdminNavGroup = { label: string; items: AdminNavItem[] }

export const adminNav: AdminNavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/customers', label: 'Customers', icon: Users },
      { href: '/admin/leads', label: 'Leads', icon: ChartColumn },
      { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
      { href: '/admin/conversations', label: 'Conversations', icon: MessageSquareText },
      { href: '/admin/human-handover', label: 'Human Handover', icon: MessageSquare },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { href: '/admin/packages', label: 'Packages', icon: Package },
      { href: '/admin/destinations', label: 'Destinations', icon: MapPinned },
      { href: '/admin/pricing', label: 'Pricing', icon: IndianRupee },
      { href: '/admin/departures', label: 'Departures', icon: CalendarDays },
    ],
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
      { href: '/admin/travellers', label: 'Travellers', icon: Users },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
      { href: '/admin/refunds', label: 'Refunds', icon: RotateCcw },
      { href: '/admin/suppliers', label: 'Suppliers', icon: Building2 },
      { href: '/admin/staff', label: 'Staff', icon: UserCog },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { href: '/admin/ai-assistant', label: 'AI Assistant', icon: Bot },
      { href: '/admin/notifications', label: 'Notifications', icon: Bell },
      { href: '/admin/reports', label: 'Reports', icon: FileBarChart },
    ],
  },
  {
    label: 'System',
    items: [{ href: '/admin/settings', label: 'Settings', icon: Settings }],
  },
]

export const flatAdminNav = adminNav.flatMap((group) => group.items)

export function adminPageLabel(pathname: string) {
  if (pathname === '/admin') return 'Overview'
  const match = [...flatAdminNav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
  return match?.label ?? 'Overview'
}
