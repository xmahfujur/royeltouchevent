import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  createExpense,
  deleteExpense,
  getAllBookings,
  getAllExpenses,
  getAllPayments,
} from '../../services/firestoreService';
import type { Booking, ExpenseCategory, ExpenseRecord, PaymentRecord } from '../../types';
import {
  EXPENSE_CATEGORIES,
  formatBDT,
  formatDhakaDate,
  getTodayDhakaISO,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export function AdminExpensesPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExpenseRecord | null>(null);

  const [form, setForm] = useState({
    bookingId: '',
    category: 'Decoration' as ExpenseCategory,
    description: '',
    amount: 5000,
    date: getTodayDhakaISO(),
  });

  const load = async () => {
    setLoading(true);
    try {
      const [b, p, ex] = await Promise.all([
        getAllBookings(),
        getAllPayments(),
        getAllExpenses(),
      ]);
      setBookings(b);
      setPayments(p);
      setExpenses(ex);
      if (b.length > 0 && !form.bookingId) {
        setForm((prev) => ({ ...prev, bookingId: b[0].id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const finance = useMemo(() => {
    const confirmedBookings = bookings.filter((b) =>
      ['Confirmed', 'In Progress', 'Completed'].includes(b.status)
    );
    const confirmedValue = confirmedBookings.reduce((s, b) => s + b.totalAmount, 0);
    const collectedPayments = payments
      .filter((p) => p.status === 'Verified')
      .reduce((s, p) => s + p.amount, 0);
    const remainingDues = Math.max(0, confirmedValue - collectedPayments);
    const totalExpenses = expenses.reduce((s, ex) => s + ex.amount, 0);
    const estimatedProfit = confirmedValue - totalExpenses;
    const collectedCashBalance = collectedPayments - totalExpenses;

    return {
      confirmedValue,
      collectedPayments,
      remainingDues,
      totalExpenses,
      estimatedProfit,
      collectedCashBalance,
    };
  }, [bookings, payments, expenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const booking = bookings.find((b) => b.id === form.bookingId);
    if (!booking) return;
    setBusy(true);
    try {
      await createExpense({
        bookingId: booking.id,
        eventName: booking.eventName,
        category: form.category,
        description: form.description,
        amount: Number(form.amount),
        date: form.date,
      });
      setForm((prev) => ({ ...prev, description: '', amount: 5000 }));
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading budget & expenses..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">
          Budget & Expense Tracking
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Estimated Profit = Confirmed Event Value − Total Expenses · Collected Cash Balance =
          Verified Payments − Total Expenses.
        </p>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Confirmed Event Value</p>
          <p className="text-2xl font-bold text-[#1F2937] tabular-nums mt-1">
            {formatBDT(finance.confirmedValue)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Collected Verified Payments</p>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {formatBDT(finance.collectedPayments)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Remaining Customer Dues</p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {formatBDT(finance.remainingDues)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Total Expenses</p>
          <p className="text-2xl font-bold text-rose-700 tabular-nums mt-1">
            {formatBDT(finance.totalExpenses)}
          </p>
        </div>
        <div className="bg-[#ECFDF5] border border-[#064E3B]/20 rounded-xl p-5">
          <p className="text-xs text-[#064E3B] font-medium">Estimated Profit</p>
          <p className="text-2xl font-bold text-[#064E3B] tabular-nums mt-1">
            {formatBDT(finance.estimatedProfit)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Collected Cash Balance</p>
          <p className="text-2xl font-bold text-[#1F2937] tabular-nums mt-1">
            {formatBDT(finance.collectedCashBalance)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Record Expense</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Event *</label>
              <select
                required
                value={form.bookingId}
                onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              >
                {bookings.length === 0 && <option value="">No bookings available</option>}
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.eventName} ({formatDhakaDate(b.eventDate)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ExpenseCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Amount (BDT ৳) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Description *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={400}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Fresh white orchids & floral arch setup"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={busy || bookings.length === 0}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Expense Ledger ({expenses.length})
            </h2>
          </div>

          {expenses.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              No operational expenses recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Event & Description</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {expenses.map((ex) => (
                    <tr key={ex.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1F2937]">{ex.description}</p>
                        <p className="text-xs text-neutral-500">{ex.eventName}</p>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">{ex.category}</td>
                      <td className="px-4 py-3 tabular-nums text-neutral-600">
                        {formatDhakaDate(ex.date)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-rose-700">
                        {formatBDT(ex.amount)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(ex)}
                          className="p-1.5 text-neutral-500 hover:text-rose-700 cursor-pointer"
                          aria-label="Delete expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Expense?"
        message={`Remove expense "${deleteTarget?.description}" (${formatBDT(
          deleteTarget?.amount || 0
        )})?`}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
