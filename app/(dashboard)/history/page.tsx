'use client';

import { useEffect, useState } from 'react';
import { getBills, updateBill, deleteBill } from '@/lib/storage';
import { formatCurrency, formatDate, formatTime } from '@/lib/calculations';
import { Bill, BillStatus } from '@/lib/types';
import InvoiceModal from '@/components/billing/InvoiceModal';
import {
  Search,
  Eye,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
} from 'lucide-react';

const STATUS_OPTIONS: { value: BillStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE: Record<BillStatus, string> = {
  paid: 'badge-paid',
  pending: 'badge-pending',
  cancelled: 'badge-cancelled',
};

const STATUS_ICONS: Record<BillStatus, React.ElementType> = {
  paid: CheckCircle,
  pending: Clock,
  cancelled: XCircle,
};

export default function HistoryPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BillStatus | 'all'>('all');
  const [viewBill, setViewBill] = useState<Bill | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const refresh = () => setBills(getBills());

  useEffect(() => {
    refresh();
  }, []);

  const filtered = bills.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      b.customer.name.toLowerCase().includes(q) ||
      b.customer.phone.includes(q) ||
      b.billNumber.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = (id: string, status: BillStatus) => {
    updateBill(id, { status });
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteBill(id);
    setDeleteConfirm(null);
    refresh();
  };

  const totalFiltered = filtered.reduce(
    (acc, b) => (b.status === 'paid' ? acc + b.total : acc),
    0,
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search
            className="absolute left-3 top-2.5 h-4 w-4"
            style={{ color: 'var(--color-text-secondary)' }}
          />
          <input
            className="input-field pl-9"
            placeholder="Search by name, phone or bill no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {STATUS_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={
                statusFilter === value
                  ? { background: 'var(--color-primary)', color: 'white' }
                  : { background: 'var(--color-primary-light)', color: 'var(--color-primary)' }
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {filtered.length} bills
          </p>
          <p className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
            {formatCurrency(totalFiltered)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FileText className="mb-3 h-10 w-10" style={{ color: 'var(--color-border)' }} />
            <p className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              No bills found
            </p>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {search || statusFilter !== 'all' ? 'Try adjusting your filters' : 'Create your first bill!'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="text-xs"
                  style={{
                    background: 'var(--color-background)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  {['Bill No.', 'Date & Time', 'Customer', 'Services', 'Amount', 'Status', 'Actions'].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left font-medium uppercase tracking-wide"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((bill) => {
                  const StatusIcon = STATUS_ICONS[bill.status];
                  return (
                    <tr
                      key={bill.id}
                      className="transition-colors"
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                      onMouseEnter={(e) =>
                        ((e.currentTarget as HTMLElement).style.background =
                          'var(--color-background)')
                      }
                      onMouseLeave={(e) =>
                        ((e.currentTarget as HTMLElement).style.background = '')
                      }
                    >
                      <td className="px-4 py-3">
                        <span
                          className="font-mono text-xs font-semibold"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          {bill.billNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                        <div className="text-xs">{formatDate(bill.date)}</div>
                        <div className="text-xs">{formatTime(bill.date)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                          {bill.customer.name}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          {bill.customer.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                        <div className="text-xs">
                          {bill.items.map((i) => i.serviceName).join(', ')}
                        </div>
                        <div className="text-xs">{bill.items.length} service(s)</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                          {formatCurrency(bill.total)}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          GST: {formatCurrency(bill.gstAmount)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <select
                            className={`${STATUS_BADGE[bill.status]} cursor-pointer border-0 bg-transparent pr-4 text-xs font-medium`}
                            value={bill.status}
                            onChange={(e) =>
                              handleStatusChange(bill.id, e.target.value as BillStatus)
                            }
                            onClick={(e) => e.stopPropagation()}
                          >
                            {(['paid', 'pending', 'cancelled'] as BillStatus[]).map((s) => (
                              <option key={s} value={s}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setViewBill(bill)}
                            className="flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors"
                            style={{
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-primary)',
                            }}
                            title="View Invoice"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {deleteConfirm === bill.id ? (
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleDelete(bill.id)}
                                className="rounded-lg bg-error px-2 py-1.5 text-xs font-medium text-white"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="rounded-lg border px-2 py-1.5 text-xs"
                                style={{ borderColor: 'var(--color-border)' }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(bill.id)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border transition-colors"
                              style={{
                                borderColor: 'var(--color-border)',
                                color: 'var(--color-error)',
                              }}
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewBill && <InvoiceModal bill={viewBill} onClose={() => setViewBill(null)} />}
    </div>
  );
}
