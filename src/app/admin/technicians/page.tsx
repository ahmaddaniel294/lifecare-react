'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Layout from '@/components/Layout';
import Modal from '@/components/Modal';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import type { Technician, TechnicianPayload } from '@/lib/types';

interface TechnicianForm {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  expertise: string;
  status: string;
}

const emptyForm: TechnicianForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  expertise: '',
  status: 'active',
};

export default function AdminTechniciansPage() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Technician | null>(null);
  const [form, setForm] = useState<TechnicianForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get<Technician[]>('/admin/technicians')
      .then((data) => {
        if (mounted) {
          setTechnicians(data);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err, 'Gagal memuat data teknisi.'));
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

  const openEdit = (technician: Technician) => {
    setEditing(technician);
    setForm({
      name: technician.name ?? '',
      email: technician.email ?? '',
      password: '',
      phone: technician.phone ?? '',
      address: technician.address ?? '',
      expertise: technician.expertise ?? '',
      status: technician.status ?? 'active',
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
      setFormError('Kata sandi wajib diisi untuk teknisi baru.');
      return;
    }
    if (form.password && form.password.length < 6) {
      setFormError('Kata sandi minimal 6 karakter.');
      return;
    }

    const payload: TechnicianPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
      expertise: form.expertise.trim() || undefined,
      status: form.status.trim() || undefined,
    };
    if (form.password) payload.password = form.password;

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/admin/technicians/${editing.id}`, payload);
      } else {
        await api.post('/admin/technicians', payload);
      }
      setModalOpen(false);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data teknisi.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (technician: Technician) => {
    if (!window.confirm(`Hapus teknisi "${technician.name}"?`)) return;
    try {
      await api.del(`/admin/technicians/${technician.id}`);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus teknisi.'));
    }
  };

  return (
    <Layout
      title="Kelola Teknisi"
      subtitle="Kelola data teknisi yang menangani pengaduan pelanggan."
      actions={<button type="button" className="btn-primary" onClick={openCreate}>➕ Tambah Teknisi</button>}
    >
      {error ? (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <LoadingState label="Memuat data teknisi..." />
      ) : technicians.length === 0 ? (
        <EmptyState
          icon="🧑‍🔧"
          title="Belum ada teknisi"
          description="Tambahkan teknisi agar tiket dapat ditugaskan."
          action={<button type="button" className="btn-primary" onClick={openCreate}>Tambah Teknisi</button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Keahlian</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Tiket Selesai</th>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {technicians.map((technician) => (
                <tr key={technician.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-800">{technician.name}</td>
                  <td className="px-4 py-3 text-slate-600">{technician.email}</td>
                  <td className="px-4 py-3 text-slate-600">{technician.expertise || '-'}</td>
                  <td className="px-4 py-3 text-slate-600">{technician.status || '-'}</td>
                  <td className="px-4 py-3 text-slate-600">{technician.completedTickets ?? 0}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {technician.rating ? `${Number(technician.rating).toFixed(1)} ⭐` : '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(technician)} className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                        Edit
                      </button>
                      <button type="button" onClick={() => void remove(technician)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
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
        title={editing ? 'Ubah Teknisi' : 'Tambah Teknisi'}
        description={editing ? `Perbarui data ${editing.name}.` : 'Isi data teknisi baru.'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="technician-form" className="btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="technician-form" onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
          <div>
            <label htmlFor="technician-name" className="label-field">Nama lengkap</label>
            <input id="technician-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="technician-email" className="label-field">Email</label>
            <input id="technician-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="technician-password" className="label-field">
              Kata sandi {editing ? <span className="text-slate-400">(kosongkan jika tidak diubah)</span> : null}
            </label>
            <input id="technician-password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="technician-phone" className="label-field">No. telepon</label>
            <input id="technician-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="technician-expertise" className="label-field">Keahlian</label>
            <input id="technician-expertise" value={form.expertise} onChange={(event) => setForm({ ...form, expertise: event.target.value })} className="input-field" placeholder="Contoh: Instalasi WiFi" />
          </div>
          <div>
            <label htmlFor="technician-status" className="label-field">Status</label>
            <input id="technician-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="input-field" placeholder="active" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="technician-address" className="label-field">Alamat</label>
            <input id="technician-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="input-field" />
          </div>
          {formError ? <p className="error-text sm:col-span-2" role="alert">{formError}</p> : null}
        </form>
      </Modal>
    </Layout>
  );
}
