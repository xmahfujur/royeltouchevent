import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Mail, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getUserNotifications,
  markNotificationRead,
} from '../../services/firestoreService';
import type { NotificationRecord } from '../../types';
import { formatTimestampDhaka } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function ClientNotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setNotifications(await getUserNotifications(user.uid));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  if (loading) return <LoadingSpinner label="Loading notifications..." />;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">Notifications</h1>
          <p className="text-sm text-neutral-600 mt-1">
            In-app updates and simulated email/SMS message previews for your events.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B]/10 rounded-lg cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-500">
          You have no notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon =
              n.channel === 'simulated-email'
                ? Mail
                : n.channel === 'simulated-sms'
                  ? MessageSquare
                  : Bell;
            return (
              <div
                key={n.id}
                className={`p-5 rounded-xl border transition-colors ${
                  n.isRead
                    ? 'bg-white border-neutral-200'
                    : 'bg-[#ECFDF5] border-[#064E3B]/25'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Icon className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mb-1">
                        <span className="font-medium text-[#064E3B]">
                          {n.channel === 'simulated-email'
                            ? 'Simulated Email Preview (Not Sent Externally)'
                            : n.channel === 'simulated-sms'
                              ? 'Simulated SMS Preview (Not Sent Externally)'
                              : 'In-App Notification'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTimestampDhaka(n.createdAt)}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-[#1F2937]">{n.title}</h2>
                      <p className="text-sm text-neutral-700 mt-1 leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="text-xs font-semibold text-[#064E3B] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
