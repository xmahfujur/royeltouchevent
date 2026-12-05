import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createGuest,
  deleteGuest,
  getUserBookings,
  getUserGuests,
  updateGuest,
} from '../../services/firestoreService';
import type { Booking, Guest, RsvpStatus } from '../../types';
import { formatDhakaDate, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const RSVP_STATUSES: RsvpStatus[] = ['Invited', 'Accepted', 'Declined', 'Pending'];

export function ClientGuestsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialBookingId = searchParams.get('bookingId') || '';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState(initialBookingId);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    attendees: 1,
    rsvpStatus: 'Invited' as RsvpStatus,
  });
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bList, gList] = await Promise.all([
        getUserBookings(user.uid),
        getUserGuests(user.uid),
      ]);
      setBookings(bList);
      setGuests(gList);
      if (!selectedBookingId && bList.length > 0) {
        setSelectedBookingId(bList[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const activeBooking = bookings.find((b) => b.id === selectedBookingId) || null;
  const bookingGuests = useMemo(
    () => guests.filter((g) => g.bookingId === selectedBookingId),
    [guests, selectedBookingId]
  );

  const stats = useMemo(() => {
    const totalInvited = bookingGuests.reduce((sum, g) => sum + g.attendees, 0);
    const confirmed = bookingGuests
      .filter((g) => g.rsvpStatus === 'Accepted')
      .reduce((sum, g) => sum + g.attendees, 0);
    const pending = bookingGuests
      .filter((g) => g.rsvpStatus === 'Pending' || g.rsvpStatus === 'Invited')
      .reduce((sum, g) => sum + g.attendees, 0);
    const declined = bookingGuests
      .filter((g) => g.rsvpStatus === 'Declined')
      .reduce((sum, g) => sum + g.attendees, 0);
    return { totalInvited, confirmed, pending, declined };
  }, [bookingGuests]);

  const invitationText = activeBooking
    ? `You are warmly invited to ${activeBooking.eventName}!\nDate: ${formatDhakaDate(
        activeBooking.eventDate
      )} at ${activeBooking.eventTime}\nVenue: ${
        activeBooking.venue
      }\nHosted via Royal Touch Event. Please reply with your RSVP and number of attendees.`
    : '';

  const handleCopyInvite = async () => {
    if (!invitationText) return;
    try {
      await navigator.clipboard.writeText(invitationText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user || !selectedBookingId) {
      setError('Select an event booking first.');
      return;
    }
    setBusy(true);
    try {
      if (editingGuest) {
        await updateGuest(editingGuest.id, {
          name: form.name,
          phone: form.phone,
          email: form.email,
          attendees: Number(form.attendees),
          rsvpStatus: form.rsvpStatus,
        });
        setEditingGuest(null);
      } else {
        await createGuest({
          bookingId: selectedBookingId,
          userId: user.uid,
          name: form.name,
          phone: form.phone,
          email: form.email,
          attendees: Number(form.attendees),
          rsvpStatus: form.rsvpStatus,
        });
      }
      setForm({ name: '', phone: '', email: '', attendees: 1, rsvpStatus: 'Invited' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save guest.');
    } finally {
      setBusy(false);
    }
  };

  const handleQuickRsvp = async (guest: Guest, nextStatus: RsvpStatus) => {
    await updateGuest(guest.id, {
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      attendees: guest.attendees,
      rsvpStatus: nextStatus,
    });
    await loadData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteGuest(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading guest list..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Guest List & RSVP</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Add guests for your booked events, track attendee counts, and update RSVP responses.
          </p>
        </div>

        {bookings.length > 0 && (
          <select
            value={selectedBookingId}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.eventName} ({formatDhakaDate(b.eventDate)})
              </option>
            ))}
          </select>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-600">
          Book an event first to start building your guest list.
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-4">
              <p className="text-xs text-neutral-500">Total Invited Guests</p>
              <p className="text-2xl font-bold text-[#1F2937] tabular-nums mt-1">
                {stats.totalInvited}
              </p>
            </div>
            <div className="bg-white border border-neutral-200 rounded-xl p-4">
              <p className="text-xs text-neutral-500">Confirmed Attendees</p>
              <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                {stats.confirmed}
              </p>
            </div>
            <div className="bg-white border border-neutral-200 rounded-xl p-4">
              <p className="text-xs text-neutral-500">Pending Responses</p>
              <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{stats.pending}</p>
            </div>
            <div className="bg-white border border-neutral-200 rounded-xl p-4">
              <p className="text-xs text-neutral-500">Declined</p>
              <p className="text-2xl font-bold text-rose-700 tabular-nums mt-1">{stats.declined}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Add / Edit Guest Form */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-neutral-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-[#1F2937] mb-4">
                  {editingGuest ? 'Edit Guest' : 'Add Guest'}
                </h2>

                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                      placeholder="e.g. Mr. & Mrs. Karim"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        maxLength={30}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                        placeholder="017XX-XXXXXX"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        maxLength={160}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                        placeholder="guest@example.com"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Attendees *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={50}
                        value={form.attendees}
                        onChange={(e) => setForm({ ...form, attendees: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        RSVP Status
                      </label>
                      <select
                        value={form.rsvpStatus}
                        onChange={(e) =>
                          setForm({ ...form, rsvpStatus: e.target.value as RsvpStatus })
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                      >
                        {RSVP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" />
                      {editingGuest ? 'Update Guest' : 'Add Guest'}
                    </button>
                    {editingGuest && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGuest(null);
                          setForm({
                            name: '',
                            phone: '',
                            email: '',
                            attendees: 1,
                            rsvpStatus: 'Invited',
                          });
                        }}
                        className="px-4 py-2.5 text-sm text-neutral-600 bg-neutral-100 rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Copyable Invitation Message */}
              {activeBooking && (
                <div className="bg-[#ECFDF5] border border-[#064E3B]/15 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-[#064E3B]">
                      Shareable Invitation Message
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-[#064E3B] text-white rounded-md cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy Text'}
                    </button>
                  </div>
                  <pre className="text-xs text-neutral-700 whitespace-pre-wrap font-sans bg-white p-3.5 rounded-lg border border-[#064E3B]/10">
                    {invitationText}
                  </pre>
                </div>
              )}
            </div>

            {/* Guest Table */}
            <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#1F2937]">
                  Guests ({bookingGuests.length})
                </h2>
              </div>

              {bookingGuests.length === 0 ? (
                <div className="p-10 text-center text-sm text-neutral-500">
                  No guests added for this event yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-3 font-medium">Guest</th>
                        <th className="px-4 py-3 font-medium text-center">Seats</th>
                        <th className="px-4 py-3 font-medium">RSVP</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {bookingGuests.map((g) => (
                        <tr key={g.id} className="hover:bg-neutral-50">
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#1F2937]">{g.name}</p>
                            <p className="text-xs text-neutral-500">
                              {[g.phone, g.email].filter(Boolean).join(' · ') || 'No contact info'}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-center font-semibold tabular-nums">
                            {g.attendees}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={g.rsvpStatus}
                              onChange={(e) =>
                                handleQuickRsvp(g, e.target.value as RsvpStatus)
                              }
                              className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${getStatusStyle(
                                g.rsvpStatus
                              )}`}
                            >
                              {RSVP_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGuest(g);
                                setForm({
                                  name: g.name,
                                  phone: g.phone,
                                  email: g.email,
                                  attendees: g.attendees,
                                  rsvpStatus: g.rsvpStatus,
                                });
                              }}
                              className="p-1.5 text-neutral-600 hover:text-[#064E3B] rounded cursor-pointer"
                              aria-label="Edit guest"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(g)}
                              className="p-1.5 text-neutral-600 hover:text-rose-700 rounded cursor-pointer"
                              aria-label="Delete guest"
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
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Guest?"
        message={`Remove "${deleteTarget?.name}" from this event guest list?`}
        confirmLabel="Remove"
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
