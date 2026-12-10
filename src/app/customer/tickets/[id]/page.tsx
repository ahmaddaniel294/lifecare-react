'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import { PriorityBadge, StatusBadge } from '@/components/StatusBadge';
import api from '@/lib/api';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { Feedback, Ticket, TicketHistory } from '@/lib/types';

export default function CustomerTicketDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);
    Promise.all([
      api.get<Ticket>(`/tickets/${id}`),
      api.get<TicketHistory[]>(`/tickets/${id}/history`),
      api.get<Feedback | null>(`/feedback/ticket/${id}`).catch(() => null),
    ])
      .then(([ticketData, historyData, feedbackData]) => {
        if (!mounted) return;
        setTicket(ticketData);
        setHistory(historyData);
        setFeedback(feedbackData);
        if (feedbackData) {
          setRating(feedbackData.rating);
          setComment(feedbackData.comment ?? '');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat detail tiket.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const canGiveFeedback =
    !!ticket && (ticket.status === 'resolved' || ticket.status === 'closed');

  const onSubmitFeedback = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedbackError('');
    setSavingFeedback(true);
    try {
      const saved = await api.post<Feedback>('/feedback', {
        ticketId: id,
        rating,
        comment: comment.trim() || undefined,
      });
      setFeedback(saved);
      setFeedbackSaved(true);
    } catch (err) {
      setFeedbackError(getErrorMessage(err, 'Gagal menyimpan feedback.'));
    } finally {
      setSavingFeedback(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Detail Pengaduan">
        <LoadingState label="Memuat detail tiket..." />
      </Layout>
    );
  }

  if (error || !ticket) {
    return (
      <Layout title="Detail Pengaduan">
        <EmptyState
          icon="⚠️"
          title="Tiket tidak dapat ditampilkan"
          description={error || 'Data tiket tidak ditemukan.'}
          action={<Link href="/customer/tickets" className="btn-secondary">Kembali</Link>}
        />
      </Layout>
    );
  }

  return (
    <Layout
      title={`Detail ${ticket.ticketNumber}`}
      subtitle={ticket.title}
      actions={
        <Link href="/customer/tickets" className="btn-secondary">← Kembali ke daftar</Link>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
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
                <img
                  src={ticket.photoUrl}
                  alt="Foto pengaduan"
                  className="max-h-80 rounded-lg border border-slate-200"
                />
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
                      {item.note ? <p className="mt-2 text-sm text-slate-600">{item.note}</p> : null}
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
            <h2 className="text-lg font-semibold text-slate-900">Informasi tiket</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-xs text-slate-500">Kategori</dt><dd className="font-medium">{ticket.categoryName || '-'}</dd></div>
              <div><dt className="text-xs text-slate-500">Teknisi</dt><dd className="font-medium">{ticket.technicianName || 'Belum ditugaskan'}</dd></div>
              <div><dt className="text-xs text-slate-500">Dibuat</dt><dd className="font-medium">{formatDateTime(ticket.createdAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Ditugaskan</dt><dd className="font-medium">{formatDateTime(ticket.assignedAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Selesai</dt><dd className="font-medium">{formatDateTime(ticket.resolvedAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">Ditutup</dt><dd className="font-medium">{formatDateTime(ticket.closedAt)}</dd></div>
            </dl>
          </div>

          {ticket.proofUrl ? (
            <div className="card">
              <h2 className="text-lg font-semibold text-slate-900">Bukti perbaikan</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ticket.proofUrl} alt="Bukti perbaikan" className="mt-3 max-h-64 rounded-lg border border-slate-200" />
            </div>
          ) : null}

          {canGiveFeedback ? (
            <div className="card">
              <h2 className="text-lg font-semibold text-slate-900">Penilaian layanan</h2>
              {feedback && !feedbackSaved ? (
                <p className="mt-3 text-sm text-slate-600">
                  Terima kasih! Anda sudah memberikan rating {feedback.rating} bintang.
                </p>
              ) : null}
              <form onSubmit={onSubmitFeedback} className="mt-4 space-y-3">
                <div>
                  <p className="label-field">Rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        className={`text-2xl transition ${value <= rating ? 'text-amber-400' : 'text-slate-200 hover:text-amber-200'}`}
                        aria-label={`${value} bintang`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="comment" className="label-field">Komentar (opsional)</label>
                  <textarea
                    id="comment"
                    rows={3}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="input-field"
                    placeholder="Bagikan pengalaman Anda..."
                  />
                </div>
                {feedbackError ? <p className="error-text">{feedbackError}</p> : null}
                {feedbackSaved ? (
                  <p className="text-sm font-medium text-emerald-600">Feedback berhasil dikirim.</p>
                ) : null}
                <button type="submit" className="btn-primary w-full" disabled={savingFeedback}>
                  {savingFeedback ? 'Menyimpan...' : 'Kirim Feedback'}
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}
