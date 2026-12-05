import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllContactMessages,
  getSiteSettings,
  saveSiteSettings,
  seedSampleDataOnce,
  updateContactMessageStatus,
} from '../../services/firestoreService';
import type { ContactMessage, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/sampleData';
import { formatTimestampDhaka, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminSettingsPage() {
  const { profile, user } = useAuth();
  const [settings, setSettings] = useState<Omit<SiteSettings, 'updatedAt'>>(DEFAULT_SITE_SETTINGS);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [s, m] = await Promise.all([
        getSiteSettings(),
        getAllContactMessages().catch(() => []),
      ]);
      setSettings({
        companyName: s.companyName,
        tagline: s.tagline,
        phone: s.phone,
        email: s.email,
        address: s.address,
        heroHeadline: s.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline,
        heroDescription: s.heroDescription || DEFAULT_SITE_SETTINGS.heroDescription,
        sampleSeeded: Boolean(s.sampleSeeded),
      });
      setMessages(m);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await saveSiteSettings(settings);
      setNotice('Website settings saved to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    setNotice('');
    try {
      const result = await seedSampleDataOnce(
        profile || {
          uid: user.uid,
          name: user.displayName || 'Admin',
          email: user.email || 'admin@royaltouchevent.com.bd',
          phone: '',
          address: '',
          role: 'admin',
          status: 'active',
        }
      );
      setNotice(result.message);
      await load();
    } finally {
      setSeeding(false);
    }
  };

  const handleMessageStatus = async (id: string, status: 'New' | 'Read' | 'Resolved') => {
    await updateContactMessageStatus(id, status);
    await load();
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">
          Website Settings & Sample Data
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Manage public homepage copy, contact details, one-time demonstration data initialization,
          and visitor inquiries.
        </p>
      </div>

      {notice && (
        <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#064E3B]/20 flex items-center gap-2 text-sm text-[#064E3B]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Sample Data Initializer */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#1F2937]">
            University Demo Sample Data Initializer
          </h2>
          <p className="text-xs text-neutral-600 mt-1 max-w-2xl">
            Seeds 6 editable event packages (Silver ৳25,000, Gold ৳55,000, Royal ৳95,000, etc.), 5
            sample Dhaka vendors, 1 clearly labeled sample confirmed booking with reservation locks,
            and 1 verified sample payment. Guarded to run once without duplication.
          </p>
        </div>
        <button
          type="button"
          disabled={seeding || settings.sampleSeeded}
          onClick={handleSeed}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#c59f2e] text-[#064E3B] text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-50"
        >
          <Database className="w-4 h-4" />
          {settings.sampleSeeded
            ? 'Sample Data Initialized'
            : seeding
              ? 'Initializing...'
              : 'Initialize Sample Data'}
        </button>
      </div>

      {/* Site Content Settings */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
      >
        <h2 className="text-base font-semibold text-[#1F2937] pb-2 border-b border-neutral-100">
          Public Website Content
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Company Name</label>
            <input
              type="text"
              required
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Tagline</label>
            <input
              type="text"
              required
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-neutral-700 mb-1">Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Homepage Hero Headline (EN)
            </label>
            <input
              type="text"
              value={settings.heroHeadline || ''}
              onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Homepage Hero Description (EN)
            </label>
            <textarea
              rows={2}
              value={settings.heroDescription || ''}
              onChange={(e) => setSettings({ ...settings, heroDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Public Contact Messages */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h2 className="text-base font-semibold text-[#1F2937]">
            Contact Inquiries ({messages.length})
          </h2>
        </div>
        {messages.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No contact inquiries received yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {messages.map((m) => (
              <div key={m.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#1F2937]">{m.subject}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''} ·{' '}
                    {formatTimestampDhaka(m.createdAt)}
                  </p>
                  <p className="text-sm text-neutral-700 mt-2">{m.message}</p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) =>
                    handleMessageStatus(m.id, e.target.value as 'New' | 'Read' | 'Resolved')
                  }
                  className={`h-fit px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${getStatusStyle(
                    m.status
                  )}`}
                >
                  <option value="New">New</option>
                  <option value="Read">Read</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
