'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Layout from '@/components/Layout';
import Modal from '@/components/Modal';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { formatDate, getErrorMessage } from '@/lib/utils';
import type { Category, CategoryPayload } from '@/lib/types';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get<Category[]>('/admin/categories')
      .then((data) => {
        if (mounted) {
          setCategories(data);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat data kategori.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setName(category.name ?? '');
    setDescription(category.description ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Nama kategori wajib diisi.');
      return;
    }
    const payload: CategoryPayload = {
      name: name.trim(),
      description: description.trim() || undefined,
    };
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/admin/categories/${editing.id}`, payload);
      } else {
        await api.post('/admin/categories', payload);
      }
      setModalOpen(false);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan kategori.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: Category) => {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
    try {
      await api.del(`/admin/categories/${category.id}`);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus kategori.'));
    }
  };

  return (
    <Layout
      title="Kelola Kategori"
      subtitle="Atur kategori gangguan yang tersedia saat membuat pengaduan."
      actions={<button type="button" className="btn-primary" onClick={openCreate}>➕ Tambah Kategori</button>}
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <LoadingState label="Memuat data kategori..." />
      ) : categories.length === 0 ? (
        <EmptyState
          icon="🏷️"
          title="Belum ada kategori"
          description="Tambahkan kategori agar pelanggan dapat memilih jenis gangguan."
          action={<button type="button" className="btn-primary" onClick={openCreate}>Tambah Kategori</button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Deskripsi</th>
                <th className="px-4 py-3 font-semibold">Dibuat</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-800">{category.name}</td>
                  <td className="max-w-md px-4 py-3 text-slate-600">{category.description || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(category.createdAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(category)} className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                        Edit
                      </button>
                      <button type="button" onClick={() => void remove(category)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Kategori' : 'Tambah Kategori'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="category-form" className="btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="category-name" className="label-field">Nama kategori</label>
            <input id="category-name" value={name} onChange={(event) => setName(event.target.value)} className="input-field" placeholder="Contoh: Gangguan Koneksi" />
          </div>
          <div>
            <label htmlFor="category-description" className="label-field">Deskripsi</label>
            <textarea id="category-description" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="input-field" placeholder="Penjelasan singkat kategori" />
          </div>
          {formError ? <p className="error-text" role="alert">{formError}</p> : null}
        </form>
      </Modal>
    </Layout>
  );
}
