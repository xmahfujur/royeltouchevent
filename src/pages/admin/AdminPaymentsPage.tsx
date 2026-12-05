import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  getAllPayments,
  verifyOrRejectPayment,
} from '../../services/firestoreService';
import type { PaymentRecord } from '../../types';
import { formatBDT, formatTimestampDhaka, getStatusStyle } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setPayments(await getAllPayments());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (payment: PaymentRecord, next: 'Verified' | 'Rejected') => {
    setBusyId(payment.id);
    try {
      await verifyOrRejectPayment(payment, next);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading demo payments..." />;

  const visible =
    statusFilter === 'All' ? payments : payments.filter((p) => p.status === statusFilter);

  const verifiedTotal = payments
    .filter((p) => p.status === 'Verified')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === 'Pending Verification')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#064E3B]">
          Demo Payment Verification
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Only administrator-verified demo payments count toward collected revenue and invoice
          balances.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Verified Revenue (BDT)</p>
          <p className="text-2xl font-bold text-[#064E3B] tabular-nums mt-1">
            {formatBDT(verifiedTotal)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Awaiting Verification</p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {formatBDT(pendingTotal)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">Total Records</p>
          <p className="text-2xl font-bold text-[#1F2937] tabular-nums mt-1">{payments.length}</p>
        </div>
      </div>

      <div className="flex gap-1.5 p-1 bg-white border border-neutral-200 rounded-lg w-fit">
        {['All', 'Pending Verification', 'Verified', 'Rejected'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              statusFilter === st ? 'bg-[#064E3B] text-white' : 'text-neutral-600 hover:text-[#064E3B]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        {visible.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">
            No demo payment records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Method & Ref</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3.5 font-medium text-[#1F2937]">
                      {p.eventName}{' '}
                      {p.isSample && (
                        <span className="text-[11px] text-amber-700 font-normal">(Sample)</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p>{p.method}</p>
                      <p className="font-mono text-xs text-neutral-500">{p.transactionReference}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-500 tabular-nums">
                      {formatTimestampDhaka(p.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#064E3B]">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap ${getStatusStyle(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                      {p.status === 'Pending Verification' && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleAction(p, 'Verified')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043927] rounded-md cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Verify
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleAction(p, 'Rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
