import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, CheckCircle2, CreditCard, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserBookings, getUserPayments } from '../../services/firestoreService';
import type { Booking, PaymentRecord } from '../../types';
import {
  formatBDT,
  formatDhakaDate,
  getBookingPaymentSummary,
  getStatusStyle,
  getTodayDhakaISO,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function ClientOverviewPage() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      getUserBookings(user.uid).catch(() => []),
      getUserPayments(user.uid).catch(() => []),
    ]).then(([bList, pList]) => {
      if (!active) return;
      setBookings(bList);
      setPayments(pList);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  const today = getTodayDhakaISO();
  const upcomingEvents = bookings
    .filter(
      (b) =>
        (b.status === 'Confirmed' || b.status === 'In Progress') && b.eventDate >= today
    )
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  const totalPendingBalance = bookings
    .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
    .reduce((sum, b) => {
      const bPayments = payments.filter((p) => p.bookingId === b.id);
      return sum + getBookingPaymentSummary(b.totalAmount, bPayments).remainingBalance;
    }, 0);

  const nextEvent = upcomingEvents[0] || null;

  const stats = [
    { label: 'Total Bookings', value: String(bookings.length), icon: CalendarCheck },
    { label: 'Upcoming Events', value: String(upcomingEvents.length), icon: CalendarPlus },
    { label: 'Completed Events', value: String(completedCount), icon: CheckCircle2 },
    { label: 'Pending Payments', value: formatBDT(totalPendingBalance), icon: CreditCard },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">
            Welcome, {profile?.name || user?.displayName || 'Valued Client'}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Track your bookings, organize guest RSVPs, manage demo payments, and print invoices.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <CalendarPlus className="w-4 h-4" />
          Book New Event
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-neutral-500">{item.label}</span>
                <Icon className="w-4 h-4 text-[#064E3B]" />
              </div>
              <p className="text-2xl font-bold text-[#1F2937] tabular-nums">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* Upcoming Event Spotlight */}
      {nextEvent && (
        <div className="bg-[#064E3B] text-white rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs text-[#D4AF37] font-medium mb-1">Next Confirmed Event</p>
            <h2 className="font-display text-2xl font-bold">{nextEvent.eventName}</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#FFFFF0]/85 mt-2">
              <span className="tabular-nums">
                {formatDhakaDate(nextEvent.eventDate)} · {nextEvent.eventTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                {nextEvent.venue}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={`/dashboard/guests?bookingId=${nextEvent.id}`}
              className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-lg"
            >
              Manage Guests
            </Link>
            <Link
              to={`/dashboard/payments?bookingId=${nextEvent.id}`}
              className="px-4 py-2 bg-[#D4AF37] hover:bg-[#c59f2e] text-[#064E3B] text-xs font-semibold rounded-lg"
            >
              Demo Payment
            </Link>
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1F2937]">Recent Bookings</h2>
          <Link to="/dashboard/bookings" className="text-xs font-semibold text-[#064E3B] hover:underline">
            View All
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#1F2937] mb-1">No bookings yet</p>
            <p className="text-xs text-neutral-500 mb-4">
              Explore our Silver, Gold, and Royal packages to book your first celebration.
            </p>
            <Link
              to="/packages"
              className="inline-flex items-center px-4 py-2 bg-[#064E3B] text-white text-xs font-semibold rounded-lg"
            >
              Browse Packages
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-6 py-3 font-medium">Package</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-3.5 font-medium text-[#1F2937]">{b.eventName}</td>
                    <td className="px-6 py-3.5 text-neutral-600">{b.packageName}</td>
                    <td className="px-6 py-3.5 text-neutral-600 tabular-nums">
                      {formatDhakaDate(b.eventDate)}
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-[#064E3B]">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-md ${getStatusStyle(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
