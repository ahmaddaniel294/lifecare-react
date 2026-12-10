'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import FileUpload from '@/components/FileUpload';
import { PriorityBadge, StatusBadge } from '@/components/StatusBadge';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { Technician, Ticket, TicketHistory, TicketStatus } from '@/lib/types';

export default function AdminTicketDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState<TicketStatus>('open');
  const [note, setNote] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateError, setUpdateError] = useState('');

  const [assignOpen, setAssignOpen] = useState(false);
  const [technicianId, setTechnicianId] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assigning, setAssigning] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [ticketData, historyData] = await Promise.all([
        api.get<Ticket>(`/tickets/${id}`),
        api.get<TicketHistory[]>(`/tickets/${id}/history`),
      ]);
      setTicket(ticketData);
      setHistory(historyData);
      setStatus(ticketData.status);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat detail tiket.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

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
      setUpdateMessage('Status berhasil diperbarui.');
      await load();
    } catch (err) {
      setUpdateError(getErrorMessage(err, 'Gagal memperbarui status.'));
    } finally {
      setUpdating(false);
    }
  };

  const submitAssign = async () => {
    if (!technicianId) {
      setAssignError('Pilih teknisi terlebih dahulu.');
      return;
    }
    setAssigning(true);
    setAssignError('');
    try {
      await api.patch(`/tickets/${id}/assign`, { technicianId });
      setAssignOpen(false);
      await load();
    } catch (err) {
      setAssignError(getErrorMessage(err, 'Gagal menugaskan tiket.'));
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Detail Tiket">
        <LoadingState label="Memuat detail tiket..." />
      </Layout>
    );
  }

  if (error || !ticket) {
    return (
      <Layout title="Detail Tiket">
        <EmptyState
          icon="⚠️"
          title="Tiket tidak dapat ditampilkan"
          description={error || 'Data tiket tidak ditemukan.'}
          action={<Link href="/admin/tickets" className="btn-secondary">Kembali</Link>}
        />
      </Layout>
    );
  }

  return (
    <Layout
      title={`Tiket ${ticket.ticketNumber}`}
      subtitle={ticket.title}
      actions={<Link href="/admin/tickets" className="btn-secondary">← Kembali ke daftar</Link>}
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
                <p className="mb-2 text-sm font-medium text-slate-700">Foto pengaduan</p>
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
            {ticket.resolutionNote ? (
              <div className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
                <p className="font-semibold">Catatan penyelesaian</p>
                <p className="mt-1 whitespace-pre-line">{ticket.resolutionNote}</p>
              </div>
            ) : null}
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Riwayat status</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada riwayat status.</p>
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
            <h2 className="text-lg font-semibold text-slate-900">Detail tiket</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div><dt className="text-xs text-slate-500">Pelanggan</dt><dd className="font-medium">{ticket.customerName || '-'}</dd></div>
              <div><dt className="text-xs text-slate-500">Kategori</dt><dd className="font-medium">{ticket.categoryName || '-'}</dd></div>
              <div>
                <dt className="text-xs text-slate-500">Teknisi</dt>
                <dd className="font-medium">{ticket.technicianName || 'Belum ditugaskan'}</dd>
              </div>
              <div><dt className="text-xs text-slate-500">Dibuat</dt><dd className="font-medium">{formatDateTime(ticket.createdAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Ditugaskan</dt><dd className="font-medium">{formatDateTime(ticket.assignedAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Selesai</dt><dd className="font-medium">{formatDateTime(ticket.resolvedAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Ditutup</dt><dd className="font-medium">{formatDateTime(ticket.closedAt)}</dd></div>
            </dl>
            <button
              type="button"
              className="btn-secondary mt-4 w-full"
              onClick={() => {
                setTechnicianId(ticket.technicianId ?? technicians[0]?.id ?? '');
                setAssignError('');
                setAssignOpen(true);
              }}
            >
              👷 {ticket.technicianId ? 'Ubah Teknisi' : 'Tugaskan Teknisi'}
            </button>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Ubah status</h2>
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
                  placeholder="Catatan perubahan status..."
                />
              </div>
              <FileUpload
                label="Bukti (opsional)"
                value={proof}
                onChange={setProof}
                hint="Unggah bukti jika diperlukan, maksimal 5 MB."
              />
              {updateError ? <p className="error-text" role="alert">{updateError}</p> : null}
              {updateMessage ? <p className="text-sm font-medium text-emerald-600">{updateMessage}</p> : null}
              <button type="submit" className="btn-primary w-full" disabled={updating}>
                {updating ? 'Menyimpan...' : 'Simpan Status'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Tugaskan teknisi"
        description={`${ticket.ticketNumber} - ${ticket.title}`}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setAssignOpen(false)}>Batal</button>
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
        {assignError ? <p className="error-text" role="alert">{assignError}</p> : null}
      </Modal>
    </Layout>
  );
}
