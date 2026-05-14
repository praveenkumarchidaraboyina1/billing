'use client';

import { usePathname } from 'next/navigation';
import { Bell, Calendar } from 'lucide-react';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your salon business' },
  '/billing': { title: 'New Bill', subtitle: 'Create a bill for a customer' },
  '/history': { title: 'Bill History', subtitle: 'View and manage past bills' },
  '/services': { title: 'Services', subtitle: 'Manage your service catalogue' },
};

export default function Header() {
  const pathname = usePathname();
  const info = TITLES[pathname] ?? { title: 'Salon Billing', subtitle: '' };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header
      className="flex items-center justify-between border-b bg-surface px-6 py-4"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {info.title}
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {info.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
          style={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <Calendar className="h-4 w-4" />
          <span className="hidden sm:inline">{today}</span>
        </div>
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors"
          style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
          style={{ background: 'var(--color-accent)' }}
        >
          GS
        </div>
      </div>
    </header>
  );
}
