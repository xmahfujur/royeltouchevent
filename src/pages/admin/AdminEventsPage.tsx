import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import {
  getAllBookings,
  updateBookingStatusTransaction,
} from '../../services/firestoreService';
import type { Booking, BookingStatus } from '../../types';
import { formatBDT, formatDhakaDate, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminEventsPage() {
  const [events, setEvents] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'All' | 'Confirmed' | 'In Progress' | 'Completed'>('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const all = await getAllBookings();
      setEvents(
        all
          .filter((b) => ['Confirmed', 'In Progress', 'Completed'].includes(b.status))
          .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (ev: Booking, next: BookingStatus) => {
    setBusyId(ev.id);
    try {
      await updateBookingStatusTransaction(ev, next);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading scheduled events..." />;

  const visible = filter === 'All' ? events : events.filter((e) => e.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Active & Past Events</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Track execution progress across confirmed, ongoing, and completed celebrations.
          </p>
        </div>

        <div className="flex gap-1 p-1 bg-white border border-neutral-200 rounded-lg w-fit">
          {(['All', 'Confirmed', 'In Progress', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                filter === tab ? 'bg-[#064E3B] text-white' : 'text-neutral-600 hover:text-[#064E3B]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-500">
          No events in this category yet. Approve a pending booking to schedule an event.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((ev) => (
            <div key={ev.id} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-neutral-500">
                    {ev.eventType} · {ev.packageName}
                  </p>
                  <h2 className="text-lg font-semibold text-[#1F2937] mt-0.5">{ev.eventName}</h2>
                </div>
                <span
                  className={`px-2.5 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                    ev.status
                  )}`}
                >
                  {ev.status}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-neutral-600">
                <p className="flex items-center gap-2 tabular-nums">
                  <Calendar className="w-4 h-4 text-[#064E3B]" />
                  {formatDhakaDate(ev.eventDate)} · {ev.eventTime}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#064E3B]" />
                  {ev.venue}
                </p>
                <p className="flex items-center gap-2 tabular-nums">
                  <Users className="w-4 h-4 text-[#064E3B]" />
                  {ev.guestCount} guests · Team: {ev.teamId} · {formatBDT(ev.totalAmount)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-neutral-100">
                {ev.status === 'Confirmed' && (
                  <button
                    type="button"
                    disabled={busyId === ev.id}
                    onClick={() => handleStatus(ev, 'In Progress')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-sky-700 text-white rounded-lg cursor-pointer"
                  >
                    Mark In Progress
                  </button>
                )}
                {(ev.status === 'Confirmed' || ev.status === 'In Progress') && (
                  <button
                    type="button"
                    disabled={busyId === ev.id}
                    onClick={() => handleStatus(ev, 'Completed')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#064E3B] text-white rounded-lg cursor-pointer"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
