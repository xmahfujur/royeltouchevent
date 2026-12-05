import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CalendarCheck, CheckCircle2, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  checkAvailability,
  createBooking,
  ensureDefaultPackagesSeededOnce,
  getActivePackages,
  seedDefaultPackages,
} from '../../services/firestoreService';
import { SAMPLE_PACKAGES } from '../../data/sampleData';
import type { EventCategory, EventPackage } from '../../types';
import {
  COORDINATION_TEAMS,
  EVENT_CATEGORIES,
  formatBDT,
  getTodayDhakaISO,
  POPULAR_VENUES,
} from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function BookEventPage() {
  const { user, profile, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedPkgId = searchParams.get('packageId') || '';

  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [usingFallbackPackages, setUsingFallbackPackages] = useState(false);
  const [loadingPackages, setLoadingPackages] = useState(true);

  const [form, setForm] = useState({
    clientName: profile?.name || user?.displayName || '',
    clientEmail: profile?.email || user?.email || '',
    clientPhone: profile?.phone || '',
    eventName: '',
    eventType: 'Wedding' as EventCategory,
    packageId: preselectedPkgId,
    eventDate: '',
    eventTime: '07:00 PM',
    venue: POPULAR_VENUES[0],
    teamId: COORDINATION_TEAMS[0].id,
    guestCount: 150,
    estimatedBudget: 60000,
    additionalRequirements: '',
  });

  const [availability, setAvailability] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  }>({ checked: false, available: false, message: '' });
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      clientName: prev.clientName || profile?.name || user?.displayName || '',
      clientEmail: prev.clientEmail || profile?.email || user?.email || '',
      clientPhone: prev.clientPhone || profile?.phone || '',
    }));
  }, [profile, user]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingPackages(true);
      try {
        let live = await getActivePackages();
        if (live.length === 0 && isAdmin && user?.emailVerified) {
          await ensureDefaultPackagesSeededOnce();
          live = await getActivePackages();
        }
        if (!active) return;

        const catalog =
          live.length > 0 ? live : (SAMPLE_PACKAGES as EventPackage[]);
        setPackages(catalog);
        setUsingFallbackPackages(live.length === 0);

        if (catalog.length > 0) {
          const match = catalog.find((p) => p.id === preselectedPkgId) || catalog[0];
          setForm((prev) => ({
            ...prev,
            packageId: match.id,
            eventType: match.category,
            estimatedBudget: match.price,
            guestCount: Math.min(prev.guestCount, match.maxGuests),
          }));
        }
      } catch {
        if (!active) return;
        const catalog = SAMPLE_PACKAGES as EventPackage[];
        setPackages(catalog);
        setUsingFallbackPackages(true);
        const match = catalog.find((p) => p.id === preselectedPkgId) || catalog[0];
        setForm((prev) => ({
          ...prev,
          packageId: match.id,
          eventType: match.category,
          estimatedBudget: match.price,
          guestCount: Math.min(prev.guestCount, match.maxGuests),
        }));
      } finally {
        if (active) setLoadingPackages(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [preselectedPkgId, isAdmin, user?.emailVerified]);

  const selectedPackage = packages.find((p) => p.id === form.packageId) || null;

  const handleCheckAvailability = async () => {
    setError('');
    if (!form.eventDate) {
      setError('Please choose an event date first.');
      return;
    }
    if (!form.venue.trim()) {
      setError('Please enter or select an event venue.');
      return;
    }
    setCheckingAvail(true);
    try {
      const result = await checkAvailability(form.venue, form.teamId, form.eventDate);
      setAvailability({
        checked: true,
        available: result.available,
        message: result.available
          ? 'This venue and coordination team are currently available on the selected date.'
          : result.reason || 'This date is already booked. Please select another available date.',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check availability.');
    } finally {
      setCheckingAvail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login', { state: { from: `/book?packageId=${form.packageId}` } });
      return;
    }

    if (!user.emailVerified) {
      setError(
        'Please verify your email address before submitting a booking (or sign in with Google for immediate verified access).'
      );
      return;
    }

    if (!selectedPackage) {
      setError(
        'No live Firestore package is selected yet. Ask an administrator to initialize sample packages in Admin Panel → Settings.'
      );
      return;
    }

    if (!form.eventDate) {
      setError('Please select an event date.');
      return;
    }

    if (form.guestCount < 1 || form.guestCount > selectedPackage.maxGuests) {
      setError(
        `Guest count must be between 1 and ${selectedPackage.maxGuests} for ${selectedPackage.name}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      let bookingPackage = selectedPackage;
      if (usingFallbackPackages) {
        if (isAdmin) {
          await seedDefaultPackages(true);
          const refreshed = await getActivePackages();
          if (refreshed.length > 0) {
            setPackages(refreshed);
            setUsingFallbackPackages(false);
            bookingPackage =
              refreshed.find((p) => p.id === selectedPackage.id) || refreshed[0];
          }
        } else {
          setError(
            'Packages have not been published to the live database yet. Please sign in with the administrator account once to publish the package catalog.'
          );
          setSubmitting(false);
          return;
        }
      }

      // Live check before submission
      const avail = await checkAvailability(form.venue, form.teamId, form.eventDate);
      if (!avail.available) {
        setAvailability({
          checked: true,
          available: false,
          message:
            avail.reason || 'This date is already booked. Please select another available date.',
        });
        setError('This date is already booked. Please select another available date.');
        setSubmitting(false);
        return;
      }

      const bookingId = await createBooking({
        userId: user.uid,
        clientName: form.clientName,
        clientEmail: form.clientEmail,
        clientPhone: form.clientPhone,
        packageDoc: bookingPackage,
        eventName: form.eventName,
        eventType: form.eventType,
        eventDate: form.eventDate,
        eventTime: form.eventTime,
        venue: form.venue,
        teamId: form.teamId,
        guestCount: Number(form.guestCount),
        estimatedBudget: Number(form.estimatedBudget),
        additionalRequirements: form.additionalRequirements,
      });

      navigate(`/dashboard/bookings?created=${bookingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPackages) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFFFF0]">
        <LoadingSpinner label="Preparing booking form..." />
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFF0] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-2">
            Book Your Event
          </h1>
          <p className="text-neutral-600">
            Select a package, check date availability, and submit your booking request for
            administrator review.
          </p>
        </div>

        {!user && (
          <div className="mb-6 p-4 rounded-xl bg-[#ECFDF5] border border-[#064E3B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#064E3B]">Sign in required to submit</p>
              <p className="text-xs text-neutral-700 mt-0.5">
                Please log in or register as a client so your booking, guest list, and invoices are
                saved to your dashboard.
              </p>
            </div>
            <Link
              to="/login"
              state={{ from: '/book' }}
              className="px-4 py-2 bg-[#064E3B] text-white text-xs font-semibold rounded-lg whitespace-nowrap text-center"
            >
              Sign In / Register
            </Link>
          </div>
        )}

        {packages.length === 0 && (
          <div className="mb-6 p-5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
            <strong>No active Firestore packages found yet.</strong> An administrator needs to open{' '}
            <Link to="/admin/settings" className="underline font-semibold">
              Admin Panel → Settings
            </Link>{' '}
            and click <em>Initialize Sample Data</em> (or create packages in Admin Panel → Packages)
            so bookings can validate prices against live Firestore records.
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-[#1F2937] mb-4 pb-2 border-b border-neutral-100">
                1. Client Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={form.clientEmail}
                    onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={5}
                    maxLength={30}
                    value={form.clientPhone}
                    onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-base font-semibold text-[#1F2937] mb-4 pb-2 border-b border-neutral-100">
                2. Event & Package Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Selected Package *
                  </label>
                  <select
                    required
                    value={form.packageId}
                    onChange={(e) => {
                      const next = packages.find((p) => p.id === e.target.value);
                      setForm({
                        ...form,
                        packageId: e.target.value,
                        eventType: next ? next.category : form.eventType,
                        estimatedBudget: next ? next.price : form.estimatedBudget,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  >
                    {packages.length === 0 && <option value="">No live packages available</option>}
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatBDT(p.price)} ({p.category}, up to {p.maxGuests} guests)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.eventName}
                    onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                    placeholder="e.g. Rahman & Ayesha Walima"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Event Type *
                  </label>
                  <select
                    value={form.eventType}
                    onChange={(e) =>
                      setForm({ ...form, eventType: e.target.value as EventCategory })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Number of Guests *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={selectedPackage?.maxGuests || 10000}
                    value={form.guestCount}
                    onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B] tabular-nums"
                  />
                  {selectedPackage && (
                    <p className="text-xs text-neutral-500 mt-1">
                      Package limit: up to {selectedPackage.maxGuests} guests
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Estimated Budget (BDT ৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.estimatedBudget}
                    onChange={(e) => setForm({ ...form, estimatedBudget: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-base font-semibold text-[#1F2937] mb-4 pb-2 border-b border-neutral-100">
                3. Schedule, Venue & Availability Check
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Event Date (Asia/Dhaka) *
                  </label>
                  <input
                    type="date"
                    required
                    min={getTodayDhakaISO()}
                    value={form.eventDate}
                    onChange={(e) => {
                      setForm({ ...form, eventDate: e.target.value });
                      setAvailability({ checked: false, available: false, message: '' });
                    }}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Event Time *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={form.eventTime}
                    onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
                    placeholder="e.g. 07:00 PM"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Venue *
                  </label>
                  <input
                    type="text"
                    list="dhaka-venues"
                    required
                    maxLength={180}
                    value={form.venue}
                    onChange={(e) => {
                      setForm({ ...form, venue: e.target.value });
                      setAvailability({ checked: false, available: false, message: '' });
                    }}
                    placeholder="Enter venue name and location"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                  <datalist id="dhaka-venues">
                    {POPULAR_VENUES.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Preferred Coordination Team *
                  </label>
                  <select
                    value={form.teamId}
                    onChange={(e) => {
                      setForm({ ...form, teamId: e.target.value });
                      setAvailability({ checked: false, available: false, message: '' });
                    }}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  >
                    {COORDINATION_TEAMS.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    disabled={checkingAvail || !user}
                    onClick={handleCheckAvailability}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#064E3B] bg-[#ECFDF5] border border-[#064E3B]/20 hover:bg-[#064E3B]/10 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Search className="w-3.5 h-3.5" />
                    {checkingAvail ? 'Checking Date...' : 'Check Date Availability'}
                  </button>

                  {availability.checked && (
                    <div
                      className={`mt-3 p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
                        availability.available
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {availability.available ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{availability.message}</span>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Additional Requirements
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={form.additionalRequirements}
                    onChange={(e) =>
                      setForm({ ...form, additionalRequirements: e.target.value })
                    }
                    placeholder="Stage theme preferences, floral colors, dietary notes, or special requests..."
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-[#064E3B] mb-4">
                Booking Summary
              </h2>
              {selectedPackage ? (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-600">Package</span>
                    <span className="font-semibold text-[#1F2937] text-right">
                      {selectedPackage.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-600">Category</span>
                    <span className="text-[#1F2937]">{selectedPackage.category}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-600">Max Guests</span>
                    <span className="tabular-nums text-[#1F2937]">
                      {selectedPackage.maxGuests}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-neutral-600">Date</span>
                    <span className="tabular-nums text-[#1F2937]">
                      {form.eventDate || 'Not selected'}
                    </span>
                  </div>
                  <div className="border-t border-neutral-100 pt-3 mt-3 flex justify-between items-baseline">
                    <span className="font-semibold text-[#1F2937]">Agreed Total</span>
                    <span className="text-2xl font-bold text-[#064E3B] tabular-nums">
                      {formatBDT(selectedPackage.price)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-neutral-500">Select a package to view pricing.</p>
              )}

              <p className="text-xs text-neutral-500 mt-5 leading-relaxed">
                Bookings start in <strong>Pending</strong> status and do not permanently block dates
                until approved by an administrator. Demo payment becomes available after
                confirmation.
              </p>

              <button
                type="submit"
                disabled={submitting || packages.length === 0}
                className="w-full mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <CalendarCheck className="w-4 h-4" />
                {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
