import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import {
  getAllBookings,
  getAllExpenses,
  getAllPayments,
} from '../../services/firestoreService';
import type { Booking, ExpenseRecord, PaymentRecord } from '../../types';
import {
  exportRowsToCSV,
  formatBDT,
  getBookingPaymentSummary,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminReportsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    Promise.all([getAllBookings(), getAllPayments(), getAllExpenses()])
      .then(([b, p, ex]) => {
        setBookings(b);
        setPayments(p);
        setExpenses(ex);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (fromDate && b.eventDate < fromDate) return false;
      if (toDate && b.eventDate > toDate) return false;
      return true;
    });
  }, [bookings, fromDate, toDate]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((ex) => {
      if (fromDate && ex.date < fromDate) return false;
      if (toDate && ex.date > toDate) return false;
      return true;
    });
  }, [expenses, fromDate, toDate]);

  const report = useMemo(() => {
    const bookingIds = new Set(filteredBookings.map((b) => b.id));
    const scopedPayments = payments.filter((p) => bookingIds.has(p.bookingId));

    const verifiedRevenue = scopedPayments
      .filter((p) => p.status === 'Verified')
      .reduce((s, p) => s + p.amount, 0);

    const outstanding = filteredBookings
      .filter((b) => !['Cancelled', 'Rejected'].includes(b.status))
      .reduce((s, b) => {
        const bp = scopedPayments.filter((p) => p.bookingId === b.id);
        return s + getBookingPaymentSummary(b.totalAmount, bp).remainingBalance;
      }, 0);

    const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
    const completedCount = filteredBookings.filter((b) => b.status === 'Completed').length;
    const cancelledCount = filteredBookings.filter(
      (b) => b.status === 'Cancelled' || b.status === 'Rejected'
    ).length;

    // Popular Packages
    const pkgMap: Record<string, { name: string; bookings: number; value: number }> = {};
    filteredBookings.forEach((b) => {
      if (!pkgMap[b.packageName]) {
        pkgMap[b.packageName] = { name: b.packageName, bookings: 0, value: 0 };
      }
      pkgMap[b.packageName].bookings += 1;
      pkgMap[b.packageName].value += b.totalAmount;
    });
    const popularPackages = Object.values(pkgMap).sort((a, b) => b.bookings - a.bookings);

    // Monthly Bookings & Value
    const monthMap: Record<string, { month: string; bookings: number; value: number }> = {};
    filteredBookings.forEach((b) => {
      const m = b.eventDate.slice(0, 7); // YYYY-MM
      if (!monthMap[m]) monthMap[m] = { month: m, bookings: 0, value: 0 };
      monthMap[m].bookings += 1;
      monthMap[m].value += b.totalAmount;
    });
    const monthlySeries = Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month));

    return {
      verifiedRevenue,
      outstanding,
      totalExpenses,
      completedCount,
      cancelledCount,
      popularPackages,
      monthlySeries,
    };
  }, [filteredBookings, filteredExpenses, payments]);

  const handleExportCSV = () => {
    const headers = [
      'Booking ID',
      'Event Name',
      'Client',
      'Package',
      'Event Date',
      'Status',
      'Total BDT',
      'Verified Paid BDT',
      'Remaining BDT',
    ];
    const rows = filteredBookings.map((b) => {
      const bp = payments.filter((p) => p.bookingId === b.id);
      const sum = getBookingPaymentSummary(b.totalAmount, bp);
      return [
        b.id,
        b.eventName,
        b.clientName,
        b.packageName,
        b.eventDate,
        b.status,
        b.totalAmount,
        sum.verifiedPaid,
        sum.remainingBalance,
      ];
    });
    exportRowsToCSV('royal-touch-event-report.csv', headers, rows);
  };

  if (loading) return <LoadingSpinner label="Generating financial & operational reports..." />;

  return (
    <div className="space-y-6 print-container">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Admin Reports</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Filter bookings, revenue, outstanding dues, and expenses by date range.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg tabular-nums"
          />
          <span className="text-xs text-neutral-500">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg tabular-nums"
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="px-3 py-2 text-xs text-neutral-600 bg-neutral-100 rounded-lg cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#ECFDF5] text-[#064E3B] rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Total Bookings</p>
          <p className="text-xl font-bold tabular-nums mt-1">{filteredBookings.length}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Verified Revenue</p>
          <p className="text-xl font-bold text-[#064E3B] tabular-nums mt-1">
            {formatBDT(report.verifiedRevenue)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Outstanding Dues</p>
          <p className="text-xl font-bold text-amber-700 tabular-nums mt-1">
            {formatBDT(report.outstanding)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Total Expenses</p>
          <p className="text-xl font-bold text-rose-700 tabular-nums mt-1">
            {formatBDT(report.totalExpenses)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Completed Events</p>
          <p className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
            {report.completedCount}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Cancelled / Rejected</p>
          <p className="text-xl font-bold text-neutral-700 tabular-nums mt-1">
            {report.cancelledCount}
          </p>
        </div>
      </div>

      {/* Monthly Bookings & Value Chart */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#1F2937] mb-4">
          Monthly Event Value by Event Date (BDT)
        </h2>
        {report.monthlySeries.length === 0 ? (
          <p className="text-sm text-neutral-500 py-8 text-center">No data in selected range.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(val) => formatBDT(Number(val ?? 0))} />
                <Bar dataKey="value" fill="#064E3B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Popular Packages Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200">
          <h2 className="text-base font-semibold text-[#1F2937]">Popular Packages Report</h2>
        </div>
        {report.popularPackages.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No bookings recorded yet.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
              <tr>
                <th className="px-5 py-3 font-medium">Package Name</th>
                <th className="px-5 py-3 font-medium text-right">Bookings</th>
                <th className="px-5 py-3 font-medium text-right">Total Value (BDT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {report.popularPackages.map((pkg) => (
                <tr key={pkg.name}>
                  <td className="px-5 py-3 font-medium text-[#1F2937]">{pkg.name}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{pkg.bookings}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#064E3B]">
                    {formatBDT(pkg.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
