import { Bill, Service } from './types';
import { DEFAULT_SERVICES } from './constants';

const BILLS_KEY = 'salon_bills';
const SERVICES_KEY = 'salon_services';

// ── Bills ──────────────────────────────────────────────────────────────────

export const getBills = (): Bill[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(BILLS_KEY);
    return data ? (JSON.parse(data) as Bill[]) : [];
  } catch {
    return [];
  }
};

export const saveBill = (bill: Bill): void => {
  const bills = getBills();
  bills.unshift(bill);
  localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
};

export const updateBill = (id: string, updates: Partial<Bill>): void => {
  const bills = getBills();
  const idx = bills.findIndex((b) => b.id === id);
  if (idx !== -1) {
    bills[idx] = { ...bills[idx], ...updates };
    localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
  }
};

export const deleteBill = (id: string): void => {
  const bills = getBills().filter((b) => b.id !== id);
  localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
};

// ── Services ───────────────────────────────────────────────────────────────

export const getServices = (): Service[] => {
  if (typeof window === 'undefined') return DEFAULT_SERVICES;
  try {
    const data = localStorage.getItem(SERVICES_KEY);
    if (!data) {
      localStorage.setItem(SERVICES_KEY, JSON.stringify(DEFAULT_SERVICES));
      return DEFAULT_SERVICES;
    }
    return JSON.parse(data) as Service[];
  } catch {
    return DEFAULT_SERVICES;
  }
};

export const saveService = (service: Service): void => {
  const services = getServices();
  services.push(service);
  localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
};

export const updateService = (service: Service): void => {
  const services = getServices();
  const idx = services.findIndex((s) => s.id === service.id);
  if (idx !== -1) {
    services[idx] = service;
    localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
  }
};

export const deleteService = (id: string): void => {
  const services = getServices().filter((s) => s.id !== id);
  localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
};

// ── Helpers ────────────────────────────────────────────────────────────────

export const generateBillNumber = (): string => {
  const bills = getBills();
  const year = new Date().getFullYear();
  const count = bills.length + 1;
  return `SLN-${year}-${String(count).padStart(4, '0')}`;
};
