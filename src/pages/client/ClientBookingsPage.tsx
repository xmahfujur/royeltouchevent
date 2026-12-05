import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, FileText, Search, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  cancelBookingByClient,
  getUserBookings,
  getUserPayments,
} from '../../services/firestoreService';
import type { Booking, PaymentRecord } from '../../types';
import {
  BOOKING_STATUSES,
  formatBDT,
  formatDhakaDate,
  getBookingPaymentSummary,
  getStatusStyle,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export function ClientBookingsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const createdId = searchParams.get('created');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bList, pList] = await Promise.all([
        getUserBookings(user.uid),
        getUserPayments(user.uid),
      ]);
      setBookings(bList);
      setPayments(pList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.eventName.toLowerCase().includes(q) ||
        b.packageName.toLowerCase().includes(q) ||
        b.venue.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await cancelBookingByClient(cancelTarget);
      setFeedback(`Booking "${cancelTarget.eventName}" has been cancelled.`);
      setCancelTarget(null);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your bookings..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">My Bookings</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Monitor booking approvals, payment status, guest lists, and printable invoices.
          </p>
        </div>
        <Link
          to="/book"
          className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg whitespace-nowrap text-center"
        >
          Book New Event
        </Link>
      </div>

      {createdId && (
        <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#064E3B]/20 text-sm text-[#064E3B]">
          Booking request submitted successfully (ID:{' '}
          <span className="font-mono font-semibold">{createdId.slice(0, 10)}</span>). An
          administrator will review and confirm your date shortly.
        </div>
      )}

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by event name, package, venue, or ID..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#064E3B]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#064E3B]"
        >
          <option value="All">All Statuses</option>
          {BOOKING_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <p className="text-base font-medium text-[#1F2937]">No bookings found</p>
          <p className="text-sm text-neutral-500 mt-1 mb-4">
            Submit a new event request to see it tracked here.
          </p>
          <Link
            to="/book"
            className="inline-flex px-4 py-2 bg-[#064E3B] text-white text-sm font-medium rounded-lg"
          >
            Book Your Event
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Booking ID</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Package</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((b) => {
                  const bPayments = payments.filter((p) => p.bookingId === b.id);
                  const paySummary = getBookingPaymentSummary(b.totalAmount, bPayments);
                  return (
                    <tr key={b.id} className="hover:bg-neutral-50">
                      <td className="px-4 py-3.5 font-mono text-xs text-neutral-500">
                        {b.id.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#1F2937]">{b.eventName}</p>
                        <p className="text-xs text-neutral-500 truncate max-w-[200px]">{b.venue}</p>
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-neutral-700 whitespace-nowrap">
                        {formatDhakaDate(b.eventDate)}
                      </td>
                      <td className="px-4 py-3.5 text-neutral-700">{b.packageName}</td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#064E3B]">
                        {formatBDT(b.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                            paySummary.paymentStatus
                          )}`}
                        >
                          {paySummary.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                            b.status
                          )}`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setDetailBooking(b)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B]/10 rounded-md cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </button>
                        {b.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(b)}
                            className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailBooking(null)}
        >
          <div
            className="bg-white border border-neutral-200 rounded-xl max-w-xl w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4 pb-3 border-b border-neutral-100">
              <div>
                <p className="font-mono text-xs text-neutral-500">Booking #{detailBooking.id}</p>
                <h2 className="font-display text-2xl font-bold text-[#064E3B]">
                  {detailBooking.eventName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
              <div>
                <p className="text-xs text-neutral-500">Package</p>
                <p className="font-medium text-[#1F2937]">{detailBooking.packageName}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Event Type</p>
                <p className="font-medium text-[#1F2937]">{detailBooking.eventType}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Date & Time</p>
                <p className="font-medium text-[#1F2937] tabular-nums">
                  {formatDhakaDate(detailBooking.eventDate)} · {detailBooking.eventTime}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Guests</p>
                <p className="font-medium text-[#1F2937] tabular-nums">{detailBooking.guestCount}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-neutral-500">Venue</p>
                <p className="font-medium text-[#1F2937]">{detailBooking.venue}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Agreed Total</p>
                <p className="font-bold text-[#064E3B] tabular-nums">
                  {formatBDT(detailBooking.totalAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Status</p>
                <span
                  className={`inline-block mt-0.5 px-2.5 py-0.5 text-xs font-medium rounded-md ${getStatusStyle(
                    detailBooking.status
                  )}`}
                >
                  {detailBooking.status}
                </span>
              </div>
              {detailBooking.additionalRequirements && (
                <div className="col-span-2">
                  <p className="text-xs text-neutral-500">Additional Requirements</p>
                  <p className="text-neutral-700 mt-0.5">{detailBooking.additionalRequirements}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-neutral-100">
              <Link
                to={`/dashboard/guests?bookingId=${detailBooking.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#ECFDF5] text-[#064E3B] rounded-lg"
              >
                <Users className="w-3.5 h-3.5" />
                Guest List
              </Link>
              <Link
                to={`/dashboard/payments?bookingId=${detailBooking.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg"
              >
                Demo Payment
              </Link>
              <Link
                to={`/dashboard/invoices?bookingId=${detailBooking.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-neutral-200 text-neutral-700 rounded-lg"
              >
                <FileText className="w-3.5 h-3.5" />
                View Invoice
              </Link>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request?"
        message={`Are you sure you want to cancel "${cancelTarget?.eventName}"? This action updates the booking status to Cancelled.`}
        confirmLabel="Cancel Booking"
        busy={busy}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
