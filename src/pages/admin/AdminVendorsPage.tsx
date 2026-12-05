import React, { useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import {
  createVendor,
  getAllVendors,
  updateVendor,
} from '../../services/firestoreService';
import type { Vendor, VendorCategory } from '../../types';
import { formatBDT, getStatusStyle, VENDOR_CATEGORIES } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    businessName: '',
    category: 'Catering' as VendorCategory,
    phone: '',
    email: '',
    address: '',
    serviceCost: 20000,
    status: 'Active' as 'Active' | 'Inactive',
  });

  const load = async () => {
    setLoading(true);
    try {
      setVendors(await getAllVendors());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: '',
      businessName: '',
      category: 'Catering',
      phone: '',
      email: '',
      address: '',
      serviceCost: 20000,
      status: 'Active',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = { ...form, serviceCost: Number(form.serviceCost) };
      if (editing) {
        await updateVendor(editing.id, payload);
      } else {
        await createVendor(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save vendor.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading vendors..." />;

  const visible =
    categoryFilter === 'All'
      ? vendors
      : vendors.filter((v) => v.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">Vendor Management</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Maintain Dhaka catering, photography, decoration, lighting, sound, venue, and
          transportation partners.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">
            {editing ? `Edit Vendor: ${editing.businessName}` : 'Add Vendor'}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Business Name *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as VendorCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  {VENDOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  minLength={5}
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Address</label>
              <input
                type="text"
                maxLength={240}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Standard Cost (BDT ৳) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.serviceCost}
                  onChange={(e) => setForm({ ...form, serviceCost: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'Active' | 'Inactive' })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                {editing ? 'Update Vendor' : 'Add Vendor'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 text-sm bg-neutral-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#1F2937]">Vendors ({visible.length})</h2>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-neutral-200 rounded-lg"
            >
              <option value="All">All Categories</option>
              {VENDOR_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {visible.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">No vendors found.</div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {visible.map((v) => (
                <div key={v.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1F2937]">{v.businessName}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {v.category} · {v.name} · {v.phone}
                    </p>
                    <p className="text-xs text-neutral-500">{v.address || v.email}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-[#064E3B] tabular-nums">
                        {formatBDT(v.serviceCost)}
                      </p>
                      <span
                        className={`inline-block mt-0.5 px-2 py-0.5 text-[11px] font-medium rounded-md ${getStatusStyle(
                          v.status
                        )}`}
                      >
                        {v.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(v);
                        setForm({
                          name: v.name,
                          businessName: v.businessName,
                          category: v.category,
                          phone: v.phone,
                          email: v.email,
                          address: v.address,
                          serviceCost: v.serviceCost,
                          status: v.status,
                        });
                      }}
                      className="p-2 text-neutral-600 hover:text-[#064E3B] cursor-pointer"
                      aria-label="Edit vendor"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
