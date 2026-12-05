import React, { useEffect, useState } from 'react';
import { Bell, Mail, MessageSquare, Send } from 'lucide-react';
import {
  createNotification,
  getAllNotifications,
  getAllUsers,
} from '../../services/firestoreService';
import type {
  NotificationChannel,
  NotificationRecord,
  NotificationType,
  UserProfile,
} from '../../types';
import { formatTimestampDhaka } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminNotificationsPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sentNotice, setSentNotice] = useState('');

  const [form, setForm] = useState({
    userId: '',
    title: '',
    message: '',
    type: 'reminder' as NotificationType,
    channel: 'in-app' as NotificationChannel,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [u, n] = await Promise.all([getAllUsers(), getAllNotifications()]);
      setUsers(u);
      setNotifications(n);
      if (u.length > 0 && !form.userId) {
        setForm((prev) => ({ ...prev, userId: u[0].uid }));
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
    if (!form.userId) return;
    setBusy(true);
    setSentNotice('');
    try {
      await createNotification(form);
      setSentNotice(
        form.channel === 'in-app'
          ? 'In-app notification created.'
          : 'Simulated email/SMS preview record created (not dispatched externally).'
      );
      setForm((prev) => ({ ...prev, title: '', message: '' }));
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading notifications..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">
          Notifications & Simulated Alerts
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Send live Firebase in-app reminders and create clearly labeled simulated Email/SMS preview
          records for demonstration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Send Client Notification</h2>
          {sentNotice && (
            <div className="mb-4 p-3 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-xs text-[#064E3B]">
              {sentNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Recipient User *
              </label>
              <select
                required
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              >
                {users.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as NotificationType })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  <option value="reminder">Upcoming Reminder</option>
                  <option value="booking">Booking Update</option>
                  <option value="payment">Payment Update</option>
                  <option value="status">Event Status</option>
                  <option value="system">System Notice</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">Channel</label>
                <select
                  value={form.channel}
                  onChange={(e) =>
                    setForm({ ...form, channel: e.target.value as NotificationChannel })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                >
                  <option value="in-app">In-App (Live)</option>
                  <option value="simulated-email">Simulated Email Preview</option>
                  <option value="simulated-sms">Simulated SMS Preview</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Title *</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Upcoming Event Reminder — 3 Days Away"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">Message *</label>
              <textarea
                rows={4}
                required
                minLength={2}
                maxLength={800}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write reminder or preview message..."
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={busy || users.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Create Notification Record
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Notification Log ({notifications.length})
            </h2>
          </div>

          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">No notifications logged.</div>
          ) : (
            <div className="divide-y divide-neutral-100 max-h-[600px] overflow-y-auto">
              {notifications.map((n) => {
                const recipient = users.find((u) => u.uid === n.userId);
                const Icon =
                  n.channel === 'simulated-email'
                    ? Mail
                    : n.channel === 'simulated-sms'
                      ? MessageSquare
                      : Bell;
                return (
                  <div key={n.id} className="p-4 flex items-start gap-3">
                    <Icon className="w-4 h-4 text-[#064E3B] shrink-0 mt-1" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-neutral-500">
                        To: <strong className="text-neutral-700">{recipient?.name || n.userId}</strong>{' '}
                        · {n.channel} · {formatTimestampDhaka(n.createdAt)}
                      </p>
                      <p className="text-sm font-semibold text-[#1F2937] mt-0.5">{n.title}</p>
                      <p className="text-xs text-neutral-600 mt-1">{n.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
