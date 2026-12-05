import { useEffect, useState } from 'react';
import { getAllBookings, getAllGuests, updateGuest } from '../../services/firestoreService';
import type { Booking, Guest, RsvpStatus } from '../../types';
import { formatDhakaDate, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const RSVP_STATUSES: RsvpStatus[] = ['Invited', 'Accepted', 'Declined', 'Pending'];

export function AdminGuestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedBooking, setSelectedBooking] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [b, g] = await Promise.all([getAllBookings(), getAllGuests()]);
      setBookings(b);
      setGuests(g);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRsvp = async (guest: Guest, rsvpStatus: RsvpStatus) => {
    await updateGuest(guest.id, {
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      attendees: guest.attendees,
      rsvpStatus,
    });
    await load();
  };

  if (loading) return <LoadingSpinner label="Loading guest & RSVP records..." />;

  const visible =
    selectedBooking === 'All'
      ? guests
      : guests.filter((g) => g.bookingId === selectedBooking);

  const totalInvited = visible.reduce((s, g) => s + g.attendees, 0);
  const confirmed = visible
    .filter((g) => g.rsvpStatus === 'Accepted')
    .reduce((s, g) => s + g.attendees, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Guests & RSVP Monitor</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Review client guest lists and update RSVP headcount confirmations across events.
          </p>
        </div>

        <select
          value={selectedBooking}
          onChange={(e) => setSelectedBooking(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
        >
          <option value="All">All Events ({guests.length} entries)</option>
          {bookings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.eventName} ({formatDhakaDate(b.eventDate)})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Guest Entries</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{visible.length}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Total Invited Seats</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{totalInvited}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Confirmed Attendees</p>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">{confirmed}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-xs text-neutral-500">Pending / Invited</p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {visible
              .filter((g) => g.rsvpStatus === 'Pending' || g.rsvpStatus === 'Invited')
              .reduce((s, g) => s + g.attendees, 0)}
          </p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        {visible.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">No guest records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Guest</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium text-center">Seats</th>
                  <th className="px-4 py-3 font-medium">RSVP Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((g) => {
                  const booking = bookings.find((b) => b.id === g.bookingId);
                  return (
                    <tr key={g.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1F2937]">{g.name}</p>
                        <p className="text-xs text-neutral-500">
                          {[g.phone, g.email].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">
                        {booking ? booking.eventName : g.bookingId.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold tabular-nums">
                        {g.attendees}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={g.rsvpStatus}
                          onChange={(e) => handleRsvp(g, e.target.value as RsvpStatus)}
                          className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${getStatusStyle(
                            g.rsvpStatus
                          )}`}
                        >
                          {RSVP_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
