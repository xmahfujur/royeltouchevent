import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, Search, X } from 'lucide-react';
import {
  approveBookingTransaction,
  getAllBookings,
  updateBookingStatusTransaction,
} from '../../services/firestoreService';
import type { Booking, BookingStatus } from '../../types';
import {
  BOOKING_STATUSES,
  formatBDT,
  formatDhakaDate,
  getStatusStyle,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detail, setDetail] = useState<Booking | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setBookings(await getAllBookings());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.eventName.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.venue.toLowerCase().includes(q) ||
        b.packageName.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const handleTransition = async (booking: Booking, nextStatus: BookingStatus) => {
    setError('');
    setSuccess('');
    setBusyId(booking.id);
    try {
      if (nextStatus === 'Confirmed') {
        await approveBookingTransaction(booking);
        setSuccess(
          `Approved "${booking.eventName}" and atomically reserved venue & team for ${booking.eventDate}.`
        );
      } else {
        await updateBookingStatusTransaction(booking, nextStatus);
        setSuccess(`Updated "${booking.eventName}" to ${nextStatus}.`);
      }
      await load();
      if (detail?.id === booking.id) {
        setDetail({ ...booking, status: nextStatus });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update booking status. Check venue/team reservations.'
      );
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading all bookings..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">Booking Management</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Approving a booking runs a Firestore transaction reserving the venue and team for that
          date to prevent double bookings.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-sm text-emerald-900">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search event, client, venue, package..."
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

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">No bookings match filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Event & Client</th>
                  <th className="px-4 py-3 font-medium">Date & Venue</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#1F2937]">
                        {b.eventName}{' '}
                        {b.isSample && (
                          <span className="text-[11px] text-amber-700 font-normal">(Sample)</span>
                        )}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {b.clientName} · {b.packageName}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="tabular-nums text-neutral-800">{formatDhakaDate(b.eventDate)}</p>
                      <p className="text-xs text-neutral-500 truncate max-w-[210px]">{b.venue}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#064E3B]">
                      {formatBDT(b.totalAmount)}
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
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                      {b.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleTransition(b, 'Confirmed')}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043927] rounded-md cursor-pointer disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleTransition(b, 'Rejected')}
                            className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === 'Confirmed' && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleTransition(b, 'In Progress')}
                            className="px-2.5 py-1 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-md cursor-pointer"
                          >
                            Start
                          </button>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleTransition(b, 'Cancelled')}
                            className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {b.status === 'In Progress' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleTransition(b, 'Completed')}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDetail(b)}
                        className="inline-flex items-center p-1.5 text-neutral-600 hover:text-[#064E3B] cursor-pointer"
                        aria-label="View booking details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white border border-neutral-200 rounded-xl max-w-xl w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 mb-4 border-b border-neutral-100">
              <div>
                <p className="font-mono text-xs text-neutral-500">ID: {detail.id}</p>
                <h2 className="font-display text-2xl font-bold text-[#064E3B]">
                  {detail.eventName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="p-1 text-neutral-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-neutral-500">Client</p>
                <p className="font-medium">{detail.clientName}</p>
                <p className="text-xs text-neutral-500">{detail.clientEmail}</p>
                <p className="text-xs text-neutral-500">{detail.clientPhone}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Schedule</p>
                <p className="font-medium tabular-nums">
                  {formatDhakaDate(detail.eventDate)} · {detail.eventTime}
                </p>
                <p className="text-xs text-neutral-500">Team: {detail.teamId}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-neutral-500">Venue</p>
                <p className="font-medium">{detail.venue}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Package & Guests</p>
                <p className="font-medium">
                  {detail.packageName} ({detail.guestCount} guests)
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Agreed Value</p>
                <p className="font-bold text-[#064E3B] tabular-nums">
                  {formatBDT(detail.totalAmount)}
                </p>
              </div>
              {detail.additionalRequirements && (
                <div className="col-span-2">
                  <p className="text-xs text-neutral-500">Additional Requirements</p>
                  <p className="text-neutral-700">{detail.additionalRequirements}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
