import { Timestamp } from 'firebase/firestore';

export type UserRole = 'client' | 'admin';

export type EventCategory =
  | 'Wedding'
  | 'Birthday'
  | 'Corporate'
  | 'Engagement'
  | 'Anniversary'
  | 'Cultural & Social';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected';

export type VendorCategory =
  | 'Catering'
  | 'Photography'
  | 'Decoration'
  | 'Lighting'
  | 'Sound System'
  | 'Venue'
  | 'Transportation';

export type WorkOrderStatus = 'Assigned' | 'In Progress' | 'Completed' | 'Cancelled';

export type RsvpStatus = 'Invited' | 'Accepted' | 'Declined' | 'Pending';

export type PaymentMethod =
  | 'bKash'
  | 'Nagad'
  | 'Rocket'
  | 'Credit/Debit Card'
  | 'Cash Payment';

export type PaymentRecordStatus = 'Pending Verification' | 'Verified' | 'Rejected';

export type BookingPaymentDisplayStatus =
  | 'Unpaid'
  | 'Pending Verification'
  | 'Partially Paid'
  | 'Paid'
  | 'Rejected';

export type ExpenseCategory =
  | 'Decoration'
  | 'Catering'
  | 'Photography'
  | 'Venue'
  | 'Transportation'
  | 'Other';

export type NotificationType = 'booking' | 'payment' | 'status' | 'reminder' | 'system';
export type NotificationChannel = 'in-app' | 'simulated-email' | 'simulated-sms';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  status: 'active' | 'inactive';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EventPackage {
  id: string;
  name: string;
  category: EventCategory;
  price: number;
  description: string;
  services: string[];
  maxGuests: number;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Booking {
  id: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  packageId: string;
  packageName: string;
  eventName: string;
  eventType: EventCategory;
  eventDate: string; // YYYY-MM-DD
  eventTime: string;
  venue: string;
  venueKey: string;
  teamId: string;
  guestCount: number;
  estimatedBudget: number;
  totalAmount: number;
  additionalRequirements: string;
  status: BookingStatus;
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Reservation {
  id: string;
  bookingId: string;
  resourceType: 'venue' | 'team';
  resourceId: string;
  eventDate: string;
  createdAt?: Timestamp;
}

export interface Vendor {
  id: string;
  name: string;
  businessName: string;
  category: VendorCategory;
  phone: string;
  email: string;
  address: string;
  serviceCost: number;
  status: 'Active' | 'Inactive';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface WorkOrder {
  id: string;
  bookingId: string;
  eventName: string;
  vendorId: string;
  vendorName: string;
  description: string;
  agreedCost: number;
  eventDate: string;
  status: WorkOrderStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Guest {
  id: string;
  bookingId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  attendees: number;
  rsvpStatus: RsvpStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  userId: string;
  eventName: string;
  amount: number;
  method: PaymentMethod;
  transactionReference: string;
  status: PaymentRecordStatus;
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ExpenseRecord {
  id: string;
  bookingId: string;
  eventName: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  channel: NotificationChannel;
  isRead: boolean;
  createdAt?: Timestamp;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Read' | 'Resolved';
  createdAt?: Timestamp;
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  heroHeadline?: string;
  heroDescription?: string;
  sampleSeeded?: boolean;
  packagesSeeded?: boolean;
  updatedAt?: Timestamp;
}
