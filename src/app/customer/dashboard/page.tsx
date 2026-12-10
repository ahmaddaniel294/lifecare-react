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
import type { Ticket } from '@/lib/types';

export default function CustomerDashboardPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get<Ticket[]>('/tickets/my')
      .then((data) => {
        if (mounted) setTickets(data);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat tiket.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const open = tickets.filter((ticket) => ticket.status === 'open').length;
  const progress = tickets.filter((ticket) => ticket.status === 'assigned' || ticket.status === 'in_progress').length;
  const done = tickets.filter((ticket) => ticket.status === 'resolved' || ticket.status === 'closed').length;

  return (
    <Layout
      title="Dashboard Pelanggan"
      subtitle="Ringkasan pengaduan WiFi yang telah Anda kirim."
      actions={
        <Link href="/customer/tickets/new" className="btn-primary">
          ➕ Buat Pengaduan
        </Link>
      }
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Pengaduan" value={tickets.length} icon="🎫" tone="blue" />
        <StatCard label="Menunggu" value={open} icon="⏳" tone="amber" />
        <StatCard label="Sedang Diproses" value={progress} icon="🛠️" tone="indigo" />
        <StatCard label="Selesai" value={done} icon="✅" tone="green" />
      </div>

      <div className="mt-8 min-w-0">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Pengaduan terbaru</h2>
          <Link href="/customer/tickets" className="text-sm font-medium text-brand-600 hover:underline">
            Lihat semua →
          </Link>
        </div>
        {loading ? (
          <LoadingState label="Memuat pengaduan..." />
        ) : tickets.length === 0 ? (
          <EmptyState
            title="Belum ada pengaduan"
            description="Mulai laporkan gangguan WiFi Anda dengan menekan tombol Buat Pengaduan."
            action={
              <Link href="/customer/tickets/new" className="btn-primary">Buat Pengaduan</Link>
            }
          />
        ) : (
          <TicketTable tickets={tickets.slice(0, 5)} hrefBase="/customer/tickets" />
        )}
      </div>
    </Layout>
  );
}
