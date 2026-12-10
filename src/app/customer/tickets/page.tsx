'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import TicketTable from '@/components/TicketTable';
import LoadingState from '@/components/LoadingState';
import Pagination from '@/components/Pagination';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { Ticket, TicketStatus } from '@/lib/types';

const LIMIT = 10;

export default function CustomerTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<TicketStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let mounted = true;
    api
      .get<Ticket[]>('/tickets/my')
      .then((data) => {
        if (mounted) setTickets(data);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat daftar tiket.'));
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
    return tickets.filter((ticket) => {
      const matchStatus = status === 'all' || ticket.status === status;
      const matchSearch =
        !keyword ||
        ticket.title.toLowerCase().includes(keyword) ||
        ticket.ticketNumber.toLowerCase().includes(keyword) ||
        (ticket.categoryName ?? '').toLowerCase().includes(keyword);
      return matchStatus && matchSearch;
    });
  }, [tickets, status, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / LIMIT));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * LIMIT, currentPage * LIMIT);

  return (
    <Layout
      title="Pengaduan Saya"
      subtitle="Lihat dan filter seluruh tiket pengaduan yang Anda kirim."
      actions={
        <Link href="/customer/tickets/new" className="btn-primary">
          ➕ Buat Pengaduan
        </Link>
      }
    >
      <div className="card mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div>
          <label htmlFor="search" className="label-field">Cari tiket</label>
          <input
            id="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Nomor tiket, judul, atau kategori"
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="status" className="label-field">Status</label>
          <select
            id="status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as TicketStatus | 'all');
              setPage(1);
            }}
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
        <LoadingState label="Memuat daftar tiket..." />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{filtered.length} tiket ditemukan</p>
          <TicketTable
            tickets={visible}
            hrefBase="/customer/tickets"
            emptyText="Tidak ada tiket yang sesuai dengan filter."
          />
          <Pagination
            page={currentPage}
            pages={pages}
            total={filtered.length}
            limit={LIMIT}
            onPageChange={setPage}
          />
        </>
      )}
    </Layout>
  );
}
