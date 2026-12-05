import { Timestamp } from 'firebase/firestore';
import type {
  BookingPaymentDisplayStatus,
  BookingStatus,
  EventCategory,
  ExpenseCategory,
  PaymentMethod,
  PaymentRecord,
  VendorCategory,
} from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'usmahfujur@gmail.com';

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'usmahfujur@gmail.com',
  'maruf.t@uttaraunvierstiy.edu.bd',
  'maruf.t@uttarauniversity.edu.bd',
];

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return BOOTSTRAPPED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export const EVENT_CATEGORIES: EventCategory[] = [
  'Wedding',
  'Birthday',
  'Corporate',
  'Engagement',
  'Anniversary',
  'Cultural & Social',
];

export const BOOKING_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
  'Rejected',
];

export const VENDOR_CATEGORIES: VendorCategory[] = [
  'Catering',
  'Photography',
  'Decoration',
  'Lighting',
  'Sound System',
  'Venue',
  'Transportation',
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Decoration',
  'Catering',
  'Photography',
  'Venue',
  'Transportation',
  'Other',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'bKash',
  'Nagad',
  'Rocket',
  'Credit/Debit Card',
  'Cash Payment',
];

export const COORDINATION_TEAMS = [
  { id: 'team-royal-alpha', name: 'Royal Team Alpha (Grand Weddings & Galas)' },
  { id: 'team-emerald-beta', name: 'Emerald Team Beta (Corporate & Conventions)' },
  { id: 'team-gold-gamma', name: 'Gold Team Gamma (Intimate & Social Events)' },
];

export const POPULAR_VENUES = [
  'International Convention City Bashundhara (ICCB), Dhaka',
  'Radisson Blu Water Garden, Dhaka',
  'Pan Pacific Sonargaon, Dhaka',
  'Uttara Club Banquet Hall, Sector 1, Uttara',
  'Sena Malancha Convention Hall, Dhaka',
  'Le Meridien Rooftop Ballroom, Dhaka',
];

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString('en-BD')}`;
}

export function formatDhakaDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 6, 0, 0));
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function formatTimestampDhaka(ts?: Timestamp): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(ts.toDate());
  } catch {
    return '—';
  }
}

export function getTodayDhakaISO(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

export function normalizeResourceKey(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return cleaned.length >= 2 ? cleaned : 'default_venue';
}

export function buildReservationId(
  resourceType: 'venue' | 'team',
  resourceId: string,
  eventDate: string
): string {
  return `${resourceType}_${normalizeResourceKey(resourceId)}_${eventDate}`;
}

export function getBookingPaymentSummary(
  totalAmount: number,
  payments: PaymentRecord[]
): {
  verifiedPaid: number;
  pendingAmount: number;
  remainingBalance: number;
  paymentStatus: BookingPaymentDisplayStatus;
} {
  const verifiedPaid = payments
    .filter((p) => p.status === 'Verified')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments
    .filter((p) => p.status === 'Pending Verification')
    .reduce((sum, p) => sum + p.amount, 0);
  const hasRejected = payments.some((p) => p.status === 'Rejected');
  const remainingBalance = Math.max(0, totalAmount - verifiedPaid);

  let paymentStatus: BookingPaymentDisplayStatus = 'Unpaid';
  if (verifiedPaid >= totalAmount && totalAmount > 0) {
    paymentStatus = 'Paid';
  } else if (verifiedPaid > 0) {
    paymentStatus = 'Partially Paid';
  } else if (pendingAmount > 0) {
    paymentStatus = 'Pending Verification';
  } else if (hasRejected) {
    paymentStatus = 'Rejected';
  }

  return { verifiedPaid, pendingAmount, remainingBalance, paymentStatus };
}

export function getStatusStyle(status: string): string {
  switch (status) {
    case 'Confirmed':
    case 'Verified':
    case 'Paid':
    case 'Accepted':
    case 'Active':
    case 'active':
    case 'Resolved':
      return 'text-emerald-800 bg-emerald-50 border border-emerald-200';
    case 'Pending':
    case 'Pending Verification':
    case 'Partially Paid':
    case 'Assigned':
    case 'Invited':
    case 'New':
      return 'text-amber-800 bg-amber-50 border border-amber-200';
    case 'In Progress':
    case 'Read':
      return 'text-sky-800 bg-sky-50 border border-sky-200';
    case 'Completed':
      return 'text-[#064E3B] bg-[#ECFDF5] border border-[#064E3B]/20';
    case 'Cancelled':
    case 'Rejected':
    case 'Declined':
    case 'Inactive':
    case 'inactive':
    case 'Unpaid':
      return 'text-rose-800 bg-rose-50 border border-rose-200';
    default:
      return 'text-neutral-700 bg-neutral-100 border border-neutral-200';
  }
}

export function exportRowsToCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
