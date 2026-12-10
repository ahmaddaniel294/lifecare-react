'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { PriorityBadge, StatusBadge } from '@/components/StatusBadge';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { Ticket } from '@/lib/types';

export default function TrackPage() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setTicket(null);

    if (!ticketNumber.trim()) {
      setError('Nomor tiket wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const result = await api.get<Ticket>(
        `/tickets/track/${encodeURIComponent(ticketNumber.trim())}`,
      );
      setTicket(result);
    } catch (err) {
      setError(getErrorMessage(err, 'Tiket tidak ditemukan. Periksa kembali nomor tiket Anda.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg text-white">📶</span>
            <span className="text-lg font-bold text-slate-900">LifeCare</span>
          </Link>
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-brand-600">Masuk</Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="text-center">
          <span className="text-4xl" aria-hidden>🔍</span>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Lacak pengaduan Anda</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masukkan nomor tiket untuk melihat status terkini tanpa perlu login.
          </p>
        </div>

        <form onSubmit={onSubmit} className="card mt-8" noValidate>
          <label htmlFor="ticketNumber" className="label-field">Nomor tiket</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="ticketNumber"
              value={ticketNumber}
              onChange={(event) => {
                setTicketNumber(event.target.value);
                setError('');
              }}
              placeholder="Contoh: LC-2024-0182"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary sm:w-36" disabled={loading}>
              {loading ? 'Mencari...' : 'Lacak'}
            </button>
          </div>
          {error ? <p className="error-text" role="alert">{error}</p> : null}
        </form>

        {ticket ? (
          <div className="card mt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{ticket.ticketNumber}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{ticket.title}</h2>
              </div>
              <StatusBadge status={ticket.status} />
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {ticket.description || '-'}
            </p>
            <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Kategori</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{ticket.categoryName || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Prioritas</dt>
                <dd className="mt-1"><PriorityBadge priority={ticket.priority} /></dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Pelanggan</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{ticket.customerName || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Teknisi</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{ticket.technicianName || 'Belum ditugaskan'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Dibuat</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{formatDateTime(ticket.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Terakhir diperbarui</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{formatDateTime(ticket.updatedAt)}</dd>
              </div>
            </dl>
            {ticket.resolutionNote ? (
              <div className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
                <p className="font-semibold">Catatan penyelesaian</p>
                <p className="mt-1 whitespace-pre-line">{ticket.resolutionNote}</p>
              </div>
            ) : null}
            {ticket.photoUrl ? (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-slate-700">Foto pengaduan</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ticket.photoUrl} alt="Foto pengaduan" className="max-h-72 rounded-lg border border-slate-200" />
              </div>
            ) : null}
          </div>
        ) : null}

        <p className="mt-8 text-center text-sm text-slate-500">
          Ingin mengirim pengaduan?{' '}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">Daftar terlebih dahulu</Link>
        </p>
      </main>
    </div>
  );
}
