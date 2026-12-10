'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { useAuth } from '@/components/AuthProvider';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { AppNotification } from '@/lib/types';

function NotificationsContent() {
  const { user } = useAuth();
  const ticketBase =
    user?.role === 'customer'
      ? '/customer/tickets'
      : user?.role === 'technician'
        ? '/technician/tasks'
        : '/admin/tickets';
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get<AppNotification[]>('/notifications')
      .then((data) => {
        if (mounted) {
          setNotifications(data);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat notifikasi.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  const markRead = async (id: string) => {
    setActionError('');
    try {
      await api.patch(`/notifications/${id}/read`);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal menandai notifikasi.'));
    }
  };

  const markAllRead = async () => {
    setActionError('');
    try {
      await api.patch('/notifications/read-all');
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal menandai semua notifikasi.'));
    }
  };

  const unread = notifications.filter((item) => !item.isRead).length;

  return (
    <Layout
      title="Notifikasi"
      subtitle="Pemberitahuan terbaru terkait tiket pengaduan Anda."
      actions={
        unread > 0 ? (
          <button type="button" className="btn-secondary" onClick={() => void markAllRead()}>
            ✓ Tandai Semua Dibaca
          </button>
        ) : undefined
      }
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}
      {actionError ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState label="Memuat notifikasi..." />
      ) : notifications.length === 0 ? (
        <EmptyState icon="🔔" title="Belum ada notifikasi" description="Notifikasi akan muncul ketika ada perubahan status tiket." />
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between ${
                notification.isRead ? 'border-slate-200' : 'border-brand-200 bg-brand-50/30'
              }`}
            >
              <div className="flex gap-3">
                <span className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${notification.isRead ? 'bg-slate-300' : 'bg-brand-500'}`} />
                <div>
                  <p className="font-semibold text-slate-900">{notification.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(notification.createdAt)}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                {notification.ticketId ? (
                  <Link
                    href={`${ticketBase}/${notification.ticketId}`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Lihat tiket
                  </Link>
                ) : null}
                {!notification.isRead ? (
                  <button
                    type="button"
                    onClick={() => void markRead(notification.id)}
                    className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Tandai dibaca
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

export default function NotificationsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'technician', 'customer']}>
      <NotificationsContent />
    </ProtectedRoute>
  );
}
