import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Database,
  Receipt,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import {
  getAllBookings,
  getAllExpenses,
  getAllPackages,
  getAllPayments,
  getAllUsers,
} from '../../services/firestoreService';
import type {
  Booking,
  EventPackage,
  ExpenseRecord,
  PaymentRecord,
  UserProfile,
} from '../../types';
import {
  BOOKING_STATUSES,
  formatBDT,
  formatDhakaDate,
  getBookingPaymentSummary,
  getStatusStyle,
  getTodayDhakaISO,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const PIE_COLORS = ['#D97706', '#064E3B', '#0284C7', '#10B981', '#DC2626', '#6B7280'];

export function AdminDashboardPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAllUsers().catch(() => []),
      getAllBookings().catch(() => []),
      getAllPayments().catch(() => []),
      getAllExpenses().catch(() => []),
      getAllPackages().catch(() => []),
    ]).then(([u, b, p, e, pkg]) => {
      if (!active) return;
      setUsers(u);
      setBookings(b);
      setPayments(p);
      setExpenses(e);
      setPackages(pkg);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const today = getTodayDhakaISO();
    const totalClients = users.filter((u) => u.role === 'client').length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
    const upcomingEvents = bookings.filter(
      (b) => (b.status === 'Confirmed' || b.status === 'In Progress') && b.eventDate >= today
    );
    const completedEvents = bookings.filter((b) => b.status === 'Completed').length;

    const totalRevenue = payments
      .filter((p) => p.status === 'Verified')
      .reduce((sum, p) => sum + p.amount, 0);

    const outstandingPayments = bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
      .reduce((sum, b) => {
        const bPay = payments.filter((p) => p.bookingId === b.id);
        return sum + getBookingPaymentSummary(b.totalAmount, bPay).remainingBalance;
      }, 0);

    const totalExpenses = expenses.reduce((sum, ex) => sum + ex.amount, 0);

    return {
      totalClients,
      totalBookings,
      pendingBookings,
      upcomingEvents,
      completedEvents,
      totalRevenue,
      outstandingPayments,
      totalExpenses,
    };
  }, [users, bookings, payments, expenses]);

  const monthlyRevenueData = useMemo(() => {
    const map: Record<string, number> = {};
    payments
      .filter((p) => p.status === 'Verified')
      .forEach((p) => {
        const d = p.createdAt?.toDate?.() || new Date();
        const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        map[key] = (map[key] || 0) + p.amount;
      });
    return Object.entries(map).map(([month, revenue]) => ({ month, revenue }));
  }, [payments]);

  const statusChartData = useMemo(
    () =>
      BOOKING_STATUSES.map((st) => ({
        name: st,
        value: bookings.filter((b) => b.status === st).length,
      })).filter((d) => d.value > 0),
    [bookings]
  );

  if (loading) return <LoadingSpinner label="Calculating live Firestore statistics..." />;

  const kpis = [
    { label: 'Total Clients', value: String(stats.totalClients), icon: Users },
    { label: 'Total Bookings', value: String(stats.totalBookings), icon: CalendarCheck },
    { label: 'Pending Bookings', value: String(stats.pendingBookings), icon: Clock },
    { label: 'Upcoming Events', value: String(stats.upcomingEvents.length), icon: Sparkles },
    { label: 'Completed Events', value: String(stats.completedEvents), icon: CheckCircle2 },
    { label: 'Total Revenue (Verified)', value: formatBDT(stats.totalRevenue), icon: Wallet },
    { label: 'Outstanding Payments', value: formatBDT(stats.outstandingPayments), icon: CreditCard },
    { label: 'Total Expenses', value: formatBDT(stats.totalExpenses), icon: Receipt },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Admin Overview</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Live metrics calculated directly from Cloud Firestore records.
          </p>
        </div>
        {packages.length === 0 && (
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4AF37] text-[#064E3B] text-sm font-semibold rounded-lg hover:bg-[#c59f2e]"
          >
            <Database className="w-4 h-4" />
            Initialize Sample Data
          </Link>
        )}
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-neutral-500">{item.label}</span>
                <Icon className="w-4 h-4 text-[#064E3B]" />
              </div>
              <p className="text-2xl font-bold text-[#1F2937] tabular-nums">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">
            Monthly Verified Revenue (BDT)
          </h2>
          {monthlyRevenueData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-sm text-neutral-500">
              No verified demo payments recorded yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val) => formatBDT(Number(val ?? 0))} />
                  <Bar dataKey="revenue" fill="#064E3B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Booking Status Breakdown</h2>
          {statusChartData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-sm text-neutral-500">
              No booking records yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, value }) => `${name} (${value})`}
                  >
                    {statusChartData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Booking Requests & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">Recent Booking Requests</h2>
            <Link to="/admin/bookings" className="text-xs font-semibold text-[#064E3B] hover:underline">
              Manage All
            </Link>
          </div>
          {bookings.length === 0 ? (
            <p className="p-6 text-sm text-neutral-500">No bookings yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {bookings.slice(0, 5).map((b) => (
                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2937] truncate">{b.eventName}</p>
                    <p className="text-xs text-neutral-500">
                      {b.clientName} · {formatDhakaDate(b.eventDate)}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">Recent Demo Payments</h2>
            <Link to="/admin/payments" className="text-xs font-semibold text-[#064E3B] hover:underline">
              Verify Payments
            </Link>
          </div>
          {payments.length === 0 ? (
            <p className="p-6 text-sm text-neutral-500">No demo payment records yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {payments.slice(0, 5).map((p) => (
                <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2937] truncate">{p.eventName}</p>
                    <p className="text-xs text-neutral-500">
                      {p.method} · {p.transactionReference}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-[#064E3B] tabular-nums">
                      {formatBDT(p.amount)}
                    </p>
                    <span
                      className={`inline-block mt-0.5 px-2 py-0.5 text-[11px] font-medium rounded-md ${getStatusStyle(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Events Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1F2937]">Upcoming Scheduled Events</h2>
          <Link to="/admin/calendar" className="text-xs font-semibold text-[#064E3B] hover:underline">
            Open Calendar
          </Link>
        </div>
        {stats.upcomingEvents.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No confirmed upcoming events scheduled.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Venue</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {stats.upcomingEvents.slice(0, 6).map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-5 py-3 font-medium text-[#1F2937]">{ev.eventName}</td>
                    <td className="px-5 py-3 text-neutral-600">{ev.clientName}</td>
                    <td className="px-5 py-3 tabular-nums text-neutral-700">
                      {formatDhakaDate(ev.eventDate)}
                    </td>
                    <td className="px-5 py-3 text-neutral-600">{ev.venue}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-md ${getStatusStyle(
                          ev.status
                        )}`}
                      >
                        {ev.status}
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
