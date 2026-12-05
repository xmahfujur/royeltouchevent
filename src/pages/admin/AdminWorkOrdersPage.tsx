import React, { useEffect, useState } from 'react';
import { Crown, Plus, Printer, Trash2, X } from 'lucide-react';
import {
  createWorkOrder,
  deleteWorkOrder,
  getAllBookings,
  getAllVendors,
  getAllWorkOrders,
  updateWorkOrderStatus,
} from '../../services/firestoreService';
import type { Booking, Vendor, WorkOrder, WorkOrderStatus } from '../../types';
import { formatBDT, formatDhakaDate, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const WORK_STATUSES: WorkOrderStatus[] = ['Assigned', 'In Progress', 'Completed', 'Cancelled'];

export function AdminWorkOrdersPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [printOrder, setPrintOrder] = useState<WorkOrder | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkOrder | null>(null);

  const [form, setForm] = useState({
    bookingId: '',
    vendorId: '',
    description: '',
    agreedCost: 15000,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [b, v, w] = await Promise.all([
        getAllBookings(),
        getAllVendors(),
        getAllWorkOrders(),
      ]);
      const activeBookings = b.filter((x) => !['Cancelled', 'Rejected'].includes(x.status));
      const activeVendors = v.filter((x) => x.status === 'Active');
      setBookings(activeBookings);
      setVendors(activeVendors);
      setOrders(w);
      if (activeBookings.length > 0 && !form.bookingId) {
        setForm((prev) => ({ ...prev, bookingId: activeBookings[0].id }));
      }
      if (activeVendors.length > 0 && !form.vendorId) {
        setForm((prev) => ({
          ...prev,
          vendorId: activeVendors[0].id,
          agreedCost: activeVendors[0].serviceCost,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const booking = bookings.find((b) => b.id === form.bookingId);
    const vendor = vendors.find((v) => v.id === form.vendorId);
    if (!booking || !vendor) {
      setError('Select both an event booking and an active vendor.');
      return;
    }

    setBusy(true);
    try {
      await createWorkOrder({
        bookingId: booking.id,
        eventName: booking.eventName,
        vendorId: vendor.id,
        vendorName: `${vendor.businessName} (${vendor.category})`,
        description: form.description,
        agreedCost: Number(form.agreedCost),
        eventDate: booking.eventDate,
      });
      setForm((prev) => ({ ...prev, description: '' }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create work order.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: WorkOrderStatus) => {
    await updateWorkOrderStatus(id, status);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteWorkOrder(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading vendor work orders..." />;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">Vendor Work Orders</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Assign vendors to events, track work execution, and print work orders to share manually.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Create Work Order</h2>
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Event *</label>
              <select
                required
                value={form.bookingId}
                onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              >
                {bookings.length === 0 && <option value="">No active bookings</option>}
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.eventName} ({formatDhakaDate(b.eventDate)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Vendor *</label>
              <select
                required
                value={form.vendorId}
                onChange={(e) => {
                  const v = vendors.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    vendorId: e.target.value,
                    agreedCost: v ? v.serviceCost : form.agreedCost,
                  });
                }}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              >
                {vendors.length === 0 && <option value="">No active vendors</option>}
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.businessName} — {v.category} ({formatBDT(v.serviceCost)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Agreed Cost (BDT ৳) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.agreedCost}
                onChange={(e) => setForm({ ...form, agreedCost: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Work Scope & Delivery Instructions *
              </label>
              <textarea
                rows={4}
                required
                minLength={3}
                maxLength={800}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Setup deadline, equipment list, stage lighting cues, catering count..."
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={busy || bookings.length === 0 || vendors.length === 0}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Issue Work Order
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Work Orders ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              No vendor work orders created yet.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {orders.map((wo) => (
                <div key={wo.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#1F2937]">{wo.vendorName}</p>
                      <p className="text-xs text-neutral-500">
                        {wo.eventName} · {formatDhakaDate(wo.eventDate)} ·{' '}
                        <strong className="text-[#064E3B] tabular-nums">
                          {formatBDT(wo.agreedCost)}
                        </strong>
                      </p>
                    </div>
                    <select
                      value={wo.status}
                      onChange={(e) => handleStatusChange(wo.id, e.target.value as WorkOrderStatus)}
                      className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${getStatusStyle(
                        wo.status
                      )}`}
                    >
                      {WORK_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed">{wo.description}</p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPrintOrder(wo)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#064E3B] bg-[#ECFDF5] rounded cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(wo)}
                      className="p-1 text-neutral-500 hover:text-rose-700 cursor-pointer"
                      aria-label="Delete work order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Printable Work Order Sheet */}
      {printOrder && (
        <div className="bg-white border-2 border-[#064E3B] rounded-xl p-8 print-container">
          <div className="flex items-start justify-between pb-4 mb-6 border-b border-neutral-200">
            <div>
              <div className="inline-flex items-center gap-2 text-[#064E3B]">
                <Crown className="w-5 h-5 text-[#D4AF37]" />
                <span className="font-display text-xl font-bold">Royal Touch Event</span>
              </div>
              <p className="text-xs text-neutral-500 mt-1">OFFICIAL VENDOR WORK ORDER</p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#064E3B] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Work Order
              </button>
              <button
                type="button"
                onClick={() => setPrintOrder(null)}
                className="p-2 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <p className="text-xs text-neutral-500">Work Order ID</p>
              <p className="font-mono font-semibold">WO-{printOrder.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Event Date</p>
              <p className="font-semibold tabular-nums">{formatDhakaDate(printOrder.eventDate)}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Event Name</p>
              <p className="font-semibold">{printOrder.eventName}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Assigned Vendor</p>
              <p className="font-semibold">{printOrder.vendorName}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Agreed Vendor Fee</p>
              <p className="text-lg font-bold text-[#064E3B] tabular-nums">
                {formatBDT(printOrder.agreedCost)}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Status</p>
              <p className="font-semibold">{printOrder.status}</p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 text-sm mb-8">
            <p className="text-xs font-semibold text-neutral-500 mb-1">Work Description & Scope</p>
            <p className="text-neutral-800 whitespace-pre-wrap">{printOrder.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 pt-10 text-xs text-neutral-500">
            <div className="border-t border-neutral-300 pt-2">Royal Touch Event Coordinator</div>
            <div className="border-t border-neutral-300 pt-2">Vendor Authorized Signature</div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Work Order?"
        message={`Delete work order for "${deleteTarget?.vendorName}"?`}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
