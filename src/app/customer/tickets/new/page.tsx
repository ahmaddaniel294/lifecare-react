'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import FileUpload from '@/components/FileUpload';
import LoadingState from '@/components/LoadingState';
import api from '@/lib/api';
import { priorities, priorityLabels } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { Category, Priority, Ticket } from '@/lib/types';

export default function NewTicketPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get<Category[]>('/categories')
      .then((data) => {
        if (!mounted) return;
        setCategories(data);
        if (data.length > 0) setCategoryId(data[0].id);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat kategori.'));
      })
      .finally(() => {
        if (mounted) setLoadingCategories(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !categoryId) {
      setError('Judul, deskripsi, dan kategori wajib diisi.');
      return;
    }
    if (photo && photo.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('categoryId', categoryId);
    formData.append('priority', priority);
    if (photo) formData.append('photo', photo);

    setSubmitting(true);
    try {
      const ticket = await api.post<Ticket>('/tickets', formData);
      router.push(`/customer/tickets/${ticket.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mengirim pengaduan. Silakan coba lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCategoryId(event.target.value);
  };

  return (
    <Layout
      title="Buat Pengaduan"
      subtitle="Ceritakan gangkungan WiFi Anda agar teknisi dapat segera menindaklanjuti."
      actions={
        <Link href="/customer/tickets" className="btn-secondary">
          ← Kembali ke daftar
        </Link>
      }
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="card grid gap-5 lg:grid-cols-[1fr_320px]" noValidate>
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="label-field">Judul pengaduan</label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: Internet sering terputus"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="description" className="label-field">Deskripsi gangguan</label>
            <textarea
              id="description"
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Jelaskan kapan gangguan terjadi, sejak kapan, dan dampaknya..."
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="categoryId" className="label-field">Kategori</label>
              {loadingCategories ? (
                <p className="text-sm text-slate-500">Memuat kategori...</p>
              ) : categories.length === 0 ? (
                <p className="text-sm text-rose-600">Kategori belum tersedia.</p>
              ) : (
                <select
                  id="categoryId"
                  value={categoryId}
                  onChange={handleCategoryChange}
                  className="input-field"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label htmlFor="priority" className="label-field">Prioritas</label>
              <select
                id="priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as Priority)}
                className="input-field"
              >
                {priorities.map((item) => (
                  <option key={item} value={item}>{priorityLabels[item]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Link href="/customer/tickets" className="btn-secondary">Batal</Link>
            <button type="submit" className="btn-primary" disabled={submitting || loadingCategories}>
              {submitting ? 'Mengirim...' : 'Kirim Pengaduan'}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <FileUpload
            label="Foto pendukung (opsional)"
            value={photo}
            onChange={setPhoto}
            hint="Ambil foto perangkat atau kondisi WiFi. Maksimal 2 MB."
          />
        </div>
      </form>
    </Layout>
  );
}
