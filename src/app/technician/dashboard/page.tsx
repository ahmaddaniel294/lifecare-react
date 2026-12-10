'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import StatCard from '@/components/StatCard';
import TicketTable from '@/components/TicketTable';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import type { TechnicianStats, Ticket } from '@/lib/types';

export default function TechnicianDashboardPage() {
  const [stats, setStats] = useState<TechnicianStats | null>(null);
  const [tasks, setTasks] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.get<TechnicianStats>('/technician/stats'),
      api.get<Ticket[]>('/technician/tasks'),
    ])
      .then(([statsData, tasksData]) => {
        if (!mounted) return;
        setStats(statsData);
        setTasks(tasksData);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat data tugas.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Layout
      title="Dashboard Teknisi"
      subtitle="Ringkasan tugas perbaikan yang ditugaskan kepada Anda."
      actions={
        <Link href="/technician/tasks" className="btn-secondary">Lihat Semua Tugas</Link>
      }
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Tugas Ditugaskan" value={stats?.assigned ?? 0} icon="📥" tone="blue" />
        <StatCard label="Sedang Diproses" value={stats?.inProgress ?? 0} icon="🛠️" tone="amber" />
        <StatCard label="Selesai" value={stats?.resolved ?? 0} icon="✅" tone="green" />
        <StatCard
          label="Rating Rata-rata"
          value={stats ? Number(stats.averageRating || 0).toFixed(1) : '0.0'}
          icon="⭐"
          tone="indigo"
          hint="Dari feedback pelanggan"
        />
      </div>

      <div className="mt-8 min-w-0">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Tugas terbaru</h2>
          <Link href="/technician/tasks" className="text-sm font-medium text-brand-600 hover:underline">
            Lihat semua →
          </Link>
        </div>
        {loading ? (
          <LoadingState label="Memuat tugas..." />
        ) : tasks.length === 0 ? (
          <EmptyState title="Belum ada tugas" description="Tugas akan muncul saat administrator menugaskan tiket kepada Anda." icon="🛠️" />
        ) : (
          <TicketTable tickets={tasks.slice(0, 5)} hrefBase="/technician/tasks" />
        )}
      </div>
    </Layout>
  );
}
