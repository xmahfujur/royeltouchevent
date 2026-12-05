import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile } from '../../services/firestoreService';

export function ClientProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        phone: profile.phone || '',
        address: profile.address || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSaved(false);
    setBusy(true);
    try {
      await updateUserProfile(user.uid, form);
      await refreshProfile();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">My Profile</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Update your contact information. Account role and email identity are read-only for
          security.
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
        {saved && (
          <div className="mb-5 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-sm text-[#064E3B] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Profile updated successfully.
          </div>
        )}
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || user?.email || ''}
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Account Role (Read-only)
              </label>
              <input
                type="text"
                disabled
                value={profile?.role === 'admin' ? 'Administrator' : 'Client'}
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Phone Number</label>
            <input
              type="tel"
              maxLength={30}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+880 17XX-XXXXXX"
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Address</label>
            <textarea
              rows={3}
              maxLength={240}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House, Road, Sector, Dhaka"
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {busy ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
