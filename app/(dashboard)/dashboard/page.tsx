'use client';

import { useEffect, useState } from 'react';
import { getBills } from '@/lib/storage';
import { formatCurrency, formatDate, formatTime } from '@/lib/calculations';
import { Bill, BillStatus } from '@/lib/types';
import {
  IndianRupee,
  Users,
  Receipt,
  Clock,
  TrendingUp,
  Scissors,
} from 'lucide-react';

interface Stat {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

function StatCard({ stat }: { stat: Stat }) {
  return (
    <div className="card flex items-start gap-4">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ background: stat.bg }}
      >
        <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
          {stat.label}
        </p>
        <p className="mt-0.5 text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {stat.value}
        </p>
        {stat.sub && (
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {stat.sub}
          </p>
        )}
      </div>
    </div>
  );
}

const STATUS_BADGE: Record<BillStatus, string> = {
  paid: 'badge-paid',
  pending: 'badge-pending',
  cancelled: 'badge-cancelled',
};

export default function DashboardPage() {
  const [bills, setBills] = useState<Bill[]>([]);

  useEffect(() => {
    setBills(getBills());
  }, []);

  const today = new Date().toDateString();
  const todayBills = bills.filter((b) => new Date(b.date).toDateString() === today);
  const todayPaid = todayBills.filter((b) => b.status === 'paid');
  const todayRevenue = todayPaid.reduce((s, b) => s + b.total, 0);
  const pendingBills = bills.filter((b) => b.status === 'pending');

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthRevenue = bills
    .filter((b) => {
      const d = new Date(b.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear && b.status === 'paid';
    })
    .reduce((s, b) => s + b.total, 0);

  // Most popular service
  const serviceCount: Record<string, number> = {};
  bills.forEach((b) =>
    b.items.forEach((item) => {
      serviceCount[item.serviceName] = (serviceCount[item.serviceName] ?? 0) + item.quantity;
    }),
  );
  const popularService =
    Object.entries(serviceCount).sort(([, a], [, b]) => b - a)[0]?.[0] ?? '—';

  const stats: Stat[] = [
    {
      label: "Today's Revenue",
      value: formatCurrency(todayRevenue),
      sub: `${todayPaid.length} paid bills`,
      icon: IndianRupee,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-light)',
    },
    {
      label: 'Customers Today',
      value: String(todayBills.length),
      sub: 'unique visits',
      icon: Users,
      color: 'var(--color-accent)',
      bg: 'var(--color-accent-light)',
    },
    {
      label: 'Pending Bills',
      value: String(pendingBills.length),
      sub: 'awaiting payment',
      icon: Clock,
      color: 'var(--color-warning)',
      bg: 'var(--color-warning-light)',
    },
    {
      label: 'Monthly Revenue',
      value: formatCurrency(monthRevenue),
      sub: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
      icon: TrendingUp,
      color: 'var(--color-success)',
      bg: 'var(--color-success-light)',
    },
  ];

  const recent = bills.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} stat={s} />
        ))}
      </div>

      {/* Popular service + recent bills */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Popular service card */}
        <div className="card flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Scissors className="h-4 w-4" style={{ color: 'var(--color-accent)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              Top Service
            </h3>
          </div>
          <div
            className="rounded-lg p-4 text-center"
            style={{ background: 'var(--color-primary-light)' }}
          >
            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-primary)' }}>
              Most Popular
            </p>
            <p className="mt-1 text-lg font-bold" style={{ color: 'var(--color-primary-dark)' }}>
              {popularService}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
              Service Breakdown
            </p>
            {Object.entries(serviceCount)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 4)
              .map(([name, count]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="truncate text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    {name}
                  </span>
                  <span
                    className="ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
                  >
                    {count}x
                  </span>
                </div>
              ))}
            {Object.keys(serviceCount).length === 0 && (
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                No data yet
              </p>
            )}
          </div>
        </div>

        {/* Recent bills */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Receipt className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              Recent Bills
            </h3>
          </div>
          {recent.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                No bills yet. Create your first bill!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {['Bill No.', 'Customer', 'Amount', 'Status', 'Time'].map((h) => (
                      <th
                        key={h}
                        className="pb-2 text-left text-xs font-medium uppercase tracking-wide"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map((bill) => (
                    <tr
                      key={bill.id}
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                    >
                      <td
                        className="py-2.5 font-mono text-xs font-medium"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        {bill.billNumber}
                      </td>
                      <td className="py-2.5" style={{ color: 'var(--color-text-primary)' }}>
                        <div>{bill.customer.name}</div>
                        <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          {bill.customer.phone}
                        </div>
                      </td>
                      <td className="py-2.5 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        {formatCurrency(bill.total)}
                      </td>
                      <td className="py-2.5">
                        <span className={STATUS_BADGE[bill.status]}>
                          {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-2.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(bill.date)}
                        <br />
                        {formatTime(bill.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
