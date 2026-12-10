'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import Modal from '@/components/Modal';
import TicketTable from '@/components/TicketTable';
import LoadingState from '@/components/LoadingState';
import Pagination from '@/components/Pagination';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { buildQuery, getErrorMessage } from '@/lib/utils';
import type { Category, Technician, Ticket, TicketListResponse, TicketStatus } from '@/lib/types';

const LIMIT = 10;

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState<TicketStatus | 'all'>('all');
  const [categoryId, setCategoryId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [categories, setCategories] = useState<Category[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [assignTicket, setAssignTicket] = useState<Ticket | null>(null);
  const [technicianId, setTechnicianId] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get<Category[]>('/categories')
      .then((data) => {
        if (mounted) setCategories(data);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    api
      .get<Technician[]>('/admin/technicians')
      .then((data) => {
        if (mounted) setTechnicians(data);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const query = buildQuery({
      status: status === 'all' ? '' : status,
      categoryId,
      search,
      page,
      limit: LIMIT,
    });
    api
      .get<TicketListResponse>(`/tickets${query}`)
      .then((data) => {
        if (!mounted) return;
        setTickets(data.items ?? []);
        setPages(data.pages ?? 1);
        setTotal(data.total ?? 0);
        setError('');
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
  }, [status, categoryId, search, page, refreshKey]);

  const openAssign = (ticket: Ticket) => {
    setAssignTicket(ticket);
    setTechnicianId(ticket.technicianId ?? technicians[0]?.id ?? '');
    setAssignError('');
  };

  const submitAssign = async () => {
    if (!assignTicket || !technicianId) {
      setAssignError('Pilih teknisi terlebih dahulu.');
      return;
    }
    setAssigning(true);
    setAssignError('');
    try {
      await api.patch(`/tickets/${assignTicket.id}/assign`, { technicianId });
      setAssignTicket(null);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setAssignError(getErrorMessage(err, 'Gagal menugaskan tiket.'));
    } finally {
      setAssigning(false);
    }
  };

  return (
    <Layout title="Semua Tiket" subtitle="Kelola dan tugaskan tiket pengaduan kepada teknisi.">
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="card mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="search" className="label-field">Pencarian</label>
          <input
            id="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Nomor tiket, judul, atau pelanggan"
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
        <div>
          <label htmlFor="categoryId" className="label-field">Kategori</label>
          <select
            id="categoryId"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Memuat daftar tiket..." />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{total} tiket ditemukan</p>
          <TicketTable
            tickets={tickets}
            hrefBase="/admin/tickets"
            actions={(ticket) => (
              <button
                type="button"
                onClick={() => openAssign(ticket)}
                className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
              >
                {ticket.technicianId ? 'Ubah Teknisi' : 'Tugaskan'}
              </button>
            )}
          />
          <Pagination page={page} pages={pages} total={total} limit={LIMIT} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={!!assignTicket}
        onClose={() => setAssignTicket(null)}
        title="Tugaskan tiket"
        description={assignTicket ? `${assignTicket.ticketNumber} - ${assignTicket.title}` : ''}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setAssignTicket(null)}>
              Batal
            </button>
            <button type="button" className="btn-primary" onClick={() => void submitAssign()} disabled={assigning}>
              {assigning ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <label htmlFor="technicianId" className="label-field">Pilih teknisi</label>
        <select
          id="technicianId"
          value={technicianId}
          onChange={(event) => setTechnicianId(event.target.value)}
          className="input-field"
        >
          <option value="">-- Pilih teknisi --</option>
          {technicians.map((technician) => (
            <option key={technician.id} value={technician.id}>
              {technician.name}{technician.expertise ? ` · ${technician.expertise}` : ''}
            </option>
          ))}
        </select>
        {technicians.length === 0 ? (
          <p className="mt-2 text-xs text-amber-600">Belum ada teknisi. Tambahkan teknisi terlebih dahulu.</p>
        ) : null}
        {assignError ? <p className="error-text" role="alert">{assignError}</p> : null}
      </Modal>
    </Layout>
  );
}
