'use client';

import { Bill } from '@/lib/types';
import { formatCurrency, formatDate, formatTime } from '@/lib/calculations';
import { SALON_NAME, SALON_ADDRESS, SALON_PHONE, SALON_EMAIL, SALON_GSTIN } from '@/lib/constants';
import { X, Printer, Sparkles } from 'lucide-react';

interface Props {
  bill: Bill;
  onClose: () => void;
}

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Cash',
  card: 'Credit/Debit Card',
  upi: 'UPI',
  wallet: 'Wallet',
};

export default function InvoiceModal({ bill, onClose }: Props) {
  const handlePrint = () => window.print();

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(30,27,74,0.55)', backdropFilter: 'blur(4px)' }}
    >
      {/* Controls */}
      <div className="no-print absolute right-4 top-4 flex gap-2">
        <button onClick={handlePrint} className="btn-primary gap-2 shadow-lg">
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
        <button
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-gray-600 shadow-lg transition-colors hover:bg-gray-100"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Invoice */}
      <div
        id="invoice"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        style={{ fontFamily: 'system-ui, sans-serif' }}
      >
        {/* Header */}
        <div className="p-6" style={{ background: 'var(--color-primary)' }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: 'var(--color-accent)' }}
              >
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{SALON_NAME}</h1>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  {SALON_ADDRESS}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-white/70">TAX INVOICE</p>
              <p className="font-mono text-lg font-bold text-white">{bill.billNumber}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4">
            {[
              { label: 'Phone', value: SALON_PHONE },
              { label: 'Email', value: SALON_EMAIL },
              { label: 'GSTIN', value: SALON_GSTIN },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  {label}
                </p>
                <p className="text-xs font-medium text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Bill + Customer info */}
          <div className="grid grid-cols-2 gap-4">
            <div
              className="rounded-xl p-4"
              style={{ background: 'var(--color-primary-light)', border: '1px solid var(--color-border)' }}
            >
              <p
                className="mb-2 text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--color-primary)' }}
              >
                Bill Details
              </p>
              <div className="space-y-1 text-sm">
                <Row label="Date" value={formatDate(bill.date)} />
                <Row label="Time" value={formatTime(bill.date)} />
                <Row label="Staff" value={bill.staffName || '—'} />
                <Row
                  label="Payment"
                  value={PAYMENT_LABELS[bill.paymentMethod] ?? bill.paymentMethod}
                />
              </div>
            </div>
            <div
              className="rounded-xl p-4"
              style={{ background: 'var(--color-accent-light)', border: '1px solid #FBCFE8' }}
            >
              <p
                className="mb-2 text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--color-accent)' }}
              >
                Customer Details
              </p>
              <div className="space-y-1 text-sm">
                <Row label="Name" value={bill.customer.name} />
                <Row label="Phone" value={bill.customer.phone} />
                {bill.customer.email && <Row label="Email" value={bill.customer.email} />}
                <Row
                  label="Gender"
                  value={bill.customer.gender.charAt(0).toUpperCase() + bill.customer.gender.slice(1)}
                />
              </div>
            </div>
          </div>

          {/* Services table */}
          <div>
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="rounded-lg text-xs"
                  style={{ background: 'var(--color-background)' }}
                >
                  {['#', 'Service', 'Rate', 'Qty', 'Amount'].map((h, i) => (
                    <th
                      key={h}
                      className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide ${
                        i === 0 ? 'rounded-l-lg' : i === 4 ? 'rounded-r-lg text-right' : ''
                      }`}
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, idx) => (
                  <tr
                    key={item.serviceId}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                  >
                    <td className="px-3 py-2.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {item.serviceName}
                    </td>
                    <td className="px-3 py-2.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-3 py-2.5 text-center" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.quantity}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      {formatCurrency(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto w-72 space-y-2">
            <TotalRow label="Subtotal" value={formatCurrency(bill.subtotal)} />
            {bill.discountAmount > 0 && (
              <TotalRow
                label={`Discount (${
                  bill.discountType === 'percent' ? `${bill.discountValue}%` : 'Flat'
                })`}
                value={`− ${formatCurrency(bill.discountAmount)}`}
                valueColor="var(--color-success)"
              />
            )}
            <TotalRow
              label={`GST (${bill.gstRate}%)`}
              value={`+ ${formatCurrency(bill.gstAmount)}`}
            />
            <div
              className="rounded-xl px-3 py-3"
              style={{ background: 'var(--color-primary)', marginTop: '8px' }}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">TOTAL</span>
                <span className="text-xl font-bold text-white">{formatCurrency(bill.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {bill.notes && (
            <div
              className="rounded-lg p-3 text-sm"
              style={{ background: 'var(--color-background)', color: 'var(--color-text-secondary)' }}
            >
              <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                Notes:{' '}
              </span>
              {bill.notes}
            </div>
          )}

          {/* Footer */}
          <div
            className="rounded-xl p-4 text-center text-sm"
            style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
          >
            <p className="font-semibold">Thank you for visiting {SALON_NAME}! 💜</p>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              We look forward to seeing you again.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span style={{ color: 'var(--color-text-secondary)' }}>{label}:</span>
      <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </span>
    </div>
  );
}

function TotalRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div
      className="flex items-center justify-between border-b pb-2 text-sm"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <span style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
      <span
        className="font-semibold"
        style={{ color: valueColor ?? 'var(--color-text-primary)' }}
      >
        {value}
      </span>
    </div>
  );
}
