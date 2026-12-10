'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import api from '@/lib/api';
import { ticketStatuses } from '@/lib/constants';
import { downloadReport, getErrorMessage } from '@/lib/utils';
import type { Category, ReportParams, TicketStatus } from '@/lib/types';

export default function AdminReportsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [categoryId, setCategoryId] = useState('');
  const [downloading, setDownloading] = useState<'pdf' | 'excel' | null>(null);
  const [error, setError] = useState('');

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

  const params: ReportParams = {
    from: from || undefined,
    to: to || undefined,
    status,
    categoryId: categoryId || undefined,
  };

  const handleDownload = async (type: 'pdf' | 'excel') => {
    setError('');
    setDownloading(type);
    try {
      await downloadReport(type, params);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mengunduh laporan.'));
    } finally {
      setDownloading(null);
    }
  };

  return (
    <Layout
      title="Laporan Pengaduan"
      subtitle="Unduh laporan tiket berdasarkan rentang tanggal, status, dan kategori."
    >
      <div className="card max-w-3xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="from" className="label-field">Dari tanggal</label>
            <input id="from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="input-field" />
          </div>
          <div>
            <label htmlFor="to" className="label-field">Sampai tanggal</label>
            <input id="to" type="date" value={to} onChange={(event) => setTo(event.target.value)} className="input-field" />
          </div>
          <div>
            <label htmlFor="status" className="label-field">Status</label>
            <select
              id="status"
              value={status}
              onChange={(event) => setStatus(event.target.value as TicketStatus | '')}
              className="input-field"
            >
              <option value="">Semua status</option>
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
              onChange={(event) => setCategoryId(event.target.value)}
              className="input-field"
            >
              <option value="">Semua kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <button type="button" className="btn-primary" onClick={() => void handleDownload('pdf')} disabled={downloading !== null}>
            {downloading === 'pdf' ? 'Menyiapkan...' : '📄 Unduh PDF'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => void handleDownload('excel')} disabled={downloading !== null}>
            {downloading === 'excel' ? 'Menyiapkan...' : '📊 Unduh Excel'}
          </button>
        </div>

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </div>
        ) : null}

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          File diambil sebagai blob menggunakan helper <code>api</code> agar header Authorization tetap
          dikirim, kemudian disimpan langsung oleh browser.
        </p>
      </div>
    </Layout>
  );
}
