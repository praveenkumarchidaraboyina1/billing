import { BillItem, DiscountType } from './types';

export const calculateSubtotal = (items: BillItem[]): number =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const calculateDiscount = (
  subtotal: number,
  discountType: DiscountType,
  discountValue: number,
): number => {
  if (!discountValue || discountValue <= 0) return 0;
  if (discountType === 'percent') {
    return parseFloat(((subtotal * Math.min(discountValue, 100)) / 100).toFixed(2));
  }
  return Math.min(discountValue, subtotal);
};

export const calculateGST = (amountAfterDiscount: number, gstRate: number): number =>
  parseFloat(((amountAfterDiscount * gstRate) / 100).toFixed(2));

export const calculateTotal = (
  items: BillItem[],
  discountType: DiscountType,
  discountValue: number,
  gstRate: number,
) => {
  const subtotal = calculateSubtotal(items);
  const discountAmount = calculateDiscount(subtotal, discountType, discountValue);
  const afterDiscount = subtotal - discountAmount;
  const gstAmount = calculateGST(afterDiscount, gstRate);
  const total = parseFloat((afterDiscount + gstAmount).toFixed(2));
  return { subtotal, discountAmount, gstAmount, total };
};

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);

export const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const formatTime = (dateStr: string): string =>
  new Date(dateStr).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
