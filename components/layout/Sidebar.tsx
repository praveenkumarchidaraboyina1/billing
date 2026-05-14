'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Receipt,
  History,
  Scissors,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { SALON_NAME } from '@/lib/constants';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/billing', icon: Receipt, label: 'New Bill' },
  { href: '/history', icon: History, label: 'Bill History' },
  { href: '/services', icon: Scissors, label: 'Services' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`relative flex h-screen shrink-0 flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
      style={{ background: 'var(--color-primary)' }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 border-b px-4 py-5"
        style={{ borderColor: 'rgba(255,255,255,0.12)' }}
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ background: 'var(--color-accent)' }}
        >
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{SALON_NAME}</p>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Billing Software
            </p>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                active ? 'font-semibold text-white' : 'text-white/65 hover:text-white'
              }`}
              style={
                active
                  ? { background: 'rgba(255,255,255,0.18)' }
                  : undefined
              }
              onMouseEnter={(e) => {
                if (!active)
                  (e.currentTarget as HTMLElement).style.background =
                    'rgba(255,255,255,0.08)';
              }}
              onMouseLeave={(e) => {
                if (!active)
                  (e.currentTarget as HTMLElement).style.background = '';
              }}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="text-sm">{label}</span>}
              {!collapsed && active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-white transition-colors"
        style={{
          background: 'var(--color-primary)',
          borderColor: 'rgba(255,255,255,0.25)',
        }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      {/* Footer */}
      {!collapsed && (
        <div
          className="border-t p-4"
          style={{ borderColor: 'rgba(255,255,255,0.12)' }}
        >
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
            v1.0 · 2026
          </p>
        </div>
      )}
    </aside>
  );
}
