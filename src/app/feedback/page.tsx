'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { Feedback, Technician, TechnicianFeedbackSummary } from '@/lib/types';

function FeedbackContent() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [technicianId, setTechnicianId] = useState('');
  const [summary, setSummary] = useState<TechnicianFeedbackSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get<Technician[]>('/admin/technicians')
      .then((data) => {
        if (!mounted) return;
        setTechnicians(data);
        if (data.length > 0) setTechnicianId(data[0].id);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat daftar teknisi.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!technicianId) {
      setSummary(null);
      return;
    }
    let mounted = true;
    setLoadingSummary(true);
    api
      .get<TechnicianFeedbackSummary>(`/feedback/technician/${technicianId}`)
      .then((data) => {
        if (mounted) {
          setSummary(data);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat feedback teknisi.'));
      })
      .finally(() => {
        if (mounted) setLoadingSummary(false);
      });
    return () => {
      mounted = false;
    };
  }, [technicianId]);

  const items: Feedback[] = summary?.items ?? [];
  const selected = technicians.find((technician) => technician.id === technicianId);

  return (
    <Layout title="Feedback Teknisi" subtitle="Lihat penilaian pelanggan terhadap kinerja teknisi.">
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="card mb-5 max-w-md">
        <label htmlFor="technician" className="label-field">Pilih teknisi</label>
        <select
          id="technician"
          value={technicianId}
          onChange={(event) => setTechnicianId(event.target.value)}
          className="input-field"
        >
          <option value="">-- Pilih teknisi --</option>
          {technicians.map((technician) => (
            <option key={technician.id} value={technician.id}>{technician.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState label="Memuat teknisi..." />
      ) : !technicianId ? (
        <EmptyState icon="⭐" title="Pilih teknisi" description="Pilih teknisi untuk melihat ringkasan feedback-nya." />
      ) : loadingSummary ? (
        <LoadingState label="Memuat feedback..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card">
              <p className="text-sm text-slate-500">Teknisi</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{selected?.name || '-'}</p>
            </div>
            <div className="card">
              <p className="text-sm text-slate-500">Rating rata-rata</p>
              <p className="mt-2 text-2xl font-bold text-amber-500">
                {Number(summary?.averageRating ?? 0).toFixed(1)} <span className="text-base">⭐</span>
              </p>
            </div>
            <div className="card">
              <p className="text-sm text-slate-500">Jumlah penilaian</p>
              <p className="mt-2 text-2xl font-bold text-brand-600">{summary?.count ?? 0}</p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Daftar penilaian</h2>
            {items.length === 0 ? (
              <EmptyState icon="💬" title="Belum ada feedback" description="Teknisi ini belum menerima penilaian dari pelanggan." />
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800">{item.customerName || 'Pelanggan'}</p>
                      <p className="text-amber-500">{'★'.repeat(item.rating)}{'☆'.repeat(Math.max(0, 5 - item.rating))}</p>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{item.comment || 'Tidak ada komentar.'}</p>
                    <p className="mt-2 text-xs text-slate-400">{formatDateTime(item.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}

export default function FeedbackPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <FeedbackContent />
    </ProtectedRoute>
  );
}
