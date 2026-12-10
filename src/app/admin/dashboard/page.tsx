'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import StatCard from '@/components/StatCard';
import TicketTable from '@/components/TicketTable';
import LoadingState from '@/components/LoadingState';
import api from '@/lib/api';
import { statusLabels } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { AdminDashboardData, TicketStatus } from '@/lib/types';

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get<AdminDashboardData>('/admin/dashboard')
      .then((result) => {
        if (mounted) setData(result);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat statistik dashboard.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const statusCounts = data?.statusCounts ?? {};
  const entries = Object.entries(statusCounts).filter(([, value]) => Number(value) > 0);
  const maxCount = Math.max(1, ...entries.map(([, value]) => Number(value)));

  return (
    <Layout
      title="Dashboard Administrator"
      subtitle="Pantau seluruh aktivitas pengaduan layanan WiFi."
      actions={
        <Link href="/admin/reports" className="btn-secondary">📊 Lihat Laporan</Link>
      }
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Tiket" value={data?.totalTickets ?? 0} icon="🎫" tone="blue" />
        <StatCard label="Tiket Menunggu" value={data?.openTickets ?? 0} icon="⏳" tone="amber" />
        <StatCard label="Sedang Diproses" value={data?.inProgressTickets ?? 0} icon="🛠️" tone="indigo" />
        <StatCard label="Tiket Selesai" value={data?.resolvedTickets ?? 0} icon="✅" tone="green" />
        <StatCard label="Total Pelanggan" value={data?.totalCustomers ?? 0} icon="👥" tone="blue" />
        <StatCard label="Total Teknisi" value={data?.totalTechnicians ?? 0} icon="🧑‍🔧" tone="slate" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900">Distribusi status</h2>
          {loading ? (
            <LoadingState label="Memuat statistik..." />
          ) : entries.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Belum ada data status.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {entries.map(([status, count]) => (
                <div key={status}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-600">{statusLabels[status as TicketStatus] ?? status}</span>
                    <span className="font-semibold text-slate-800">{String(count)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{ width: `${(Number(count) / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Tiket terbaru</h2>
            <Link href="/admin/tickets" className="text-sm font-medium text-brand-600 hover:underline">
              Lihat semua →
            </Link>
          </div>
          {loading ? (
            <LoadingState label="Memuat tiket..." />
          ) : (
            <TicketTable tickets={data?.recentTickets ?? []} hrefBase="/admin/tickets" />
          )}
        </div>
      </div>
    </Layout>
  );
}
