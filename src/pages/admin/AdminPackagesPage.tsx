import React, { useEffect, useState } from 'react';
import { Database, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createPackage,
  deletePackage,
  ensureDefaultPackagesSeededOnce,
  getAllPackages,
  seedDefaultPackages,
  updatePackage,
} from '../../services/firestoreService';
import type { EventCategory, EventPackage } from '../../types';
import { EVENT_IMAGES, SAMPLE_PACKAGES } from '../../data/sampleData';
import { EVENT_CATEGORIES, formatBDT } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const PRESET_IMAGES = [
  { label: 'Wedding Stage', url: EVENT_IMAGES.weddingStage },
  { label: 'Grand Royal Hall', url: EVENT_IMAGES.heroWedding },
  { label: 'Corporate Gala', url: EVENT_IMAGES.corporateGala },
  { label: 'Birthday Banquet', url: EVENT_IMAGES.birthdayCelebration },
  { label: 'Engagement Pavilion', url: EVENT_IMAGES.engagementCeremony },
  { label: 'Cultural / Anniversary', url: EVENT_IMAGES.culturalAnniversary },
];

export function AdminPackagesPage() {
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EventPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventPackage | null>(null);
  const [busy, setBusy] = useState(false);
  const [seedingDefaults, setSeedingDefaults] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: 'Wedding' as EventCategory,
    price: 55000,
    maxGuests: 250,
    description: '',
    servicesText: 'Premium decoration\nStage and lighting\nPhotography\nEvent coordination',
    imageUrl: EVENT_IMAGES.weddingStage as string,
    featured: false,
    active: true,
  });

  const load = async (autoSeedCheck = false) => {
    setLoading(true);
    try {
      if (autoSeedCheck) {
        await ensureDefaultPackagesSeededOnce();
      }
      setPackages(await getAllPackages());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(true);
  }, []);

  const missingDefaultsCount = SAMPLE_PACKAGES.filter(
    (sp) => !packages.some((p) => p.id === sp.id)
  ).length;

  const handleLoadDefaults = async () => {
    setSeedingDefaults(true);
    setError('');
    setNotice('');
    try {
      const res = await seedDefaultPackages(true);
      setNotice(res.message);
      await load(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add default packages.');
    } finally {
      setSeedingDefaults(false);
    }
  };

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: '',
      category: 'Wedding',
      price: 55000,
      maxGuests: 250,
      description: '',
      servicesText: 'Premium decoration\nStage and lighting\nPhotography\nEvent coordination',
      imageUrl: EVENT_IMAGES.weddingStage,
      featured: false,
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const services = form.servicesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (services.length === 0) {
      setError('Include at least one service line.');
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        maxGuests: Number(form.maxGuests),
        description: form.description,
        services,
        imageUrl: form.imageUrl,
        featured: form.featured,
        active: form.active,
      };
      if (editing) {
        await updatePackage(editing.id, payload);
      } else {
        await createPackage(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save package.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deletePackage(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading packages..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Package Management</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Create, edit, feature, or deactivate packages. Existing bookings retain their historical
            agreed price snapshot.
          </p>
        </div>
        {missingDefaultsCount > 0 && (
          <button
            type="button"
            disabled={seedingDefaults}
            onClick={handleLoadDefaults}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#c59f2e] text-[#064E3B] text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Database className="w-4 h-4" />
            {seedingDefaults
              ? 'Adding Packages...'
              : `Add ${missingDefaultsCount} Default Packages`}
          </button>
        )}
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-xs text-[#064E3B]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">
            {editing ? `Edit: ${editing.name}` : 'Create New Package'}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Package Name *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Platinum Wedding Package"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as EventCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Price (BDT ৳) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Max Guests *
              </label>
              <input
                type="number"
                required
                min={1}
                max={10000}
                value={form.maxGuests}
                onChange={(e) => setForm({ ...form, maxGuests: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                maxLength={1200}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Included Services (one per line) *
              </label>
              <textarea
                rows={4}
                required
                value={form.servicesText}
                onChange={(e) => setForm({ ...form, servicesText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Image URL</label>
              <input
                type="text"
                maxLength={500}
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {PRESET_IMAGES.map((img) => (
                  <button
                    key={img.label}
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: img.url })}
                    className="px-2 py-1 text-[11px] bg-neutral-100 hover:bg-[#ECFDF5] text-neutral-700 rounded cursor-pointer"
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <span>Active</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                {editing ? 'Update Package' : 'Create Package'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 text-sm bg-neutral-100 text-neutral-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Packages List */}
        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Firestore Packages ({packages.length})
            </h2>
          </div>
          {packages.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              No packages in Firestore yet. Create one on the left or initialize sample data in
              Settings.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {packages.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1F2937]">{p.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {p.category} · Up to {p.maxGuests} guests ·{' '}
                      <span className="font-semibold text-[#064E3B] tabular-nums">
                        {formatBDT(p.price)}
                      </span>{' '}
                      · {p.active ? 'Active' : 'Inactive'}
                      {p.featured ? ' · Featured' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p);
                        setForm({
                          name: p.name,
                          category: p.category,
                          price: p.price,
                          maxGuests: p.maxGuests,
                          description: p.description,
                          servicesText: p.services.join('\n'),
                          imageUrl: p.imageUrl,
                          featured: p.featured,
                          active: p.active,
                        });
                      }}
                      className="p-2 text-neutral-600 hover:text-[#064E3B] cursor-pointer"
                      aria-label="Edit package"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="p-2 text-neutral-600 hover:text-rose-700 cursor-pointer"
                      aria-label="Delete package"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Package?"
        message={`Delete "${deleteTarget?.name}"? Existing bookings will keep their saved package name and price.`}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
