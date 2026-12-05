import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  getUserBookings,
  getUserPayments,
  submitDemoPayment,
} from '../../services/firestoreService';
import type { Booking, PaymentMethod, PaymentRecord } from '../../types';
import {
  formatBDT,
  formatTimestampDhaka,
  getBookingPaymentSummary,
  getStatusStyle,
  PAYMENT_METHODS,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function ClientPaymentsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialBookingId = searchParams.get('bookingId') || '';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBookingId, setSelectedBookingId] = useState(initialBookingId);
  const [method, setMethod] = useState<PaymentMethod>('bKash');
  const [amount, setAmount] = useState<number>(0);
  const [txRef, setTxRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bList, pList] = await Promise.all([
        getUserBookings(user.uid),
        getUserPayments(user.uid),
      ]);
      const payable = bList.filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected');
      setBookings(payable);
      setPayments(pList);
      if (payable.length > 0 && !selectedBookingId) {
        const preferred = payable.find((b) => b.status === 'Confirmed') || payable[0];
        setSelectedBookingId(preferred.id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const activeBooking = bookings.find((b) => b.id === selectedBookingId) || null;
  const activePayments = payments.filter((p) => p.bookingId === selectedBookingId);
  const summary = activeBooking
    ? getBookingPaymentSummary(activeBooking.totalAmount, activePayments)
    : { verifiedPaid: 0, pendingAmount: 0, remainingBalance: 0, paymentStatus: 'Unpaid' as const };

  useEffect(() => {
    if (activeBooking) {
      setAmount(summary.remainingBalance > 0 ? summary.remainingBalance : 0);
    }
  }, [selectedBookingId, summary.remainingBalance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!activeBooking) {
      setError('Please select a booking.');
      return;
    }

    if (activeBooking.status === 'Pending') {
      setError('Demo payments can be submitted once an administrator confirms your booking.');
      return;
    }

    const numericAmount = Math.round(Number(amount));
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError('Enter a valid payment amount greater than ৳0.');
      return;
    }

    if (numericAmount > summary.remainingBalance) {
      setError(
        `Amount exceeds remaining balance (${formatBDT(
          summary.remainingBalance
        )}). Overpayments are not permitted.`
      );
      return;
    }

    setBusy(true);
    try {
      await submitDemoPayment({
        booking: activeBooking,
        amount: numericAmount,
        method,
        transactionReference: txRef,
      });
      setSuccess(
        `Demo payment of ${formatBDT(numericAmount)} via ${method} submitted for administrator verification.`
      );
      setTxRef('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit demo payment.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading demo payment ledger..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">Demo Payments</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Submit simulated advance, partial, or full payments for your approved event bookings.
        </p>
      </div>

      {/* Mandatory Demo Banner */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-amber-950">{t('demoPaymentBanner')}</p>
          <p className="text-xs text-amber-900 mt-0.5">
            This is a simulated payment module for university demonstration. Never enter real bank
            card numbers, PINs, OTPs, or mobile banking credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Payment Form */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Submit Demo Payment</h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {bookings.length === 0 ? (
            <p className="text-sm text-neutral-500">No active bookings available for payment.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Select Booking *
                </label>
                <select
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                >
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.eventName} ({b.status}) — {formatBDT(b.totalAmount)}
                    </option>
                  ))}
                </select>
              </div>

              {activeBooking && (
                <div className="p-3.5 rounded-lg bg-[#FFFFF0] border border-neutral-200 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Total Agreed Amount</span>
                    <span className="font-semibold tabular-nums">
                      {formatBDT(activeBooking.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Verified Paid</span>
                    <span className="font-semibold text-emerald-700 tabular-nums">
                      {formatBDT(summary.verifiedPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-200 pt-1.5">
                    <span className="font-semibold text-[#1F2937]">Remaining Balance</span>
                    <span className="font-bold text-[#064E3B] tabular-nums">
                      {formatBDT(summary.remainingBalance)}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Demo Payment Method *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                        method === m
                          ? 'bg-[#064E3B] text-white border-[#064E3B]'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#064E3B]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-neutral-700">Amount (BDT ৳) *</label>
                  {summary.remainingBalance > 0 && (
                    <div className="space-x-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setAmount(Math.max(1, Math.round(summary.remainingBalance * 0.3)))}
                        className="text-[#064E3B] hover:underline cursor-pointer"
                      >
                        30% Advance
                      </button>
                      <button
                        type="button"
                        onClick={() => setAmount(summary.remainingBalance)}
                        className="text-[#064E3B] hover:underline cursor-pointer"
                      >
                        Full Balance
                      </button>
                    </div>
                  )}
                </div>
                <input
                  type="number"
                  required
                  min={1}
                  max={Math.max(1, summary.remainingBalance)}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Optional Demo Transaction Reference
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="e.g. DEMO-BKASH-2026"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                />
              </div>

              <button
                type="submit"
                disabled={busy || summary.remainingBalance <= 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                {summary.remainingBalance <= 0
                  ? 'Fully Paid'
                  : busy
                    ? 'Submitting...'
                    : 'Submit Demo Payment Request'}
              </button>
            </form>
          )}
        </div>

        {/* Payment History */}
        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Payment History ({payments.length})
            </h2>
          </div>

          {payments.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              No demo payments submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Method / Ref</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1F2937]">{p.eventName}</p>
                        <p className="text-xs text-neutral-500 tabular-nums">
                          {formatTimestampDhaka(p.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-neutral-800">{p.method}</p>
                        <p className="font-mono text-xs text-neutral-500">
                          {p.transactionReference}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#064E3B]">
                        {formatBDT(p.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                            p.status
                          )}`}
                        >
                          {p.status}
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
    </div>
  );
}
