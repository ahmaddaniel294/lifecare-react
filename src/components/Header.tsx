'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import api from '@/lib/api';
import { roleLabels } from '@/lib/constants';
import BrandLogo from '@/components/BrandLogo';
import { initials } from '@/lib/utils';
import type { AppNotification } from '@/lib/types';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    api
      .get<AppNotification[]>('/notifications')
      .then((items) => {
        if (mounted) setUnread(items.filter((item) => !item.isRead).length);
      })
      .catch(() => {
        if (mounted) setUnread(0);
      });
    return () => {
      mounted = false;
    };
  }, [user]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Buka menu"
        >
          ☰
        </button>
        <div className="min-w-0">
          <BrandLogo size="sm" />
          <p className="hidden text-xs text-slate-500 sm:block">Layanan pengaduan WiFi</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          href="/notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
          aria-label="Notifikasi"
        >
          <span className="text-xl" aria-hidden>
            🔔
          </span>
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((value) => !value)}
            className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-slate-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {initials(user?.name)}
            </span>
            <span className="hidden sm:block">
              <span className="block max-w-32 truncate text-sm font-medium text-slate-800">
                {user?.name || 'Pengguna'}
              </span>
              <span className="block text-xs text-slate-500">
                {user ? roleLabels[user.role] : '-'}
              </span>
            </span>
            <span className="text-xs text-slate-400" aria-hidden>
              ▾
            </span>
          </button>

          {profileOpen ? (
            <div className="absolute right-0 top-12 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  router.push('/profile');
                }}
                className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                👤 Profil Saya
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  void logout();
                }}
                className="block w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
              >
                🚪 Keluar
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
