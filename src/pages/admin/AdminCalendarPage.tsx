import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { getAllBookings, getAllReservations } from '../../services/firestoreService';
import type { Booking, Reservation } from '../../types';
import { formatDhakaDate, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminCalendarPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Confirmed' | 'In Progress' | 'Completed'>('All');
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState<Booking | null>(null);

  useEffect(() => {
    Promise.all([getAllBookings(), getAllReservations()])
      .then(([b, r]) => {
        setBookings(b.filter((x) => ['Confirmed', 'In Progress', 'Completed'].includes(x.status)));
        setReservations(r);
      })
      .finally(() => setLoading(false));
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const filteredEvents = useMemo(
    () => (statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter)),
    [bookings, statusFilter]
  );

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [year, month]);

  if (loading) return <LoadingSpinner label="Loading event schedule calendar..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Event Calendar</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Monthly view of confirmed and ongoing events with active double-booking date locks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | 'Confirmed' | 'In Progress' | 'Completed')
            }
            className="px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg"
          >
            <option value="All">All Scheduled</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <div className="inline-flex items-center bg-white border border-neutral-200 rounded-lg">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="p-2 hover:bg-neutral-100 rounded-l-lg cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-semibold text-[#1F2937] min-w-[130px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="p-2 hover:bg-neutral-100 rounded-r-lg cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Grid */}
        <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 bg-[#064E3B] text-white text-xs font-medium text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-neutral-200">
            {calendarCells.map((cell, idx) => {
              const dayEvents = cell.iso
                ? filteredEvents.filter((b) => b.eventDate === cell.iso)
                : [];
              return (
                <div
                  key={idx}
                  className={`min-h-[96px] p-2 ${cell.day ? 'bg-white' : 'bg-neutral-50'}`}
                >
                  {cell.day && (
                    <>
                      <p className="text-xs font-semibold text-neutral-600 tabular-nums mb-1">
                        {cell.day}
                      </p>
                      <div className="space-y-1">
                        {dayEvents.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setSelectedEvent(ev)}
                            className="w-full text-left px-1.5 py-1 rounded bg-[#ECFDF5] border border-[#064E3B]/20 text-[11px] font-medium text-[#064E3B] hover:bg-[#064E3B] hover:text-white transition-colors truncate cursor-pointer"
                          >
                            {ev.eventName}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Details & Active Reservations */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-[#1F2937] mb-3">Selected Event</h2>
            {selectedEvent ? (
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-[#064E3B] text-base">{selectedEvent.eventName}</p>
                <p className="text-xs text-neutral-500">
                  {formatDhakaDate(selectedEvent.eventDate)} · {selectedEvent.eventTime}
                </p>
                <p className="text-neutral-700">{selectedEvent.venue}</p>
                <p className="text-xs text-neutral-600">
                  Client: {selectedEvent.clientName} ({selectedEvent.clientPhone})
                </p>
                <p className="text-xs text-neutral-600">Team: {selectedEvent.teamId}</p>
                <span
                  className={`inline-block px-2 py-0.5 text-xs font-medium rounded-md ${getStatusStyle(
                    selectedEvent.status
                  )}`}
                >
                  {selectedEvent.status}
                </span>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                Click any scheduled event on the calendar to inspect its venue, team, and client
                details.
              </p>
            )}
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-4 h-4 text-[#064E3B]" />
              <h2 className="text-sm font-semibold text-[#1F2937]">
                Active Date Locks ({reservations.length})
              </h2>
            </div>
            {reservations.length === 0 ? (
              <p className="text-xs text-neutral-500">No active venue or team locks.</p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto text-xs">
                {reservations.map((r) => (
                  <li
                    key={r.id}
                    className="p-2.5 rounded-lg bg-[#FFFFF0] border border-neutral-200"
                  >
                    <p className="font-semibold text-[#1F2937] tabular-nums">
                      {formatDhakaDate(r.eventDate)} · {r.resourceType.toUpperCase()}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-600 truncate">
                      {r.resourceId}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
