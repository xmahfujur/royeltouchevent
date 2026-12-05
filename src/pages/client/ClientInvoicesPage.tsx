import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Crown, Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserBookings, getUserPayments } from '../../services/firestoreService';
import type { Booking, PaymentRecord } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/sampleData';
import {
  formatBDT,
  formatDhakaDate,
  getBookingPaymentSummary,
  getStatusStyle,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function ClientInvoicesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialBookingId = searchParams.get('bookingId') || '';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedId, setSelectedId] = useState(initialBookingId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([getUserBookings(user.uid), getUserPayments(user.uid)])
      .then(([bList, pList]) => {
        if (!active) return;
        setBookings(bList);
        setPayments(pList);
        if (!selectedId && bList.length > 0) {
          setSelectedId(bList[0].id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <LoadingSpinner label="Loading invoices..." />;

  const booking = bookings.find((b) => b.id === selectedId) || null;
  const bookingPayments = booking ? payments.filter((p) => p.bookingId === booking.id) : [];
  const summary = booking
    ? getBookingPaymentSummary(booking.totalAmount, bookingPayments)
    : null;
  const latestVerified = bookingPayments.find((p) => p.status === 'Verified');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Invoices & Receipts</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Print or save your booking invoice as a PDF using your browser print dialog.
          </p>
        </div>

        {bookings.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  INV-{b.id.slice(0, 6).toUpperCase()} — {b.eventName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Invoice / Save PDF
            </button>
          </div>
        )}
      </div>

      {!booking || !summary ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-500">
          No bookings available to generate an invoice yet.
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl p-8 sm:p-10 print-container">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 pb-8 border-b border-neutral-200">
            <div>
              <div className="inline-flex items-center gap-2 text-[#064E3B] mb-2">
                <Crown className="w-6 h-6 text-[#D4AF37]" />
                <span className="font-display text-2xl font-bold">Royal Touch Event</span>
              </div>
              <p className="text-xs text-neutral-600 max-w-xs">{DEFAULT_SITE_SETTINGS.address}</p>
              <p className="text-xs text-neutral-600 mt-1">
                {DEFAULT_SITE_SETTINGS.phone} · {DEFAULT_SITE_SETTINGS.email}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="font-display text-2xl font-bold text-[#1F2937]">INVOICE</p>
              <p className="font-mono text-sm text-[#064E3B] font-semibold mt-1">
                INV-{booking.id.slice(0, 8).toUpperCase()}
              </p>
              <p className="text-xs text-neutral-500 mt-1">Booking ID: {booking.id}</p>
              <span
                className={`inline-block mt-2 px-2.5 py-0.5 text-xs font-medium rounded-md ${getStatusStyle(
                  summary.paymentStatus
                )}`}
              >
                {summary.paymentStatus}
              </span>
            </div>
          </div>

          {/* Client & Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-neutral-200 text-sm">
            <div>
              <p className="text-xs font-semibold text-neutral-500 mb-1.5">Billed To</p>
              <p className="font-semibold text-[#1F2937]">{booking.clientName}</p>
              <p className="text-neutral-600">{booking.clientEmail}</p>
              <p className="text-neutral-600 tabular-nums">{booking.clientPhone}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold text-neutral-500 mb-1.5">Event Details</p>
              <p className="font-semibold text-[#1F2937]">{booking.eventName}</p>
              <p className="text-neutral-600">
                {formatDhakaDate(booking.eventDate)} · {booking.eventTime}
              </p>
              <p className="text-neutral-600">{booking.venue}</p>
            </div>
          </div>

          {/* Line Items */}
          <div className="py-6">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                  <th className="py-2.5 font-medium">Description</th>
                  <th className="py-2.5 font-medium text-right">Guests</th>
                  <th className="py-2.5 font-medium text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-neutral-100">
                  <td className="py-4">
                    <p className="font-semibold text-[#1F2937]">{booking.packageName}</p>
                    <p className="text-xs text-neutral-500">{booking.eventType} Event Package</p>
                  </td>
                  <td className="py-4 text-right tabular-nums text-neutral-700">
                    {booking.guestCount}
                  </td>
                  <td className="py-4 text-right font-semibold tabular-nums text-[#1F2937]">
                    {formatBDT(booking.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Totals */}
            <div className="mt-6 max-w-xs ml-auto space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Package Total</span>
                <span className="font-medium tabular-nums">{formatBDT(booking.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Verified Paid</span>
                <span className="font-medium text-emerald-700 tabular-nums">
                  {formatBDT(summary.verifiedPaid)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-neutral-200 text-base font-bold">
                <span className="text-[#1F2937]">Remaining Balance</span>
                <span className="text-[#064E3B] tabular-nums">
                  {formatBDT(summary.remainingBalance)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-neutral-500 pt-1">
                <span>Payment Method</span>
                <span>{latestVerified ? latestVerified.method : 'Pending Verification'}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-200 flex flex-col sm:flex-row justify-between gap-2 text-xs text-neutral-500">
            <p>Demo Invoice — Simulated Payments Only (No Real Money Charged).</p>
            <p>Royal Touch Event · Dhaka, Bangladesh</p>
          </div>
        </div>
      )}
    </div>
  );
}
