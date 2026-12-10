'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import FileUpload from '@/components/FileUpload';
import { PriorityBadge, StatusBadge } from '@/components/StatusBadge';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { Ticket, TicketHistory, TicketStatus } from '@/lib/types';

export default function TechnicianTaskDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState<TicketStatus>('in_progress');
  const [note, setNote] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateError, setUpdateError] = useState('');

  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteMessage, setNoteMessage] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [ticketData, historyData] = await Promise.all([
        api.get<Ticket>(`/technician/tasks/${id}`),
        api.get<TicketHistory[]>(`/tickets/${id}/history`),
      ]);
      setTicket(ticketData);
      setHistory(historyData);
      setStatus(ticketData.status);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat detail tugas.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSubmitStatus = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUpdateError('');
    setUpdateMessage('');

    if (proof && proof.size > 5 * 1024 * 1024) {
      setUpdateError('Ukuran bukti maksimal 5 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('status', status);
    if (note.trim()) formData.append('note', note.trim());
    if (proof) formData.append('proof', proof);

    setUpdating(true);
    try {
      await api.patch<Ticket>(`/tickets/${id}/status`, formData);
      setNote('');
      setProof(null);
      setUpdateMessage('Status tiket berhasil diperbarui.');
      await load();
    } catch (err) {
      setUpdateError(getErrorMessage(err, 'Gagal memperbarui status.'));
    } finally {
      setUpdating(false);
    }
  };

  const onSubmitNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNoteMessage('');
    if (!newNote.trim()) return;

    setSavingNote(true);
    try {
      await api.post(`/tickets/${id}/notes`, { note: newNote.trim() });
      setNewNote('');
      setNoteMessage('Catatan berhasil ditambahkan.');
      await load();
    } catch (err) {
      setNoteMessage(getErrorMessage(err, 'Gagal menambahkan catatan.'));
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Detail Tugas">
        <LoadingState label="Memuat detail tugas..." />
      </Layout>
    );
  }

  if (error || !ticket) {
    return (
      <Layout title="Detail Tugas">
        <EmptyState
          icon="⚠️"
          title="Tugas tidak dapat ditampilkan"
          description={error || 'Data tugas tidak ditemukan.'}
          action={<Link href="/technician/tasks" className="btn-secondary">Kembali ke tugas</Link>}
        />
      </Layout>
    );
  }

  return (
    <Layout
      title={`Tugas ${ticket.ticketNumber}`}
      subtitle={ticket.title}
      actions={
        <Link href="/technician/tasks" className="btn-secondary">← Kembali ke daftar</Link>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{ticket.ticketNumber}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{ticket.title}</h2>
              </div>
              <div className="flex gap-2">
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {ticket.description || '-'}
            </p>
            {ticket.photoUrl ? (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-slate-700">Foto dari pelanggan</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ticket.photoUrl} alt="Foto pengaduan" className="max-h-72 rounded-lg border border-slate-200" />
              </div>
            ) : null}
            {ticket.proofUrl ? (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-slate-700">Bukti perbaikan</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ticket.proofUrl} alt="Bukti perbaikan" className="max-h-72 rounded-lg border border-slate-200" />
              </div>
            ) : null}
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Riwayat status & catatan</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada riwayat.</p>
            ) : (
              <ol className="mt-4 space-y-5">
                {history.map((item, index) => (
                  <li key={item.id} className="relative flex gap-3 pl-1">
                    {index < history.length - 1 ? (
                      <span className="absolute left-[13px] top-7 h-full w-px bg-slate-200" />
                    ) : null}
                    <span className="z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs text-brand-700">
                      {index + 1}
                    </span>
                    <div className="flex-1 pb-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-xs text-slate-400">{formatDateTime(item.createdAt)}</span>
                      </div>
                      {item.note ? <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{item.note}</p> : null}
                      <p className="mt-1 text-xs text-slate-400">Oleh: {item.changedByName || 'Sistem'}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Perbarui status</h2>
            <form onSubmit={onSubmitStatus} className="mt-4 space-y-3">
              <div>
                <label htmlFor="status" className="label-field">Status baru</label>
                <select
                  id="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as TicketStatus)}
                  className="input-field"
                >
                  {ticketStatuses.map((item) => (
                    <option key={item} value={item}>{item.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="note" className="label-field">Catatan (opsional)</label>
                <textarea
                  id="note"
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="input-field"
                  placeholder="Tuliskan progres atau hasil penanganan..."
                />
              </div>
              <FileUpload
                label="Bukti perbaikan (opsional)"
                value={proof}
                onChange={setProof}
                accept="image/*"
                hint="Unggah foto bukti perbaikan, maksimal 5 MB."
              />
              {updateError ? <p className="error-text" role="alert">{updateError}</p> : null}
              {updateMessage ? <p className="text-sm font-medium text-emerald-600">{updateMessage}</p> : null}
              <button type="submit" className="btn-primary w-full" disabled={updating}>
                {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Tambah catatan</h2>
            <form onSubmit={onSubmitNote} className="mt-4 space-y-3">
              <textarea
                value={newNote}
                onChange={(event) => setNewNote(event.target.value)}
                rows={3}
                className="input-field"
                placeholder="Catatan tambahan untuk tiket ini..."
              />
              {noteMessage ? <p className="text-xs text-slate-500">{noteMessage}</p> : null}
              <button type="submit" className="btn-secondary w-full" disabled={savingNote}>
                {savingNote ? 'Menambahkan...' : 'Tambah Catatan'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Info pelanggan</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="text-xs text-slate-500">Nama</dt><dd className="font-medium">{ticket.customerName || '-'}</dd></div>
              <div><dt className="text-xs text-slate-500">Kategori</dt><dd className="font-medium">{ticket.categoryName || '-'}</dd></div>
              <div><dt className="text-xs text-slate-500">Dibuat</dt><dd className="font-medium">{formatDateTime(ticket.createdAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Ditugaskan</dt><dd className="font-medium">{formatDateTime(ticket.assignedAt)}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </Layout>
  );
}
