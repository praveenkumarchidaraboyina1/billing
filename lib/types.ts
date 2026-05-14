export type Gender = 'male' | 'female' | 'other';
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'wallet';
export type DiscountType = 'percent' | 'amount';
export type BillStatus = 'paid' | 'pending' | 'cancelled';

export interface Customer {
  name: string;
  phone: string;
  email?: string;
  gender: Gender;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  category: string;
  duration?: number;
  description?: string;
}

export interface BillItem {
  serviceId: string;
  serviceName: string;
  price: number;
  quantity: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  date: string;
  customer: Customer;
  items: BillItem[];
  subtotal: number;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  staffName: string;
  notes?: string;
  status: BillStatus;
}
