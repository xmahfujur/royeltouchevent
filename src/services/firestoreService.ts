import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import type {
  Booking,
  BookingStatus,
  ContactMessage,
  EventCategory,
  EventPackage,
  ExpenseCategory,
  ExpenseRecord,
  Guest,
  NotificationChannel,
  NotificationRecord,
  NotificationType,
  PaymentMethod,
  PaymentRecord,
  Reservation,
  RsvpStatus,
  SiteSettings,
  UserProfile,
  Vendor,
  VendorCategory,
  WorkOrder,
  WorkOrderStatus,
} from '../types';
import {
  DEFAULT_SITE_SETTINGS,
  SAMPLE_PACKAGES,
  SAMPLE_VENDORS,
} from '../data/sampleData';
import { buildReservationId, normalizeResourceKey } from '../utils/formatters';

// ============================================================
// SITE SETTINGS
// ============================================================
export async function getSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/siteInfo';
  try {
    const snap = await getDoc(doc(db, 'settings', 'siteInfo'));
    if (snap.exists()) {
      return snap.data() as SiteSettings;
    }
    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(data: Partial<SiteSettings>): Promise<void> {
  const path = 'settings/siteInfo';
  try {
    const current = await getSiteSettings();
    await setDoc(
      doc(db, 'settings', 'siteInfo'),
      {
        companyName: (data.companyName ?? current.companyName).slice(0, 120),
        tagline: (data.tagline ?? current.tagline).slice(0, 200),
        phone: (data.phone ?? current.phone).slice(0, 40),
        email: (data.email ?? current.email).slice(0, 160),
        address: (data.address ?? current.address).slice(0, 300),
        heroHeadline: (data.heroHeadline ?? current.heroHeadline ?? '').slice(0, 200),
        heroDescription: (data.heroDescription ?? current.heroDescription ?? '').slice(0, 600),
        sampleSeeded: data.sampleSeeded ?? current.sampleSeeded ?? false,
        packagesSeeded: data.packagesSeeded ?? current.packagesSeeded ?? false,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ============================================================
// PACKAGES
// ============================================================
export async function getActivePackages(): Promise<EventPackage[]> {
  const path = 'packages';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<EventPackage, 'id'>) }))
      .sort((a, b) => a.price - b.price);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllPackages(): Promise<EventPackage[]> {
  const path = 'packages';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<EventPackage, 'id'>) }))
      .sort((a, b) => a.price - b.price);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPackageById(packageId: string): Promise<EventPackage | null> {
  const path = `packages/${packageId}`;
  try {
    const snap = await getDoc(doc(db, 'packages', packageId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<EventPackage, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createPackage(input: {
  name: string;
  category: EventCategory;
  price: number;
  description: string;
  services: string[];
  maxGuests: number;
  imageUrl: string;
  featured: boolean;
  active: boolean;
}): Promise<string> {
  const path = 'packages';
  try {
    const cleanServices = input.services
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const ref = await addDoc(collection(db, path), {
      name: input.name.trim().slice(0, 120),
      category: input.category,
      price: Math.max(0, Math.round(input.price)),
      description: input.description.trim().slice(0, 1200),
      services: cleanServices.length > 0 ? cleanServices : ['Standard event coordination'],
      maxGuests: Math.max(1, Math.round(input.maxGuests)),
      imageUrl: input.imageUrl.trim().slice(0, 500),
      featured: Boolean(input.featured),
      active: Boolean(input.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePackage(
  packageId: string,
  input: {
    name: string;
    category: EventCategory;
    price: number;
    description: string;
    services: string[];
    maxGuests: number;
    imageUrl: string;
    featured: boolean;
    active: boolean;
  }
): Promise<void> {
  const path = `packages/${packageId}`;
  try {
    const cleanServices = input.services
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    await updateDoc(doc(db, 'packages', packageId), {
      name: input.name.trim().slice(0, 120),
      category: input.category,
      price: Math.max(0, Math.round(input.price)),
      description: input.description.trim().slice(0, 1200),
      services: cleanServices.length > 0 ? cleanServices : ['Standard event coordination'],
      maxGuests: Math.max(1, Math.round(input.maxGuests)),
      imageUrl: input.imageUrl.trim().slice(0, 500),
      featured: Boolean(input.featured),
      active: Boolean(input.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePackage(packageId: string): Promise<void> {
  const path = `packages/${packageId}`;
  try {
    await deleteDoc(doc(db, 'packages', packageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================
// AVAILABILITY & DOUBLE-BOOKING PREVENTION
// ============================================================
export async function checkAvailability(
  venue: string,
  teamId: string,
  eventDate: string
): Promise<{ available: boolean; reason?: string }> {
  const venueKey = normalizeResourceKey(venue);
  const venueResId = buildReservationId('venue', venueKey, eventDate);
  const teamResId = buildReservationId('team', teamId, eventDate);

  try {
    const [venueSnap, teamSnap] = await Promise.all([
      getDoc(doc(db, 'reservations', venueResId)),
      getDoc(doc(db, 'reservations', teamResId)),
    ]);

    if (venueSnap.exists()) {
      return {
        available: false,
        reason: 'This date is already booked. Please select another available date.',
      };
    }
    if (teamSnap.exists()) {
      return {
        available: false,
        reason: 'This date is already booked. Please select another available date.',
      };
    }
    return { available: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `reservations/${venueResId}`);
  }
}

export async function getAllReservations(): Promise<Reservation[]> {
  const path = 'reservations';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reservation, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ============================================================
// BOOKINGS
// ============================================================
export async function createBooking(input: {
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  packageDoc: EventPackage;
  eventName: string;
  eventType: EventCategory;
  eventDate: string;
  eventTime: string;
  venue: string;
  teamId: string;
  guestCount: number;
  estimatedBudget: number;
  additionalRequirements: string;
}): Promise<string> {
  const path = 'bookings';
  try {
    const venueKey = normalizeResourceKey(input.venue);
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      clientName: input.clientName.trim().slice(0, 120),
      clientEmail: input.clientEmail.trim().slice(0, 160),
      clientPhone: input.clientPhone.trim().slice(0, 30),
      packageId: input.packageDoc.id,
      packageName: input.packageDoc.name.slice(0, 120),
      eventName: input.eventName.trim().slice(0, 160),
      eventType: input.eventType,
      eventDate: input.eventDate,
      eventTime: input.eventTime.trim().slice(0, 30),
      venue: input.venue.trim().slice(0, 180),
      venueKey,
      teamId: normalizeResourceKey(input.teamId),
      guestCount: Math.max(1, Math.round(input.guestCount)),
      estimatedBudget: Math.max(0, Math.round(input.estimatedBudget)),
      totalAmount: Math.round(input.packageDoc.price),
      additionalRequirements: input.additionalRequirements.trim().slice(0, 1000),
      status: 'Pending' as BookingStatus,
      isSample: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Notify client (in-app confirmation of submission)
    await createNotification({
      userId: input.userId,
      title: 'Booking Request Submitted',
      message: `Your booking request for "${input.eventName}" on ${input.eventDate} has been received and is pending administrator approval.`,
      type: 'booking',
      channel: 'in-app',
    });

    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }));
  } catch (error) {
    // Fallback without orderBy if composite index is still building
    try {
      const qFallback = query(collection(db, path), where('userId', '==', userId), limit(100));
      const snap = await getDocs(qFallback);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
    } catch (innerErr) {
      handleFirestoreError(innerErr, OperationType.LIST, path);
    }
  }
}

export async function getAllBookings(): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  const path = `bookings/${bookingId}`;
  try {
    const snap = await getDoc(doc(db, 'bookings', bookingId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Booking, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function cancelBookingByClient(booking: Booking): Promise<void> {
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: booking.userId,
      title: 'Booking Cancelled',
      message: `Your pending booking "${booking.eventName}" has been cancelled.`,
      type: 'status',
      channel: 'in-app',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approveBookingTransaction(booking: Booking): Promise<void> {
  const path = `bookings/${booking.id}`;
  const venueResId = buildReservationId('venue', booking.venueKey, booking.eventDate);
  const teamResId = buildReservationId('team', booking.teamId, booking.eventDate);

  try {
    await runTransaction(db, async (tx) => {
      const bookingRef = doc(db, 'bookings', booking.id);
      const venueRef = doc(db, 'reservations', venueResId);
      const teamRef = doc(db, 'reservations', teamResId);

      const [bSnap, vSnap, tSnap] = await Promise.all([
        tx.get(bookingRef),
        tx.get(venueRef),
        tx.get(teamRef),
      ]);

      if (!bSnap.exists()) {
        throw new Error('Booking record no longer exists.');
      }

      if (vSnap.exists() && vSnap.data().bookingId !== booking.id) {
        throw new Error('This date is already booked. Please select another available date.');
      }

      if (tSnap.exists() && tSnap.data().bookingId !== booking.id) {
        throw new Error('This date is already booked. Please select another available date.');
      }

      tx.set(venueRef, {
        bookingId: booking.id,
        resourceType: 'venue',
        resourceId: normalizeResourceKey(booking.venueKey),
        eventDate: booking.eventDate,
        createdAt: serverTimestamp(),
      });

      tx.set(teamRef, {
        bookingId: booking.id,
        resourceType: 'team',
        resourceId: normalizeResourceKey(booking.teamId),
        eventDate: booking.eventDate,
        createdAt: serverTimestamp(),
      });

      tx.update(bookingRef, {
        status: 'Confirmed',
        updatedAt: serverTimestamp(),
      });
    });

    // In-app + simulated email notification
    await Promise.all([
      createNotification({
        userId: booking.userId,
        title: 'Booking Confirmed!',
        message: `Great news! Your event "${booking.eventName}" on ${booking.eventDate} at ${booking.venue} has been approved. You may now proceed with demo payment.`,
        type: 'booking',
        channel: 'in-app',
      }),
      createNotification({
        userId: booking.userId,
        title: '[Simulated Email] Booking Confirmation',
        message: `Simulated Email Preview to ${booking.clientEmail}: Your Royal Touch Event booking (${booking.eventName}) for ${booking.eventDate} is confirmed.`,
        type: 'booking',
        channel: 'simulated-email',
      }),
    ]);
  } catch (error) {
    if (error instanceof Error && error.message.includes('This date is already booked')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateBookingStatusTransaction(
  booking: Booking,
  nextStatus: BookingStatus
): Promise<void> {
  if (nextStatus === 'Confirmed') {
    return approveBookingTransaction(booking);
  }

  const path = `bookings/${booking.id}`;
  const venueResId = buildReservationId('venue', booking.venueKey, booking.eventDate);
  const teamResId = buildReservationId('team', booking.teamId, booking.eventDate);

  try {
    await runTransaction(db, async (tx) => {
      const bookingRef = doc(db, 'bookings', booking.id);
      const venueRef = doc(db, 'reservations', venueResId);
      const teamRef = doc(db, 'reservations', teamResId);

      const [vSnap, tSnap] = await Promise.all([tx.get(venueRef), tx.get(teamRef)]);

      if (nextStatus === 'Cancelled' || nextStatus === 'Rejected') {
        if (vSnap.exists() && vSnap.data().bookingId === booking.id) {
          tx.delete(venueRef);
        }
        if (tSnap.exists() && tSnap.data().bookingId === booking.id) {
          tx.delete(teamRef);
        }
      }

      tx.update(bookingRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    });

    await createNotification({
      userId: booking.userId,
      title: `Event Status Updated: ${nextStatus}`,
      message: `Your event "${booking.eventName}" (${booking.eventDate}) status has been updated to ${nextStatus}.`,
      type: 'status',
      channel: 'in-app',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ============================================================
// USERS / CLIENTS
// ============================================================
export async function getAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { name: string; phone: string; address: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      name: updates.name.trim().slice(0, 120),
      phone: updates.phone.trim().slice(0, 30),
      address: updates.address.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserStatusByAdmin(
  uid: string,
  status: 'active' | 'inactive'
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================
// VENDORS & WORK ORDERS
// ============================================================
export async function getAllVendors(): Promise<Vendor[]> {
  const path = 'vendors';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Vendor, 'id'>) }))
      .sort((a, b) => a.businessName.localeCompare(b.businessName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createVendor(input: {
  name: string;
  businessName: string;
  category: VendorCategory;
  phone: string;
  email: string;
  address: string;
  serviceCost: number;
  status: 'Active' | 'Inactive';
}): Promise<string> {
  const path = 'vendors';
  try {
    const ref = await addDoc(collection(db, path), {
      name: input.name.trim().slice(0, 120),
      businessName: input.businessName.trim().slice(0, 160),
      category: input.category,
      phone: input.phone.trim().slice(0, 30),
      email: input.email.trim().slice(0, 160),
      address: input.address.trim().slice(0, 240),
      serviceCost: Math.max(0, Math.round(input.serviceCost)),
      status: input.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVendor(
  vendorId: string,
  input: {
    name: string;
    businessName: string;
    category: VendorCategory;
    phone: string;
    email: string;
    address: string;
    serviceCost: number;
    status: 'Active' | 'Inactive';
  }
): Promise<void> {
  const path = `vendors/${vendorId}`;
  try {
    await updateDoc(doc(db, 'vendors', vendorId), {
      name: input.name.trim().slice(0, 120),
      businessName: input.businessName.trim().slice(0, 160),
      category: input.category,
      phone: input.phone.trim().slice(0, 30),
      email: input.email.trim().slice(0, 160),
      address: input.address.trim().slice(0, 240),
      serviceCost: Math.max(0, Math.round(input.serviceCost)),
      status: input.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getAllWorkOrders(): Promise<WorkOrder[]> {
  const path = 'workOrders';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WorkOrder, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWorkOrder(input: {
  bookingId: string;
  eventName: string;
  vendorId: string;
  vendorName: string;
  description: string;
  agreedCost: number;
  eventDate: string;
}): Promise<string> {
  const path = 'workOrders';
  try {
    const ref = await addDoc(collection(db, path), {
      bookingId: input.bookingId,
      eventName: input.eventName.slice(0, 160),
      vendorId: input.vendorId,
      vendorName: input.vendorName.slice(0, 160),
      description: input.description.trim().slice(0, 800),
      agreedCost: Math.max(0, Math.round(input.agreedCost)),
      eventDate: input.eventDate,
      status: 'Assigned' as WorkOrderStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWorkOrderStatus(
  workOrderId: string,
  status: WorkOrderStatus
): Promise<void> {
  const path = `workOrders/${workOrderId}`;
  try {
    await updateDoc(doc(db, 'workOrders', workOrderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkOrder(workOrderId: string): Promise<void> {
  const path = `workOrders/${workOrderId}`;
  try {
    await deleteDoc(doc(db, 'workOrders', workOrderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================
// GUESTS & RSVP
// ============================================================
export async function getUserGuests(userId: string): Promise<Guest[]> {
  const path = 'guests';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Guest, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllGuests(): Promise<Guest[]> {
  const path = 'guests';
  try {
    const snap = await getDocs(query(collection(db, path), limit(400)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Guest, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createGuest(input: {
  bookingId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  attendees: number;
  rsvpStatus: RsvpStatus;
}): Promise<string> {
  const path = 'guests';
  try {
    const ref = await addDoc(collection(db, path), {
      bookingId: input.bookingId,
      userId: input.userId,
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      phone: input.phone.trim().slice(0, 30),
      attendees: Math.max(1, Math.min(50, Math.round(input.attendees))),
      rsvpStatus: input.rsvpStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGuest(
  guestId: string,
  input: {
    name: string;
    email: string;
    phone: string;
    attendees: number;
    rsvpStatus: RsvpStatus;
  }
): Promise<void> {
  const path = `guests/${guestId}`;
  try {
    await updateDoc(doc(db, 'guests', guestId), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      phone: input.phone.trim().slice(0, 30),
      attendees: Math.max(1, Math.min(50, Math.round(input.attendees))),
      rsvpStatus: input.rsvpStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGuest(guestId: string): Promise<void> {
  const path = `guests/${guestId}`;
  try {
    await deleteDoc(doc(db, 'guests', guestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================
// DEMO PAYMENTS
// ============================================================
export async function getUserPayments(userId: string): Promise<PaymentRecord[]> {
  const path = 'payments';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  const path = 'payments';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitDemoPayment(input: {
  booking: Booking;
  amount: number;
  method: PaymentMethod;
  transactionReference: string;
}): Promise<string> {
  const path = 'payments';
  try {
    const ref = await addDoc(collection(db, path), {
      bookingId: input.booking.id,
      userId: input.booking.userId,
      eventName: input.booking.eventName.slice(0, 160),
      amount: Math.max(1, Math.round(input.amount)),
      method: input.method,
      transactionReference:
        input.transactionReference.trim().slice(0, 80) || `DEMO-${Date.now().toString().slice(-6)}`,
      status: 'Pending Verification',
      isSample: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      userId: input.booking.userId,
      title: 'Demo Payment Submitted',
      message: `Your demo payment of ৳${Math.round(input.amount).toLocaleString('en-BD')} via ${input.method} for "${input.booking.eventName}" is awaiting admin verification.`,
      type: 'payment',
      channel: 'in-app',
    });

    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function verifyOrRejectPayment(
  payment: PaymentRecord,
  status: 'Verified' | 'Rejected'
): Promise<void> {
  const path = `payments/${payment.id}`;
  try {
    await updateDoc(doc(db, 'payments', payment.id), {
      status,
      updatedAt: serverTimestamp(),
    });

    await Promise.all([
      createNotification({
        userId: payment.userId,
        title: status === 'Verified' ? 'Demo Payment Verified' : 'Demo Payment Rejected',
        message:
          status === 'Verified'
            ? `Your demo payment of ৳${payment.amount.toLocaleString('en-BD')} (${payment.method}) for "${payment.eventName}" has been verified. Your invoice is updated.`
            : `Your demo payment of ৳${payment.amount.toLocaleString('en-BD')} for "${payment.eventName}" was rejected. Please review and resubmit.`,
        type: 'payment',
        channel: 'in-app',
      }),
      createNotification({
        userId: payment.userId,
        title: `[Simulated SMS] Payment ${status}`,
        message: `Simulated SMS Preview: Royal Touch Event — Demo payment ৳${payment.amount.toLocaleString('en-BD')} for ${payment.eventName} marked ${status}.`,
        type: 'payment',
        channel: 'simulated-sms',
      }),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================
// EXPENSES
// ============================================================
export async function getAllExpenses(): Promise<ExpenseRecord[]> {
  const path = 'expenses';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ExpenseRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createExpense(input: {
  bookingId: string;
  eventName: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
}): Promise<string> {
  const path = 'expenses';
  try {
    const ref = await addDoc(collection(db, path), {
      bookingId: input.bookingId,
      eventName: input.eventName.slice(0, 160),
      category: input.category,
      description: input.description.trim().slice(0, 400),
      amount: Math.max(1, Math.round(input.amount)),
      date: input.date,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteExpense(expenseId: string): Promise<void> {
  const path = `expenses/${expenseId}`;
  try {
    await deleteDoc(doc(db, 'expenses', expenseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================
// NOTIFICATIONS
// ============================================================
export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  channel: NotificationChannel;
}): Promise<string> {
  const path = 'notifications';
  try {
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      title: input.title.trim().slice(0, 160),
      message: input.message.trim().slice(0, 800),
      type: input.type,
      channel: input.channel,
      isRead: false,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserNotifications(userId: string): Promise<NotificationRecord[]> {
  const path = 'notifications';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllNotifications(): Promise<NotificationRecord[]> {
  const path = 'notifications';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================
// CONTACT MESSAGES
// ============================================================
export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<string> {
  const path = 'contactMessages';
  try {
    const ref = await addDoc(collection(db, path), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      phone: input.phone.trim().slice(0, 30),
      subject: input.subject.trim().slice(0, 160),
      message: input.message.trim().slice(0, 1500),
      status: 'New',
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getAllContactMessages(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: 'New' | 'Read' | 'Resolved'
): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================
// ADMIN-ONLY ONE-TIME DEFAULT PACKAGES & SAMPLE DATA INITIALIZER
// ============================================================
let inFlightPackageSeed: Promise<boolean> | null = null;

export async function seedDefaultPackages(force = false): Promise<{ added: number; message: string }> {
  const settingsRef = doc(db, 'settings', 'siteInfo');
  try {
    const [settingsSnap, existingPkgs] = await Promise.all([
      getDoc(settingsRef),
      getAllPackages(),
    ]);

    if (!force && settingsSnap.exists() && settingsSnap.data().packagesSeeded === true) {
      return { added: 0, message: 'Default packages are already initialized.' };
    }

    const existingIds = new Set(existingPkgs.map((p) => p.id));
    const missing = SAMPLE_PACKAGES.filter((pkg) => !existingIds.has(pkg.id));

    const batch = writeBatch(db);
    for (const pkg of missing) {
      const { id, ...rest } = pkg;
      batch.set(doc(db, 'packages', id), {
        ...rest,
        isSample: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const currentSettings = settingsSnap.exists()
      ? (settingsSnap.data() as SiteSettings)
      : DEFAULT_SITE_SETTINGS;

    batch.set(
      settingsRef,
      {
        companyName: currentSettings.companyName || DEFAULT_SITE_SETTINGS.companyName,
        tagline: currentSettings.tagline || DEFAULT_SITE_SETTINGS.tagline,
        phone: currentSettings.phone || DEFAULT_SITE_SETTINGS.phone,
        email: currentSettings.email || DEFAULT_SITE_SETTINGS.email,
        address: currentSettings.address || DEFAULT_SITE_SETTINGS.address,
        heroHeadline: currentSettings.heroHeadline ?? DEFAULT_SITE_SETTINGS.heroHeadline ?? '',
        heroDescription:
          currentSettings.heroDescription ?? DEFAULT_SITE_SETTINGS.heroDescription ?? '',
        sampleSeeded: Boolean(currentSettings.sampleSeeded),
        packagesSeeded: true,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );

    await batch.commit();
    return {
      added: missing.length,
      message:
        missing.length > 0
          ? `Added ${missing.length} default event packages to Firestore.`
          : 'All default event packages are already present in Firestore.',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'packages');
  }
}

export async function ensureDefaultPackagesSeededOnce(): Promise<boolean> {
  if (inFlightPackageSeed) return inFlightPackageSeed;
  inFlightPackageSeed = (async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'settings', 'siteInfo'));
      if (settingsSnap.exists() && settingsSnap.data().packagesSeeded === true) {
        return false;
      }
      const res = await seedDefaultPackages(false);
      return res.added > 0;
    } catch {
      return false;
    } finally {
      inFlightPackageSeed = null;
    }
  })();
  return inFlightPackageSeed;
}

export async function seedSampleDataOnce(adminUser: UserProfile): Promise<{ seeded: boolean; message: string }> {
  const settingsRef = doc(db, 'settings', 'siteInfo');
  try {
    const settingsSnap = await getDoc(settingsRef);
    if (settingsSnap.exists() && settingsSnap.data().sampleSeeded === true) {
      return {
        seeded: false,
        message: 'Sample demonstration data has already been initialized. You can edit or manage records directly.',
      };
    }

    // Step 1: Commit packages & vendors first so packages/pkg-royal-grand exists before booking creation
    const existingPkgs = await getAllPackages();
    const existingPkgIds = new Set(existingPkgs.map((p) => p.id));

    const batch1 = writeBatch(db);
    for (const pkg of SAMPLE_PACKAGES) {
      if (!existingPkgIds.has(pkg.id)) {
        const { id, ...rest } = pkg;
        batch1.set(doc(db, 'packages', id), {
          ...rest,
          isSample: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    SAMPLE_VENDORS.forEach((vendor, index) => {
      batch1.set(doc(db, 'vendors', `sample-vendor-${index + 1}`), {
        ...vendor,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch1.commit();

    // Step 2: Commit sample confirmed booking + reservations now that packages/pkg-royal-grand exists
    const sampleBookingId = 'sample-booking-royal-01';
    const sampleDate = '2026-12-28';
    const sampleVenue = 'Uttara Club Banquet Hall, Sector 1, Uttara';
    const sampleVenueKey = normalizeResourceKey(sampleVenue);
    const sampleTeamId = 'team-royal-alpha';

    const batch2 = writeBatch(db);
    batch2.set(doc(db, 'bookings', sampleBookingId), {
      userId: adminUser.uid,
      clientName: 'Sample Demo Client (Uttara University)',
      clientEmail: adminUser.email,
      clientPhone: '+880 1711-000111',
      packageId: 'pkg-royal-grand',
      packageName: 'Royal Package',
      eventName: 'Sample Royal Walima Celebration',
      eventType: 'Wedding',
      eventDate: sampleDate,
      eventTime: '07:00 PM',
      venue: sampleVenue,
      venueKey: sampleVenueKey,
      teamId: sampleTeamId,
      guestCount: 350,
      estimatedBudget: 120000,
      totalAmount: 95000,
      additionalRequirements: 'Sample demonstration booking created via Admin sample initializer.',
      status: 'Confirmed',
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch2.set(doc(db, 'reservations', buildReservationId('venue', sampleVenueKey, sampleDate)), {
      bookingId: sampleBookingId,
      resourceType: 'venue',
      resourceId: sampleVenueKey,
      eventDate: sampleDate,
      createdAt: serverTimestamp(),
    });

    batch2.set(doc(db, 'reservations', buildReservationId('team', sampleTeamId, sampleDate)), {
      bookingId: sampleBookingId,
      resourceType: 'team',
      resourceId: sampleTeamId,
      eventDate: sampleDate,
      createdAt: serverTimestamp(),
    });
    await batch2.commit();

    // Step 3: Commit sample payment & settings sentinel now that bookings/sample-booking-royal-01 exists
    const currentSettings = settingsSnap.exists()
      ? (settingsSnap.data() as SiteSettings)
      : DEFAULT_SITE_SETTINGS;

    const batch3 = writeBatch(db);
    batch3.set(doc(db, 'payments', 'sample-payment-01'), {
      bookingId: sampleBookingId,
      userId: adminUser.uid,
      eventName: 'Sample Royal Walima Celebration',
      amount: 45000,
      method: 'bKash',
      transactionReference: 'DEMO-BKASH-9012',
      status: 'Verified',
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch3.set(
      settingsRef,
      {
        companyName: currentSettings.companyName || DEFAULT_SITE_SETTINGS.companyName,
        tagline: currentSettings.tagline || DEFAULT_SITE_SETTINGS.tagline,
        phone: currentSettings.phone || DEFAULT_SITE_SETTINGS.phone,
        email: currentSettings.email || DEFAULT_SITE_SETTINGS.email,
        address: currentSettings.address || DEFAULT_SITE_SETTINGS.address,
        heroHeadline: currentSettings.heroHeadline ?? DEFAULT_SITE_SETTINGS.heroHeadline ?? '',
        heroDescription:
          currentSettings.heroDescription ?? DEFAULT_SITE_SETTINGS.heroDescription ?? '',
        sampleSeeded: true,
        packagesSeeded: true,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );
    await batch3.commit();

    return {
      seeded: true,
      message: 'Initialized 6 event packages, 5 sample vendors, 1 sample confirmed booking, and 1 sample verified payment.',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/siteInfo');
  }
}
