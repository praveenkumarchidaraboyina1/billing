'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Receipt,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { getServices, generateBillNumber, saveBill } from '@/lib/storage';
import { calculateTotal, formatCurrency } from '@/lib/calculations';
import { Service, BillItem, Customer, PaymentMethod, DiscountType, Gender, Bill } from '@/lib/types';
import { PAYMENT_METHODS, GST_RATES, DEFAULT_GST_RATE, SERVICE_CATEGORIES } from '@/lib/constants';
import InvoiceModal from '@/components/billing/InvoiceModal';

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

const emptyCustomer = (): Customer => ({
  name: '',
  phone: '',
  email: '',
  gender: 'female',
});

export default function BillingPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedItems, setSelectedItems] = useState<BillItem[]>([]);
  const [customer, setCustomer] = useState<Customer>(emptyCustomer());
  const [staffName, setStaffName] = useState('');
  const [notes, setNotes] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountValue, setDiscountValue] = useState(0);
  const [gstRate, setGstRate] = useState(DEFAULT_GST_RATE);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [generatedBill, setGeneratedBill] = useState<Bill | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setServices(getServices());
  }, []);

  const filteredServices = services.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const usedCategories = ['All', ...SERVICE_CATEGORIES.filter((c) =>
    services.some((s) => s.category === c),
  )];

  const addService = useCallback((service: Service) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.serviceId === service.id);
      if (existing) {
        return prev.map((i) =>
          i.serviceId === service.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          serviceId: service.id,
          serviceName: service.name,
          price: service.price,
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateQty = (serviceId: string, delta: number) => {
    setSelectedItems((prev) =>
      prev
        .map((i) => (i.serviceId === serviceId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
  };

  const removeItem = (serviceId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.serviceId !== serviceId));
  };

  const isSelected = (id: string) => selectedItems.some((i) => i.serviceId === id);
  const getQty = (id: string) => selectedItems.find((i) => i.serviceId === id)?.quantity ?? 0;

  const totals = calculateTotal(selectedItems, discountType, discountValue, gstRate);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!customer.name.trim()) e.name = 'Customer name is required';
    if (!customer.phone.trim()) e.phone = 'Phone number is required';
    else if (!/^\+?[0-9\s\-]{7,15}$/.test(customer.phone.trim())) e.phone = 'Enter a valid phone number';
    if (selectedItems.length === 0) e.services = 'Please select at least one service';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGenerate = () => {
    if (!validate()) return;
    const bill: Bill = {
      id: crypto.randomUUID(),
      billNumber: generateBillNumber(),
      date: new Date().toISOString(),
      customer,
      items: selectedItems,
      ...totals,
      discountType,
      discountValue,
      gstRate,
      paymentMethod,
      staffName,
      notes: notes.trim(),
      status: 'paid',
    };
    saveBill(bill);
    setGeneratedBill(bill);
  };

  const handleReset = () => {
    setCustomer(emptyCustomer());
    setSelectedItems([]);
    setStaffName('');
    setNotes('');
    setDiscountType('percent');
    setDiscountValue(0);
    setGstRate(DEFAULT_GST_RATE);
    setPaymentMethod('cash');
    setSearchQuery('');
    setActiveCategory('All');
    setErrors({});
    setGeneratedBill(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* ── Left panel ─────────────────────────────────────────── */}
        <div className="space-y-5 xl:col-span-3">
          {/* Customer Details */}
          <section className="card space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
              Customer Details
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Customer Name <span className="text-error">*</span>
                </label>
                <input
                  className="input-field"
                  placeholder="e.g. Priya Sharma"
                  value={customer.name}
                  onChange={(e) => {
                    setCustomer((c) => ({ ...c, name: e.target.value }));
                    setErrors((err) => ({ ...err, name: '' }));
                  }}
                />
                {errors.name && <p className="mt-1 text-xs text-error">{errors.name}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Phone Number <span className="text-error">*</span>
                </label>
                <input
                  className="input-field"
                  placeholder="+91 98765 43210"
                  value={customer.phone}
                  onChange={(e) => {
                    setCustomer((c) => ({ ...c, phone: e.target.value }));
                    setErrors((err) => ({ ...err, phone: '' }));
                  }}
                />
                {errors.phone && <p className="mt-1 text-xs text-error">{errors.phone}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Email (Optional)
                </label>
                <input
                  className="input-field"
                  type="email"
                  placeholder="priya@example.com"
                  value={customer.email ?? ''}
                  onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Gender
                </label>
                <div className="relative">
                  <select
                    className="input-field appearance-none pr-8"
                    value={customer.gender}
                    onChange={(e) => setCustomer((c) => ({ ...c, gender: e.target.value as Gender }))}
                  >
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Staff / Therapist Name
                </label>
                <input
                  className="input-field"
                  placeholder="e.g. Riya, Sunita"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Service Selector */}
          <section className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                Select Services
              </h2>
              {errors.services && (
                <p className="text-xs text-error">{errors.services}</p>
              )}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
              <input
                className="input-field pl-9"
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category tabs */}
            <div className="flex flex-wrap gap-1.5">
              {usedCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                  style={
                    activeCategory === cat
                      ? { background: 'var(--color-primary)', color: 'white' }
                      : { background: 'var(--color-primary-light)', color: 'var(--color-primary)' }
                  }
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Service grid */}
            <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredServices.length === 0 ? (
                <p className="col-span-2 py-6 text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  No services found
                </p>
              ) : (
                filteredServices.map((service) => {
                  const selected = isSelected(service.id);
                  const qty = getQty(service.id);
                  return (
                    <button
                      key={service.id}
                      onClick={() => addService(service)}
                      className="flex items-center justify-between rounded-xl border p-3 text-left transition-all"
                      style={{
                        borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                        background: selected ? 'var(--color-primary-light)' : 'var(--color-surface)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {selected && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} />}
                          <span
                            className="truncate text-sm font-medium"
                            style={{ color: selected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}
                          >
                            {service.name}
                          </span>
                        </div>
                        {service.duration && (
                          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            ~{service.duration} min
                          </span>
                        )}
                      </div>
                      <div className="ml-2 shrink-0 text-right">
                        <span
                          className="text-sm font-bold"
                          style={{ color: selected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}
                        >
                          {formatCurrency(service.price)}
                        </span>
                        {selected && qty > 1 && (
                          <span
                            className="ml-1 rounded-full px-1.5 py-0.5 text-xs"
                            style={{ background: 'var(--color-primary)', color: 'white' }}
                          >
                            ×{qty}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* ── Right panel (Bill Summary) ──────────────────────────── */}
        <div className="xl:col-span-2">
          <div className="card sticky top-0 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
              <Receipt className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />
              Bill Summary
            </h2>

            {/* Selected services */}
            {selectedItems.length === 0 ? (
              <div className="rounded-xl py-8 text-center" style={{ background: 'var(--color-background)' }}>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  No services selected
                </p>
              </div>
            ) : (
              <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {selectedItems.map((item) => (
                  <div
                    key={item.serviceId}
                    className="flex items-center gap-2 rounded-lg border p-2"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                        {item.serviceName}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatCurrency(item.price)} × {item.quantity} = {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => updateQty(item.serviceId, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border transition-colors"
                        style={{ borderColor: 'var(--color-border)' }}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.serviceId, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border transition-colors"
                        style={{ borderColor: 'var(--color-border)' }}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeItem(item.serviceId)}
                        className="ml-1 flex h-6 w-6 items-center justify-center rounded-md transition-colors"
                        style={{ color: 'var(--color-error)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Discount */}
            <div
              className="rounded-xl p-3 space-y-2"
              style={{ background: 'var(--color-background)' }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                Discount
              </p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    className="input-field appearance-none pr-7 text-xs"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="amount">Flat Amount (₹)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3.5 w-3.5" style={{ color: 'var(--color-text-secondary)' }} />
                </div>
                <input
                  type="number"
                  min={0}
                  max={discountType === 'percent' ? 100 : undefined}
                  className="input-field w-24 text-right"
                  placeholder="0"
                  value={discountValue || ''}
                  onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* GST */}
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                GST Rate
              </p>
              <div className="flex gap-1">
                {GST_RATES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setGstRate(r)}
                    className="rounded-md px-2 py-1 text-xs font-medium transition-colors"
                    style={
                      gstRate === r
                        ? { background: 'var(--color-primary)', color: 'white' }
                        : { background: 'var(--color-primary-light)', color: 'var(--color-primary)' }
                    }
                  >
                    {r}%
                  </button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div
              className="space-y-2 rounded-xl p-3"
              style={{ background: 'var(--color-background)' }}
            >
              <div className="flex justify-between text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-sm" style={{ color: 'var(--color-success)' }}>
                  <span>
                    Discount ({discountType === 'percent' ? `${discountValue}%` : 'Flat'})
                  </span>
                  <span>− {formatCurrency(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                <span>GST ({gstRate}%)</span>
                <span>+ {formatCurrency(totals.gstAmount)}</span>
              </div>
              <div
                className="flex justify-between rounded-lg px-2 py-2 font-bold"
                style={{ background: 'var(--color-primary)', color: 'white' }}
              >
                <span>Grand Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            {/* Payment method */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                Payment Method
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {PAYMENT_METHODS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setPaymentMethod(value as PaymentMethod)}
                    className="rounded-lg py-2 text-xs font-medium transition-colors"
                    style={
                      paymentMethod === value
                        ? { background: 'var(--color-primary)', color: 'white' }
                        : { background: 'var(--color-primary-light)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                Notes (Optional)
              </label>
              <textarea
                className="input-field resize-none"
                rows={2}
                placeholder="Any special instructions or remarks..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button onClick={handleReset} className="btn-secondary flex-1">
                Clear
              </button>
              <button
                onClick={handleGenerate}
                className="btn-primary flex-[2] shadow-lg"
                style={{ boxShadow: '0 4px 14px 0 rgba(124,58,237,0.35)' }}
              >
                <Receipt className="h-4 w-4" />
                Generate Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice modal */}
      {generatedBill && (
        <InvoiceModal bill={generatedBill} onClose={handleReset} />
      )}
    </>
  );
}
