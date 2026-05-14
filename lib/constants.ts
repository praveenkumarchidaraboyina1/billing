import { Service } from './types';

export const SALON_NAME = 'Glamour Studio';
export const SALON_ADDRESS = '123 Beauty Street, Fashion District, Mumbai - 400001';
export const SALON_PHONE = '+91 98765 43210';
export const SALON_EMAIL = 'info@glamourstudio.in';
export const SALON_GSTIN = '27AAPFU0939F1ZV';

export const DEFAULT_GST_RATE = 18;

export const SERVICE_CATEGORIES = [
  'Hair',
  'Grooming',
  'Skincare',
  'Nail Care',
  'Waxing',
  'Threading',
  'Massage',
  'Packages',
];

export const DEFAULT_SERVICES: Service[] = [
  { id: 's1', name: 'Haircut (Men)', category: 'Hair', price: 200, duration: 30 },
  { id: 's2', name: 'Haircut (Women)', category: 'Hair', price: 400, duration: 45 },
  { id: 's3', name: 'Hair Color', category: 'Hair', price: 1200, duration: 120 },
  { id: 's4', name: 'Hair Highlights', category: 'Hair', price: 2000, duration: 150 },
  { id: 's5', name: 'Hair Spa', category: 'Hair', price: 800, duration: 60 },
  { id: 's6', name: 'Blow Dry', category: 'Hair', price: 300, duration: 30 },
  { id: 's7', name: 'Hair Straightening', category: 'Hair', price: 2500, duration: 180 },
  { id: 's8', name: 'Beard Trim', category: 'Grooming', price: 150, duration: 20 },
  { id: 's9', name: 'Shave', category: 'Grooming', price: 200, duration: 30 },
  { id: 's10', name: 'Facial (Men)', category: 'Skincare', price: 500, duration: 45 },
  { id: 's11', name: 'Facial (Women)', category: 'Skincare', price: 700, duration: 60 },
  { id: 's12', name: 'Cleanup', category: 'Skincare', price: 400, duration: 45 },
  { id: 's13', name: 'D-Tan', category: 'Skincare', price: 600, duration: 60 },
  { id: 's14', name: 'Manicure', category: 'Nail Care', price: 400, duration: 45 },
  { id: 's15', name: 'Pedicure', category: 'Nail Care', price: 500, duration: 60 },
  { id: 's16', name: 'Nail Art', category: 'Nail Care', price: 300, duration: 45 },
  { id: 's17', name: 'Waxing (Full Arms)', category: 'Waxing', price: 350, duration: 30 },
  { id: 's18', name: 'Waxing (Full Legs)', category: 'Waxing', price: 500, duration: 45 },
  { id: 's19', name: 'Waxing (Full Body)', category: 'Waxing', price: 1500, duration: 90 },
  { id: 's20', name: 'Eyebrow Threading', category: 'Threading', price: 50, duration: 10 },
  { id: 's21', name: 'Upper Lip Threading', category: 'Threading', price: 30, duration: 5 },
  { id: 's22', name: 'Full Face Threading', category: 'Threading', price: 150, duration: 20 },
  { id: 's23', name: 'Head Massage', category: 'Massage', price: 300, duration: 30 },
  { id: 's24', name: 'Body Massage', category: 'Massage', price: 1000, duration: 60 },
  { id: 's25', name: 'Bridal Package', category: 'Packages', price: 8000, duration: 300 },
];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'upi', label: 'UPI' },
  { value: 'wallet', label: 'Wallet' },
] as const;

export const GST_RATES = [0, 5, 12, 18, 28];
