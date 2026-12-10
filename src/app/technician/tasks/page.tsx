'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import TicketTable from '@/components/TicketTable';
import LoadingState from '@/components/LoadingState';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { Ticket, TicketStatus } from '@/lib/types';

export default function TechnicianTasksPage() {
  const [tasks, setTasks] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<TicketStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get<Ticket[]>('/technician/tasks')
      .then((data) => {
        if (mounted) setTasks(data);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat daftar tugas.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return tasks.filter((ticket) => {
      const matchStatus = status === 'all' || ticket.status === status;
      const matchSearch =
        !keyword ||
        ticket.title.toLowerCase().includes(keyword) ||
        ticket.ticketNumber.toLowerCase().includes(keyword) ||
        (ticket.customerName ?? '').toLowerCase().includes(keyword);
      return matchStatus && matchSearch;
    });
  }, [tasks, status, search]);

  return (
    <Layout title="Tugas Saya" subtitle="Daftar tiket yang ditugaskan kepada Anda.">
      <div className="card mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div>
          <label htmlFor="search" className="label-field">Cari tugas</label>
          <input
            id="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nomor tiket, judul, atau pelanggan"
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="status" className="label-field">Status</label>
          <select
            id="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TicketStatus | 'all')}
            className="input-field"
          >
            <option value="all">Semua status</option>
            {ticketStatuses.map((item) => (
              <option key={item} value={item}>{item.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <LoadingState label="Memuat daftar tugas..." />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{filtered.length} tugas ditemukan</p>
          <TicketTable
            tickets={filtered}
            hrefBase="/technician/tasks"
            emptyText="Tidak ada tugas yang sesuai dengan filter."
          />
        </>
      )}
    </Layout>
  );
}
