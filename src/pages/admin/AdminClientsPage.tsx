import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import {
  getAllBookings,
  getAllUsers,
  updateUserStatusByAdmin,
} from '../../services/firestoreService';
import type { Booking, UserProfile } from '../../types';
import { formatBDT, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminClientsPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [u, b] = await Promise.all([getAllUsers(), getAllBookings()]);
      setUsers(u);
      setBookings(b);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (u: UserProfile) => {
    const next = u.status === 'active' ? 'inactive' : 'active';
    await updateUserStatusByAdmin(u.uid, next);
    await load();
  };

  if (loading) return <LoadingSpinner label="Loading registered clients..." />;

  const q = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">Client Directory</h1>
        <p className="text-sm text-neutral-600 mt-1">
          View registered clients, contact details, account status, and total booking history.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client by name, email, or phone..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
              <tr>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium text-right">Bookings</th>
                <th className="px-4 py-3 font-medium text-right">Total Value</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((u) => {
                const userBookings = bookings.filter((b) => b.userId === u.uid);
                const totalVal = userBookings.reduce((sum, b) => sum + b.totalAmount, 0);
                return (
                  <tr key={u.uid} className="hover:bg-neutral-50">
                    <td className="px-4 py-3.5 font-medium text-[#1F2937]">{u.name}</td>
                    <td className="px-4 py-3.5 text-neutral-600">
                      <p>{u.email}</p>
                      <p className="text-xs text-neutral-500">{u.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-neutral-700">{u.role}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{userBookings.length}</td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#064E3B]">
                      {formatBDT(totalVal)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-md capitalize ${getStatusStyle(
                          u.status
                        )}`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => toggleStatus(u)}
                          className="text-xs font-semibold text-[#064E3B] hover:underline cursor-pointer"
                        >
                          {u.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
