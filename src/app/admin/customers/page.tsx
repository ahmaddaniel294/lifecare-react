'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Layout from '@/components/Layout';
import Modal from '@/components/Modal';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import type { Customer, CustomerPayload } from '@/lib/types';

interface CustomerForm {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

const emptyForm: CustomerForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  address: '',
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get<Customer[]>('/admin/customers')
      .then((data) => {
        if (mounted) {
          setCustomers(data);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat data pelanggan.'));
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
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({
      name: customer.name ?? '',
      email: customer.email ?? '',
      password: '',
      phone: customer.phone ?? '',
      address: customer.address ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Nama dan email wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setFormError('Format email tidak valid.');
      return;
    }
    if (!editing && !form.password) {
      setFormError('Kata sandi wajib diisi untuk pelanggan baru.');
      return;
    }
    if (form.password && form.password.length < 6) {
      setFormError('Kata sandi minimal 6 karakter.');
      return;
    }

    const payload: CustomerPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
    };
    if (form.password) payload.password = form.password;

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/admin/customers/${editing.id}`, payload);
      } else {
        await api.post('/admin/customers', payload);
      }
      setModalOpen(false);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data pelanggan.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (customer: Customer) => {
    if (!window.confirm(`Hapus pelanggan "${customer.name}"?`)) return;
    try {
      await api.del(`/admin/customers/${customer.id}`);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus pelanggan.'));
    }
  };

  return (
    <Layout
      title="Kelola Pelanggan"
      subtitle="Tambah, ubah, dan hapus data pelanggan layanan WiFi."
      actions={<button type="button" className="btn-primary" onClick={openCreate}>➕ Tambah Pelanggan</button>}
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <LoadingState label="Memuat data pelanggan..." />
      ) : customers.length === 0 ? (
        <EmptyState
          icon="👥"
          title="Belum ada pelanggan"
          description="Tambahkan pelanggan pertama untuk mulai menerima pengaduan."
          action={<button type="button" className="btn-primary" onClick={openCreate}>Tambah Pelanggan</button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Telepon</th>
                <th className="px-4 py-3 font-semibold">Alamat</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-800">{customer.name}</td>
                  <td className="px-4 py-3 text-slate-600">{customer.email}</td>
                  <td className="px-4 py-3 text-slate-600">{customer.phone || '-'}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-600">{customer.address || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(customer)} className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                        Edit
                      </button>
                      <button type="button" onClick={() => void remove(customer)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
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
        title={editing ? 'Ubah Pelanggan' : 'Tambah Pelanggan'}
        description={editing ? `Perbarui data ${editing.name}.` : 'Isi data pelanggan baru.'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="customer-form" className="btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="customer-name" className="label-field">Nama lengkap</label>
            <input id="customer-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="customer-email" className="label-field">Email</label>
            <input id="customer-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="customer-password" className="label-field">
              Kata sandi {editing ? <span className="text-slate-400">(kosongkan jika tidak diubah)</span> : null}
            </label>
            <input id="customer-password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="customer-phone" className="label-field">No. telepon</label>
            <input id="customer-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="customer-address" className="label-field">Alamat</label>
            <input id="customer-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="input-field" />
          </div>
          {formError ? <p className="error-text" role="alert">{formError}</p> : null}
        </form>
      </Modal>
    </Layout>
  );
}
